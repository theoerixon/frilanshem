import { useEffect, useState } from "react";
import { Loader2, Download, Receipt, ChevronRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface Invoice {
  id: string;
  number: string | null;
  created: number;
  amount_paid: number;
  currency: string;
  status: string | null;
  hosted_invoice_url: string | null;
  invoice_pdf: string | null;
  description: string | null;
}

const planFromDescription = (d: string | null) => {
  if (!d) return "Abonnemang";
  if (/premium/i.test(d)) return "Premium";
  if (/pro/i.test(d)) return "Pro";
  if (/standard|bas/i.test(d)) return "Standard";
  return "Abonnemang";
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
        const list: Invoice[] = data?.invoices ?? [];
        setInvoices(list.filter((i) => i.status === "paid" && i.amount_paid > 0));
      } catch {
        setError("Kunde inte hämta kvitton.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-10">
        <Loader2 className="w-5 h-5 animate-spin text-[#A1A1A6]" />
      </div>
    );
  }

  if (error) return <p className="text-sm text-red-400">{error}</p>;

  if (invoices.length === 0) {
    return (
      <div className="text-center py-8">
        <Receipt className="w-8 h-8 text-[#A1A1A6] mx-auto mb-3" />
        <p className="text-sm text-[#F5F5F7]">Inga betalningar ännu</p>
        <p className="text-xs text-[#A1A1A6] mt-1">Dina kvitton visas här efter första betalningen.</p>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-white/10 -mx-1">
      {invoices.map((inv) => {
        const date = new Date(inv.created * 1000).toLocaleDateString("sv-SE", {
          year: "numeric", month: "long", day: "numeric",
        });
        const amount = (inv.amount_paid / 100).toLocaleString("sv-SE", {
          style: "currency", currency: (inv.currency || "sek").toUpperCase(), minimumFractionDigits: 0,
        });
        const href = inv.hosted_invoice_url || inv.invoice_pdf || undefined;
        return (
          <li key={inv.id} className="flex items-center gap-3 py-3.5 px-1">
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 min-w-0 flex items-center gap-3 group"
            >
              <div className="flex-1 min-w-0">
                <p className="text-[15px] font-medium text-[#F5F5F7]">{planFromDescription(inv.description)}</p>
                <p className="text-xs text-[#A1A1A6] mt-0.5">{date} · Betald</p>
              </div>
              <span className="text-[15px] font-semibold text-[#F5F5F7] tabular-nums">{amount}</span>
              <ChevronRight className="w-4 h-4 text-[#A1A1A6] group-hover:text-[#F5F5F7] transition-colors" />
            </a>
            {inv.invoice_pdf && (
              <a
                href={inv.invoice_pdf}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Ladda ner kvitto som PDF"
                className="w-9 h-9 rounded-full border border-white/15 flex items-center justify-center text-[#F5F5F7] hover:bg-white/10 transition-colors"
              >
                <Download className="w-4 h-4" />
              </a>
            )}
          </li>
        );
      })}
    </ul>
  );
};

export default InvoicesList;
