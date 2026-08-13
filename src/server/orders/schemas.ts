import { z } from "zod";

export const orderStatusSchema = z.enum([
  "pending",
  "accepted",
  "in_progress",
  "completed",
  "cancelled",
]);

export const createOrderSchema = z.object({
  pickupLatitude: z.coerce.number().min(-90).max(90),
  pickupLongitude: z.coerce.number().min(-180).max(180),
  deliveryLatitude: z.coerce.number().min(-90).max(90),
  deliveryLongitude: z.coerce.number().min(-180).max(180),
  pickupAddress: z.string().trim().max(255).optional(),
  deliveryAddress: z.string().trim().max(255).optional(),
  merchantOfferedPrice: z.coerce.number().positive(),
  orderDescription: z.string().trim().max(500).optional(),
  specialInstructions: z.string().trim().max(500).optional(),
  estimatedDistance: z.coerce.number().positive().optional(),
  estimatedDuration: z.coerce.number().int().positive().optional(),
});

export const placeBidSchema = z.object({
  proposedPrice: z.coerce.number().positive(),
  deliveryNotes: z.string().trim().max(500).optional(),
});

export const updateAssignmentStatusSchema = z.object({
  status: z.enum(["picked_up", "in_transit", "delivered"]),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type PlaceBidInput = z.infer<typeof placeBidSchema>;
export type UpdateAssignmentStatusInput = z.infer<
  typeof updateAssignmentStatusSchema
>;
