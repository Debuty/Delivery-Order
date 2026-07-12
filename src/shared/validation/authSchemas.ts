import { z } from "zod";

const phoneSchema = z.string().trim().min(8).max(20);

const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters.")
  .max(128)
  .regex(/\d/, "Password must include at least one number.");

export const registerSchema = z.object({
  fullName: z.string().trim().min(1).max(150),
  phoneNumber: phoneSchema,
  email: z.string().trim().email(),
  password: passwordSchema,
  userType: z.enum(["merchant", "driver"]),
});

export const registerFormSchema = registerSchema.extend({
  acceptTerms: z.literal(true, {
    message: "You must accept the terms to continue.",
  }),
});

export const loginSchema = z
  .object({
    phoneNumber: phoneSchema.optional(),
    email: z.string().trim().email().optional(),
    password: z.string().min(1).max(128),
  })
  .refine((data) => Boolean(data.phoneNumber ?? data.email), {
    message: "Either phoneNumber or email is required.",
    path: ["phoneNumber"],
  });

export const loginFormSchema = z
  .object({
    mode: z.enum(["phone", "email"]),
    phoneNumber: z.string(),
    email: z.string(),
    password: z.string().min(1).max(128),
  })
  .superRefine((data, ctx) => {
    if (data.mode === "phone") {
      const result = phoneSchema.safeParse(data.phoneNumber);
      if (!result.success) {
        for (const issue of result.error.issues) {
          ctx.addIssue({ ...issue, path: ["phoneNumber"] });
        }
      }
      return;
    }

    const result = z.string().trim().email().safeParse(data.email);
    if (!result.success) {
      for (const issue of result.error.issues) {
        ctx.addIssue({ ...issue, path: ["email"] });
      }
    }
  });

export type RegisterFormValues = z.input<typeof registerFormSchema>;
export type RegisterFormOutput = z.infer<typeof registerFormSchema>;
export type RegisterPayload = z.infer<typeof registerSchema>;
export type LoginFormValues = z.infer<typeof loginFormSchema>;
