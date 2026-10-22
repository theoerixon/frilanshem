import { useCustomerVerification } from "@/hooks/useCustomerVerification";
// Customer approvals require the independently verified email session.
import React, { useState, useEffect, useRef, useCallback } from "react";
import { X, Send, Loader2, MessageCircle, DollarSign, Check, AlertTriangle, Clock, User, Copy, CheckCircle2, Download, Bell, Star, CreditCard } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import SignaturePad from "./SignaturePad";
import ChatFileUpload from "./chat/ChatFileUpload";
import ChatMessage from "./chat/ChatMessage";
import { useRealtimeAssignment, useRealtimeConversation } from "@/hooks/useRealtimeAssignment";
import { generateAgreementPdf } from "@/lib/generateAgreementPdf";
import ReviewForm from "./ReviewForm";
import ReviewDisplay from "./ReviewDisplay";
import PaymentSection from "./PaymentSection";
import FreelancerApprovalSection from "./FreelancerApprovalSection";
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

interface RequestStatus {
  id: string;
  requestId: string;
  customerName: string;
  customerEmail: string;
  status: string;
  createdAt: string;
  requestStatus: string;
  title: string;
  description: string;
  category: string;
  budget: string;
  timeline: string;
  assignedFreelancerId: string | null;
  assignmentId: string | null;
  freelancerName: string | null;
  freelancerAvatar: string | null;
  conversationCode: string | null;
  customerApproved: boolean;
  assignmentStatus: string | null;
}

interface NegotiationStatus {
  negotiation_id: string | null;
  proposed_by: string | null;
  amount: number | null;
  status: string | null;
  agreement_id: string | null;
  agreement_status: string | null;
  customer_agreed: boolean;
  freelancer_agreed: boolean;
  final_amount: number | null;
}

interface ReviewData {
  id: string;
  rating: number;
  review_text: string | null;
  created_at: string;
}

// Type to track which API is being used
type PortalMode = "request" | "conversation";

interface CustomerPortalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialCode?: string;
}

const CATEGORY_LABELS: Record<string, string> = {
  webdev: "Webbutveckling",
  design: "Design & Grafik",
  marketing: "Marknadsföring",
  copywriting: "Copywriting & Text",
  video: "Video & Animation",
  photo: "Fotografi",
  consulting: "Konsulttjänster",
  other: "Övrigt",
};

const BUDGET_LABELS: Record<string, string> = {
  "5000": "Under 5 000 kr",
  "15000": "5 000 - 15 000 kr",
  "30000": "15 000 - 30 000 kr",
  "50000": "30 000 - 50 000 kr",
  "100000": "50 000 - 100 000 kr",
  "100000+": "Över 100 000 kr",
};

const TIMELINE_LABELS: Record<string, string> = {
  asap: "Så snart som möjligt",
  "1week": "Inom 1 vecka",
  "2weeks": "Inom 2 veckor",
  "1month": "Inom 1 månad",
  flexible: "Flexibelt",
};

