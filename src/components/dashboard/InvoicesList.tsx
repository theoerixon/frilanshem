import { useEffect, useState } from "react";
import { Loader2, FileText, Download, ExternalLink, Receipt } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

interface Invoice {
  id: string;
  number: string | null;
  created: number;
  amount_paid: number;
  amount_due: number;
  currency: string;
  status: string | null;
  hosted_invoice_url: string | null;
  invoice_pdf: string | null;
  description: string | null;
}

const statusLabel = (s: string | null) => {
  switch (s) {
    case "paid": return { label: "Betald", className: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30" };
    case "open": return { label: "Obetald", className: "bg-amber-500/10 text-amber-400 border-amber-500/30" };
    case "void": return { label: "Annullerad", className: "bg-white/5 text-[#A1A1A6] border-[#2A2A2E]" };
    case "uncollectible": return { label: "Misslyckad", className: "bg-red-500/10 text-red-400 border-red-500/30" };
    case "draft": return { label: "Utkast", className: "bg-white/5 text-[#A1A1A6] border-[#2A2A2E]" };
    default: return { label: s ?? "-", className: "bg-white/5 text-[#A1A1A6] border-[#2A2A2E]" };
  }
};

const InvoicesList = () => {
  const [loading, setLoading] = useState(true);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const { data, error } = await supabase.functions.invoke("list-invoices");
        if (error) throw error;
        setInvoices(data?.invoices ?? []);
      } catch {
        setError("Kunde inte hämta fakturor.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-[#A1A1A6]" />
      </div>
    );
  }

  if (error) {
    return <p className="text-sm text-red-400">{error}</p>;
  }

  if (invoices.length === 0) {
    return (
      <div className="text-center py-10">
        <Receipt className="w-10 h-10 text-[#A1A1A6] mx-auto mb-3" />
        <p className="text-sm text-[#A1A1A6]">Du har inga fakturor ännu.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {invoices.map((inv) => {
        const s = statusLabel(inv.status);
        const date = new Date(inv.created * 1000).toLocaleDateString("sv-SE", {
          year: "numeric", month: "short", day: "numeric",
        });
        const amount = ((inv.amount_paid || inv.amount_due) / 100).toLocaleString("sv-SE", {
          style: "currency", currency: (inv.currency || "sek").toUpperCase(),
          minimumFractionDigits: 0,
        });
        return (
          <div
            key={inv.id}
            className="bg-[#2A2A2E]/40 border border-[#2A2A2E] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center gap-4"
          >
            <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center flex-shrink-0">
              <FileText className="w-5 h-5 text-[#F5F5F7]" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="font-medium text-[#F5F5F7] truncate">
                  {inv.number || "Faktura"}
                </p>
                <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${s.className}`}>
                  {s.label}
                </span>
              </div>
              <p className="text-xs text-[#A1A1A6] mt-0.5">{date} · {amount}</p>
              {inv.description && (
                <p className="text-xs text-[#A1A1A6] mt-0.5 truncate">{inv.description}</p>
              )}
            </div>
            <div className="flex gap-2">
              {inv.invoice_pdf && (
                <Button
                  asChild
                  size="sm"
                  variant="ghost"
                  className="gap-2 text-[#F5F5F7] hover:bg-white/5"
                >
                  <a href={inv.invoice_pdf} target="_blank" rel="noopener noreferrer">
                    <Download className="w-4 h-4" />
                    PDF
                  </a>
                </Button>
              )}
              {inv.hosted_invoice_url && (
                <Button
                  asChild
                  size="sm"
                  className="gap-2 bg-white text-black hover:bg-white/90"
                >
                  <a href={inv.hosted_invoice_url} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="w-4 h-4" />
                    Visa
                  </a>
                </Button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default InvoicesList;
