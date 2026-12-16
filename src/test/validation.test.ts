import { describe, expect, it } from "vitest";

import {
  authErrorMessage,
  credentialsSchema,
  listNameSchema,
  signInSchema,
  taskDescriptionSchema,
} from "@/lib/validation";

describe("list names", () => {
  it("rejects a blank name", () => {
    expect(listNameSchema.safeParse("   ").success).toBe(false);
  });

  it("trims and accepts a real name", () => {
    expect(listNameSchema.parse("  Groceries ")).toBe("Groceries");
  });

  it("rejects a name over 100 characters", () => {
    expect(listNameSchema.safeParse("a".repeat(101)).success).toBe(false);
  });
});

describe("task descriptions", () => {
  it("rejects a blank description", () => {
    expect(taskDescriptionSchema.safeParse("").success).toBe(false);
  });

  it("rejects a description over 500 characters", () => {
    expect(taskDescriptionSchema.safeParse("a".repeat(501)).success).toBe(false);
  });
});

describe("sign-in details", () => {
  it("rejects an invalid email", () => {
    expect(credentialsSchema.safeParse({ email: "nope", password: "longenough" }).success).toBe(
      false,
    );
  });

  it("rejects a password under 8 characters", () => {
    expect(credentialsSchema.safeParse({ email: "a@b.co", password: "short" }).success).toBe(false);
  });

  it("asks for both fields when signing in with nothing filled", () => {
    const result = signInSchema.safeParse({ email: "", password: "" });
    expect(result.success).toBe(false);
    // The form shows the first message for each field.
    const first = (field: string) =>
      result.error?.issues.find((issue) => issue.path[0] === field)?.message;
    expect(first("email")).toBe("Enter your email address.");
    expect(first("password")).toBe("Enter your password.");
  });

  it("lets an existing account sign in with a password shorter than the sign-up minimum", () => {
    expect(signInSchema.safeParse({ email: "a@b.co", password: "abc123" }).success).toBe(true);
  });

  it("explains wrong credentials plainly", () => {
    expect(authErrorMessage("Invalid login credentials")).toBe("Incorrect email or password.");
  });
});
