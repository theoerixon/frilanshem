import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Check, X, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

type State = { status: "loading" | "extended" | "expired" | "invalid" | "error"; title?: string };

const copy: Record<Exclude<State["status"], "loading">, { h: string; p: (t?: string) => string; ok: boolean }> = {
  extended: { h: "Uppdraget är förlängt", p: (t) => `${t ? `"${t}"` : "Ditt uppdrag"} är nu aktivt i ytterligare 30 dagar.`, ok: true },
  expired: { h: "Uppdraget har utgått", p: () => "Uppdraget har redan tagits bort. Du kan enkelt skapa ett nytt.", ok: false },
  invalid: { h: "Länken är inte giltig", p: () => "Länken har redan använts eller är ogiltig. Om du nyss förlängde är allt klart.", ok: false },
  error: { h: "Något gick fel", p: () => "Försök igen om en stund eller kontakta support@frilanshem.se.", ok: false },
};

export default function ExtendAssignment() {
  const [params] = useSearchParams();
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    const token = params.get("token");
    if (!token) return setState({ status: "invalid" });
    supabase.rpc("extend_assignment_by_token", { _token: token }).then(({ data, error }) => {
      if (error) return setState({ status: "error" });
      const d = data as { status: State["status"]; title?: string };
      setState({ status: d.status, title: d.title });
    });
  }, [params]);

  const c = state.status === "loading" ? null : copy[state.status];

  return (
    <main className="min-h-[100dvh] flex items-center justify-center bg-background px-5">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md rounded-3xl border border-border bg-card p-10 text-center"
      >
        {!c ? (
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-muted-foreground" />
        ) : (
          <>
            <div className={`mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full border ${c.ok ? "border-foreground/30 bg-foreground/10" : "border-border bg-muted"}`}>
              {c.ok ? <Check className="h-7 w-7 text-foreground" /> : <X className="h-7 w-7 text-muted-foreground" />}
            </div>
            <h1 className="mb-3 text-2xl font-bold text-foreground">{c.h}</h1>
            <p className="mb-8 text-[15px] font-medium leading-relaxed text-foreground/75">{c.p(state.title)}</p>
            <Link to="/" className="inline-block rounded-full bg-foreground px-7 py-3 text-sm font-bold text-background">
              Gå till Frilanshem
            </Link>
          </>
        )}
      </motion.div>
    </main>
  );
}
