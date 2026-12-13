import { z } from "zod";

export const createListingSchema = z.object({
  materialTypeId: z.string().min(1, "Material type is required"),
  materialGradeId: z.string().optional(),
  facilityId: z.string().optional(),
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  mode: z.enum(["FIXED_PRICE", "NEGOTIABLE", "FREE", "PURPLE", "TEAL"]),
  quantity: z
    .number({ required_error: "Quantity is required" })
    .positive("Quantity must be positive"),
  unit: z.string().min(1, "Unit is required"),
  askingPrice: z.number().nonnegative().optional(),
  currency: z.string().optional(),
  expiresAt: z.string().optional(),
});

export type CreateListingInput = z.infer<typeof createListingSchema>;
