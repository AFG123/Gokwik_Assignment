import express from "express";
import { classifyRouter } from "./routes/classify.js";
import { errorHandler } from "./middleware/errorHandler.js";

export const app = express();
app.use(express.json());
app.use(classifyRouter);
app.use(errorHandler);
