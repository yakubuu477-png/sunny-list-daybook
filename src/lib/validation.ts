import { z } from "zod";

export const LIST_NAME_MAX = 100;
export const TASK_DESCRIPTION_MAX = 500;
export const PASSWORD_MIN = 8;

export const listNameSchema = z
  .string()
  .trim()
  .min(1, "Give your list a name.")
  .max(LIST_NAME_MAX, `List names can be at most ${LIST_NAME_MAX} characters.`);

export const taskDescriptionSchema = z
  .string()
  .trim()
  .min(1, "Describe the task first.")
  .max(TASK_DESCRIPTION_MAX, `Tasks can be at most ${TASK_DESCRIPTION_MAX} characters.`);

export const credentialsSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Enter your email address.")
    .max(255, "That email address is too long.")
    .email("Enter a valid email address."),
  password: z
    .string()
    .min(PASSWORD_MIN, `Use at least ${PASSWORD_MIN} characters for your password.`)
    .max(72, "Passwords can be at most 72 characters."),
});

/** Signing in only needs both fields filled; password rules apply when an account is created. */
export const signInSchema = z.object({
  email: credentialsSchema.shape.email,
  password: z
    .string()
    .min(1, "Enter your password.")
    .max(72, "Passwords can be at most 72 characters."),
});

/** First validation message of a failed parse, for showing next to a field. */
export function firstIssue(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Please check what you entered.";
}

/** Turns sign-in and sign-up failures into messages a person can act on. */
export function authErrorMessage(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "Incorrect email or password.";
  if (m.includes("email not confirmed"))
    return "Please confirm your email first — check your inbox for the confirmation link.";
  if (m.includes("already registered") || m.includes("already been registered"))
    return "An account with this email already exists. Try signing in instead.";
  if (m.includes("rate limit") || m.includes("too many"))
    return "Too many attempts. Please wait a moment and try again.";
  if (m.includes("password")) return message;
  if (m.includes("failed to fetch") || m.includes("network"))
    return "We couldn't reach the server. Check your connection and try again.";
  return "Something went wrong. Please try again.";
}
