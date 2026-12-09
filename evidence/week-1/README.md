# Week 1 live verification

The six endpoints were tested on 9 December 2026. All 37 live smoke checks passed across the runs and targeted retries documented below. All 42 local tests also passed. Screenshots show the actual HTTP response bodies and statuses from the live runs. HTTP 400 is expected for the invalid-input cases.

| Assignment | Verification model | Checks passed | Screenshot |
| --- | --- | --- | --- |
| Customer support | `gemini-4-hydrogen` | 6/6 | [Responses](week-1-support.jpg) |
| Interview evaluator | `gemini-4-hydrogen` | 6/6 | [Responses](week-1-interview.jpg) |
| Career research | `gemini-3.5-flash-lite` | 5/5 | [Responses](week-1-career.jpg) |
| University helpdesk | `gemini-3.5-flash-lite` | 6/6 | [Responses](week-1-helpdesk.jpg) |
| Expense assistant | `gemini-3.1-flash-lite` | 7/7 | [Responses](week-1-expenses.jpg) |
| Shopping advisor | `gemini-3.1-flash-lite` | 7/7 | [Responses](week-1-shopping.jpg) |

[Tool execution screenshot](week-1-tools.jpg) · [Server logs](tool-execution.log)

Gemini Hydrogen returned free-tier minute and daily quota errors during the initial run. The remaining checks used temporary Flash-Lite model overrides. The tool logs include initial failures and subsequent retries. The interview screenshot reflects the corrected score matcher applied to the original API response. Career and shopping screenshots incorporate targeted reruns after citation handling was updated.

The live assertions check the HTTP contract and expected response content. Market claims and prices in generated answers depend on the retrieved sources and may change.
