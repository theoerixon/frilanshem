# Project architecture

- Signup and verification resend errors use the shared safe auth-error mapper so provider rate limits have recoverable explanations without exposing internal details.

- Acceptance notifications derive both recipients and contact details from stored assignment/profile data; only report successful dispatch when both sends succeed.

- Failed-payment emails link to the original Stripe-hosted invoice with a strict host allowlist; opening an email link must never initiate a charge or create another subscription.

- Assignment acceptance is serialized per freelancer and usage is incremented by database triggers in the same transaction; clients must never increment quotas separately.
- Subscription creation requires an owned, succeeded SetupIntent and uses its ID as the idempotency key; incomplete first invoices must be confirmed before success is shown.

- Mobile account forms use native autocomplete, accessible sibling consent controls, and first-error focus; avoid layout transforms during typing to preserve keyboard usability.

- Auth link failures are parsed through the shared client helper; never display raw provider error descriptions, and keep failed links recoverable through login and resend.

- Wallet payments (Apple Pay / Google Pay) must have every live origin registered as a Stripe payment-method domain; the site serves from the apex while www redirects to it, so registering only one host silently hides the wallet buttons.
- Account trial offers must use the shared non-consuming eligibility check and checkout's server response; plan names and card collection alone never indicate trial eligibility, while the existing claim RPC remains authoritative.

- All server-generated email shells must use `supabase/functions/_shared/premium-email.ts`; this keeps Frilanshem branding and email-client compatibility consistent.
- Authentication email templates must compose `supabase/functions/_shared/email-templates/branded-layout.tsx`; this keeps account emails localized and visually aligned.
- All outgoing email HTML must pass through the shared color-preservation helper, including rendered auth HTML; explicit surface and text fills reduce email-client color inversion.
- Email action links are normalized by the shared color-preservation helper with dark fills and Gmail-protected labels; repeated rendering must not retain stale light gradients or text fills.
- Gmail blend layers must carry inline screen/difference styles and must never receive frozen background gradients; their backgrounds need to invert with the text for contrast correction.
- Customer approvals and signatures require a server-validated, email-verified session; portal codes alone remain sufficient only for reading and messaging, never signing.
- Account confirmation and recovery use Cloud Auth single-use links; legacy short-code endpoints are retired to prevent privileged account takeover.
- Private avatars and conversation-scoped attachments use expiring Storage signed URLs; only the fixed public-logo endpoint serves a public branding image.
- Request confirmation requires a cryptographic submission receipt; privileged conversation and acceptance RPCs are callable only by server functions.
- Billing redirects use the shared exact-origin allowlist; caller-supplied destinations must not extend it.
- Assignment completion controls must not depend on conversation records; internal conversation references remain only for existing notification compatibility.
