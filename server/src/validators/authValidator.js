import { z } from "zod";

const emailSchema = z
  .string()
  .trim()
  .email("Enter a valid email address.")
  .max(254, "Email address is too long.")
  .transform((email) => email.toLowerCase());

const passwordSchema = z
  .string()
  .min(8, "Use at least 8 characters.")
  .max(72, "Password must be 72 characters or fewer.")
  .refine((password) => Buffer.byteLength(password, "utf8") <= 72, {
    message: "Password must be 72 bytes or fewer."
  })
  .refine((password) => /[a-z]/.test(password), {
    message: "Include at least one lowercase letter."
  })
  .refine((password) => /[A-Z]/.test(password), {
    message: "Include at least one uppercase letter."
  })
  .refine((password) => /\d/.test(password), {
    message: "Include at least one number."
  });

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your full name.").max(80, "Name must be 80 characters or fewer."),
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
    role: z.enum(["candidate", "recruiter"]),
    termsAccepted: z.literal(true, {
      error: "You must accept the terms to create an account."
    })
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match."
  });

export const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string()
    .min(1, "Enter your password.")
    .max(72, "Invalid email or password.")
    .refine((password) => Buffer.byteLength(password, "utf8") <= 72, {
      message: "Invalid email or password."
    })
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(80, "Name must be 80 characters or fewer.")
}).strict();
