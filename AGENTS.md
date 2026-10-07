# Project architecture

- All server-generated email shells must use `supabase/functions/_shared/premium-email.ts`; this keeps Frilanshem branding and email-client compatibility consistent.
- Authentication email templates must compose `supabase/functions/_shared/email-templates/branded-layout.tsx`; this keeps account emails localized and visually aligned.
- All outgoing email HTML must pass through the shared color-preservation helper, including rendered auth HTML; explicit surface and text fills reduce email-client color inversion.