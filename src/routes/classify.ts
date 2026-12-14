import { Router } from "express";
import { requestSchema } from "../schemas/classify.schema.js";

export const classifyRouter = Router();

classifyRouter.post("/classify", (req, res) => {
  const result = requestSchema.safeParse(req.body);
  if (!result.success) {
    const message = result.error.issues[0].path[0] === "merchant_id"
      ? "merchant_id must be a string"
      : "message must be a string of 1-2000 characters after trimming";
    res.status(400).json({ error: { code: "INVALID_INPUT", message } });
    return;
  }

  // The classification service is added in the next milestone.
  res.status(501).json({ error: { code: "NOT_IMPLEMENTED", message: "Classification is not implemented yet" } });
});
