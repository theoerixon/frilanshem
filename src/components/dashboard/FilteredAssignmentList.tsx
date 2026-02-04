import { motion, AnimatePresence } from "framer-motion";
import { Briefcase, MapPin, Calendar, Building2 } from "lucide-react";
import { getCountyName, getMunicipalityName } from "@/data/swedenGeoData";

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
}

interface FilteredAssignmentListProps {
  assignments: Assignment[];
  loading: boolean;
  categoryLabels: Record<string, string>;
  selectedCounty: string | null;
  selectedMunicipality: string | null;
  onAccept?: (id: string) => void;
  onDecline?: (id: string) => void;
  canAccept: boolean;
}

export default function FilteredAssignmentList({
  assignments,
  loading,
  categoryLabels,
  selectedCounty,
  selectedMunicipality,
  onAccept,
  onDecline,
  canAccept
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
            className="bg-card border border-border rounded-xl p-5 hover:border-primary/30 transition-colors"
          >
            <div className="flex items-start justify-between gap-4 mb-3">
              <div>
                <h3 className="font-semibold text-foreground mb-1">{assignment.title}</h3>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Building2 className="w-3.5 h-3.5" />
                  <span>{assignment.company_name}</span>
                </div>
              </div>
              <span className="px-2.5 py-1 bg-primary/10 text-primary text-xs font-medium rounded-full whitespace-nowrap">
                {categoryLabels[assignment.required_category] || assignment.required_category}
              </span>
            </div>

            <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
              {assignment.description}
            </p>

            <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground mb-4">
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

            {onAccept && onDecline && (
              <div className="flex gap-2">
                <button
                  onClick={() => onAccept(assignment.id)}
                  disabled={!canAccept}
                  className="flex-1 h-9 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Acceptera
                </button>
                <button
                  onClick={() => onDecline(assignment.id)}
                  className="flex-1 h-9 bg-muted text-muted-foreground rounded-lg text-sm font-medium hover:bg-muted/80 transition-colors"
                >
                  Neka
                </button>
              </div>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
