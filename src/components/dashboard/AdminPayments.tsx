import { useState, useEffect } from "react";
import { 
  CreditCard, 
  Loader2, 
  RefreshCw, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  Clock,
  Search,
  Download,
  ExternalLink,
  DollarSign,
  ArrowUpRight,
  Eye
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Payment {
  id: string;
  conversation_id: string;
  agreement_id: string;
  freelancer_id: string;
  stripe_payment_intent_id: string | null;
  stripe_checkout_session_id: string | null;
  stripe_charge_id: string | null;
  gross_amount: number;
  platform_fee: number;
  net_amount: number;
  currency: string;
  customer_name: string;
  customer_email: string;
  status: string;
  paid_at: string | null;
  refunded_amount: number;
  refund_reason: string | null;
  dispute_id: string | null;
  dispute_reason: string | null;
  dispute_status: string | null;
  created_at: string;
  updated_at: string;
}

interface PayoutRequest {
  id: string;
  payment_id: string;
  status: string;
  attempt_count: number;
  max_attempts: number;
  request_payload: Record<string, unknown>;
  response_payload: Record<string, unknown> | null;
  error_message: string | null;
  external_reference: string | null;
  created_at: string;
  sent_at: string | null;
  confirmed_at: string | null;
  next_retry_at: string | null;
}

interface WebhookEvent {
  id: string;
  stripe_event_id: string;
  event_type: string;
  payment_id: string | null;
  payload: Record<string, unknown>;
  processed: boolean;
  processed_at: string | null;
  error_message: string | null;
  created_at: string;
}

const STATUS_BADGES: Record<string, { label: string; className: string; icon: React.ElementType }> = {
  created: { label: "Skapad", className: "bg-muted text-muted-foreground", icon: Clock },
  pending: { label: "Väntar", className: "bg-amber-100 text-amber-800", icon: Clock },
  paid: { label: "Betald", className: "bg-green-100 text-green-800", icon: CheckCircle2 },
  sent_to_payroll: { label: "Skickad till lönehantering", className: "bg-blue-100 text-blue-800", icon: ArrowUpRight },
  paid_out: { label: "Utbetald", className: "bg-green-100 text-green-800", icon: CheckCircle2 },
  refunded: { label: "Återbetald", className: "bg-muted text-muted-foreground", icon: RefreshCw },
  disputed: { label: "Tvist", className: "bg-red-100 text-red-800", icon: AlertTriangle },
  failed: { label: "Misslyckad", className: "bg-red-100 text-red-800", icon: XCircle },
};

const AdminPayments = () => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [payoutRequests, setPayoutRequests] = useState<PayoutRequest[]>([]);
  const [webhookEvents, setWebhookEvents] = useState<WebhookEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [activeSubTab, setActiveSubTab] = useState<"payments" | "payouts" | "webhooks">("payments");
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [selectedPayout, setSelectedPayout] = useState<PayoutRequest | null>(null);
  const [isRetrying, setIsRetrying] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    
    const [paymentsRes, payoutsRes, webhooksRes] = await Promise.all([
      supabase.from("payments").select("*").order("created_at", { ascending: false }),
      supabase.from("payout_requests").select("*").order("created_at", { ascending: false }),
      supabase.from("webhook_events").select("*").order("created_at", { ascending: false }).limit(100),
    ]);

    if (paymentsRes.data) setPayments(paymentsRes.data as Payment[]);
    if (payoutsRes.data) setPayoutRequests(payoutsRes.data as PayoutRequest[]);
    if (webhooksRes.data) setWebhookEvents(webhooksRes.data as WebhookEvent[]);
    
    setIsLoading(false);
  };

  const handleRetryPayout = async (payoutRequestId: string) => {
    setIsRetrying(payoutRequestId);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      const { data, error } = await supabase.functions.invoke("retry-payout", {
        body: { payoutRequestId },
        headers: {
          Authorization: `Bearer ${session?.access_token}`,
        },
      });

      if (error || data?.error) {
        toast.error(data?.error || "Kunde inte skicka om utbetalning");
      } else {
        toast.success("Utbetalning skickad!");
        fetchData();
      }
    } catch (err) {
      console.error("Retry error:", err);
      toast.error("Något gick fel");
    } finally {
      setIsRetrying(null);
    }
  };

  const exportPaymentsCSV = () => {
    const headers = ["ID", "Kund", "E-post", "Belopp (SEK)", "Avgift (SEK)", "Netto (SEK)", "Status", "Betald", "Skapad"];
    const rows = payments.map((p) => [
      p.id,
      p.customer_name,
      p.customer_email,
      (p.gross_amount / 100).toFixed(2),
      (p.platform_fee / 100).toFixed(2),
      (p.net_amount / 100).toFixed(2),
      p.status,
      p.paid_at || "",
      p.created_at,
    ]);

    const csvContent = [headers, ...rows].map((row) => row.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `betalningar-${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
  };

  const filteredPayments = payments.filter((p) => {
    const matchesSearch =
      !searchQuery ||
      p.customer_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.customer_email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.id.includes(searchQuery);
    
    const matchesStatus = statusFilter === "all" || p.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // Calculate stats
  const totalRevenue = payments
    .filter((p) => ["paid", "sent_to_payroll", "paid_out"].includes(p.status))
    .reduce((sum, p) => sum + p.gross_amount, 0) / 100;
  
  const totalFees = payments
    .filter((p) => ["paid", "sent_to_payroll", "paid_out"].includes(p.status))
    .reduce((sum, p) => sum + p.platform_fee, 0) / 100;
  
  const pendingPayouts = payoutRequests.filter((pr) => pr.status === "pending").length;
  const failedPayouts = payoutRequests.filter((pr) => pr.status === "failed").length;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-card rounded-xl p-4 border border-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{totalRevenue.toLocaleString("sv-SE")} kr</p>
              <p className="text-xs text-muted-foreground">Total omsättning</p>
            </div>
          </div>
        </div>
        <div className="bg-card rounded-xl p-4 border border-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
              <CreditCard className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{totalFees.toLocaleString("sv-SE")} kr</p>
              <p className="text-xs text-muted-foreground">Plattformsavgifter</p>
            </div>
          </div>
        </div>
        <div className="bg-card rounded-xl p-4 border border-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
              <Clock className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{pendingPayouts}</p>
              <p className="text-xs text-muted-foreground">Väntande utbetalningar</p>
            </div>
          </div>
        </div>
        <div className="bg-card rounded-xl p-4 border border-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{failedPayouts}</p>
              <p className="text-xs text-muted-foreground">Misslyckade utbetalningar</p>
            </div>
          </div>
        </div>
      </div>

      {/* Sub tabs */}
      <div className="flex gap-2 border-b border-border">
        <button
          onClick={() => setActiveSubTab("payments")}
          className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
            activeSubTab === "payments"
              ? "border-primary text-foreground"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          Betalningar ({payments.length})
        </button>
        <button
          onClick={() => setActiveSubTab("payouts")}
          className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
            activeSubTab === "payouts"
              ? "border-primary text-foreground"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          Utbetalningar ({payoutRequests.length})
        </button>
        <button
          onClick={() => setActiveSubTab("webhooks")}
          className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
            activeSubTab === "webhooks"
              ? "border-primary text-foreground"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          Webhook-historik ({webhookEvents.length})
        </button>
      </div>

      {activeSubTab === "payments" && (
        <>
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Sök kund, e-post eller ID..."
                className="pl-9"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filtrera status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alla statusar</SelectItem>
                <SelectItem value="pending">Väntar</SelectItem>
                <SelectItem value="paid">Betald</SelectItem>
                <SelectItem value="sent_to_payroll">Skickad</SelectItem>
                <SelectItem value="paid_out">Utbetald</SelectItem>
                <SelectItem value="refunded">Återbetald</SelectItem>
                <SelectItem value="disputed">Tvist</SelectItem>
                <SelectItem value="failed">Misslyckad</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={exportPaymentsCSV}>
              <Download className="w-4 h-4 mr-2" />
              Exportera CSV
            </Button>
          </div>

          {/* Payments table */}
          <div className="bg-card rounded-xl border border-border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Kund</TableHead>
                  <TableHead>Belopp</TableHead>
                  <TableHead>Avgift</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Datum</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPayments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      Inga betalningar hittades
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredPayments.map((payment) => {
                    const statusBadge = STATUS_BADGES[payment.status] || STATUS_BADGES.pending;
                    const StatusIcon = statusBadge.icon;
                    
                    return (
                      <TableRow key={payment.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{payment.customer_name}</p>
                            <p className="text-xs text-muted-foreground">{payment.customer_email}</p>
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">
                          {(payment.gross_amount / 100).toLocaleString("sv-SE")} kr
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {(payment.platform_fee / 100).toLocaleString("sv-SE")} kr
                        </TableCell>
                        <TableCell>
                          <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium ${statusBadge.className}`}>
                            <StatusIcon className="w-3 h-3" />
                            {statusBadge.label}
                          </span>
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">
                          {new Date(payment.created_at).toLocaleDateString("sv-SE")}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedPayment(payment)}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </>
      )}

      {activeSubTab === "payouts" && (
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Betalning</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Försök</TableHead>
                <TableHead>Extern ref.</TableHead>
                <TableHead>Skapad</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payoutRequests.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    Inga utbetalningar ännu
                  </TableCell>
                </TableRow>
              ) : (
                payoutRequests.map((payout) => {
                  const canRetry = ["pending", "failed"].includes(payout.status);
                  
                  return (
                    <TableRow key={payout.id}>
                      <TableCell className="font-mono text-xs">
                        {payout.payment_id.slice(0, 8)}...
                      </TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                          payout.status === "sent" || payout.status === "confirmed"
                            ? "bg-green-100 text-green-800"
                            : payout.status === "failed"
                            ? "bg-red-100 text-red-800"
                            : "bg-amber-100 text-amber-800"
                        }`}>
                          {payout.status === "pending" && "Väntar"}
                          {payout.status === "sent" && "Skickad"}
                          {payout.status === "confirmed" && "Bekräftad"}
                          {payout.status === "failed" && "Misslyckad"}
                          {payout.status === "cancelled" && "Avbruten"}
                        </span>
                      </TableCell>
                      <TableCell>
                        {payout.attempt_count} / {payout.max_attempts}
                      </TableCell>
                      <TableCell className="font-mono text-xs">
                        {payout.external_reference || "-"}
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {new Date(payout.created_at).toLocaleDateString("sv-SE")}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedPayout(payout)}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          {canRetry && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleRetryPayout(payout.id)}
                              disabled={isRetrying === payout.id}
                            >
                              {isRetrying === payout.id ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <RefreshCw className="w-4 h-4" />
                              )}
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      )}

      {activeSubTab === "webhooks" && (
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Event</TableHead>
                <TableHead>Typ</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Datum</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {webhookEvents.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                    Inga webhook-events ännu
                  </TableCell>
                </TableRow>
              ) : (
                webhookEvents.map((event) => (
                  <TableRow key={event.id}>
                    <TableCell className="font-mono text-xs">
                      {event.stripe_event_id.slice(0, 20)}...
                    </TableCell>
                    <TableCell>
                      <span className="inline-flex items-center px-2 py-1 rounded bg-muted text-xs">
                        {event.event_type}
                      </span>
                    </TableCell>
                    <TableCell>
                      {event.processed ? (
                        <span className="inline-flex items-center gap-1 text-green-600 text-xs">
                          <CheckCircle2 className="w-3 h-3" />
                          Bearbetad
                        </span>
                      ) : event.error_message ? (
                        <span className="inline-flex items-center gap-1 text-red-600 text-xs">
                          <XCircle className="w-3 h-3" />
                          Fel
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-amber-600 text-xs">
                          <Clock className="w-3 h-3" />
                          Väntar
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {new Date(event.created_at).toLocaleString("sv-SE")}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Payment Detail Dialog */}
      <Dialog open={!!selectedPayment} onOpenChange={() => setSelectedPayment(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Betalningsdetaljer</DialogTitle>
          </DialogHeader>
          {selectedPayment && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">Kund</p>
                  <p className="font-medium">{selectedPayment.customer_name}</p>
                  <p className="text-sm text-muted-foreground">{selectedPayment.customer_email}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Status</p>
                  <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium ${STATUS_BADGES[selectedPayment.status]?.className || ""}`}>
                    {STATUS_BADGES[selectedPayment.status]?.label || selectedPayment.status}
                  </span>
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-4 p-4 bg-muted/50 rounded-lg">
                <div>
                  <p className="text-xs text-muted-foreground">Bruttobelopp</p>
                  <p className="font-bold">{(selectedPayment.gross_amount / 100).toLocaleString("sv-SE")} kr</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Plattformsavgift</p>
                  <p className="font-medium text-muted-foreground">{(selectedPayment.platform_fee / 100).toLocaleString("sv-SE")} kr</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Netto till frilans</p>
                  <p className="font-bold text-green-600">{(selectedPayment.net_amount / 100).toLocaleString("sv-SE")} kr</p>
                </div>
              </div>

              {selectedPayment.stripe_payment_intent_id && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Stripe Payment Intent</p>
                  <code className="text-xs bg-muted p-2 rounded block">
                    {selectedPayment.stripe_payment_intent_id}
                  </code>
                </div>
              )}

              {selectedPayment.dispute_id && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm font-medium text-red-800">Aktiv tvist</p>
                  <p className="text-xs text-red-600 mt-1">
                    Anledning: {selectedPayment.dispute_reason || "Okänd"}
                  </p>
                  <p className="text-xs text-red-600">
                    Status: {selectedPayment.dispute_status}
                  </p>
                </div>
              )}

              {selectedPayment.refunded_amount > 0 && (
                <div className="p-3 bg-muted rounded-lg">
                  <p className="text-sm font-medium">Återbetalning</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Belopp: {(selectedPayment.refunded_amount / 100).toLocaleString("sv-SE")} kr
                  </p>
                  {selectedPayment.refund_reason && (
                    <p className="text-xs text-muted-foreground">
                      Anledning: {selectedPayment.refund_reason}
                    </p>
                  )}
                </div>
              )}

              <div className="text-xs text-muted-foreground">
                <p>Skapad: {new Date(selectedPayment.created_at).toLocaleString("sv-SE")}</p>
                {selectedPayment.paid_at && (
                  <p>Betald: {new Date(selectedPayment.paid_at).toLocaleString("sv-SE")}</p>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Payout Detail Dialog */}
      <Dialog open={!!selectedPayout} onOpenChange={() => setSelectedPayout(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Utbetalningsdetaljer</DialogTitle>
          </DialogHeader>
          {selectedPayout && (
            <div className="space-y-4">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Request Payload</p>
                <pre className="text-xs bg-muted p-3 rounded overflow-auto max-h-60">
                  {JSON.stringify(selectedPayout.request_payload, null, 2)}
                </pre>
              </div>
              
              {selectedPayout.response_payload && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Response Payload</p>
                  <pre className="text-xs bg-muted p-3 rounded overflow-auto max-h-40">
                    {JSON.stringify(selectedPayout.response_payload, null, 2)}
                  </pre>
                </div>
              )}

              {selectedPayout.error_message && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm font-medium text-red-800">Felmeddelande</p>
                  <p className="text-xs text-red-600 mt-1">{selectedPayout.error_message}</p>
                </div>
              )}

              <div className="text-xs text-muted-foreground">
                <p>Försök: {selectedPayout.attempt_count} / {selectedPayout.max_attempts}</p>
                {selectedPayout.next_retry_at && (
                  <p>Nästa försök: {new Date(selectedPayout.next_retry_at).toLocaleString("sv-SE")}</p>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminPayments;
