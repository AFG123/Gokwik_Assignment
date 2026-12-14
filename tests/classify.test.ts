import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../src/app.js";
import { requestSchema } from "../src/schemas/classify.schema.js";

describe("POST /classify input validation", () => {
  it.each([{}, { message: 10 }, { message: "   " }, { message: "x".repeat(2001) },
    { message: "hello", merchant_id: 7 }])("rejects invalid fields", async (body) => {
    const response = await request(app).post("/classify").send(body);
    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: { code: "INVALID_INPUT", message: expect.any(String) } });
  });

  it("returns a JSON error for malformed JSON", async () => {
    const response = await request(app).post("/classify").type("json").send("{");
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("INVALID_INPUT");
  });

  it.each([1, 2000])("accepts and trims a %i-character message", async (length) => {
    const message = "x".repeat(length);
    const body = { message: " " + message + " ", merchant_id: "m_001" };
    expect(requestSchema.parse(body)).toEqual({ ...body, message });
    const response = await request(app).post("/classify").send(body);
    expect(response.status).toBe(501);
  });
});

import { vi } from "vitest";
import { APIConnectionTimeoutError } from "openai";
import { classifyMessage } from "../src/services/llm.service.js";

describe("classification service", () => {
  const valid = { category: "ORDER_STATUS", confidence: 0.9, order_id: "GK123", reason: "Customer asks about delivery." };

  it("returns validated JSON and retries once after bad JSON", async () => {
    const requestModel = vi.fn().mockResolvedValueOnce("{").mockResolvedValueOnce(JSON.stringify(valid));
    await expect(classifyMessage("Where is GK123?", requestModel)).resolves.toEqual(valid);
    expect(requestModel).toHaveBeenCalledTimes(2);
  });

  it.each([{ category: "UNKNOWN" }, { confidence: 1.1 }, { order_id: 123 }, { reason: "" }])(
    "rejects invalid fields after two attempts", async (change) => {
      const requestModel = vi.fn().mockResolvedValue(JSON.stringify({ ...valid, ...change }));
      await expect(classifyMessage("hello", requestModel)).rejects.toMatchObject({ code: "LLM_FAILURE" });
      expect(requestModel).toHaveBeenCalledTimes(2);
    });

  it.each([
    [new APIConnectionTimeoutError({}), "LLM_TIMEOUT"],
    [new Error("provider unavailable"), "LLM_FAILURE"],
  ])("maps exhausted provider errors", async (error, code) => {
    const requestModel = vi.fn().mockRejectedValue(error);
    await expect(classifyMessage("hello", requestModel)).rejects.toMatchObject({ code });
    expect(requestModel).toHaveBeenCalledTimes(2);
  });
});
