import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

type OAuthAuthClient = { name?: string | null };
type OAuthAuthDetails = {
  client?: OAuthAuthClient | null;
  redirect_url?: string | null;
  redirect_to?: string | null;
};
type OAuthResult = { data: OAuthAuthDetails | null; error: { message: string } | null };
type OAuthNamespace = {
  getAuthorizationDetails: (id: string) => Promise<OAuthResult>;
  approveAuthorization: (id: string) => Promise<OAuthResult>;
  denyAuthorization: (id: string) => Promise<OAuthResult>;
};

const oauth = (supabase.auth as unknown as { oauth: OAuthNamespace }).oauth;

export default function OAuthConsent() {
  const [params] = useSearchParams();
  const authorizationId = params.get("authorization_id") ?? "";
  const [details, setDetails] = useState<OAuthAuthDetails | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      if (!authorizationId) {
        setError("Saknar authorization_id");
        return;
      }
      const { data: sess } = await supabase.auth.getSession();
      if (!sess.session) {
        const next = window.location.pathname + window.location.search;
        window.location.href = "/frilansare/logga-in?next=" + encodeURIComponent(next);
        return;
      }
      const { data, error } = await oauth.getAuthorizationDetails(authorizationId);
      if (!active) return;
      if (error) {
        setError(error.message);
        return;
      }
      const immediate = data?.redirect_url ?? data?.redirect_to;
      if (immediate && !data?.client) {
        window.location.href = immediate;
        return;
      }
      setDetails(data);
    })();
    return () => {
      active = false;
    };
  }, [authorizationId]);

  async function decide(approve: boolean) {
    setBusy(true);
    const { data, error } = approve
      ? await oauth.approveAuthorization(authorizationId)
      : await oauth.denyAuthorization(authorizationId);
    if (error) {
      setBusy(false);
      setError(error.message);
      return;
    }
    const target = data?.redirect_url ?? data?.redirect_to;
    if (!target) {
      setBusy(false);
      setError("Auktoriseringsservern returnerade ingen omdirigering.");
      return;
    }
    window.location.href = target;
  }

  const clientName = details?.client?.name ?? "appen";

  return (
    <main className="min-h-[100dvh] flex items-center justify-center px-6 py-16 bg-[#0F0F10]">
      <div className="w-full max-w-md rounded-3xl border border-[#2A2A2E] bg-[#1C1C1E] p-8 shadow-2xl">
        {error ? (
          <>
            <h1 className="text-xl font-semibold text-[#F5F5F7]">Något gick fel</h1>
            <p className="mt-3 text-sm text-[#A1A1A6]">{error}</p>
          </>
        ) : !details ? (
          <p className="text-sm text-[#A1A1A6]">Laddar…</p>
        ) : (
          <>
            <h1 className="text-xl font-semibold text-[#F5F5F7]">
              Anslut {clientName} till ditt Frilanshem-konto
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#A1A1A6]">
              {clientName} får läsa uppdrag och din profil som dig. Du kan när som helst ta bort
              anslutningen i den anslutna appen.
            </p>
            <div className="mt-8 flex flex-col gap-3">
              <button
                disabled={busy}
                onClick={() => decide(true)}
                className="w-full rounded-full bg-[#F5F5F7] py-3 text-sm font-semibold text-[#0F0F10] transition hover:opacity-90 disabled:opacity-50"
              >
                Godkänn
              </button>
              <button
                disabled={busy}
                onClick={() => decide(false)}
                className="w-full rounded-full border border-[#2A2A2E] py-3 text-sm font-medium text-[#A1A1A6] transition hover:text-[#F5F5F7] disabled:opacity-50"
              >
                Neka
              </button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
