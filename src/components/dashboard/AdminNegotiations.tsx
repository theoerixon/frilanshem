import { useState, useEffect } from "react";
import { 
  Search, 
  DollarSign, 
  FileCheck, 
  Clock, 
  CheckCircle2, 
  XCircle,
  MessageSquare,
  User,
  Briefcase,
  Eye,
  ExternalLink
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";

interface Conversation {
  id: string;
  unique_code: string;
  customer_name: string;
  customer_email: string;
  status: string;
  created_at: string;
  assignment_id: string;
}

interface NegotiationWithDetails {
  id: string;
  conversation_id: string;
  proposed_by: string;
  amount: number;
  status: string;
  created_at: string;
  conversation: Conversation;
  assignment_title: string;
  freelancer_name: string;
}

interface Agreement {
  id: string;
  conversation_id: string;
  final_amount: number;
  status: string;
  customer_agreed_at: string | null;
  freelancer_agreed_at: string | null;
  created_at: string;
  conversation: Conversation;
  assignment_title: string;
  freelancer_name: string;
}

interface Message {
  id: string;
  sender_type: string;
  sender_name: string;
  content: string;
  created_at: string;
}

const STATUS_STYLES: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  pending: { label: "Väntar", variant: "secondary" },
  accepted: { label: "Accepterad", variant: "default" },
  countered: { label: "Motbud", variant: "outline" },
  pending_customer: { label: "Väntar på kund", variant: "secondary" },
  pending_freelancer: { label: "Väntar på frilansare", variant: "secondary" },
  signed: { label: "Signerat", variant: "default" },
  cancelled: { label: "Avbrutet", variant: "destructive" },
};

