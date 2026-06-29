import { z } from "zod";

export const createOrderFormSchema = z.object({
  pickupLatitude: z.number().min(-90).max(90),
  pickupLongitude: z.number().min(-180).max(180),
  deliveryLatitude: z.number().min(-90).max(90),
  deliveryLongitude: z.number().min(-180).max(180),
  pickupAddress: z.string().trim().max(255).optional(),
  deliveryAddress: z.string().trim().max(255).optional(),
  merchantOfferedPrice: z.number().positive(),
  orderDescription: z.string().trim().max(500).optional(),
  specialInstructions: z.string().trim().max(500).optional(),
});

export type CreateOrderFormValues = z.infer<typeof createOrderFormSchema>;

export const placeBidFormSchema = z.object({
  deliveryNotes: z.string().trim().max(500).optional(),
});

export type PlaceBidFormValues = z.infer<typeof placeBidFormSchema>;
