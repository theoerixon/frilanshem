import { describe, it, expect } from "vitest";
import { looksLikeServiceOffer } from "./offerDetection";

describe("looksLikeServiceOffer", () => {
  it("flags someone offering services", () => {
    expect(looksLikeServiceOffer("Hej, jag är en erfaren målare och erbjuder fasadmålning")).toBe(true);
    expect(looksLikeServiceOffer("Söker uppdrag inom webbutveckling")).toBe(true);
  });
  it("does not flag a real request", () => {
    expect(looksLikeServiceOffer("Jag behöver hjälp att måla om fasaden på vårt hus")).toBe(false);
  });
});
