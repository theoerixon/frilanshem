import React, { useState } from "react";
import { Check, X, Loader2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { motion } from "framer-motion";

interface FreelancerApprovalSectionProps {
  freelancerName: string;
  freelancerAvatar: string | null;
  isApproved: boolean;
  onApprove: () => Promise<void>;
  onDecline: (reason?: string) => Promise<void>;
}

const FreelancerApprovalSection: React.FC<FreelancerApprovalSectionProps> = ({
  freelancerName,
  freelancerAvatar,
  isApproved,
  onApprove,
  onDecline,
}) => {
  const [isApproving, setIsApproving] = useState(false);
  const [isDeclining, setIsDeclining] = useState(false);
  const [showDeclineDialog, setShowDeclineDialog] = useState(false);
  const [declineReason, setDeclineReason] = useState("");

  const handleApprove = async () => {
    setIsApproving(true);
    try {
      await onApprove();
    } finally {
      setIsApproving(false);
    }
  };

  const handleDecline = async () => {
    setIsDeclining(true);
    try {
      await onDecline(declineReason || undefined);
      setShowDeclineDialog(false);
    } finally {
      setIsDeclining(false);
    }
  };

  if (isApproved) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-green-500/10 border border-green-500/20 rounded-lg p-4 text-center"
      >
        <Check className="w-8 h-8 text-green-400 mx-auto mb-2" />
        <p className="text-sm font-medium text-green-400">Frilansaren godkänd!</p>
        <p className="text-xs text-green-400/70 mt-1">
          Du har godkänt {freelancerName}. Ni kan nu fortsätta samarbetet.
        </p>
      </motion.div>
    );
  }

  return (
    <>
      <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-4">
        <div className="flex items-center gap-2 mb-3">
          <AlertTriangle className="w-4 h-4 text-amber-400" />
          <h4 className="font-medium text-sm text-amber-400">Godkänn frilansare</h4>
        </div>
        <p className="text-xs text-muted-foreground mb-4">
          <strong>{freelancerName}</strong> har tagit sig an ditt uppdrag. 
          Efter dialog kan du godkänna eller neka frilansaren.
        </p>
        <div className="grid grid-cols-2 gap-2">
          <Button
            onClick={handleApprove}
            disabled={isApproving}
            className="bg-green-500 hover:bg-green-600 text-white"
          >
            {isApproving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <Check className="w-4 h-4 mr-1" />
                Godkänn
              </>
            )}
          </Button>
          <Button
            onClick={() => setShowDeclineDialog(true)}
            variant="outline"
            className="border-red-500/30 text-red-400 hover:bg-red-500/10"
          >
            <X className="w-4 h-4 mr-1" />
            Neka
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-3">
          Om du nekar kommer uppdraget att återpubliceras så att en annan frilansare kan ta det.
        </p>
      </div>

      <Dialog open={showDeclineDialog} onOpenChange={setShowDeclineDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-500" />
              Neka frilansare
            </DialogTitle>
            <DialogDescription>
              Om du nekar <strong>{freelancerName}</strong> kommer ditt uppdrag att publiceras igen 
              så att andra frilansare kan ta det. Den nekade frilansaren kommer inte kunna ta detta 
              uppdrag igen.
            </DialogDescription>
          </DialogHeader>
          <div className="py-2">
            <label className="text-sm text-muted-foreground mb-2 block">
              Anledning (valfritt)
            </label>
            <Textarea
              value={declineReason}
              onChange={(e) => setDeclineReason(e.target.value)}
              placeholder="Förklara varför du vill välja en annan frilansare..."
              className="resize-none"
              maxLength={500}
            />
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setShowDeclineDialog(false)}
              disabled={isDeclining}
            >
              Avbryt
            </Button>
            <Button
              onClick={handleDecline}
              disabled={isDeclining}
              className="bg-red-500 hover:bg-red-600 text-white"
            >
              {isDeclining ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Bearbetar...
                </>
              ) : (
                <>
                  <X className="w-4 h-4 mr-2" />
                  Neka frilansare
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default FreelancerApprovalSection;
