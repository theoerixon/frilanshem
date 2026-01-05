import { Calendar, Building2, Mail, Phone, DollarSign, CheckCircle2, XCircle, AlertTriangle } from "lucide-react";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface Assignment {
  id: string;
  title: string;
  description: string;
  company_name: string;
  contact_email: string;
  contact_phone: string | null;
  required_category: string;
  budget_range: string | null;
  deadline: string | null;
  status: string;
  created_at: string;
}

interface AssignmentCardProps {
  assignment: Assignment;
  categoryLabels: Record<string, string>;
  onAccept?: () => void;
  onDecline?: () => void;
  isAccepted?: boolean;
}

const AssignmentCard = ({
  assignment,
  categoryLabels,
  onAccept,
  onDecline,
  isAccepted = false,
}: AssignmentCardProps) => {
  const [confirmDialog, setConfirmDialog] = useState<"accept" | "decline" | null>(null);

  const handleConfirm = () => {
    if (confirmDialog === "accept" && onAccept) {
      onAccept();
    } else if (confirmDialog === "decline" && onDecline) {
      onDecline();
    }
    setConfirmDialog(null);
  };

  return (
    <>
      <div className="bg-card rounded-xl p-6 border border-border">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h3 className="text-lg font-semibold mb-1">{assignment.title}</h3>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-secondary text-secondary-foreground">
              {categoryLabels[assignment.required_category] || assignment.required_category}
            </span>
          </div>
          {isAccepted && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Aktivt
            </span>
          )}
        </div>

        <p className="text-muted-foreground mb-4">{assignment.description}</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
          <div className="flex items-center gap-2 text-sm">
            <Building2 className="w-4 h-4 text-muted-foreground" />
            <span>{assignment.company_name}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Mail className="w-4 h-4 text-muted-foreground" />
            <a href={`mailto:${assignment.contact_email}`} className="hover:underline">
              {assignment.contact_email}
            </a>
          </div>
          {assignment.contact_phone && (
            <div className="flex items-center gap-2 text-sm">
              <Phone className="w-4 h-4 text-muted-foreground" />
              <a href={`tel:${assignment.contact_phone}`} className="hover:underline">
                {assignment.contact_phone}
              </a>
            </div>
          )}
          {assignment.budget_range && (
            <div className="flex items-center gap-2 text-sm">
              <DollarSign className="w-4 h-4 text-muted-foreground" />
              <span>{assignment.budget_range}</span>
            </div>
          )}
          {assignment.deadline && (
            <div className="flex items-center gap-2 text-sm">
              <Calendar className="w-4 h-4 text-muted-foreground" />
              <span>Deadline: {new Date(assignment.deadline).toLocaleDateString("sv-SE")}</span>
            </div>
          )}
        </div>

        {!isAccepted && onAccept && onDecline && (
          <div className="flex gap-3 pt-4 border-t border-border">
            <button
              onClick={() => setConfirmDialog("accept")}
              className="flex-1 inline-flex items-center justify-center gap-2 h-10 px-4 bg-primary text-primary-foreground rounded-full text-sm font-medium hover:opacity-90 transition-opacity"
            >
              <CheckCircle2 className="w-4 h-4" />
              Acceptera uppdrag
            </button>
            <button
              onClick={() => setConfirmDialog("decline")}
              className="flex-1 inline-flex items-center justify-center gap-2 h-10 px-4 border border-border text-foreground rounded-full text-sm font-medium hover:bg-secondary transition-colors"
            >
              <XCircle className="w-4 h-4" />
              Neka
            </button>
          </div>
        )}
      </div>

      {/* Confirmation Dialog */}
      <Dialog open={confirmDialog !== null} onOpenChange={() => setConfirmDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              {confirmDialog === "accept" ? "Bekräfta accepterande" : "Bekräfta nekande"}
            </DialogTitle>
            <DialogDescription>
              {confirmDialog === "accept" ? (
                <>
                  <strong className="text-foreground">Detta är ett bindande avtal.</strong>
                  <br /><br />
                  Genom att acceptera detta uppdrag ingår du ett bindande avtal med uppdragsgivaren. 
                  Du förväntas slutföra uppdraget enligt beskrivningen.
                </>
              ) : (
                <>
                  Är du säker på att du vill neka detta uppdrag? 
                  Du kommer inte kunna ångra detta beslut.
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <button
              onClick={() => setConfirmDialog(null)}
              className="h-10 px-4 border border-border rounded-full text-sm font-medium hover:bg-secondary transition-colors"
            >
              Avbryt
            </button>
            <button
              onClick={handleConfirm}
              className={`h-10 px-4 rounded-full text-sm font-medium transition-opacity ${
                confirmDialog === "accept"
                  ? "bg-primary text-primary-foreground hover:opacity-90"
                  : "bg-destructive text-destructive-foreground hover:opacity-90"
              }`}
            >
              {confirmDialog === "accept" ? "Ja, acceptera uppdrag" : "Ja, neka uppdrag"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AssignmentCard;
