import { describe, expect, test } from "bun:test";
import { canOfferTrial } from "./trial-eligibility";

describe("one-time account trial", () => {
  test("a previously subscribed account cannot be offered another trial", () => {
    expect(canOfferTrial(true, true)).toBe(false);
  });
  test("a new freelancer account remains eligible", () => {
    expect(canOfferTrial(true, false)).toBe(true);
  });
  test("no freelancer account means no trial offer", () => {
    expect(canOfferTrial(false, false)).toBe(false);
  });
});