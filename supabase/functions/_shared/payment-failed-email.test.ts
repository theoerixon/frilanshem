import { test } from "node:test";
import { strict as assert } from "node:assert";
import { paymentRecoveryUrl } from "./payment-failed-email.ts";

test("Retry links open the original Stripe invoice rather than creating a subscription", () => {
  const invoice = "https://invoice.stripe.com/i/acct_example/test_example";
  assert.equal(paymentRecoveryUrl(invoice), invoice);
  const pay = "https://pay.stripe.com/invoice/acct_example/test_example";
  assert.equal(paymentRecoveryUrl(pay), pay);
});
test("Missing or untrusted payment links fall back to the signed-in account", () => {
  for (const url of [null, "javascript:alert(1)", "https://invoice.stripe.com.evil.example/i/test", "https://pay.stripe.com/other", "https://evil.example/"]) {
    assert.equal(paymentRecoveryUrl(url), "https://frilanshem.se/dashboard?tab=subscription");
  }
});