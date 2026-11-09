/// <reference types="node" />
import { test } from "node:test";
import { strict as assert } from "node:assert";
import { hasAuthLinkError } from "./authLinkError";

test("recognizes expired verification links in fragments and queries", () => {
  assert.equal(hasAuthLinkError("", "#error=access_denied&error_code=otp_expired"), true);
  assert.equal(hasAuthLinkError("?error_code=otp_expired", ""), true);
});

test("does not treat valid signup or recovery links as failures", () => {
  assert.equal(hasAuthLinkError("?mode=signup", ""), false);
  assert.equal(hasAuthLinkError("?mode=recovery", "#type=recovery"), false);
});