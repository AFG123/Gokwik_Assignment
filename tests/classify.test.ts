import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { app } from "../src/app.js";
import { requestSchema } from "../src/schemas/classify.schema.js";

const { createCompletion } = vi.hoisted(() => ({ createCompletion: vi.fn() }));
vi.mock("openai", async (importOriginal) => {
  const original = await importOriginal<typeof import("openai")>();
  return { ...original, default: class {
    chat = { completions: { create: createCompletion } };
  } };
});

const sample = { category: "ORDER_STATUS", confidence: 0.9, order_id: "GK123", reason: "Customer asks about delivery." };
function completion(content: string) {
  return { choices: [{ finish_reason: "stop", message: { content } }] };
}

beforeEach(() => {
  vi.stubEnv("OPENAI_API_KEY", "test-placeholder");
  vi.stubEnv("OPENAI_MODEL", "test-model");
  createCompletion.mockReset().mockResolvedValue(completion(JSON.stringify(sample)));
});

describe("POST /classify input validation", () => {
  it.each([{}, { message: 10 }, { message: "   " }, { message: "x".repeat(2001) },
    { message: "hello", merchant_id: 7 }])("rejects invalid fields", async (body) => {
    const response = await request(app).post("/classify").send(body);
    expect(response.status).toBe(400);
    expect(createCompletion).not.toHaveBeenCalled();
    expect(response.body).toEqual({ error: { code: "INVALID_INPUT", message: expect.any(String) } });
  });

  it("returns a JSON error for malformed JSON", async () => {
    const response = await request(app).post("/classify").type("json").send("{");
    expect(response.status).toBe(400);
    expect(createCompletion).not.toHaveBeenCalled();
    expect(response.body.error.code).toBe("INVALID_INPUT");
  });

  it.each([1, 2000])("accepts and trims a %i-character message", async (length) => {
    const message = "x".repeat(length);
    const body = { message: " " + message + " ", merchant_id: "m_001" };
    expect(requestSchema.parse(body)).toEqual({ ...body, message });
    const response = await request(app).post("/classify").send(body);
    expect(response.status).toBe(200);
  });
});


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

describe("POST /classify response", () => {
  it.each([
    ["ORDER_STATUS", 0.59, true],
    ["ORDER_STATUS", 0.6, false],
    ["OTHER", 0.99, true],
  ])("applies the escalation rule for %s at %s", async (category, confidence, needs_human) => {
    const result = { ...sample, category, confidence };
    createCompletion.mockResolvedValue(completion(JSON.stringify(result)));
    const response = await request(app).post("/classify").send({ message: "Where is GK123?" });
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ ...result, needs_human });
    expect(createCompletion).toHaveBeenCalledTimes(1);
  });

  it.each([
    [502, "LLM_FAILURE", "Classification failed"],
    [504, "LLM_TIMEOUT", "Classification timed out"],
  ] as const)("returns a safe %i error after two attempts", async (status, code, message) => {
    if (status === 502) createCompletion.mockResolvedValue(completion("invalid JSON"));
    else createCompletion.mockRejectedValue(new APIConnectionTimeoutError({}));
    const response = await request(app).post("/classify").send({ message: "hello" });
    expect(response.status).toBe(status);
    expect(response.body).toEqual({ error: { code, message } });
    expect(createCompletion).toHaveBeenCalledTimes(2);
  });
});

