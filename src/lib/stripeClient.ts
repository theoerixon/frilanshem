import { loadStripe, type Stripe } from "@stripe/stripe-js";

// Publik (publishable) Stripe-nyckel – säker att ligga i klientkoden.
export const STRIPE_PUBLISHABLE_KEY = "";

let stripePromise: Promise<Stripe | null> | null = null;

/** Returnerar Stripe-instansen, eller null om ingen publik nyckel är satt. */
export function getStripe(): Promise<Stripe | null> | null {
  if (!STRIPE_PUBLISHABLE_KEY) return null;
  if (!stripePromise) stripePromise = loadStripe(STRIPE_PUBLISHABLE_KEY);
  return stripePromise;
}

export const hasEmbeddedCheckout = () => Boolean(STRIPE_PUBLISHABLE_KEY);
