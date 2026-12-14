import { Router } from "express";
import { requestSchema } from "../schemas/classify.schema.js";

import { classifyMessage } from "../services/llm.service.js";

export const classifyRouter = Router();

classifyRouter.post("/classify", async (req, res) => {
  const result = requestSchema.safeParse(req.body);
  if (!result.success) {
    const message = result.error.issues[0].path[0] === "merchant_id"
      ? "merchant_id must be a string"
      : "message must be a string of 1-2000 characters after trimming";
    res.status(400).json({ error: { code: "INVALID_INPUT", message } });
    return;
  }

  const classification = await classifyMessage(result.data.message);
  res.json({
    ...classification,
    needs_human: classification.confidence < 0.6 || classification.category === "OTHER",
  });
});
