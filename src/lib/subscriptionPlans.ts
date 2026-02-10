// Stripe product and price IDs for subscription plans
export const SUBSCRIPTION_PLANS = {
  bas: {
    id: "bas",
    name: "Standard",
    price: 99,
    priceId: "price_1Suiu1GTPyPoFjJBjlox4Dam",
    productId: "prod_TsTrtu0z6HcHjg",
    monthlyLimit: 3,
    features: [
      "Tillgång till uppdrag-dashboard",
      "Max 3 godkända uppdrag per månad",
      "Direktkommunikation med kunder",
      "Faktureringshjälp",
    ],
  },
  premium: {
    id: "premium",
    name: "Premium",
    price: 249,
    priceId: "price_1SuiuAGTPyPoFjJBXKEZ1f3G",
    productId: "prod_TsTrfo3exPZuxi",
    monthlyLimit: -1, // Unlimited
    features: [
      "Obegränsat antal uppdrag per månad",
      "Tillgång till gemenskapschatten",
      "Prioriterad support",
      "Direktkommunikation med kunder",
      "Faktureringshjälp",
    ],
  },
} as const;

export type SubscriptionPlanId = keyof typeof SUBSCRIPTION_PLANS;
export type SubscriptionPlan = (typeof SUBSCRIPTION_PLANS)[SubscriptionPlanId];
