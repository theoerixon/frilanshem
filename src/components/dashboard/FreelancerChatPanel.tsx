import { useState, useEffect, useRef, useCallback } from "react";
import { X, Send, Loader2, DollarSign, Check, AlertTriangle, Download } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import SignaturePad from "@/components/SignaturePad";
import ChatFileUpload from "@/components/chat/ChatFileUpload";
import ChatMessage from "@/components/chat/ChatMessage";
import { useRealtimeConversation } from "@/hooks/useRealtimeAssignment";
import { generateAgreementPdf } from "@/lib/generateAgreementPdf";

interface Message {
  id: string;
  sender_type: string;
  sender_name: string;
  content: string;
  created_at: string;
  attachment_url?: string | null;
  attachment_type?: string | null;
  attachment_name?: string | null;
}

interface Conversation {
  id: string;
  unique_code: string;
  customer_name: string;
  customer_email: string;
  status: string;
}

interface NegotiationStatus {
  negotiation_id: string | null;
  proposed_by: string | null;
  amount: number | null;
  status: string | null;
  agreement_status: string | null;
  customer_agreed: boolean;
  freelancer_agreed: boolean;
  final_amount: number | null;
}

interface FreelancerChatPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  conversation: Conversation;
  assignmentTitle: string;
  freelancerName: string;
}

