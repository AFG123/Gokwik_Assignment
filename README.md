# Support classifier

## Install and run

1. Install Node.js 24, then open Command Prompt in the project folder.
2. Run `npm ci` to install dependencies.
3. Run `if not exist .env copy .env.example .env`. In `.env`, set `OPENAI_API_KEY` to your key and `OPENAI_MODEL` to a chat model your key can access.
4. Run `npm run build` to compile the app.
5. Run `npm start`. The server listens at `http://localhost:3000` by default.

## Sample request and response

In a second Command Prompt window, run:

```cmd
curl.exe -X POST http://localhost:3000/classify -H "Content-Type: application/json" -d "{\"message\":\"Where is my order #GK123?\"}"
```

Example response (HTTP 200):

```json
{
  "category": "ORDER_STATUS",
  "confidence": 0.95,
  "order_id": "GK123",
  "needs_human": false,
  "reason": "The customer is asking about the delivery status of an existing order."
}
```

## Run the tests

Run `npm test` from the project folder. The tests use a mock OpenAI client and run without an API key.
