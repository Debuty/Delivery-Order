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

export const postLoadFormSchema = z.object({
  pickupLocation: z.string().trim().min(1, "Pickup location is required.").max(255),
  dropoffLocation: z.string().trim().min(1, "Dropoff location is required.").max(255),
  description: z.string().trim().min(1, "Description is required.").max(500),
  merchantOfferedPrice: z
    .number({ message: "Offered price is required." })
    .positive("Offered price must be greater than 0."),
  estimatedDistance: z
    .number({ message: "Estimated distance is required." })
    .positive("Estimated distance must be greater than 0."),
  estimatedDuration: z
    .number({ message: "Estimated duration is required." })
    .positive("Estimated duration must be greater than 0."),
  specialInstructions: z.string().trim().max(500).optional(),
});

export type PostLoadFormValues = z.infer<typeof postLoadFormSchema>;

export const placeBidFormSchema = z.object({
  deliveryNotes: z.string().trim().max(500).optional(),
});

export type PlaceBidFormValues = z.infer<typeof placeBidFormSchema>;

export const courierPlaceBidFormSchema = z.object({
  bidAmount: z
    .number({ message: "Bid amount is required." })
    .positive("Bid amount must be greater than 0."),
  eta: z.string().trim().min(1, "ETA is required."),
});

export type CourierPlaceBidFormValues = z.infer<typeof courierPlaceBidFormSchema>;
