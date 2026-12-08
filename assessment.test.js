import assert from "node:assert/strict";
import { IncomingMessage, ServerResponse } from "node:http";
import { Duplex } from "node:stream";
import { test } from "node:test";
import { createApp } from "./http.js";
import { customerSupport } from "./01-customer-support.js";
import { interviewEvaluator } from "./02-interview-evaluator.js";
import { careerResearch } from "./03-career-research.js";
import { universityHelpdesk, getUniversityInformation } from "./04-university-helpdesk.js";
import {
  expenseAssistant, getTotalExpenses, getCategoryExpenses, getExpenseBreakdown, getBudgetStatus,
} from "./05-expense-assistant.js";
import { shoppingAdvisor, searchProduct, filterProducts, checkStock } from "./06-shopping-advisor.js";
import { scenarios } from "./cases.js";

const stub = async (...args) => {
  const input = args.at(-1);
  if (input.complaint === "Provider fails" || input.targetRole === "Search fails") {
    throw new Error("Simulated provider outage");
  }
  return input.prompt === "Empty provider answer" ? "   " : "Decoupled test response";
};

const app = createApp([
  customerSupport(stub), interviewEvaluator(stub), careerResearch(stub),
  universityHelpdesk(stub), expenseAssistant(stub), shoppingAdvisor(stub),
]);

// Drive Express with native HTTP messages over an in-memory stream.
async function post(path, input) {
  const bytes = Buffer.from(JSON.stringify(input));
  const chunks = [];
  const socket = new Duplex({
    autoDestroy: false,
    read() {},
    write(chunk, _encoding, done) {
      chunks.push(chunk);
      done();
    },
  });
  const request = new IncomingMessage(socket);
  request.method = "POST";
  request.complete = true;
  request.url = path;
  request.headers = { "content-type": "application/json", "content-length": String(bytes.length) };
  request.push(bytes);
  request.push(null);

  const response = new ServerResponse(request);
  response.assignSocket(socket);
  await new Promise((resolve, reject) => {
    response.once("finish", resolve);
    response.once("error", reject);
    app(request, response);
  });
  const raw = Buffer.concat(chunks).toString();
  socket.destroy();
  return { status: response.statusCode, body: JSON.parse(raw.slice(raw.indexOf("\r\n\r\n") + 4)) };
}

for (const [path, cases] of scenarios) {
  for (const [name, input, expected] of cases) {
    test(`${path} — ${name} (HTTP contract with stub provider)`, async () => {
      const { status, body } = await post(path, input);
      assert.equal(status, typeof expected === "number" ? expected : 200);
      assert.deepEqual(body, status === 200
        ? { response: "Decoupled test response" }
        : { error: "Invalid request fields." });
    });
  }
}

test("Reject unsupported tone, invalid skills arrays and blank prompts", async () => {
  assert.equal((await post("/support/reply", { customerName: "Sample", complaint: "Late", tone: "urgent" })).status, 400);
  assert.equal((await post("/career/analyze", { targetRole: "AI", experienceLevel: "Fresher", location: "India", currentSkills: [42] })).status, 400);
  assert.equal((await post("/helpdesk/chat", { prompt: " " })).status, 400);
});

test("Return generic 502 for failed model, failed search and empty answer", async () => {
  const expected = { status: 502, body: { error: "The AI service could not complete the request." } };
  assert.deepEqual(await post("/support/reply", { customerName: "Sample", complaint: "Provider fails", tone: "friendly" }), expected);
  assert.deepEqual(await post("/career/analyze", { targetRole: "Search fails", currentSkills: [], experienceLevel: "Fresher", location: "India" }), expected);
  assert.deepEqual(await post("/shopping/chat", { prompt: "Empty provider answer" }), expected);
});

test("Normalize known university topics and report unknown policies", () => {
  assert.match(getUniversityInformation({ topic: " Library " }).information, /10 PM/);
  for (const topic of ["attendance", "examination", "fees", "assignments", "scholarship"]) {
    assert.equal(getUniversityInformation({ topic }).found, true);
  }
  assert.equal(getUniversityInformation({ topic: "hostel Wi-Fi" }).found, false);
});

test("Calculate the reference expense totals, categories and shortfalls", () => {
  assert.equal(getTotalExpenses().total, 13500);
  assert.deepEqual(getExpenseBreakdown().categories, { food: 2200, travel: 1800, shopping: 5500, entertainment: 2200, utilities: 1800 });
  assert.deepEqual(getExpenseBreakdown().highest, { category: "shopping", amount: 5500 });
  assert.equal(getCategoryExpenses({ category: " Food " }).amount, 2200);
  assert.equal(getCategoryExpenses({ category: "rent" }).found, false);
  assert.equal(getBudgetStatus().remaining, 6500);
  assert.equal(getBudgetStatus({ proposedAmount: 8000 }).shortfall, 1500);
  assert.equal(getBudgetStatus({ proposedAmount: 6500 }).affordable, true);
});

test("Filter catalogue by inclusive budget and RAM while retaining stock metadata", () => {
  assert.equal(searchProduct({ productName: " macbook   air " }).product.price, 90000);
  assert.equal(searchProduct({ productName: "unknown" }).found, false);
  assert.equal(checkStock({ productName: "Dell Inspiron" }).available, false);
  assert.equal(filterProducts({ category: "laptops", maxPrice: 60000 }).products.length, 3);
  assert.deepEqual(filterProducts({ category: "laptop", maxPrice: 60000, minRamGB: 16 }).products.map(({ name, stock }) => [name, stock]), [
    ["ASUS Vivobook", 5], ["Dell Inspiron", 0],
  ]);
  assert.equal(filterProducts({ category: "accessory", minRamGB: 16 }).products.length, 0);
});
