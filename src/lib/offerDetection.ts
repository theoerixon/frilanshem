// Detects when a request description reads like someone offering services
// instead of asking for help. Heuristic only: warns, never blocks.
const OFFER_PATTERNS: RegExp[] = [
  /\b(jag|vi)\s+(erbjuder|utför|tar\s+på\s+mig|säljer|levererar)\b/i,
  /\b(jag|vi)\s+kan\s+(hjälpa\s+(er|dig|till)|utföra|fixa\s+(det|era|din|ert))\b/i,
  /\bsöker\s+(nya\s+)?(uppdrag|jobb|kunder|arbete|anställning|extrajobb)\b/i,
  /\b(vår|min)\s+(firma|företag|verksamhet)\s+(erbjuder|utför|hjälper)\b/i,
  /\b(ledig\s+tjänst|vi\s+anställer|vi\s+rekryterar|tjänsten\s+innebär)\b/i,
  /\b(kontakta\s+mig\s+för\s+offert|anlita\s+(mig|oss)|boka\s+(mig|oss))\b/i,
  /\bjag\s+är\s+(en\s+)?(erfaren|certifierad|utbildad|frilansande)\b/i,
  /\b(mina|våra)\s+tjänster\b/i,
];

export function looksLikeServiceOffer(text: string): boolean {
  const t = (text || "").trim();
  if (t.length < 12) return false;
  return OFFER_PATTERNS.some((re) => re.test(t));
}
