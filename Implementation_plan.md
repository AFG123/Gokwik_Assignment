# Support classifier implementation plan

Target 40 minutes. Work through one milestone at a time. Check a box only after its verification passes. Use Docs/ and folderStrcture.txt as the project specification.

- [x] **1. Confirm the contract and bootstrap (5 min).** Contract confirmed from the PDF. OpenAI model comes from the assignment email at live-test time. Follow the specified src/ and tests/ layout. Separate the Express app from the listening server. Use TypeScript, Express, Zod, dotenv, one provider SDK, Vitest and Supertest. Ignore .env before adding credentials and put placeholders in .env.example. Verify dependency installation and type-check the app.
- [x] **2. Validate incoming requests (6 min).** Add POST /classify, a Zod request schema and a shared JSON error handler. Trim the message and accept 1–2,000 characters. Use HTTP 400 for invalid requests, which both error documents allow. Verify missing, non-string, blank and malformed inputs, plus lengths 1, 2,000 and 2,001 after trimming. Check invalid requests never call the provider.
- [x] **3. Implement the LLM service (10 min).** Request structured JSON. Validate the output with Zod against the confirmed fields, the seven exact categories in ImpBusinessRules.txt, confidence from 0 through 1 inclusive, and a string or null order ID. Set an explicit timeout and allow one retry on failure, including invalid output. Verify valid output, recovery on the second attempt, and a maximum of two attempts using a mocked provider.
- [x] **4. Complete the endpoint (7 min).** Compute needs_human in backend code from the confirmed rule. Return validated JSON with 200. Map exhausted provider failures and invalid output to 502 and exhausted timeouts to 504. Use the same JSON error shape as 400. Verify the response fields, each escalation condition and boundary, and each status through Supertest.
- [ ] **5. Verify delivery (12 min).** Run the full test suite and type-check. Document setup, environment variables, run/test commands and copyable Postman requests in README.md. In Postman, send a valid order-status message and a whitespace-only message. Check the live 200 response against the contract and the 400 error against the shared shape. Keep the live check pending until a local API key is available.

Throughout implementation, record actual AI-generated mistakes in NOTES.md as they occur, with the observed failure, correction and verification. Keep keys out of source, logs, tests and documentation.

## Confirmed assignment details

1. Use OpenAI with the model named in the assignment email. Accept optional string merchant_id alongside message.
2. Return category, confidence, order_id (null if absent), needs_human and a one-sentence reason. Set needs_human when confidence < 0.6 or category is OTHER. Test exactly 0.6 and high-confidence OTHER.
3. Use {"error":{"code":"...","message":"..."}} everywhere. Exclude prompts, stack traces and credentials. Run valid, invalid-input and invalid-model-output tests offline with npm test.
4. Keep README setup to five steps or fewer and include a curl request with its response. In NOTES.md capture 2–3 actual AI code issues and corrections as observed, time trade-offs, 3–5 scale bullets and 2–3 accuracy bullets.
5. Verify the submission ZIP excludes .env and node_modules. The submission email should explain the language choice and mention known limitations.
