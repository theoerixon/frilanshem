import { motion, AnimatePresence } from "framer-motion";
import { Briefcase, MapPin, Calendar, Building2, Clock, Info, Sparkles } from "lucide-react";

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { getCountyName, getMunicipalityName } from "@/data/swedenGeoData";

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

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {assignments.length} uppdrag{" "}
          {selectedCounty && `i ${getCountyName(selectedCounty)}`}
          {selectedMunicipality && selectedCounty && `, ${getMunicipalityName(selectedCounty, selectedMunicipality)}`}
        </p>
      </div>

      <AnimatePresence mode="popLayout">
        {assignments.map((assignment, index) => (
          <motion.div
            key={assignment.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ delay: index * 0.05 }}
            onClick={() => onSelect?.(assignment)}
            className="bg-card border border-border rounded-xl p-5 hover:border-primary/30 hover:shadow-md transition-all cursor-pointer group"
          >
            <div className="flex items-start justify-between gap-4 mb-3">
              <div>
                <h3 className="font-semibold text-foreground mb-1 group-hover:text-primary transition-colors">{assignment.title}</h3>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Building2 className="w-3.5 h-3.5" />
                  <span>{assignment.company_name}</span>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1.5">
                <span className="px-2.5 py-1 bg-primary/10 text-primary text-xs font-medium rounded-full whitespace-nowrap">
                  {categoryLabels[assignment.required_category] || assignment.required_category}
                </span>
                {assignment.status === "pending" && (
                  <ExpiryBadge expiresAt={assignment.expires_at} />
                )}
              </div>
            </div>

            <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
              {assignment.description}
            </p>

            <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
              {(assignment.county || assignment.city) && (
                <div className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>
                    {assignment.city || 
                      (assignment.municipality && assignment.county 
                        ? getMunicipalityName(assignment.county, assignment.municipality)
                        : assignment.county 
                          ? getCountyName(assignment.county)
                          : "Sverige"
                      )
                    }
                  </span>
                </div>
              )}
              {assignment.deadline && (
                <div className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Deadline: {new Date(assignment.deadline).toLocaleDateString("sv-SE")}</span>
                </div>
              )}
              {assignment.budget_range && (
                <span className="text-primary font-medium">{assignment.budget_range}</span>
              )}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
