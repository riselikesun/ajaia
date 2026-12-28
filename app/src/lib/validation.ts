import { z } from "zod";

const normalizedEmail = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: "Enter a valid email address" }));

export const loginSchema = z.object({
  email: normalizedEmail,
  password: z.string().min(1, { error: "Password is required" }),
});

export const signupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { error: "Name must be at least 2 characters" })
    .max(80, { error: "Name must be 80 characters or fewer" }),
  email: normalizedEmail,
  password: z
    .string()
    .min(6, { error: "Password must be at least 6 characters" })
    .max(128, { error: "Password must be 128 characters or fewer" }),
});

export const createDocSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, { error: "Title cannot be empty" })
    .max(120, { error: "Title must be 120 characters or fewer" })
    .optional(),
});

export const updateDocSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, { error: "Title cannot be empty" })
      .max(120, { error: "Title must be 120 characters or fewer" })
      .optional(),
    contentHtml: z
      .string()
      .max(500_000, { error: "Document content exceeds 500 KB limit" })
      .optional(),
  })
  .refine(
    (data) => data.title !== undefined || data.contentHtml !== undefined,
    { error: "Provide title or contentHtml to update" }
  );

export const shareDocSchema = z.object({
  email: normalizedEmail,
});

export function getValidationErrorMessage(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Invalid request input";
}