export default function FreelancerChatPanel({
  open,
  onOpenChange,
  conversation,
  assignmentTitle,
  freelancerName,
}: FreelancerChatPanelProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [negotiation, setNegotiation] = useState<NegotiationStatus | null>(null);
  const [showPriceInput, setShowPriceInput] = useState(false);
  const [proposedPrice, setProposedPrice] = useState("");
  const [showSignature, setShowSignature] = useState(false);
  const [signatureData, setSignatureData] = useState<string | null>(null);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const pollIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Real-time subscription for new messages
  const handleNewMessage = useCallback(() => {
    fetchMessages();
    fetchNegotiationStatus();
  }, []);

  useRealtimeConversation({
    conversationCode: conversation.unique_code,
    onNewMessage: handleNewMessage,
    enabled: open,
  });

  useEffect(() => {
    if (open) {
      fetchMessages();
      fetchNegotiationStatus();
      pollIntervalRef.current = setInterval(() => {
        fetchMessages();
        fetchNegotiationStatus();
      }, 3000);
    }

    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
    };
  }, [open]);

  // Only auto-scroll when a genuinely new message arrives, not on every poll.
  const lastMessageIdRef = useRef<string | null>(null);
  useEffect(() => {
    const lastId = messages[messages.length - 1]?.id ?? null;
    if (lastId && lastId !== lastMessageIdRef.current) {
      lastMessageIdRef.current = lastId;
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const fetchMessages = async () => {
    try {
      const { data, error } = await supabase.functions.invoke("conversation-api", {
        body: { action: "get_messages", code: conversation.unique_code },
      });

      if (!error && data?.messages) {
        setMessages(data.messages);
      }
    } catch (err) {
      console.error("Fetch messages error:", err);
    }
  };

  const fetchNegotiationStatus = async () => {
    try {
      const { data, error } = await supabase.functions.invoke("conversation-api", {
        body: { action: "get_negotiation_status", code: conversation.unique_code },
      });

      if (!error && data?.status) {
        setNegotiation(data.status);
      }
    } catch (err) {
      console.error("Fetch negotiation error:", err);
    }
  };

  const handleSendMessage = async (attachmentUrl?: string, attachmentType?: string, attachmentName?: string) => {
    if ((!newMessage.trim() && !attachmentUrl) || isSending) return;

    setIsSending(true);
    try {
      const { data, error } = await supabase.functions.invoke("conversation-api", {
        body: {
          action: "send_message",
          code: conversation.unique_code,
          message: newMessage.trim(),
          senderType: "freelancer",
          senderName: freelancerName,
          attachmentUrl,
          attachmentType,
          attachmentName,
        },
      });

      if (error || data?.error) {
        toast.error("Kunde inte skicka meddelandet");
        return;
      }

      setNewMessage("");
      await fetchMessages();
    } catch (err) {
      console.error("Send message error:", err);
      toast.error("Något gick fel");
    } finally {
      setIsSending(false);
    }
  };

  const handleFileUploaded = (fileUrl: string, fileType: string, fileName: string) => {
    handleSendMessage(fileUrl, fileType, fileName);
  };

  const handleProposePrice = async () => {
    const amount = parseFloat(proposedPrice);
    if (isNaN(amount) || amount <= 0) {
      toast.error("Ange ett giltigt belopp");
      return;
    }

    setIsSending(true);
    try {
      const { data, error } = await supabase.functions.invoke("conversation-api", {
        body: {
          action: "propose_price",
          code: conversation.unique_code,
          amount,
          senderType: "freelancer",
        },
      });

      if (error || data?.error) {
        toast.error("Kunde inte skicka prisförslag");
        return;
      }

      toast.success("Prisförslag skickat!");
      setShowPriceInput(false);
      setProposedPrice("");
      await fetchNegotiationStatus();
    } catch (err) {
      console.error("Propose price error:", err);
      toast.error("Något gick fel");
    } finally {
      setIsSending(false);
    }
  };

  const handleAcceptProposal = async () => {
    if (!signatureData) {
      toast.error("Du måste signera för att godkänna");
      return;
    }

    setIsSending(true);
    try {
      const { data, error } = await supabase.functions.invoke("conversation-api", {
        body: {
          action: "accept_proposal",
          code: conversation.unique_code,
          senderType: "freelancer",
          signature: signatureData,
        },
      });

      if (error || data?.error) {
        toast.error("Kunde inte godkänna förslaget");
        return;
      }

      toast.success("Du har godkänt avtalet!");
      setShowSignature(false);
      setSignatureData(null);
      await fetchNegotiationStatus();
    } catch (err) {
      console.error("Accept proposal error:", err);
      toast.error("Något gick fel");
    } finally {
      setIsSending(false);
    }
  };

  const handleDownloadAgreement = async () => {
    setIsDownloadingPdf(true);
    try {
      const { data, error } = await supabase.functions.invoke("conversation-api", {
        body: {
          action: "get_agreement_details",
          code: conversation.unique_code,
        },
      });

      if (error || data?.error || !data?.agreement) {
        toast.error("Kunde inte hämta avtalsdetaljer");
        return;
      }

      generateAgreementPdf({
        customerName: data.agreement.customerName,
        freelancerName: data.agreement.freelancerName,
        assignmentTitle: data.agreement.assignmentTitle,
        assignmentDescription: data.agreement.assignmentDescription,
        finalAmount: data.agreement.finalAmount,
        customerSignature: data.agreement.customerSignature,
        freelancerSignature: data.agreement.freelancerSignature,
        signedAt: data.agreement.signedAt,
        agreementId: data.agreement.id,
      });

      toast.success("PDF nedladdad!");
    } catch (err) {
      console.error("Download agreement error:", err);
      toast.error("Något gick fel");
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleTimeString("sv-SE", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-lg p-0 flex flex-col">
        {/* Header */}
        <SheetHeader className="p-4 border-b">
          <SheetTitle className="text-left">
            <div>
              <h3 className="font-semibold">{assignmentTitle}</h3>
              <p className="text-sm text-muted-foreground font-normal">
                Chatt med {conversation.customer_name}
              </p>
            </div>
          </SheetTitle>
        </SheetHeader>

        {/* Negotiation Status Banner */}
        {negotiation && negotiation.amount && (
          <div className="p-3 bg-primary/10 border-b">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-primary" />
                <span>
                  {negotiation.proposed_by === "customer" ? "Kunden föreslog" : "Du föreslog"}:{" "}
                  <strong>{negotiation.amount?.toLocaleString("sv-SE")} kr</strong>
                </span>
              </div>
              {negotiation.status === "pending" && negotiation.proposed_by === "customer" && (
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => setShowPriceInput(true)}>
                    Motbud
                  </Button>
                  <Button size="sm" onClick={() => setShowSignature(true)}>
                    Godkänn
                  </Button>
                </div>
              )}
            </div>
            {negotiation.agreement_status === "pending_customer" && (
              <p className="text-xs text-muted-foreground mt-1">
                ✓ Du har godkänt. Väntar på kundens signatur.
              </p>
            )}
            {negotiation.agreement_status === "signed" && (
              <div className="flex items-center justify-between mt-1">
                <p className="text-xs text-green-600 font-medium">
                  ✓ Avtal signerat av båda parter!
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleDownloadAgreement}
                  disabled={isDownloadingPdf}
                  className="border-green-500/30 text-green-600 hover:bg-green-500/10"
                >
                  {isDownloadingPdf ? (
                    <Loader2 className="w-3 h-3 animate-spin mr-1" />
                  ) : (
                    <Download className="w-3 h-3 mr-1" />
                  )}
                  Ladda ner PDF
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.length === 0 && (
            <div className="text-center text-muted-foreground text-sm py-8">
              Inga meddelanden ännu. Starta konversationen!
            </div>
          )}
          {messages.map((msg) => (
            <ChatMessage 
              key={msg.id} 
              message={msg} 
              isOwnMessage={msg.sender_type === "freelancer"} 
            />
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Price Input */}
        <AnimatePresence>
          {showPriceInput && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="border-t bg-muted/50 p-4"
            >
              <div className="flex gap-2">
                <Input
                  type="number"
                  value={proposedPrice}
                  onChange={(e) => setProposedPrice(e.target.value)}
                  placeholder="Ange belopp i SEK"
                  className="flex-1"
                />
                <Button onClick={handleProposePrice} disabled={isSending}>
                  Föreslå
                </Button>
                <Button variant="ghost" onClick={() => setShowPriceInput(false)}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Signature Modal */}
        <AnimatePresence>
          {showSignature && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-background/95 z-10 flex flex-col p-4"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-500" />
                  Bindande avtal
                </h3>
                <Button variant="ghost" size="sm" onClick={() => setShowSignature(false)}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex-1 overflow-y-auto">
                <p className="text-sm text-muted-foreground mb-4">
                  Genom att signera nedan godkänner du beloppet på{" "}
                  <strong>{negotiation?.amount?.toLocaleString("sv-SE")} kr</strong> och ingår ett bindande
                  avtal med kunden.
                </p>
                <div className="flex justify-center mb-4">
                  <SignaturePad
                    onSave={(data) => setSignatureData(data)}
                    onClear={() => setSignatureData(null)}
                  />
                </div>
                <Button
                  onClick={handleAcceptProposal}
                  disabled={!signatureData || isSending}
                  className="w-full"
                >
                  {isSending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <Check className="w-4 h-4 mr-2" />
                      Godkänn och signera
                    </>
                  )}
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Input */}
        <div className="p-4 border-t mt-auto">
          <div className="flex gap-2">
            <ChatFileUpload code={conversation.unique_code} senderType="freelancer"
              onFileUploaded={handleFileUploaded}
              disabled={isSending}
            />
            <Button
              variant="outline"
              size="icon"
              onClick={() => setShowPriceInput(true)}
              title="Föreslå pris"
            >
              <DollarSign className="w-4 h-4" />
            </Button>
            <Input
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Skriv ett meddelande..."
              onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSendMessage()}
              disabled={isSending}
            />
            <Button onClick={() => handleSendMessage()} disabled={isSending || !newMessage.trim()}>
              {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}