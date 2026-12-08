# AI Engineering Week 1

Six JavaScript and Express applications for the [Week 1 assignment briefs](https://github.com/mrinal1224/L-D-AI-Engineering-2028-A/blob/main/assignments/week-1/README.md). One local Express server hosts six independent assignment modules.

## Setup

Use Node.js 22 or newer. Install dependencies, then copy the environment template.

```sh
npm install
cp .env.example .env
```

Set `GEMINI_API_KEY` and `GEMINI_MODEL` to the Gemini credential and model available in your account. Set `TAVILY_API_KEY` for career research and shopping. Keep credentials in the local `.env`. Start the server with `npm start`. The default address is `http://127.0.0.1:3000`.

## Endpoints

Send each request as JSON with `Content-Type: application/json`.

| Assignment | POST endpoint | JSON request | Implementation |
| --- | --- | --- | --- |
| Customer support | `/support/reply` | `{"customerName":"Sample Customer","complaint":"My order arrived damaged.","tone":"apologetic"}` | Native Gemini SDK and four company policies. Tones are professional, friendly, and apologetic. |
| Interview evaluator | `/interview/evaluate` | `{"topic":"JavaScript","difficulty":"beginner","question":"What is a closure?","candidateAnswer":"A function retaining its lexical environment."}` | LangChain invoke with score, verdict, strengths, gaps, improved answer, and follow-up. |
| Career research | `/career/analyze` | `{"targetRole":"Backend Developer","currentSkills":["Node.js"],"experienceLevel":"Fresher","location":"India"}` | Tavily research, cited market evidence, skills comparison, four-week roadmap, and projects. An empty skills array is valid. |
| University helpdesk | `/helpdesk/chat` | `{"prompt":"When are exams and fees due?"}` | Custom fictional policy lookup with support for multiple topics. |
| Expense assistant | `/expenses/chat` | `{"prompt":"Can I spend another INR 8,000?"}` | Four deterministic tools for spending, categories, breakdown, and budget. |
| Shopping advisor | `/shopping/chat` | `{"prompt":"Recommend an in-stock 16GB laptop costing at most INR 60,000."}` | Three fictional catalogue tools plus Tavily for explicit market research. |

Success returns HTTP 200 with one `response` string. Invalid input returns HTTP 400. Provider errors, empty answers and unverifiable required search outputs return HTTP 502. A request body over 32 KB returns HTTP 413. Tool traces go to the server terminal.

## Verification

- Run `npm test` for HTTP contract checks with a stub provider and deterministic business-logic checks.
- With the server running and provider credentials configured, run `npm run test:live`. It sends the example requests in `cases.js` and prints the HTTP status plus response for each. Its regular expressions are smoke checks. Review the complete answers for factual grounding, source relevance, appropriate tone, and uncertainty.
- For search failure, restart with an invalid Tavily key and send a valid career query. Expect a clear disclosure or HTTP 502.
- For submission evidence, capture each assignment's actual live responses and the server's tool-execution logs. Store, university and expense data are fictional. Use fictional request inputs and keep provider credentials out of captures and commits.
