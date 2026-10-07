import { useCustomerVerification } from "@/hooks/useCustomerVerification";
// Customer signatures require an independently verified email session.
import React, { useState, useEffect, useRef } from "react";
import { X, Send, Loader2, MessageCircle, DollarSign, Check, AlertTriangle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import SignaturePad from "./SignaturePad";

interface Message {
  id: string;
  sender_type: string;
  sender_name: string;
  content: string;
  created_at: string;
}

interface Conversation {
  id: string;
  assignment_title: string;
  assignment_description: string;
  freelancer_name: string;
  customer_name: string;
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

interface CustomerChatModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialCode?: string;
}

const CustomerChatModal = React.forwardRef<HTMLDivElement, CustomerChatModalProps>(
  ({ open, onOpenChange, initialCode = "" }, ref) => {
  const [code, setCode] = useState(initialCode);
    const { ensureVerified, verificationDialog } = useCustomerVerification(code);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [negotiation, setNegotiation] = useState<NegotiationStatus | null>(null);
  const [showPriceInput, setShowPriceInput] = useState(false);
  const [proposedPrice, setProposedPrice] = useState("");
  const [showSignature, setShowSignature] = useState(false);
  const [signatureData, setSignatureData] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const pollIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (initialCode) {
      setCode(initialCode);
    }
  }, [initialCode]);

  useEffect(() => {
    if (isConnected && conversation) {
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
  }, [isConnected, conversation]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleConnect = async () => {
    if (!code.trim()) {
      toast.error("Ange din konversationskod");
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("conversation-api", {
        body: { action: "get_conversation", code: code.trim() },
      });

      if (error || data?.error) {
        toast.error("Ogiltig kod eller konversation hittades inte");
        return;
      }

      setConversation(data.conversation);
      setIsConnected(true);
      await fetchMessages();
      await fetchNegotiationStatus();
    } catch (err) {
      console.error("Connect error:", err);
      toast.error("Kunde inte ansluta till konversationen");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchMessages = async () => {
    try {
      const { data, error } = await supabase.functions.invoke("conversation-api", {
        body: { action: "get_messages", code: code.trim() },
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
        body: { action: "get_negotiation_status", code: code.trim() },
      });

      if (!error && data?.status) {
        setNegotiation(data.status);
      }
    } catch (err) {
      console.error("Fetch negotiation error:", err);
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || isSending) return;

    setIsSending(true);
    try {
      const { data, error } = await supabase.functions.invoke("conversation-api", {
        body: {
          action: "send_message",
          code: code.trim(),
          message: newMessage.trim(),
          senderType: "customer",
          senderName: conversation?.customer_name || "Kund",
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
          code: code.trim(),
          amount,
          senderType: "customer",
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
        const verificationToken = await ensureVerified();
        if (!verificationToken) return;
      const { data, error } = await supabase.functions.invoke("conversation-api", {
        body: {
          action: "accept_proposal",
            verificationToken,
          code: code.trim(),
          senderType: "customer",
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

  const handleDisconnect = () => {
    setIsConnected(false);
    setConversation(null);
    setMessages([]);
    setNegotiation(null);
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleTimeString("sv-SE", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <>
      {verificationDialog}
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[85vh] p-0 overflow-hidden">
        {!isConnected ? (
          <div className="p-6">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-primary" />
                Anslut till konversation
              </DialogTitle>
            </DialogHeader>
            <div className="mt-6 space-y-4">
              <p className="text-muted-foreground text-sm">
                Ange din unika konversationskod som du fick via e-post för att prata med din frilansare.
              </p>
              <Input
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="XXXXXXXX"
                className="text-center text-lg tracking-widest font-mono"
                maxLength={12}
              />
              <Button
                onClick={handleConnect}
                disabled={isLoading || !code.trim()}
                className="w-full"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Ansluter...
                  </>
                ) : (
                  "Anslut"
                )}
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col h-[85vh]">
            {/* Header */}
            <div className="p-4 border-b bg-muted/50">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold">{conversation?.assignment_title}</h3>
                  <p className="text-sm text-muted-foreground">
                    Med {conversation?.freelancer_name}
                  </p>
                </div>
                <Button variant="ghost" size="sm" onClick={handleDisconnect}>
                  Byt kod
                </Button>
              </div>
            </div>

            {/* Negotiation Status Banner */}
            {negotiation && negotiation.amount && (
              <div className="p-3 bg-primary/10 border-b">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-primary" />
                    <span>
                      {negotiation.proposed_by === "freelancer" ? "Frilansaren föreslagit" : "Du föreslog"}:{" "}
                      <strong>{negotiation.amount?.toLocaleString("sv-SE")} kr</strong>
                    </span>
                  </div>
                  {negotiation.status === "pending" && negotiation.proposed_by === "freelancer" && (
                    <Button size="sm" onClick={() => setShowSignature(true)}>
                      Godkänn
                    </Button>
                  )}
                </div>
                {negotiation.agreement_status === "pending_freelancer" && (
                  <p className="text-xs text-muted-foreground mt-1">
                    ✓ Du har godkänt. Väntar på frilansarens signatur.
                  </p>
                )}
                {negotiation.agreement_status === "signed" && (
                  <p className="text-xs text-green-600 font-medium mt-1">
                    ✓ Avtal signerat av båda parter!
                  </p>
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
                <div
                  key={msg.id}
                  className={`flex ${msg.sender_type === "customer" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-2 ${
                      msg.sender_type === "customer"
                        ? "bg-primary text-primary-foreground rounded-br-sm"
                        : "bg-muted rounded-bl-sm"
                    }`}
                  >
                    <p className="text-sm">{msg.content}</p>
                    <p className={`text-xs mt-1 ${
                      msg.sender_type === "customer" ? "text-primary-foreground/70" : "text-muted-foreground"
                    }`}>
                      {formatDate(msg.created_at)}
                    </p>
                  </div>
                </div>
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
                      avtal med frilansaren.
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
            <div className="p-4 border-t">
              <div className="flex gap-2">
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
                <Button onClick={handleSendMessage} disabled={isSending || !newMessage.trim()}>
                  {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                </Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
    </>
  );
});

CustomerChatModal.displayName = "CustomerChatModal";

export default CustomerChatModal;