import { z } from "zod";

/** Payload shape for POST /merchant/orders (matches server createOrderSchema). */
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
  /** Distance in km */
  estimatedDistance: z.number().positive().optional(),
  /** Duration in minutes */
  estimatedDuration: z.number().int().positive().optional(),
  /** ISO datetime string for merchant requested pickup */
  requestedPickupTime: z.string().datetime().optional(),
});

export type CreateOrderFormValues = z.infer<typeof createOrderFormSchema>;

/** UI coordinates until map picker is available. */
export const PLACEHOLDER_COORDINATES = {
  pickupLatitude: 0,
  pickupLongitude: 0,
  deliveryLatitude: 0,
  deliveryLongitude: 0,
} as const;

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
  requestedPickupTime: z.string().trim().min(1).optional(),
});

export type PostLoadFormValues = z.infer<typeof postLoadFormSchema>;

/** Maps Post Load UI fields → create-order API body. */
export function toCreateOrderPayload(
  values: PostLoadFormValues,
): CreateOrderFormValues {
  const specialInstructions = values.specialInstructions?.trim();
  const requestedPickupTime = values.requestedPickupTime?.trim();

  return {
    ...PLACEHOLDER_COORDINATES,
    pickupAddress: values.pickupLocation,
    deliveryAddress: values.dropoffLocation,
    merchantOfferedPrice: values.merchantOfferedPrice,
    orderDescription: values.description,
    specialInstructions: specialInstructions
      ? specialInstructions
      : undefined,
    estimatedDistance: values.estimatedDistance,
    // Form collects hours; API/DB store minutes.
    estimatedDuration: Math.round(values.estimatedDuration * 60),
    requestedPickupTime: requestedPickupTime
      ? new Date(requestedPickupTime).toISOString()
      : undefined,
  };
}

export const placeBidFormSchema = z.object({
  deliveryNotes: z.string().trim().max(500).optional(),
});

export type PlaceBidFormValues = z.infer<typeof placeBidFormSchema>;

export const courierPlaceBidFormSchema = z.object({
  bidAmount: z
    .number({ message: "Bid amount is required." })
    .positive("Bid amount must be greater than 0."),
  deliveryNotes: z.string().trim().max(500).optional(),
});

export type CourierPlaceBidFormValues = z.infer<typeof courierPlaceBidFormSchema>;

export const counterOfferFormSchema = z.object({
  merchantCounterPrice: z
    .number({ message: "Counter price is required." })
    .positive("Counter price must be greater than 0."),
});

export type CounterOfferFormValues = z.infer<typeof counterOfferFormSchema>;
