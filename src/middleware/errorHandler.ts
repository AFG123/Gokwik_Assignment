import type { ErrorRequestHandler } from "express";

export const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }
  if (err.status >= 400 && err.status < 500) {
    res.status(400).json({ error: { code: "INVALID_INPUT", message: "Invalid request body" } });
    return;
  }
  res.status(500).json({ error: { code: "INTERNAL_ERROR", message: "Internal server error" } });
};
