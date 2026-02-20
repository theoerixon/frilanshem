// Stripe product and price IDs for subscription plans
export const SUBSCRIPTION_PLANS = {
  bas: {
    id: "bas",
    name: "Standard",
    price: 99,
    priceId: "price_1Suiu1GTPyPoFjJBjlox4Dam",
    productId: "prod_TsTrtu0z6HcHjg",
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
    priceId: "price_1SzQLWGTPyPoFjJBTpxbpXJM",
    productId: "prod_TxL1jTOt0YOLo6",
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
    priceId: "price_1SuiuAGTPyPoFjJBXKEZ1f3G",
    productId: "prod_TsTrfo3exPZuxi",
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
