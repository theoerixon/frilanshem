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
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {assignments.length} uppdrag{" "}
          {selectedCounty && `i ${getCountyName(selectedCounty)}`}
          {selectedMunicipality && selectedCounty && `, ${getMunicipalityName(selectedCounty, selectedMunicipality)}`}
        </p>
      </div>

      <div className="space-y-3.5">
        <AnimatePresence mode="popLayout" initial={false}>
          {assignments.map((assignment, index) => {
            const isNew = newAssignmentIds?.has(assignment.id) ?? false;
            const matchesMine = myCategories?.has(assignment.required_category) ?? false;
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
                onClick={() => onSelect?.(assignment)}
                className={`relative bg-card border rounded-2xl p-5 sm:p-6 cursor-pointer group transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 ${
                  isNew
                    ? "border-primary/60 shadow-[0_0_0_1px_hsl(var(--primary)/0.35),0_10px_40px_-10px_hsl(var(--primary)/0.4)]"
                    : "border-border hover:border-primary/40"
                }`}
              >
                {isNew && (
                  <motion.div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 rounded-2xl ring-2 ring-primary/40"
                    initial={{ opacity: 0.9 }}
                    animate={{ opacity: 0 }}
                    transition={{ duration: 1.6, ease: "easeOut" }}
                  />
                )}

                <div className="flex items-start justify-between gap-4 mb-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                      {isNew && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-primary text-primary-foreground text-[10px] font-bold uppercase tracking-wider rounded-full animate-pulse">
                          Nytt uppdrag
                        </span>
                      )}
                      {matchesMine && !isNew && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-primary/15 text-primary text-[10px] font-semibold uppercase tracking-wider rounded-full">
                          <Sparkles className="w-2.5 h-2.5" />
                          Din kategori
                        </span>
                      )}
                      {assignment.requester_type && (
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider rounded-full ${
                          assignment.requester_type === "foretag"
                            ? "bg-blue-500/15 text-blue-400"
                            : "bg-emerald-500/15 text-emerald-400"
                        }`}>
                          {assignment.requester_type === "foretag" ? <Store className="w-2.5 h-2.5" /> : <User className="w-2.5 h-2.5" />}
                          {assignment.requester_type === "foretag" ? "Företag" : "Privatperson"}
                        </span>
                      )}
                    </div>
                    <h3 className="font-semibold text-base sm:text-lg text-foreground mb-1.5 group-hover:text-primary transition-colors line-clamp-2 leading-snug">
                      {assignment.title}
                    </h3>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Building2 className="w-3.5 h-3.5 flex-shrink-0" />
                      <span className="truncate">{assignment.company_name}</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                    <span className="px-2.5 py-1 bg-primary/10 text-primary text-xs font-medium rounded-full whitespace-nowrap">
                      {categoryLabels[assignment.required_category] || assignment.required_category}
                    </span>
                    {assignment.status === "pending" && (
                      <ExpiryBadge expiresAt={assignment.expires_at} />
                    )}
                  </div>
                </div>

                <p className="text-sm text-muted-foreground line-clamp-2 mb-4 leading-relaxed">
                  {assignment.description}
                </p>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground pt-3 border-t border-border/60">
                  {(assignment.county || assignment.city) && (
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>
                        {assignment.city ||
                          (assignment.municipality && assignment.county
                            ? getMunicipalityName(assignment.county, assignment.municipality)
                            : assignment.county
                              ? getCountyName(assignment.county)
                              : "Sverige")}
                      </span>
                    </div>
                  )}
                  {assignment.timeline && (
                    <div className="flex items-center gap-1.5">
                      <Timer className="w-3.5 h-3.5" />
                      <span>När: {TIMELINE_LABELS[assignment.timeline] || assignment.timeline}</span>
                    </div>
                  )}
                  {assignment.deadline && (
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Deadline: {new Date(assignment.deadline).toLocaleDateString("sv-SE")}</span>
                    </div>
                  )}
                  {assignment.budget_range && (
                    <span className="inline-flex items-center gap-1 text-emerald-500 font-semibold ml-auto">
                      {formatBudget(assignment.budget_range)}
                    </span>
                  )}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
