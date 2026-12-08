import express from "express";
import { z } from "zod";

export const requiredText = z.string().trim().min(1);
export const promptInput = z.object({ prompt: requiredText });

export function createApp(routes) {
  const app = express();
  app.use(express.json({ limit: "32kb" }));
  for (const { path, schema, answer } of routes) {
    app.post(path, async (req, res) => {
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid request fields." });
      }
      try {
        const output = await answer(parsed.data);
        if (typeof output !== "string" || !output.trim()) {
          throw new Error("Empty provider response");
        }
        return res.json({ response: output.trim() });
      } catch {
        console.warn("[upstream] Failed to generate answer for", path);
        return res.status(502).json({ error: "The AI service could not complete the request." });
      }
    });
  }
  app.use((err, _req, res, next) => {
    if (err.type === "entity.parse.failed") {
      return res.status(400).json({ error: "Invalid JSON." });
    }
    if (err.type === "entity.too.large") {
      return res.status(413).json({ error: "Request body exceeds 32 KB." });
    }
    return next(err);
  });
  return app;
}
