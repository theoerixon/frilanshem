import { loadStripe, type Stripe } from "@stripe/stripe-js";

// Publik (publishable) Stripe-nyckel – säker att ligga i klientkoden.
export const STRIPE_PUBLISHABLE_KEY = "pk_live_51Stp5pGzrFFVywTF3UsNFaxOg4DN5EtjZGEl3drCsP8glIg2i3XeLWfMfFTRWShEZcUrbxbt5qyKIH1XMZU2AcPg00xRb0Vngd";

let stripePromise: Promise<Stripe | null> | null = null;

/** Returnerar Stripe-instansen, eller null om ingen publik nyckel är satt. */
export function getStripe(): Promise<Stripe | null> | null {
  if (!STRIPE_PUBLISHABLE_KEY) return null;
  if (!stripePromise) stripePromise = loadStripe(STRIPE_PUBLISHABLE_KEY);
  return stripePromise;
}

export const hasEmbeddedCheckout = () => Boolean(STRIPE_PUBLISHABLE_KEY);