export default function AdminNegotiations() {
  const [negotiations, setNegotiations] = useState<NegotiationWithDetails[]>([]);
  const [agreements, setAgreements] = useState<Agreement[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewTab, setViewTab] = useState<"negotiations" | "agreements">("negotiations");
  const [selectedConversation, setSelectedConversation] = useState<{
    code: string;
    customerName: string;
    assignmentTitle: string;
  } | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);

    // Fetch negotiations with related data
    const { data: negotiationsData, error: negError } = await supabase
      .from("price_negotiations")
      .select(`
        *,
        conversation:conversations(
          id,
          unique_code,
          customer_name,
          customer_email,
          status,
          created_at,
          assignment_id,
          freelancer:freelancer_profiles(full_name),
          assignment:assignments(title)
        )
      `)
      .order("created_at", { ascending: false });

    if (!negError && negotiationsData) {
      const mapped = negotiationsData.map((n: any) => ({
        id: n.id,
        conversation_id: n.conversation_id,
        proposed_by: n.proposed_by,
        amount: n.amount,
        status: n.status,
        created_at: n.created_at,
        conversation: {
          id: n.conversation?.id,
          unique_code: n.conversation?.unique_code,
          customer_name: n.conversation?.customer_name,
          customer_email: n.conversation?.customer_email,
          status: n.conversation?.status,
          created_at: n.conversation?.created_at,
          assignment_id: n.conversation?.assignment_id,
        },
        assignment_title: n.conversation?.assignment?.title || "Okänt uppdrag",
        freelancer_name: n.conversation?.freelancer?.full_name || "Okänd frilansare",
      }));
      setNegotiations(mapped);
    }

    // Fetch agreements with related data
    const { data: agreementsData, error: agrError } = await supabase
      .from("binding_agreements")
      .select(`
        *,
        conversation:conversations(
          id,
          unique_code,
          customer_name,
          customer_email,
          status,
          created_at,
          assignment_id,
          freelancer:freelancer_profiles(full_name),
          assignment:assignments(title)
        )
      `)
      .order("created_at", { ascending: false });

    if (!agrError && agreementsData) {
      const mapped = agreementsData.map((a: any) => ({
        id: a.id,
        conversation_id: a.conversation_id,
        final_amount: a.final_amount,
        status: a.status,
        customer_agreed_at: a.customer_agreed_at,
        freelancer_agreed_at: a.freelancer_agreed_at,
        created_at: a.created_at,
        conversation: {
          id: a.conversation?.id,
          unique_code: a.conversation?.unique_code,
          customer_name: a.conversation?.customer_name,
          customer_email: a.conversation?.customer_email,
          status: a.conversation?.status,
          created_at: a.conversation?.created_at,
          assignment_id: a.conversation?.assignment_id,
        },
        assignment_title: a.conversation?.assignment?.title || "Okänt uppdrag",
        freelancer_name: a.conversation?.freelancer?.full_name || "Okänd frilansare",
      }));
      setAgreements(mapped);
    }

    setLoading(false);
  };

  const fetchMessages = async (code: string) => {
    setLoadingMessages(true);
    try {
      const { data, error } = await supabase.functions.invoke("conversation-api", {
        body: { action: "get_messages", code },
      });

      if (!error && data?.messages) {
        setMessages(data.messages);
      }
    } catch (err) {
      console.error("Error fetching messages:", err);
    } finally {
      setLoadingMessages(false);
    }
  };

  const handleViewConversation = (conv: { code: string; customerName: string; assignmentTitle: string }) => {
    setSelectedConversation(conv);
    fetchMessages(conv.code);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("sv-SE", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat("sv-SE", { style: "currency", currency: "SEK" }).format(amount);
  };

  const filteredNegotiations = negotiations.filter((n) => {
    if (!searchTerm.trim()) return true;
    const search = searchTerm.toLowerCase();
    return (
      n.assignment_title.toLowerCase().includes(search) ||
      n.freelancer_name.toLowerCase().includes(search) ||
      n.conversation.customer_name.toLowerCase().includes(search) ||
      n.conversation.unique_code.toLowerCase().includes(search)
    );
  });

  const filteredAgreements = agreements.filter((a) => {
    if (!searchTerm.trim()) return true;
    const search = searchTerm.toLowerCase();
    return (
      a.assignment_title.toLowerCase().includes(search) ||
      a.freelancer_name.toLowerCase().includes(search) ||
      a.conversation.customer_name.toLowerCase().includes(search) ||
      a.conversation.unique_code.toLowerCase().includes(search)
    );
  });

  const pendingNegotiations = negotiations.filter((n) => n.status === "pending").length;
  const pendingAgreements = agreements.filter((a) => a.status !== "signed").length;
  const signedAgreements = agreements.filter((a) => a.status === "signed").length;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-card border rounded-lg p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber-100 text-amber-600">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-bold">{pendingNegotiations}</p>
              <p className="text-sm text-muted-foreground">Pågående förhandlingar</p>
            </div>
          </div>
        </div>
        <div className="bg-card border rounded-lg p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-100 text-blue-600">
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-bold">{pendingAgreements}</p>
              <p className="text-sm text-muted-foreground">Avtal väntar signatur</p>
            </div>
          </div>
        </div>
        <div className="bg-card border rounded-lg p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-green-100 text-green-600">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-bold">{signedAgreements}</p>
              <p className="text-sm text-muted-foreground">Signerade avtal</p>
            </div>
          </div>
        </div>
        <div className="bg-card border rounded-lg p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10 text-primary">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {formatAmount(agreements.filter((a) => a.status === "signed").reduce((sum, a) => sum + a.final_amount, 0))}
              </p>
              <p className="text-sm text-muted-foreground">Totalt avtalsvärde</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Tabs */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Sök på uppdrag, frilansare, kund..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Button
            variant={viewTab === "negotiations" ? "default" : "outline"}
            size="sm"
            onClick={() => setViewTab("negotiations")}
          >
            <DollarSign className="w-4 h-4 mr-1" />
            Förhandlingar ({negotiations.length})
          </Button>
          <Button
            variant={viewTab === "agreements" ? "default" : "outline"}
            size="sm"
            onClick={() => setViewTab("agreements")}
          >
            <FileCheck className="w-4 h-4 mr-1" />
            Avtal ({agreements.length})
          </Button>
        </div>
      </div>

      {/* Negotiations List */}
      {viewTab === "negotiations" && (
        <div className="space-y-3">
          {filteredNegotiations.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <DollarSign className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Inga förhandlingar hittades</p>
            </div>
          ) : (
            filteredNegotiations.map((neg) => (
              <div
                key={neg.id}
                className="bg-card border rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex flex-col sm:flex-row gap-4 sm:items-center justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Briefcase className="w-4 h-4 text-muted-foreground" />
                      <span className="font-medium">{neg.assignment_title}</span>
                      <Badge variant={STATUS_STYLES[neg.status]?.variant || "secondary"}>
                        {STATUS_STYLES[neg.status]?.label || neg.status}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <User className="w-3.5 h-3.5" />
                        Frilansare: {neg.freelancer_name}
                      </span>
                      <span className="flex items-center gap-1">
                        <User className="w-3.5 h-3.5" />
                        Kund: {neg.conversation.customer_name}
                      </span>
                      <span className="font-mono text-xs bg-muted px-2 py-0.5 rounded">
                        {neg.conversation.unique_code}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-lg font-bold text-primary">{formatAmount(neg.amount)}</p>
                      <p className="text-xs text-muted-foreground">
                        Föreslagen av {neg.proposed_by === "customer" ? "kund" : "frilansare"}
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        handleViewConversation({
                          code: neg.conversation.unique_code,
                          customerName: neg.conversation.customer_name,
                          assignmentTitle: neg.assignment_title,
                        })
                      }
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      Visa chatt
                    </Button>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Skapad: {formatDate(neg.created_at)}
                </p>
              </div>
            ))
          )}
        </div>
      )}

      {/* Agreements List */}
      {viewTab === "agreements" && (
        <div className="space-y-3">
          {filteredAgreements.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <FileCheck className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Inga avtal hittades</p>
            </div>
          ) : (
            filteredAgreements.map((agr) => (
              <div
                key={agr.id}
                className="bg-card border rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex flex-col sm:flex-row gap-4 sm:items-center justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <FileCheck className="w-4 h-4 text-muted-foreground" />
                      <span className="font-medium">{agr.assignment_title}</span>
                      <Badge variant={STATUS_STYLES[agr.status]?.variant || "secondary"}>
                        {STATUS_STYLES[agr.status]?.label || agr.status}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <User className="w-3.5 h-3.5" />
                        Frilansare: {agr.freelancer_name}
                      </span>
                      <span className="flex items-center gap-1">
                        <User className="w-3.5 h-3.5" />
                        Kund: {agr.conversation.customer_name}
                      </span>
                    </div>
                    <div className="flex gap-4 text-xs">
                      <span className={agr.freelancer_agreed_at ? "text-green-600" : "text-muted-foreground"}>
                        {agr.freelancer_agreed_at ? "✓ Frilansare signerat" : "○ Frilansare ej signerat"}
                      </span>
                      <span className={agr.customer_agreed_at ? "text-green-600" : "text-muted-foreground"}>
                        {agr.customer_agreed_at ? "✓ Kund signerat" : "○ Kund ej signerat"}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-lg font-bold text-green-600">{formatAmount(agr.final_amount)}</p>
                      <p className="text-xs text-muted-foreground">Slutligt belopp</p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        handleViewConversation({
                          code: agr.conversation.unique_code,
                          customerName: agr.conversation.customer_name,
                          assignmentTitle: agr.assignment_title,
                        })
                      }
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      Visa chatt
                    </Button>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Skapad: {formatDate(agr.created_at)}
                </p>
              </div>
            ))
          )}
        </div>
      )}

      {/* Conversation Messages Dialog */}
      <Dialog open={!!selectedConversation} onOpenChange={() => setSelectedConversation(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5" />
              Konversation: {selectedConversation?.assignmentTitle}
            </DialogTitle>
            <p className="text-sm text-muted-foreground">
              Kund: {selectedConversation?.customerName}
            </p>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto space-y-3 py-4">
            {loadingMessages ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
              </div>
            ) : messages.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">Inga meddelanden</p>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.sender_type === "freelancer" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[80%] rounded-lg px-4 py-2 ${
                      msg.sender_type === "freelancer"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted"
                    }`}
                  >
                    <p className="text-xs font-medium mb-1">{msg.sender_name}</p>
                    <p className="text-sm">{msg.content}</p>
                    <p className={`text-xs mt-1 ${
                      msg.sender_type === "freelancer" ? "text-primary-foreground/70" : "text-muted-foreground"
                    }`}>
                      {formatDate(msg.created_at)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
