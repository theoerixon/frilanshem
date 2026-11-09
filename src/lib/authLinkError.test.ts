import { test, expect } from "bun:test";
import { hasAuthLinkError } from "./authLinkError";

test("recognizes expired verification links in fragments and queries", () => {
  expect(hasAuthLinkError("", "#error=access_denied&error_code=otp_expired")).toBe(true);
  expect(hasAuthLinkError("?error_code=otp_expired", "")).toBe(true);
});

test("does not treat valid signup or recovery links as failures", () => {
  expect(hasAuthLinkError("?mode=signup", "")).toBe(false);
  expect(hasAuthLinkError("?mode=recovery", "#type=recovery")).toBe(false);
});