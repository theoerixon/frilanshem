import { motion } from "framer-motion";
import { CheckCircle2, Mail, Clock } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

interface ContactSuccessContentProps {
  email: string;
  onDone: () => void;
}

export const ContactSuccessContent = ({ email, onDone }: ContactSuccessContentProps) => (
  <div className="flex flex-col items-center text-center px-6 py-8 sm:py-10">
    <motion.div
      initial={{ scale: 0.5, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 300, damping: 20, delay: 0.1 }}
      className="w-16 h-16 sm:w-20 sm:h-20 bg-white/10 rounded-full flex items-center justify-center mb-5 shadow-[0_0_30px_rgba(255,255,255,0.12)]"
    >
      <CheckCircle2 className="w-8 h-8 sm:w-10 sm:h-10 text-[#F5F5F7]" />
    </motion.div>

    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }}>
      <h2 className="text-xl sm:text-2xl font-semibold text-[#F5F5F7] mb-2">Tack för ditt meddelande!</h2>
      <p className="text-sm sm:text-base text-[#A1A1A6] mb-6 max-w-sm mx-auto">
        Vi har tagit emot ditt ärende.
      </p>
    </motion.div>

    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.4 }}
      className="w-full max-w-sm space-y-2.5 mb-6"
    >
      <div className="flex items-start gap-3 bg-[#1C1C1E] border border-white/[0.06] rounded-xl p-3.5 text-left">
        <Mail className="w-5 h-5 text-[#F5F5F7] mt-0.5 shrink-0" />
        <div className="min-w-0">
          <p className="font-medium text-sm text-[#F5F5F7]">Bekräftelse skickad</p>
          <p className="text-sm text-[#A1A1A6] break-words">En bekräftelse har skickats till {email}</p>
        </div>
      </div>
      <div className="flex items-start gap-3 bg-[#1C1C1E] border border-white/[0.06] rounded-xl p-3.5 text-left">
        <Clock className="w-5 h-5 text-[#F5F5F7] mt-0.5 shrink-0" />
        <div className="min-w-0">
          <p className="font-medium text-sm text-[#F5F5F7]">Vad händer nu?</p>
          <p className="text-sm text-[#A1A1A6]">
            Vår support granskar ditt ärende och återkommer via mejl, vanligtvis inom 24 timmar på vardagar.
          </p>
        </div>
      </div>
    </motion.div>

    <button
      type="button"
      onClick={onDone}
      className="w-full max-w-sm h-12 rounded-full bg-[#F5F5F7] text-[#0F0F10] font-medium hover:bg-[#F5F5F7]/90 transition-colors"
    >
      Klart
    </button>
  </div>
);

interface ContactSuccessDialogProps {
  open: boolean;
  email: string;
  onClose: () => void;
}

export const ContactSuccessDialog = ({ open, email, onClose }: ContactSuccessDialogProps) => (
  <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
    <DialogContent className="premium-card !fixed w-[calc(100%-2rem)] max-w-md max-h-[85dvh] overflow-y-auto p-0 rounded-2xl z-[200]">
      <DialogTitle className="sr-only">Meddelande skickat</DialogTitle>
      <DialogDescription className="sr-only">Bekräftelse på ditt skickade meddelande.</DialogDescription>
      <ContactSuccessContent email={email} onDone={onClose} />
    </DialogContent>
  </Dialog>
);
