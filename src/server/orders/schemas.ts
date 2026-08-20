import { z } from "zod";

export const orderStatusSchema = z.enum([
  "pending",
  "assigned",
  "picked_up",
  "in_transit",
  "delivered",
  "early_canceled",
]);

export const assignmentStatusSchema = z.enum([
  "assigned",
  "picked_up",
  "in_transit",
  "delivered",
  "merchant_cancel",
  "driver_cancel",
]);

export const offerStatusSchema = z.enum([
  "pending",
  "countered",
  "accepted",
  "blocked",
  "withdrawn",
  "closed",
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
  requestedPickupTime: z.coerce.date().optional(),
});

export const placeBidSchema = z.object({
  proposedPrice: z.coerce.number().positive(),
  deliveryNotes: z.string().trim().max(500).optional(),
});

export const counterOfferSchema = z.object({
  merchantCounterPrice: z.coerce.number().positive(),
});

export const updateAssignmentStatusSchema = z.object({
  status: z.enum(["picked_up", "in_transit", "delivered"]),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type PlaceBidInput = z.infer<typeof placeBidSchema>;
export type CounterOfferInput = z.infer<typeof counterOfferSchema>;
export type UpdateAssignmentStatusInput = z.infer<
  typeof updateAssignmentStatusSchema
>;
