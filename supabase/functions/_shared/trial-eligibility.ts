import type { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

// Mirror the existing claim RPC without consuming a trial spot.
export function canOfferTrial(hasProfile: boolean, hasSubscriptionHistory: boolean): boolean {
  return hasProfile && !hasSubscriptionHistory;
}

export async function getTrialEligibility(client: SupabaseClient, userId: string): Promise<boolean> {
  const { data: profile, error: profileError } = await client.from("freelancer_profiles")
    .select("id").eq("user_id", userId).maybeSingle();
  if (profileError) throw profileError;
  if (!profile) return false;
  const { data: history, error } = await client.from("freelancer_subscriptions")
    .select("id").eq("freelancer_id", profile.id).limit(1);
  if (error) throw error;
  return canOfferTrial(true, Boolean(history?.length));
}