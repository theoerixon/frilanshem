import { motion, AnimatePresence } from "framer-motion";
import { Briefcase, MapPin, Calendar, Building2, Clock, Info, Sparkles, Timer, User, Store } from "lucide-react";

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { getCountyName, getMunicipalityName } from "@/data/swedenGeoData";

const TIMELINE_LABELS: Record<string, string> = {
  asap: "Så snart som möjligt",
  "1week": "Inom 1 vecka",
  "2weeks": "Inom 2 veckor",
  "1month": "Inom 1 månad",
  flexible: "Flexibelt",
};

function getDaysRemaining(expiresAt: string | null): number | null {
  if (!expiresAt) return null;
  const now = new Date();
  const expires = new Date(expiresAt);
  const diff = expires.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

function ExpiryBadge({ expiresAt }: { expiresAt: string | null }) {
  const days = getDaysRemaining(expiresAt);
  if (days === null) return null;

  const isUrgent = days <= 3;
  const isWarning = days <= 7;

  return (
    <TooltipProvider delayDuration={300}>
      <Tooltip>
        <TooltipTrigger asChild>
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium cursor-help ${
              isUrgent
                ? "bg-destructive/15 text-destructive"
                : isWarning
                ? "bg-amber-500/15 text-amber-500"
                : "bg-muted text-muted-foreground"
            }`}
          >
            <Clock className="w-3 h-3" />
            {days === 0 ? "Utgår idag" : days === 1 ? "1 dag kvar" : `${days} dagar kvar`}
          </span>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="max-w-[260px] text-xs leading-relaxed">
          <p className="font-semibold mb-1">Uppdrag utgår efter 30 dagar</p>
          <p>3 dagar innan utgång skickas ett mejl till uppdragsgivaren med möjlighet att förlänga annonsen ytterligare 30 dagar. Om ingen bekräftelse sker tas uppdraget bort automatiskt.</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

interface Assignment {
  id: string;
  title: string;
  description: string;
  company_name: string;
  contact_person?: string | null;
  required_category: string;
  budget_range: string | null;
  deadline: string | null;
  timeline: string | null;
  requester_type: string | null;
  status: string;
  created_at: string;
  county: string | null;
  municipality: string | null;
  city: string | null;
  expires_at: string | null;
}

interface FilteredAssignmentListProps {
  assignments: Assignment[];
  loading: boolean;
  categoryLabels: Record<string, string>;
  selectedCounty: string | null;
  selectedMunicipality: string | null;
  onSelect?: (assignment: Assignment) => void;
  newAssignmentIds?: Set<string>;
  myCategories?: Set<string>;
}

export default function FilteredAssignmentList({
  assignments,
  loading,
  categoryLabels,
  selectedCounty,
  selectedMunicipality,
  onSelect,
  newAssignmentIds,
  myCategories,
}: FilteredAssignmentListProps) {

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (assignments.length === 0) {
    return (
      <div className="text-center py-12">
        <Briefcase className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-medium mb-2">Inga uppdrag</h3>
        <p className="text-muted-foreground text-sm">
          {selectedCounty 
            ? `Inga tillgängliga uppdrag i ${getCountyName(selectedCounty)}${selectedMunicipality ? `, ${getMunicipalityName(selectedCounty, selectedMunicipality)}` : ""}`
            : "Inga tillgängliga uppdrag just nu"
          }
        </p>
      </div>
    );
  }

  const formatBudget = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return trimmed;
    // Already a range (contains dash between numbers)
    if (/\d\s*[-–]\s*\d/.test(trimmed)) {
      return /kr|sek|:-/i.test(trimmed) ? trimmed : `${trimmed} kr`;
    }
    // Single number → show as "Upp till X kr" to signal it's a max, not fixed
    if (/^[\d\s.,]+$/.test(trimmed)) return `Upp till ${trimmed} kr`;
    if (/kr|sek|:-/i.test(trimmed)) return trimmed;
    return trimmed;
  };

  return (
    <div>
      <div className="space-y-3.5">

        <AnimatePresence mode="popLayout" initial={false}>
          {assignments.map((assignment, index) => {
            const isNew = newAssignmentIds?.has(assignment.id) ?? false;
            const matchesMine = myCategories?.has(assignment.required_category) ?? false;
            const locationText =
              assignment.city ||
              (assignment.municipality && assignment.county
                ? getMunicipalityName(assignment.county, assignment.municipality)
                : assignment.county
                  ? getCountyName(assignment.county)
                  : null);
            return (
              <motion.div
                key={assignment.id}
                layout
                initial={isNew ? { opacity: 0, y: -24, scale: 0.98 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.98 }}
                transition={{
                  type: "spring",
                  stiffness: 260,
                  damping: 28,
                  delay: isNew ? 0 : Math.min(index, 6) * 0.03,
                }}
                role="button"
                tabIndex={0}
                aria-label={`Visa uppdrag: ${assignment.title}`}
                onClick={() => onSelect?.(assignment)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelect?.(assignment);
                  }
                }}
                className={`relative rounded-[22px] overflow-hidden cursor-pointer group transition-all duration-500 bg-gradient-to-b from-white/[0.055] to-white/[0.015] border shadow-[0_1px_0_hsl(0_0%_100%/0.05)_inset,0_18px_40px_-28px_hsl(0_0%_0%/0.9)] hover:-translate-y-[3px] hover:shadow-[0_1px_0_hsl(0_0%_100%/0.08)_inset,0_28px_60px_-30px_hsl(0_0%_0%/1)] ${
                  isNew
                    ? "border-white/25"
                    : "border-white/[0.09] hover:border-white/20"
                }`}
              >
                {/* Top hairline sheen */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
                />
                {isNew && (
                  <motion.div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 rounded-[22px] ring-1 ring-white/30"
                    initial={{ opacity: 0.9 }}
                    animate={{ opacity: 0 }}
                    transition={{ duration: 1.6, ease: "easeOut" }}
                  />
                )}

                {/* Header: badges + expiry */}
                <div className="px-5 pt-5 pb-3.5 flex items-start justify-between gap-3">
                  <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                    {isNew && (
                      <span className="px-2 py-0.5 bg-foreground text-background text-[10px] font-bold uppercase tracking-[0.12em] rounded-full">
                        Nytt
                      </span>
                    )}
                    {(() => {
                      const isCompany = assignment.requester_type === "foretag";
                      return (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] rounded-full bg-white/[0.06] text-foreground/80 border border-white/[0.08]">
                          {isCompany ? <Store className="w-2.5 h-2.5" /> : <User className="w-2.5 h-2.5" />}
                          {isCompany ? "Företag" : "Privatperson"}
                        </span>
                      );
                    })()}
                    <span className="px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] rounded-full text-muted-foreground border border-white/[0.06]">
                      {categoryLabels[assignment.required_category] || assignment.required_category}
                    </span>
                    {matchesMine && !isNew && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-white/[0.06] text-foreground/80 text-[10px] font-semibold uppercase tracking-[0.12em] rounded-full">
                        <Sparkles className="w-2.5 h-2.5" />
                        Din kategori
                      </span>
                    )}
                  </div>
                  {assignment.status === "pending" && (
                    <div className="shrink-0">
                      <ExpiryBadge expiresAt={assignment.expires_at} />
                    </div>
                  )}
                </div>

                {/* Title + company */}
                <div className="px-5 space-y-1.5">
                  <h3 className="text-foreground text-[19px] sm:text-xl font-semibold leading-snug tracking-[-0.02em] line-clamp-2">
                    {assignment.title}
                  </h3>
                  <div className="flex items-start gap-2 text-sm">
                    {assignment.requester_type === "foretag" ? (
                      <Building2 className="w-3.5 h-3.5 shrink-0 text-muted-foreground mt-[3px]" strokeWidth={1.75} />
                    ) : (
                      <User className="w-3.5 h-3.5 shrink-0 text-muted-foreground mt-[3px]" strokeWidth={1.75} />
                    )}
                    <div className="min-w-0">
                      <div className="truncate font-medium text-foreground/90">{assignment.company_name}</div>
                      {assignment.requester_type === "foretag" && assignment.contact_person && (
                        <div className="truncate text-[12px] text-muted-foreground">
                          Kontakt: {assignment.contact_person}
                        </div>
                      )}
                    </div>
                  </div>
                </div>


                {/* Description */}
                <p className="px-5 mt-3 text-[13.5px] text-muted-foreground leading-relaxed line-clamp-2">
                  {assignment.description}
                </p>

                {/* Meta strip */}
                <div className="px-5 pt-4 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[12px] text-muted-foreground">
                  {locationText && (
                    <span className="inline-flex items-center gap-1.5 min-w-0 rounded-full bg-white/[0.04] px-2.5 py-1">
                      <MapPin className="w-3.5 h-3.5 shrink-0 opacity-70" />
                      <span className="truncate">{locationText}</span>
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5 min-w-0 rounded-full bg-white/[0.04] px-2.5 py-1">
                    <Timer className="w-3.5 h-3.5 shrink-0 opacity-70" />
                    <span className="truncate">
                      {assignment.timeline
                        ? TIMELINE_LABELS[assignment.timeline] || assignment.timeline
                        : "Tidsram ej angiven"}
                    </span>
                  </span>
                  {assignment.deadline && (
                    <span className="inline-flex items-center gap-1.5 min-w-0 rounded-full bg-white/[0.04] px-2.5 py-1">
                      <Calendar className="w-3.5 h-3.5 shrink-0 opacity-70" />
                      <span className="truncate">{new Date(assignment.deadline).toLocaleDateString("sv-SE")}</span>
                    </span>
                  )}
                </div>

                {/* Budget anchor */}
                <div className="mt-4 px-5 py-4 border-t border-white/[0.06] bg-white/[0.02] flex items-center justify-between gap-4">
                  <div className="flex flex-col min-w-0">
                    <span className="text-muted-foreground text-[10px] uppercase font-semibold tracking-[0.18em]">
                      Ersättning
                    </span>
                    <span className="text-foreground font-semibold text-lg leading-tight tracking-[-0.02em] truncate">
                      {assignment.budget_range ? formatBudget(assignment.budget_range) : "Ej angivet"}
                    </span>
                  </div>
                  <span className="px-5 py-2 bg-foreground text-background text-[13px] font-medium rounded-full whitespace-nowrap transition-all duration-300 group-hover:shadow-[0_8px_24px_-10px_hsl(0_0%_100%/0.45)]">
                    Visa
                  </span>
                </div>

              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
