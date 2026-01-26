import { useState, useEffect } from "react";
import { CreditCard, Loader2, CheckCircle2, XCircle, AlertTriangle, Clock, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface PaymentStatus {
  exists: boolean;
  payment?: {
    id: string;
    status: string;
    gross_amount_sek: number;
    platform_fee_sek: number;
    net_amount_sek: number;
    paid_at: string | null;
    refunded_amount_sek: number;
    dispute_status: string | null;
  };
}

interface PaymentSectionProps {
  agreementId: string;
  conversationCode: string;
  finalAmount: number;
  isAgreementSigned: boolean;
  customerName: string;
}

const PaymentSection = ({
  agreementId,
  conversationCode,
  finalAmount,
  isAgreementSigned,
  customerName,
}: PaymentSectionProps) => {
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    fetchPaymentStatus();
  }, [agreementId, conversationCode]);

  const fetchPaymentStatus = async () => {
    try {
      const { data, error } = await supabase.functions.invoke("payment-status", {
        body: { agreementId, conversationCode },
      });

      if (error) {
        console.error("Payment status error:", error);
      } else {
        setPaymentStatus(data);
      }
    } catch (err) {
      console.error("Failed to fetch payment status:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePayment = async () => {
    if (!isAgreementSigned) {
      toast.error("Avtalet måste vara signerat av båda parter innan betalning");
      return;
    }

    setIsProcessing(true);
    try {
      const { data, error } = await supabase.functions.invoke("create-checkout-session", {
        body: { agreementId, conversationCode },
      });

      if (error || data?.error) {
        toast.error(data?.error || "Kunde inte starta betalning");
        return;
      }

      if (data?.url) {
        window.open(data.url, "_blank");
      }
    } catch (err) {
      console.error("Payment error:", err);
      toast.error("Något gick fel vid betalning");
    } finally {
      setIsProcessing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="p-4 bg-white/5 border border-white/10 rounded-lg">
        <div className="flex items-center justify-center gap-2 text-muted-foreground">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span className="text-sm">Laddar betalningsstatus...</span>
        </div>
      </div>
    );
  }

  // Payment completed
  if (paymentStatus?.payment?.status === "paid" || paymentStatus?.payment?.status === "sent_to_payroll" || paymentStatus?.payment?.status === "paid_out") {
    return (
      <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5 text-green-400" />
          </div>
          <div>
            <p className="font-medium text-green-400">Betalning genomförd</p>
            <p className="text-xs text-green-400/70">
              {paymentStatus.payment.paid_at
                ? `Betald ${new Date(paymentStatus.payment.paid_at).toLocaleDateString("sv-SE", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}`
                : "Betalning bekräftad"}
            </p>
          </div>
        </div>
        <div className="mt-3 pt-3 border-t border-green-500/20 text-sm">
          <div className="flex justify-between text-green-400/80">
            <span>Totalt betalt</span>
            <span className="font-medium">{paymentStatus.payment.gross_amount_sek.toLocaleString("sv-SE")} kr</span>
          </div>
        </div>
      </div>
    );
  }

  // Payment disputed
  if (paymentStatus?.payment?.status === "disputed") {
    return (
      <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-lg">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <p className="font-medium text-amber-400">Betalning under utredning</p>
            <p className="text-xs text-amber-400/70">
              En tvist har öppnats för denna betalning. Vi utreder ärendet.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Payment refunded
  if (paymentStatus?.payment?.status === "refunded") {
    return (
      <div className="p-4 bg-muted border border-border rounded-lg">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
            <RefreshCw className="w-5 h-5 text-muted-foreground" />
          </div>
          <div>
            <p className="font-medium">Betalning återbetald</p>
            <p className="text-xs text-muted-foreground">
              {paymentStatus.payment.refunded_amount_sek.toLocaleString("sv-SE")} kr har återbetalats
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Payment pending or failed
  if (paymentStatus?.payment?.status === "pending") {
    return (
      <div className="p-4 bg-white/5 border border-white/20 rounded-lg">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
            <Clock className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="font-medium">Betalning påbörjad</p>
            <p className="text-xs text-muted-foreground">Väntar på bekräftelse från betaltjänsten</p>
          </div>
        </div>
        <Button
          onClick={fetchPaymentStatus}
          variant="outline"
          size="sm"
          className="w-full border-white/30 hover:bg-white/10"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Uppdatera status
        </Button>
      </div>
    );
  }

  // No payment yet - show payment button
  if (!paymentStatus?.exists) {
    return (
      <div className="p-4 bg-white/5 border border-white/20 rounded-lg">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center">
            <CreditCard className="w-5 h-5 text-black" />
          </div>
          <div>
            <p className="font-medium">Slutför betalning</p>
            <p className="text-xs text-muted-foreground">
              Betala {finalAmount.toLocaleString("sv-SE")} kr för uppdraget
            </p>
          </div>
        </div>
        
        <div className="mb-4 p-3 bg-muted/50 rounded-lg text-sm text-muted-foreground">
          <p className="mb-1">
            <strong>Betalningsinformation:</strong>
          </p>
          <ul className="list-disc list-inside space-y-1 text-xs">
            <li>Säker betalning via Stripe</li>
            <li>Kort eller Klarna</li>
            <li>Kvitto skickas via e-post</li>
          </ul>
        </div>

        <Button
          onClick={handlePayment}
          disabled={isProcessing || !isAgreementSigned}
          className="w-full bg-white text-black hover:bg-white/95"
        >
          {isProcessing ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Förbereder betalning...
            </>
          ) : (
            <>
              <CreditCard className="w-4 h-4 mr-2" />
              Betala {finalAmount.toLocaleString("sv-SE")} kr
            </>
          )}
        </Button>

        {!isAgreementSigned && (
          <p className="text-xs text-amber-400 mt-2 text-center">
            Avtalet måste signeras av båda parter först
          </p>
        )}
      </div>
    );
  }

  // Failed payment - allow retry
  return (
    <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center">
          <XCircle className="w-5 h-5 text-red-400" />
        </div>
        <div>
          <p className="font-medium text-red-400">Betalning misslyckades</p>
          <p className="text-xs text-red-400/70">Försök igen eller kontakta support</p>
        </div>
      </div>
      <Button
        onClick={handlePayment}
        disabled={isProcessing}
        className="w-full bg-white text-black hover:bg-white/95"
      >
        {isProcessing ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <>
            <RefreshCw className="w-4 h-4 mr-2" />
            Försök igen
          </>
        )}
      </Button>
    </div>
  );
};

export default PaymentSection;
