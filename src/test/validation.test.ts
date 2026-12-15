import { describe, expect, it } from "vitest";

import {
  authErrorMessage,
  credentialsSchema,
  listNameSchema,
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
    expect(credentialsSchema.safeParse({ email: "a@b.co", password: "short" }).success).toBe(
      false,
    );
  });

  it("explains wrong credentials plainly", () => {
    expect(authErrorMessage("Invalid login credentials")).toBe("Incorrect email or password.");
  });
});
