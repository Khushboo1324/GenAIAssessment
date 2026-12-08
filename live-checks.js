import "dotenv/config";
import { scenarios } from "./cases.js";

const baseUrl = `http://127.0.0.1:${process.env.PORT || 3000}`;
let failures = 0;

for (const [path, cases] of scenarios) {
  for (const [name, input, expected] of cases) {
    try {
      const response = await fetch(baseUrl + path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
        signal: AbortSignal.timeout(120_000),
      });
      const body = await response.json();
      const passed = typeof expected === "number"
        ? response.status === expected
        : response.status === 200 && Object.keys(body).length === 1 &&
          typeof body.response === "string" && expected.test(body.response);
      console.log(`${passed ? "PASS" : "FAIL"} ${path} / ${name} / HTTP ${response.status}`);
      console.log(JSON.stringify(body, null, 2));
      if (!passed) failures++;
    } catch (error) {
      failures++;
      console.error(`FAIL ${path} / ${name} / ${error.message}`);
    }
  }
}

process.exitCode = failures > 0 ? 1 : 0;
