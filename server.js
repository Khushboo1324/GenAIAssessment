import "dotenv/config";
import { createApp } from "./http.js";
import { customerSupport } from "./01-customer-support.js";
import { interviewEvaluator } from "./02-interview-evaluator.js";
import { careerResearch } from "./03-career-research.js";
import { universityHelpdesk } from "./04-university-helpdesk.js";
import { expenseAssistant } from "./05-expense-assistant.js";
import { shoppingAdvisor } from "./06-shopping-advisor.js";
import { createProviders } from "./providers.js";

const providers = createProviders({
  apiKey: process.env.GEMINI_API_KEY,
  model: process.env.GEMINI_MODEL,
  tavilyKey: process.env.TAVILY_API_KEY,
});
const app = createApp([
  customerSupport(providers.generate),
  interviewEvaluator(providers.interview),
  careerResearch(providers.career),
  universityHelpdesk(providers.helpdesk),
  expenseAssistant(providers.expenses),
  shoppingAdvisor(providers.shopping),
]);
const port = Number(process.env.PORT || 3000);
app.listen(port, "127.0.0.1", () => console.info(`Listening on http://127.0.0.1:${port}`));
