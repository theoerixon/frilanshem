import { test } from "node:test";
import { strict as assert } from "node:assert";
import { authErrorMessage } from "./authErrorMessage";

test("Auth email limit is recognized by provider code even without its message", () => {
  assert.notEqual(authErrorMessage({ code: "over_email_send_rate_limit", message: "unknown" }, "fallback"), "fallback");
});
test("The observed signup email rate-limit message is recognized", () => {
  assert.equal(authErrorMessage({ message: "email rate limit exceeded", status: 429 }, "fallback"), authErrorMessage({ code: "over_email_send_rate_limit", message: "unknown" }, "fallback"));
});
test("Unknown provider details are not exposed to the user", () => {
  assert.equal(authErrorMessage({ message: "internal database secret detail" }, "fallback"), "fallback");
});