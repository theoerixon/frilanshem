import { useState } from "react";
import { AlertTriangle, Loader2, MessageSquare } from "lucide-react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const FEEDBACK_OPTIONS = [
  "Jag får inte tillräckligt med uppdrag",
  "Det är för dyrt",
  "Jag använder en annan plattform",
  "Funktionerna uppfyller inte mina behov",
  "Tillfällig paus – jag kommer tillbaka",
  "Annat",
];

interface CancelSubscriptionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => Promise<void>;
  endDate?: string | null;
}

const CancelSubscriptionDialog = ({ open, onOpenChange, onConfirm, endDate }: CancelSubscriptionDialogProps) => {
  const [step, setStep] = useState<"confirm" | "feedback">("confirm");
  const [selectedReasons, setSelectedReasons] = useState<string[]>([]);
  const [feedbackText, setFeedbackText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleConfirmCancel = () => {
    setStep("feedback");
  };

  const handleSubmitFeedback = async () => {
    setIsSubmitting(true);
    try {
      // Send feedback
      await supabase.functions.invoke("send-cancellation-feedback", {
        body: { feedback: selectedReasons, feedbackText },
      });

      // Proceed with cancellation via Stripe portal
      await onConfirm();
      toast.success("Ditt abonnemang kommer att avslutas vid slutet av perioden.");
    } catch {
      toast.error("Något gick fel. Försök igen.");
    } finally {
      setIsSubmitting(false);
      resetDialog();
    }
  };

  const handleSkipFeedback = async () => {
    setIsSubmitting(true);
    try {
      await onConfirm();
      toast.success("Ditt abonnemang kommer att avslutas vid slutet av perioden.");
    } catch {
      toast.error("Något gick fel. Försök igen.");
    } finally {
      setIsSubmitting(false);
      resetDialog();
    }
  };

  const resetDialog = () => {
    setStep("confirm");
    setSelectedReasons([]);
    setFeedbackText("");
    onOpenChange(false);
  };

  const toggleReason = (reason: string) => {
    setSelectedReasons((prev) =>
      prev.includes(reason) ? prev.filter((r) => r !== reason) : [...prev, reason]
    );
  };

  return (
    <AlertDialog open={open} onOpenChange={(v) => { if (!v) resetDialog(); else onOpenChange(v); }}>
      <AlertDialogContent className="bg-[#0F0F10] border-white/15 max-w-md max-h-[100dvh] overflow-y-auto">
        {step === "confirm" ? (
          <>
            <AlertDialogHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-red-400" />
                </div>
                <AlertDialogTitle className="text-[#F5F5F7]">
                  Säga upp abonnemang?
                </AlertDialogTitle>
              </div>
              <AlertDialogDescription className="text-[#A1A1A6] text-sm leading-relaxed">
                Du behåller full tillgång till alla funktioner{endDate ? ` fram till ${endDate}` : " fram till slutet av din nuvarande betalningsperiod"}. Inga fler debiteringar görs efter det.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="mt-4">
              <AlertDialogCancel className="border-[#2A2A2E] text-[#A1A1A6] hover:bg-[#2A2A2E] hover:text-[#F5F5F7]">
                Nej, behåll mitt abonnemang
              </AlertDialogCancel>
              <Button
                onClick={handleConfirmCancel}
                variant="destructive"
                className="bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30"
              >
                Ja, jag vill avsluta
              </Button>
            </AlertDialogFooter>
          </>
        ) : (
          <>
            <AlertDialogHeader className="items-center text-center sm:text-center">
              <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center mb-2">
                <MessageSquare className="w-5 h-5 text-black" />
              </div>
              <AlertDialogTitle className="text-white text-xl">
                Hjälp oss bli bättre
              </AlertDialogTitle>
              <AlertDialogDescription className="text-white/70 text-sm leading-relaxed text-center">
                Varför väljer du att avsluta? Välj ett eller flera alternativ.
              </AlertDialogDescription>
            </AlertDialogHeader>

            <div className="space-y-2 my-3">
              {FEEDBACK_OPTIONS.map((reason) => {
                const active = selectedReasons.includes(reason);
                return (
                  <label
                    key={reason}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl border cursor-pointer transition-colors ${
                      active ? "bg-white border-white" : "bg-black border-white/20 hover:border-white/50"
                    }`}
                  >
                    <Checkbox
                      checked={active}
                      onCheckedChange={() => toggleReason(reason)}
                      className={active ? "border-black bg-black text-white data-[state=checked]:bg-black data-[state=checked]:text-white" : "border-white/60"}
                    />
                    <span className={`text-[15px] font-medium ${active ? "text-black" : "text-white"}`}>{reason}</span>
                  </label>
                );
              })}
            </div>

            <Textarea
              value={feedbackText}
              onChange={(e) => setFeedbackText(e.target.value)}
              placeholder="Övrig feedback (valfritt)"
              className="min-h-[80px] bg-black border-white/20 text-white placeholder:text-white/50 focus-visible:border-white resize-none rounded-xl"
              maxLength={500}
            />

            <AlertDialogFooter className="mt-3 flex-col sm:flex-col gap-2 sm:space-x-0">
              <Button
                onClick={handleSubmitFeedback}
                disabled={isSubmitting}
                className="w-full h-12 rounded-full bg-white text-black font-semibold hover:bg-white/90"
              >
                {isSubmitting ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Skickar...</>
                ) : (
                  "Skicka & avsluta"
                )}
              </Button>
              <Button
                variant="ghost"
                onClick={handleSkipFeedback}
                disabled={isSubmitting}
                className="w-full text-white/70 hover:text-white hover:bg-white/10 rounded-full"
              >
                Hoppa över
              </Button>
            </AlertDialogFooter>
          </>
        )}
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default CancelSubscriptionDialog;
