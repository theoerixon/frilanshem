import { Calendar, Building2, Mail, Phone, DollarSign, CheckCircle2, XCircle, AlertTriangle, MessageCircle, Copy } from "lucide-react";
import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import FreelancerChatPanel from "./FreelancerChatPanel";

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
  assigned_freelancer_id?: string;
}

interface Conversation {
  id: string;
  unique_code: string;
  customer_name: string;
  customer_email: string;
  status: string;
}

interface AssignmentCardProps {
  assignment: Assignment;
  categoryLabels: Record<string, string>;
  onAccept?: () => void;
  onDecline?: () => void;
  isAccepted?: boolean;
  freelancerId?: string;
  freelancerName?: string;
}

const AssignmentCard = ({
  assignment,
  categoryLabels,
  onAccept,
  onDecline,
  isAccepted = false,
  freelancerId,
  freelancerName,
}: AssignmentCardProps) => {
  const [confirmDialog, setConfirmDialog] = useState<"accept" | "decline" | null>(null);
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isLoadingConversation, setIsLoadingConversation] = useState(false);

  useEffect(() => {
    if (isAccepted && assignment.id) {
      fetchConversation();
    }
  }, [isAccepted, assignment.id]);

  const fetchConversation = async () => {
    try {
      const { data, error } = await supabase
        .from("conversations")
        .select("*")
        .eq("assignment_id", assignment.id)
        .maybeSingle();

      if (!error && data) {
        setConversation(data);
      }
    } catch (err) {
      console.error("Error fetching conversation:", err);
    }
  };

  const handleConfirm = async () => {
    if (confirmDialog === "accept" && onAccept) {
      onAccept();
      
      // Create conversation and send code after accepting
      if (freelancerId) {
        setIsLoadingConversation(true);
        try {
          const { data, error } = await supabase.functions.invoke("send-conversation-code", {
            body: {
              assignmentId: assignment.id,
              freelancerId: freelancerId,
              customerEmail: assignment.contact_email,
              customerName: assignment.company_name,
              assignmentTitle: assignment.title,
              freelancerName: freelancerName || "Frilansare",
            },
          });

          if (error) {
            console.error("Error creating conversation:", error);
          } else {
            toast.success("Konversationskod skickad till kunden!");
            // Fetch the new conversation
            setTimeout(fetchConversation, 1000);
          }
        } catch (err) {
          console.error("Error sending conversation code:", err);
        } finally {
          setIsLoadingConversation(false);
        }
      }
    } else if (confirmDialog === "decline" && onDecline) {
      onDecline();
    }
    setConfirmDialog(null);
  };

  const copyCode = () => {
    if (conversation?.unique_code) {
      navigator.clipboard.writeText(conversation.unique_code);
      toast.success("Kod kopierad!");
    }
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

        {/* Conversation section for accepted assignments */}
        {isAccepted && conversation && (
          <div className="mt-4 p-4 bg-primary/5 rounded-lg border border-primary/20">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-primary" />
                Konversationskod
              </span>
              <Button variant="ghost" size="sm" onClick={copyCode}>
                <Copy className="w-3.5 h-3.5 mr-1" />
                Kopiera
              </Button>
            </div>
            <div className="font-mono text-lg font-bold text-primary tracking-widest mb-3">
              {conversation.unique_code}
            </div>
            <Button
              size="sm"
              onClick={() => setIsChatOpen(true)}
              className="w-full"
            >
              <MessageCircle className="w-4 h-4 mr-2" />
              Öppna chatt med kund
            </Button>
          </div>
        )}

        {isAccepted && !conversation && isLoadingConversation && (
          <div className="mt-4 p-4 bg-muted rounded-lg text-center text-sm text-muted-foreground">
            Skapar konversation...
          </div>
        )}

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
                  <strong className="text-foreground">En unik kod skickas till kunden.</strong>
                  <br /><br />
                  Genom att acceptera detta uppdrag kommer kunden att få en unik konversationskod via e-post. 
                  Ni kan sedan diskutera uppdraget och komma överens om ett pris.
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

      {/* Chat Panel */}
      {conversation && (
        <FreelancerChatPanel
          open={isChatOpen}
          onOpenChange={setIsChatOpen}
          conversation={conversation}
          assignmentTitle={assignment.title}
          freelancerName={freelancerName || "Du"}
        />
      )}
    </>
  );
};

export default AssignmentCard;