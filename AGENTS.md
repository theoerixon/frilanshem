# Project architecture

- All server-generated email shells must use `supabase/functions/_shared/premium-email.ts`; this keeps Frilanshem branding and email-client compatibility consistent.
- Authentication email templates must compose `supabase/functions/_shared/email-templates/branded-layout.tsx`; this keeps account emails localized and visually aligned.