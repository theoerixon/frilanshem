import { Info } from "lucide-react";
import { looksLikeServiceOffer } from "@/lib/offerDetection";

export function OfferWarning({ text }: { text: string }) {
  if (!looksLikeServiceOffer(text)) return null;
  return (
    <div role="status" className="mt-3 flex gap-3 rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">
      <Info className="h-4 w-4 mt-0.5 shrink-0 text-foreground" aria-hidden />
      <p>
        Det ser ut som att du erbjuder dina tjänster. Det här formuläret är för dig som behöver hjälp.{" "}
        <a href="/frilansare/logga-in?mode=signup" className="font-medium text-foreground underline underline-offset-4">
          Skapa frilanskonto
        </a>
      </p>
    </div>
  );
}
