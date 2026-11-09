import { test } from "node:test";
import { strict as assert } from "node:assert";
import { assignmentContacts } from "./assignment-contacts.ts";

test("Acceptance exchanges both parties' email and phone without mixing them", () => {
  const contacts = assignmentContacts(
    { company_name: "Kund AB", contact_person: "Anna", contact_email: "anna@example.com", contact_phone: "0701111111" },
    { full_name: "Erik", email: "erik@example.com", phone: "0702222222" },
  );
  assert.deepEqual(contacts.customer, { name: "Anna", email: "anna@example.com", phone: "0701111111" });
  assert.deepEqual(contacts.freelancer, { name: "Erik", email: "erik@example.com", phone: "0702222222" });
});
test("An absent freelancer phone leaves their real email available", () => {
  const contacts = assignmentContacts(
    { company_name: "Anna", contact_email: "anna@example.com", contact_phone: "0701111111" },
    { full_name: "Erik", email: "erik@example.com", phone: null },
  );
  assert.equal(contacts.freelancer.phone, null);
  assert.equal(contacts.freelancer.email, "erik@example.com");
  assert.equal(contacts.customer.name, "Anna");
});