const CustomerPortal = React.forwardRef<HTMLDivElement, CustomerPortalProps>(
  ({ open, onOpenChange, initialCode = "" }, ref) => {
    const [code, setCode] = useState(initialCode);
    const { ensureVerified, verificationDialog } = useCustomerVerification(code);
    const [isConnected, setIsConnected] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [requestStatus, setRequestStatus] = useState<RequestStatus | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState("");
    const [isSending, setIsSending] = useState(false);
    const [negotiation, setNegotiation] = useState<NegotiationStatus | null>(null);
    const [showPriceInput, setShowPriceInput] = useState(false);
    const [proposedPrice, setProposedPrice] = useState("");
    const [showSignature, setShowSignature] = useState(false);
    const [signatureData, setSignatureData] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<"status" | "chat">("status");
    const [codeCopied, setCodeCopied] = useState(false);
    const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
    const [review, setReview] = useState<ReviewData | null>(null);
    const [portalMode, setPortalMode] = useState<PortalMode>("request");
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const pollIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
    // Refs always point at the latest fetch functions, so memoized realtime
    // callbacks never run with the first render's empty code/mode.
    const fetchStatusRef = useRef<() => Promise<void>>(async () => {});
    const fetchMessagesRef = useRef<() => Promise<void>>(async () => {});
    // Only auto-scroll when a genuinely new message arrives, not on every poll.
    const lastMessageIdRef = useRef<string | null>(null);

    // Real-time subscriptions
    const handleFreelancerAssigned = useCallback((freelancerName: string) => {
      void fetchStatusRef.current();
    }, []);

    const handleNewMessage = useCallback(() => {
      void fetchMessagesRef.current();
    }, []);

    useRealtimeAssignment({
      assignmentId: requestStatus?.assignmentId,
      onFreelancerAssigned: handleFreelancerAssigned,
      enabled: isConnected && !!requestStatus && !requestStatus.assignedFreelancerId,
    });

    useRealtimeConversation({
      conversationCode: requestStatus?.conversationCode,
      onNewMessage: handleNewMessage,
      enabled: isConnected && !!requestStatus?.conversationCode,
    });

    useEffect(() => {
      if (initialCode) {
        setCode(initialCode);
      }
    }, [initialCode]);

    useEffect(() => {
      if (isConnected && requestStatus) {
        pollIntervalRef.current = setInterval(() => {
          fetchStatus();
          if (requestStatus.conversationCode) {
            fetchMessages();
            fetchNegotiationStatus();
          }
        }, 5000);
      }

      return () => {
        if (pollIntervalRef.current) {
          clearInterval(pollIntervalRef.current);
        }
      };
    }, [isConnected, requestStatus]);

    useEffect(() => {
      const lastId = messages[messages.length - 1]?.id ?? null;
      if (lastId && lastId !== lastMessageIdRef.current) {
        lastMessageIdRef.current = lastId;
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }
    }, [messages]);

    const handleConnect = async () => {
      if (!code.trim()) {
        toast.error("Ange din uppföljningskod");
        return;
      }

      setIsLoading(true);
      try {
        // First try customer-portal-api (for request flow)
        const { data: requestData, error: requestError } = await supabase.functions.invoke("customer-portal-api", {
          body: { action: "get_status", code: code.trim() },
        });

        if (!requestError && requestData?.request) {
          setRequestStatus(requestData.request);
          setPortalMode("request");
          setIsConnected(true);
          
          if (requestData.request.conversationCode) {
            await fetchMessagesForMode("request");
            await fetchNegotiationStatusForMode("request");
            await fetchReviewForMode("request");
          }
          return;
        }

        // If customer-portal-api fails, try conversation-api (for direct conversation flow)
        const { data: convData, error: convError } = await supabase.functions.invoke("conversation-api", {
          body: { action: "get_conversation", code: code.trim() },
        });

        if (!convError && convData?.conversation) {
          const conv = convData.conversation;
          // Map conversation data to RequestStatus format
          setRequestStatus({
            id: conv.id,
            requestId: conv.assignment_id,
            customerName: conv.customer_name,
            customerEmail: conv.customer_email,
            status: conv.status,
            createdAt: conv.created_at,
            requestStatus: conv.status === "agreement_signed" ? "completed" : "contacted",
            title: conv.assignment_title,
            description: conv.assignment_description,
            category: "",
            budget: "",
            timeline: "",
            assignedFreelancerId: conv.freelancer_id,
            assignmentId: conv.assignment_id,
            freelancerName: conv.freelancer_name,
            freelancerAvatar: conv.freelancer_avatar,
            conversationCode: code.trim(),
            customerApproved: conv.customer_approved || false,
            assignmentStatus: conv.assignment_status || null,
          });
          setPortalMode("conversation");
          setIsConnected(true);
          
          await fetchMessagesForMode("conversation");
          await fetchNegotiationStatusForMode("conversation");
          await fetchReviewForMode("conversation");
          return;
        }

        toast.error("Ogiltig kod eller förfrågan hittades inte");
      } catch (err) {
        console.error("Connect error:", err);
        toast.error("Kunde inte ansluta. Försök igen.");
      } finally {
        setIsLoading(false);
      }
    };

    const getApiEndpoint = () => portalMode === "request" ? "customer-portal-api" : "conversation-api";
    
    const getCodeParam = () => {
      if (portalMode === "request" && requestStatus?.conversationCode) {
        return requestStatus.conversationCode;
      }
      return code.trim();
    };

    const fetchStatus = async () => {
      try {
        if (portalMode === "request") {
          const { data, error } = await supabase.functions.invoke("customer-portal-api", {
            body: { action: "get_status", code: code.trim() },
          });
          if (!error && data?.request) {
            setRequestStatus(data.request);
          }
        } else {
          const { data, error } = await supabase.functions.invoke("conversation-api", {
            body: { action: "get_conversation", code: code.trim() },
          });
          if (!error && data?.conversation) {
            const conv = data.conversation;
            setRequestStatus(prev => prev ? {
              ...prev,
              status: conv.status,
              requestStatus: conv.status === "agreement_signed" ? "completed" : "contacted",
            } : null);
          }
        }
      } catch (err) {
        console.error("Fetch status error:", err);
      }
    };
    fetchStatusRef.current = fetchStatus;

    const fetchMessagesForMode = async (mode: PortalMode) => {
      try {
        if (mode === "request") {
          const { data, error } = await supabase.functions.invoke("customer-portal-api", {
            body: { action: "get_messages", code: code.trim() },
          });
          if (!error && data?.messages) {
            setMessages(data.messages);
          }
        } else {
          const { data, error } = await supabase.functions.invoke("conversation-api", {
            body: { action: "get_messages", code: code.trim() },
          });
          if (!error && data?.messages) {
            setMessages(data.messages);
          }
        }
      } catch (err) {
        console.error("Fetch messages error:", err);
      }
    };

    const fetchMessages = async () => {
      await fetchMessagesForMode(portalMode);
    };
    fetchMessagesRef.current = fetchMessages;

    const fetchNegotiationStatusForMode = async (mode: PortalMode) => {
      try {
        if (mode === "request") {
          const { data, error } = await supabase.functions.invoke("customer-portal-api", {
            body: { action: "get_negotiation_status", code: code.trim() },
          });
          if (!error && data?.status) {
            setNegotiation(data.status);
          }
        } else {
          const { data, error } = await supabase.functions.invoke("conversation-api", {
            body: { action: "get_negotiation_status", code: code.trim() },
          });
          if (!error && data?.status) {
            setNegotiation(data.status);
          }
        }
      } catch (err) {
        console.error("Fetch negotiation error:", err);
      }
    };

    const fetchNegotiationStatus = async () => {
      await fetchNegotiationStatusForMode(portalMode);
    };

    const fetchReviewForMode = async (mode: PortalMode) => {
      try {
        if (mode === "request") {
          const { data, error } = await supabase.functions.invoke("customer-portal-api", {
            body: { action: "get_review", code: code.trim() },
          });
          if (!error && data?.review) {
            setReview(data.review);
          }
        } else {
          // conversation-api doesn't have get_review, use direct DB call via conversation code
          // For now, skip review fetching for conversation mode
          setReview(null);
        }
      } catch (err) {
        console.error("Fetch review error:", err);
      }
    };

    const fetchReview = async () => {
      await fetchReviewForMode(portalMode);
    };

    const handleSubmitReview = async (rating: number, reviewText: string) => {
      try {
        // For conversation mode, we need to use the conversation code directly with submit_review
        const reviewCode = portalMode === "conversation" ? code.trim() : code.trim();
        const { data, error } = await supabase.functions.invoke("customer-portal-api", {
          body: {
            action: "submit_review",
            code: reviewCode,
            rating,
            reviewText,
          },
        });

        if (error || data?.error) {
          toast.error(data?.error || "Kunde inte skicka recensionen");
          return;
        }

        toast.success("Tack för din recension!");
        await fetchReview();
      } catch (err) {
        console.error("Submit review error:", err);
        toast.error("Något gick fel");
      }
    };

    const handleApproveFreelancer = async () => {
      try {
        const verificationToken = await ensureVerified();
        if (!verificationToken) return;
        const endpoint = portalMode === "request" ? "customer-portal-api" : "conversation-api";
        const { data, error } = await supabase.functions.invoke(endpoint, {
          body: {
            action: "approve_freelancer",
            verificationToken,
            code: code.trim(),
          },
        });

        if (error || data?.error) {
          toast.error(data?.error || "Kunde inte godkänna frilansaren");
          return;
        }

        toast.success("Du har godkänt frilansaren!");
        // Mark approval locally right away — in conversation mode fetchStatus
        // only refreshes status fields, so the approve/decline controls would
        // otherwise stay visible until reconnect.
        setRequestStatus(prev => prev ? { ...prev, customerApproved: true } : prev);
        await fetchStatus();
      } catch (err) {
        console.error("Approve freelancer error:", err);
        toast.error("Något gick fel");
      }
    };

    const handleDeclineFreelancer = async (reason?: string) => {
      try {
        const verificationToken = await ensureVerified();
        if (!verificationToken) return;
        const endpoint = portalMode === "request" ? "customer-portal-api" : "conversation-api";
        const { data, error } = await supabase.functions.invoke(endpoint, {
          body: {
            action: "decline_freelancer",
            verificationToken,
            code: code.trim(),
            reason,
          },
        });

        if (error || data?.error) {
          toast.error(data?.error || "Kunde inte neka frilansaren");
          return;
        }

        toast.success("Du har nekat frilansaren. Uppdraget publiceras igen.");
        // Disconnect and reset since the assignment status changed
        handleDisconnect();
      } catch (err) {
        console.error("Decline freelancer error:", err);
        toast.error("Något gick fel");
      }
    };

    const handleSendMessage = async (attachmentUrl?: string, attachmentType?: string, attachmentName?: string) => {
      if ((!newMessage.trim() && !attachmentUrl) || isSending) return;

      setIsSending(true);
      try {
        const endpoint = portalMode === "request" ? "customer-portal-api" : "conversation-api";
        const { data, error } = await supabase.functions.invoke(endpoint, {
          body: {
            action: "send_message",
            code: code.trim(),
            message: newMessage.trim(),
            senderName: requestStatus?.customerName || "Kund",
            senderType: "customer",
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
        const endpoint = portalMode === "request" ? "customer-portal-api" : "conversation-api";
        const { data, error } = await supabase.functions.invoke(endpoint, {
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
        const endpoint = portalMode === "request" ? "customer-portal-api" : "conversation-api";
        const { data, error } = await supabase.functions.invoke(endpoint, {
          body: {
            action: "accept_proposal",
            verificationToken,
            code: code.trim(),
            signature: signatureData,
            senderType: "customer",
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
        const endpoint = portalMode === "request" ? "customer-portal-api" : "conversation-api";
        const { data, error } = await supabase.functions.invoke(endpoint, {
          body: {
            action: "get_agreement_details",
            code: code.trim(),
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

    const handleDisconnect = () => {
      setIsConnected(false);
      setRequestStatus(null);
      setMessages([]);
      setNegotiation(null);
      setReview(null);
      setNewMessage("");
      setProposedPrice("");
      setShowPriceInput(false);
      setShowSignature(false);
      setSignatureData(null);
      lastMessageIdRef.current = null;
      setActiveTab("status");
      setPortalMode("request");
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

    const formatFullDate = (dateStr: string) => {
      return new Date(dateStr).toLocaleDateString("sv-SE", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    };

    const copyCode = () => {
      navigator.clipboard.writeText(code);
      setCodeCopied(true);
      setTimeout(() => setCodeCopied(false), 2000);
    };

    const getStatusBadge = () => {
      if (requestStatus?.assignedFreelancerId) {
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-green-500/20 text-green-400 border border-green-500/30">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Frilansare tilldelad
          </span>
        );
      }
      
      switch (requestStatus?.requestStatus) {
        case "new":
          return (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-white/20 text-white border border-white/30">
              <Clock className="w-3.5 h-3.5" />
              Ny förfrågan
            </span>
          );
        case "contacted":
          return (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-blue-500/20 text-blue-400 border border-blue-500/30">
              <MessageCircle className="w-3.5 h-3.5" />
              Under behandling
            </span>
          );
        case "completed":
          return (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-green-500/20 text-green-400 border border-green-500/30">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Slutförd
            </span>
          );
        default:
          return (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-muted text-muted-foreground">
              <Clock className="w-3.5 h-3.5" />
              Väntar
            </span>
          );
      }
    };

    return (
      <>
        {verificationDialog}
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-lg max-h-[90vh] p-0 overflow-hidden bg-background border-white/20">
          {!isConnected ? (
            <div className="p-6">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-xl">
                  <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center">
                    <User className="w-5 h-5 text-black" />
                  </div>
                  Följ din förfrågan
                </DialogTitle>
              </DialogHeader>
              <div className="mt-6 space-y-4">
                <p className="text-muted-foreground text-sm">
                  Ange din unika uppföljningskod som du fick via e-post för att se status på din förfrågan.
                </p>
                <Input
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="XXXXXXXX"
                  className="text-center text-lg tracking-widest font-mono h-14 border-white/30 focus:border-white"
                  maxLength={12}
                />
                <Button
                  onClick={handleConnect}
                  disabled={isLoading || !code.trim()}
                  className="w-full h-12 bg-white text-black hover:bg-white/95"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Ansluter...
                    </>
                  ) : (
                    "Visa status"
                  )}
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col h-[90vh]">
              {/* Header */}
              <div className="p-4 border-b border-white/10 bg-gradient-to-r from-white/5 to-transparent">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center">
                      <User className="w-5 h-5 text-black" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-sm">{requestStatus?.title}</h3>
                      <p className="text-xs text-muted-foreground">
                        Skapad {requestStatus?.createdAt && formatFullDate(requestStatus.createdAt)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={handleDisconnect} 
                      className="text-xs gap-1.5 text-muted-foreground hover:text-foreground"
                    >
                      <X className="w-3.5 h-3.5" />
                      Logga ut
                    </Button>
                  </div>
                </div>
                
                {/* Code display */}
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xs text-muted-foreground">Din kod:</span>
                  <code className="px-2 py-1 bg-white/10 rounded text-white font-mono text-sm">{code}</code>
                  <button
                    onClick={copyCode}
                    className="p-1 hover:bg-muted rounded transition-colors"
                  >
                    {codeCopied ? (
                      <Check className="w-3.5 h-3.5 text-green-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-muted-foreground" />
                    )}
                  </button>
                </div>

                {/* Tabs */}
                <div className="flex gap-2">
                  <button
                    onClick={() => setActiveTab("status")}
                    className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                      activeTab === "status"
                        ? "bg-white/20 text-white border border-white/30"
                        : "bg-muted/50 text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    Status
                  </button>
                  <button
                    onClick={() => setActiveTab("chat")}
                    disabled={!requestStatus?.conversationCode}
                    className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                      activeTab === "chat"
                        ? "bg-white/20 text-white border border-white/30"
                        : "bg-muted/50 text-muted-foreground hover:bg-muted"
                    } ${!requestStatus?.conversationCode ? "opacity-50 cursor-not-allowed" : ""}`}
                  >
                    Chatt {!requestStatus?.conversationCode && "(väntar)"}
                  </button>
                </div>
              </div>

              {/* Content */}
              {activeTab === "status" ? (
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {/* Status Badge */}
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Status</span>
                    {getStatusBadge()}
                  </div>

                  {/* Freelancer Info */}
                  {requestStatus?.freelancerName && (
                    <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4">
                      <div className="flex items-center gap-3">
                        {requestStatus.freelancerAvatar ? (
                          <img
                            src={requestStatus.freelancerAvatar}
                            alt={requestStatus.freelancerName}
                            className="w-12 h-12 rounded-full object-cover border-2 border-green-500/30"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center">
                            <User className="w-6 h-6 text-green-400" />
                          </div>
                        )}
                        <div>
                          <p className="font-medium text-green-400">{requestStatus.freelancerName}</p>
                          <p className="text-xs text-green-400/70">
                            {requestStatus.customerApproved 
                              ? "Godkänd av dig" 
                              : "Har tagit sig an ditt uppdrag"
                            }
                          </p>
                        </div>
                      </div>
                      <Button
                        onClick={() => setActiveTab("chat")}
                        className="w-full mt-3 bg-green-500/20 hover:bg-green-500/30 text-green-400 border border-green-500/30"
                      >
                        <MessageCircle className="w-4 h-4 mr-2" />
                        Öppna chatt
                      </Button>
                    </div>
                  )}

                  {/* Customer Approval Section - Show when freelancer assigned but not yet approved */}
                  {requestStatus?.freelancerName && 
                   !requestStatus?.customerApproved && 
                   requestStatus?.assignmentStatus !== "completed" && (
                    <FreelancerApprovalSection
                      freelancerName={requestStatus.freelancerName}
                      freelancerAvatar={requestStatus.freelancerAvatar}
                      isApproved={requestStatus.customerApproved}
                      onApprove={handleApproveFreelancer}
                      onDecline={handleDeclineFreelancer}
                    />
                  )}

                  {/* Request Details */}
                  <div className="bg-muted/30 rounded-lg p-4 space-y-3">
                    <h4 className="font-medium text-sm">Din förfrågan</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Kategori</span>
                        <span>{CATEGORY_LABELS[requestStatus?.category || ""] || requestStatus?.category}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Budget</span>
                        <span>{BUDGET_LABELS[requestStatus?.budget || ""] || requestStatus?.budget}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Tidsram</span>
                        <span>{TIMELINE_LABELS[requestStatus?.timeline || ""] || requestStatus?.timeline}</span>
                      </div>
                    </div>
                    {requestStatus?.description && (
                      <div className="pt-2 border-t border-border">
                        <p className="text-xs text-muted-foreground mb-1">Beskrivning</p>
                        <p className="text-sm">{requestStatus.description}</p>
                      </div>
                    )}
                  </div>

                  {/* Waiting Message */}
                  {!requestStatus?.assignedFreelancerId && (
                    <div className="bg-white/5 border border-white/20 rounded-lg p-4 text-center">
                      <Clock className="w-8 h-8 text-white mx-auto mb-2" />
                      <p className="text-sm font-medium">Letar efter rätt frilansare</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Vi meddelar dig så snart en frilansare har tagit sig an ditt uppdrag
                      </p>
                    </div>
                  )}

                  {/* Payment Section - Show when agreement is signed */}
                  {negotiation?.agreement_status === "signed" && negotiation?.agreement_id && negotiation?.final_amount && (
                    <PaymentSection
                      agreementId={negotiation.agreement_id}
                      conversationCode={code}
                      finalAmount={negotiation.final_amount}
                      isAgreementSigned={true}
                      customerName={requestStatus?.customerName || ""}
                    />
                  )}

                  {/* Review Section - Show when agreement is signed */}
                  {negotiation?.agreement_status === "signed" && requestStatus?.freelancerName && (
                    review ? (
                      <ReviewDisplay
                        rating={review.rating}
                        reviewText={review.review_text}
                        createdAt={review.created_at}
                        freelancerName={requestStatus.freelancerName}
                      />
                    ) : (
                      <ReviewForm
                        onSubmit={handleSubmitReview}
                        freelancerName={requestStatus.freelancerName}
                      />
                    )
                  )}
                </div>
              ) : (
                <>
                  {/* Negotiation Status Banner */}
                  {negotiation && negotiation.amount && (
                    <div className="p-3 bg-white/10 border-b border-white/20">
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <DollarSign className="w-4 h-4 text-white" />
                          <span>
                            {negotiation.proposed_by === "freelancer" ? "Frilansaren föreslagit" : "Du föreslog"}:{" "}
                            <strong>{negotiation.amount?.toLocaleString("sv-SE")} kr</strong>
                          </span>
                        </div>
                        {negotiation.status === "pending" && negotiation.proposed_by === "freelancer" && (
                          <Button size="sm" onClick={() => setShowSignature(true)} className="bg-white text-black hover:bg-white/95">
                            Godkänn
                          </Button>
                        )}
                      </div>
                      {negotiation.agreement_status === "pending_freelancer" && (
                        <p className="text-xs text-white/70 mt-1">
                          ✓ Du har godkänt. Väntar på frilansarens signatur.
                        </p>
                      )}
                      {negotiation.agreement_status === "signed" && (
                        <div className="flex items-center justify-between mt-2">
                          <p className="text-xs text-green-400 font-medium">
                            ✓ Avtal signerat av båda parter!
                          </p>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={handleDownloadAgreement}
                            disabled={isDownloadingPdf}
                            className="border-green-500/30 text-green-400 hover:bg-green-500/10"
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
                        <MessageCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                        <p>Inga meddelanden ännu.</p>
                        <p className="text-xs mt-1">Starta konversationen med din frilansare!</p>
                      </div>
                    )}
                    {messages.map((msg) => (
                      <ChatMessage 
                        key={msg.id} 
                        message={msg} 
                        isOwnMessage={msg.sender_type === "customer"} 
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
                        className="border-t border-white/10 bg-muted/50 p-4"
                      >
                        <div className="flex gap-2">
                          <Input
                            type="number"
                            value={proposedPrice}
                            onChange={(e) => setProposedPrice(e.target.value)}
                            placeholder="Ange belopp i SEK"
                            className="flex-1"
                          />
                          <Button onClick={handleProposePrice} disabled={isSending} className="bg-white text-black hover:bg-white/95">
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
                          <Button variant="ghost" size="sm" onClick={() => { setShowSignature(false); setSignatureData(null); }}>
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
                            className="w-full bg-white text-black hover:bg-white/95"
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
                  <div className="p-4 border-t border-white/10">
                    <div className="flex gap-2">
                      <ChatFileUpload code={code} senderType="customer" 
                        onFileUploaded={handleFileUploaded}
                        disabled={isSending}
                      />
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setShowPriceInput(true)}
                        title="Föreslå pris"
                        className="border-white/30 hover:bg-white/10"
                      >
                        <DollarSign className="w-4 h-4" />
                      </Button>
                      <Input
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Skriv ett meddelande..."
                        onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSendMessage()}
                        disabled={isSending}
                        className="border-white/30 focus:border-white"
                      />
                      <Button 
                        onClick={() => handleSendMessage()} 
                        disabled={isSending || !newMessage.trim()}
                        className="bg-white text-black hover:bg-white/95"
                      >
                        {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
      </>
    );
  }
);

CustomerPortal.displayName = "CustomerPortal";

export default CustomerPortal;
