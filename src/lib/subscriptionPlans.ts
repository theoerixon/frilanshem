// Stripe product and price IDs for subscription plans
export const SUBSCRIPTION_PLANS = {
  bas: {
    id: "bas",
    name: "Standard",
    price: 99,
    priceId: "price_1T0VTlGzrFFVywTFpMsWKPKk",
    productId: "prod_TySOrdOtI6mpGN",
    monthlyLimit: 3,
    trialDays: 30,
    features: [
      "30 dagars gratis provperiod",
      "Tillgång till uppdrag-dashboard",
      "Max 3 godkända uppdrag per månad",
      "Faktureringshjälp",
    ],
  },
  pro: {
    id: "pro",
    name: "Pro",
    price: 149,
    priceId: "price_1T0VUuGzrFFVywTFqJkYvJZ1",
    productId: "prod_TySPW7625PPM2Q",
    monthlyLimit: 5,
    trialDays: 30,
    features: [
      "30 dagars gratis provperiod",
      "Tillgång till uppdrag-dashboard",
      "Max 5 godkända uppdrag per månad",
      "Faktureringshjälp",
      "Prioriterad support",
    ],
  },
  premium: {
    id: "premium",
    name: "Premium",
    price: 249,
    priceId: "price_1T0VWhGzrFFVywTFggg2DC5M",
    productId: "prod_TySRYatqXgVa4E",
    monthlyLimit: -1, // Unlimited
    trialDays: 0,
    features: [
      "Obegränsat antal uppdrag per månad",
      "Prioriterad support",
      "Faktureringshjälp",
      "Dedikerad kontaktperson",
    ],
  },
} as const;

export type SubscriptionPlanId = keyof typeof SUBSCRIPTION_PLANS;
export type SubscriptionPlan = (typeof SUBSCRIPTION_PLANS)[SubscriptionPlanId];
