import { z } from "zod";

export const requestSchema = z.object({
  message: z.string().trim().min(1).max(2000),
  merchant_id: z.string().optional(),
});

export const categories = [
  "ORDER_STATUS", "CANCELLATION", "RETURN_REFUND", "ADDRESS_CHANGE",
  "PAYMENT_ISSUE", "PRODUCT_QUERY", "OTHER",
] as const;

export const classificationSchema = z.strictObject({
  category: z.enum(categories),
  confidence: z.number().min(0).max(1),
  order_id: z.string().trim().min(1).nullable(),
  reason: z.string().trim().min(1),
});
