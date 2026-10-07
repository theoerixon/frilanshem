// Customer verification stays within this mounted portal.
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
// A token only lives in this mounted portal. It never establishes freelancer identity.
export function useCustomerVerification(code: string) {
  const [token, setToken] = useState<string | null>(null);
  const [challenge, setChallenge] = useState<string | null>(null);
  const [otp, setOtp] = useState("");
  const [busy, setBusy] = useState(false);
  const [visible, setVisible] = useState(false);
  const [expiresAt, setExpiresAt] = useState(0);
  useEffect(() => {
    setToken(null); setChallenge(null); setOtp(""); setVisible(false); setExpiresAt(0);
  }, [code]);
  const ensureVerified = async () => {
    if (token && Date.now() < expiresAt) return token;
    setBusy(true);
    try {
      const { data, error } = await supabase.functions.invoke("customer-email-verification", { body: { action: "send", code: code.trim().toUpperCase() } });
      if (error || !data?.challengeId) { toast.error("Kunde inte skicka verifieringsmejlet."); return null; }
      setChallenge(data.challengeId); setOtp(""); setVisible(true);
      return null;
    } finally { setBusy(false); }
  };
  const verify = async () => {
    setBusy(true);
    try {
      const { data, error } = await supabase.functions.invoke("customer-email-verification", { body: { action: "verify", code: code.trim().toUpperCase(), challengeId: challenge, otp } });
      if (error || !data?.verificationToken) { toast.error("Koden är felaktig, använd eller har gått ut."); return; }
      setToken(data.verificationToken); setExpiresAt(Date.now() + 55 * 60000); setVisible(false);
      toast.success("E-postadressen är verifierad. Du kan nu bekräfta ditt godkännande.");
    } finally { setBusy(false); }
  };
  const verificationDialog = <Dialog open={visible} onOpenChange={setVisible}><DialogContent className="bg-background text-foreground">
    <DialogHeader><DialogTitle>Bekräfta din e-postadress</DialogTitle></DialogHeader>
    <p className="text-muted-foreground">Ange den sexsiffriga koden vi skickat till uppdragets e-postadress.</p>
    <Input aria-label="Verifieringskod" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, ""))} />
    <Button disabled={busy || otp.length !== 6} onClick={verify}>{busy ? "Verifierar…" : "Verifiera"}</Button>
  </DialogContent></Dialog>;
  return { ensureVerified, verificationDialog };
}
