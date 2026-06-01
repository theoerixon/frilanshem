import { Calendar, Building2, Mail, Phone, DollarSign, CheckCircle2, XCircle, AlertTriangle, MessageCircle, Copy, CheckCircle, Clock, Truck, Info } from "lucide-react";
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
  onComplete?: () => void;
  isAccepted?: boolean;
  freelancerId?: string;
  freelancerName?: string;
  freelancerAvatar?: string;
  freelancerBio?: string;
  freelancerEmail?: string;
  freelancerPhone?: string;
}

const STATUS_CONFIG = {
  pending: {
    label: "Ny",
    icon: Clock,
    className: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  },
  accepted: {
    label: "Pågående",
    icon: Truck,
    className: "bg-amber-500/20 text-amber-400 border-amber-500/30",
  },
  completed: {
    label: "Slutförd",
    icon: CheckCircle,
    className: "bg-green-500/20 text-green-400 border-green-500/30",
  },
  declined: {
    label: "Nekad",
    icon: XCircle,
    className: "bg-red-500/20 text-red-400 border-red-500/30",
  },
};

const AssignmentCard = ({
  assignment,
  categoryLabels,
  onAccept,
  onDecline,
  onComplete,
  isAccepted = false,
  freelancerId,
  freelancerName,
  freelancerAvatar,
  freelancerBio,
  freelancerEmail,
  freelancerPhone,
}: AssignmentCardProps) => {
  const [confirmDialog, setConfirmDialog] = useState<"accept" | "decline" | "complete" | null>(null);
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isLoadingConversation, setIsLoadingConversation] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);

  const statusConfig = STATUS_CONFIG[assignment.status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.pending;
  const StatusIcon = statusConfig.icon;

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
              freelancerAvatar: freelancerAvatar || null,
              freelancerBio: freelancerBio || null,
              freelancerEmail: freelancerEmail || null,
              freelancerPhone: freelancerPhone || null,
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
    } else if (confirmDialog === "complete") {
      await handleComplete();
    }
    setConfirmDialog(null);
  };

  const handleComplete = async () => {
    setIsCompleting(true);
    try {
      const { error } = await supabase
        .from("assignments")
        .update({
          status: "completed",
          updated_at: new Date().toISOString(),
        })
        .eq("id", assignment.id);

      if (error) {
        toast.error("Kunde inte markera uppdraget som slutfört");
      } else {
        toast.success("Uppdraget har markerats som slutfört!");
        
        // Send completion notification email to customer
        if (conversation?.unique_code) {
          try {
            await supabase.functions.invoke("notify-assignment-completed", {
              body: {
                assignmentId: assignment.id,
                customerName: assignment.company_name,
                customerEmail: assignment.contact_email,
                freelancerName: freelancerName || "Frilansare",
                freelancerEmail: freelancerEmail || null,
                assignmentTitle: assignment.title,
                conversationCode: conversation.unique_code,
              },
            });
            console.log("Completion notification sent successfully");
          } catch (notifyErr) {
            console.error("Error sending completion notification:", notifyErr);
            // Don't fail the completion if notification fails
          }
        }
        
        if (onComplete) {
          onComplete();
        }
      }
    } catch (err) {
      console.error("Error completing assignment:", err);
      toast.error("Något gick fel");
    } finally {
      setIsCompleting(false);
    }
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
          
          {/* Status badge */}
          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${statusConfig.className}`}>
            <StatusIcon className="w-3.5 h-3.5" />
            {statusConfig.label}
          </span>
        </div>

        <p className="text-muted-foreground mb-4">{assignment.description}</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
          <div className="flex items-center gap-2 text-sm">
            <Building2 className="w-4 h-4 text-muted-foreground" />
            <span>{assignment.company_name}</span>
          </div>
          {isAccepted && assignment.contact_email && (
            <div className="flex items-center gap-2 text-sm">
              <Mail className="w-4 h-4 text-muted-foreground" />
              <a href={`mailto:${assignment.contact_email}`} className="hover:underline">
                {assignment.contact_email}
              </a>
            </div>
          )}
          {isAccepted && assignment.contact_phone && (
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

        {/* Info about contact details for pending assignments */}
        {!isAccepted && assignment.status === "pending" && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50 border border-border text-xs text-muted-foreground mb-4">
            <Info className="w-4 h-4 flex-shrink-0" />
            <span>Kontaktuppgifter delas med dig när du accepterat uppdraget.</span>
          </div>
        )}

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
            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={() => setIsChatOpen(true)}
                className="flex-1"
              >
                <MessageCircle className="w-4 h-4 mr-2" />
                Öppna chatt
              </Button>
              
              {/* Complete button - only show for accepted assignments */}
              {assignment.status === "accepted" && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setConfirmDialog("complete")}
                  className="flex-1 border-green-500/30 text-green-400 hover:bg-green-500/10"
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Markera som slutfört
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Completed message */}
        {assignment.status === "completed" && (
          <div className="mt-4 p-4 bg-green-500/10 rounded-lg border border-green-500/20 text-center">
            <CheckCircle className="w-8 h-8 text-green-400 mx-auto mb-2" />
            <p className="text-sm font-medium text-green-400">Uppdraget är slutfört!</p>
            <p className="text-xs text-green-400/70 mt-1">
              Kunden har fått en förfrågan om att lämna ett omdöme.
            </p>
          </div>
        )}

        {isAccepted && !conversation && isLoadingConversation && (
          <div className="mt-4 p-4 bg-muted rounded-lg text-center text-sm text-muted-foreground">
            Skapar konversation...
          </div>
        )}

        {!isAccepted && assignment.status === "pending" && onAccept && onDecline && (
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
              {confirmDialog === "complete" ? (
                <>
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  Bekräfta slutförande
                </>
              ) : (
                <>
                  <AlertTriangle className="w-5 h-5 text-amber-500" />
                  {confirmDialog === "accept" ? "Bekräfta accepterande" : "Bekräfta nekande"}
                </>
              )}
            </DialogTitle>
            <DialogDescription>
              {confirmDialog === "accept" ? (
                <>
                  <strong className="text-foreground">En unik kod skickas till kunden.</strong>
                  <br /><br />
                  Genom att acceptera detta uppdrag kommer kunden att få en unik konversationskod via e-post. 
                  Ni kan sedan diskutera uppdraget och komma överens om ett pris.
                  <br /><br />
                  <strong className="text-amber-500">OBS: Du kan endast ha ett aktivt uppdrag åt gången. Detta uppdrag måste slutföras innan du kan acceptera ett nytt.</strong>
                </>
              ) : confirmDialog === "decline" ? (
                <>
                  Är du säker på att du vill neka detta uppdrag? 
                  Du kommer inte kunna ångra detta beslut.
                </>
              ) : (
                <>
                  <strong className="text-foreground">Bekräfta att uppdraget är slutfört.</strong>
                  <br /><br />
                  Genom att markera uppdraget som slutfört intygar du att:
                  <ul className="list-disc list-inside mt-2 space-y-1">
                    <li>Arbetet har levererats enligt överenskommelse</li>
                    <li>Kunden har godkänt resultatet</li>
                    <li>Fakturering kan ske (efter godkänt uppdrag)</li>
                  </ul>
                  <br />
                  <span className="text-muted-foreground text-sm">
                    Ett e-postmeddelande skickas automatiskt till kunden med möjlighet att lämna omdöme.
                  </span>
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
              disabled={isCompleting}
              className={`h-10 px-4 rounded-full text-sm font-medium transition-opacity ${
                confirmDialog === "accept"
                  ? "bg-primary text-primary-foreground hover:opacity-90"
                  : confirmDialog === "complete"
                  ? "bg-green-500 text-white hover:opacity-90"
                  : "bg-destructive text-destructive-foreground hover:opacity-90"
              }`}
            >
              {isCompleting ? (
                "Bearbetar..."
              ) : confirmDialog === "accept" ? (
                "Ja, acceptera uppdrag"
              ) : confirmDialog === "complete" ? (
                "Ja, markera som slutfört"
              ) : (
                "Ja, neka uppdrag"
              )}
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
