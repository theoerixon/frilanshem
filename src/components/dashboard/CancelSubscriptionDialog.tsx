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
      <AlertDialogContent className="bg-[#1C1C1E] border-[#2A2A2E] max-w-md">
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
            <AlertDialogHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">
                  <MessageSquare className="w-5 h-5 text-[#F5F5F7]" />
                </div>
                <AlertDialogTitle className="text-[#F5F5F7]">
                  Hjälp oss bli bättre
                </AlertDialogTitle>
              </div>
              <AlertDialogDescription className="text-[#A1A1A6] text-sm leading-relaxed">
                Vi skulle uppskatta om du berättar varför du väljer att avsluta. Din feedback hjälper oss att förbättra plattformen.
              </AlertDialogDescription>
            </AlertDialogHeader>

            <div className="space-y-3 my-4">
              {FEEDBACK_OPTIONS.map((reason) => (
                <label
                  key={reason}
                  className="flex items-center gap-3 p-3 rounded-xl bg-[#2A2A2E]/50 border border-[#2A2A2E] hover:border-[#3A3A3E] cursor-pointer transition-colors"
                >
                  <Checkbox
                    checked={selectedReasons.includes(reason)}
                    onCheckedChange={() => toggleReason(reason)}
                    className="border-[#3A3A3E] data-[state=checked]:bg-white data-[state=checked]:text-black"
                  />
                  <span className="text-sm text-[#A1A1A6]">{reason}</span>
                </label>
              ))}
            </div>

            <Textarea
              value={feedbackText}
              onChange={(e) => setFeedbackText(e.target.value)}
              placeholder="Övrig feedback (valfritt)..."
              className="min-h-[80px] bg-[#2A2A2E]/50 border-[#2A2A2E] text-[#F5F5F7] placeholder:text-[#666] resize-none"
              maxLength={500}
            />

            <AlertDialogFooter className="mt-4">
              <Button
                variant="ghost"
                onClick={handleSkipFeedback}
                disabled={isSubmitting}
                className="text-[#A1A1A6] hover:text-[#F5F5F7] hover:bg-[#2A2A2E]"
              >
                Hoppa över
              </Button>
              <Button
                onClick={handleSubmitFeedback}
                disabled={isSubmitting}
                className="bg-white text-black hover:bg-white/90"
              >
                {isSubmitting ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Skickar...</>
                ) : (
                  "Skicka & avsluta"
                )}
              </Button>
            </AlertDialogFooter>
          </>
        )}
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default CancelSubscriptionDialog;
