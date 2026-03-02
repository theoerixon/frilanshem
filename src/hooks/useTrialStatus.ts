import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

interface TrialStatus {
  used: number;
  limit: number;
  available: boolean;
  remaining: number;
  loading: boolean;
}

export function useTrialStatus() {
  const [status, setStatus] = useState<TrialStatus>({
    used: 0,
    limit: 500,
    available: true,
    remaining: 500,
    loading: true,
  });

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data, error } = await supabase.functions.invoke("trial-status");
        if (error) throw error;
        setStatus({ ...data, loading: false });
      } catch {
        setStatus((prev) => ({ ...prev, loading: false }));
      }
    };
    fetch();
    const interval = setInterval(fetch, 30000);
    return () => clearInterval(interval);
  }, []);

  return status;
}
