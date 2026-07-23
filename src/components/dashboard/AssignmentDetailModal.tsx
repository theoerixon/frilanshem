import { motion, AnimatePresence } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Briefcase,
  MapPin,
  Calendar,
  Building2,
  Banknote,
  CheckCircle2,
  AlertTriangle,
  Info,
} from "lucide-react";

function formatBudget(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return trimmed;
  if (/kr|sek|:-/i.test(trimmed)) return trimmed;
  if (/^[\d\s.,-]+$/.test(trimmed)) return `${trimmed} kr`;
  return trimmed;
}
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

interface AssignmentDetailModalProps {
  assignment: Assignment | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categoryLabels: Record<string, string>;
  onAccept?: (id: string) => void;
  canAccept: boolean;
  hasIncompleteAssignment: boolean;
  isSubscribed: boolean;
}

export default function AssignmentDetailModal({
  assignment,
  open,
  onOpenChange,
  categoryLabels,
  onAccept,
  canAccept,
  hasIncompleteAssignment,
  isSubscribed,
}: AssignmentDetailModalProps) {
  if (!assignment) return null;

  const locationParts: string[] = [];
  if (assignment.city) locationParts.push(assignment.city);
  if (assignment.municipality && assignment.county)
    locationParts.push(getMunicipalityName(assignment.county, assignment.municipality));
  if (assignment.county) locationParts.push(getCountyName(assignment.county));
  const locationString = locationParts.length > 0 ? [...new Set(locationParts)].join(", ") : null;

  const handleAccept = () => {
    if (onAccept) {
      onAccept(assignment.id);
      onOpenChange(false);
    }
  };

  const cantAcceptReason = !isSubscribed
    ? "Du behöver ett aktivt abonnemang för att ta dig an uppdrag."
    : hasIncompleteAssignment
    ? "Du har redan ett pågående uppdrag. Slutför det först."
    : !canAccept
    ? "Du har nått maxgränsen för uppdrag denna månad."
    : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg p-0 overflow-hidden bg-card border-border">
        {/* Premium gradient header */}
        <div className="relative bg-gradient-to-br from-primary/10 via-primary/5 to-transparent px-6 pt-6 pb-4">
          <div className="absolute top-3 right-3">
            <span className="px-3 py-1 bg-primary/15 text-primary text-xs font-semibold rounded-full backdrop-blur-sm">
              {categoryLabels[assignment.required_category] || assignment.required_category}
            </span>
          </div>
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-foreground pr-24 leading-tight">
              {assignment.title}
            </DialogTitle>
          </DialogHeader>
          <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
            <Building2 className="w-4 h-4" />
            <span className="font-medium">{assignment.company_name}</span>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 pb-6 space-y-5">
          {/* Description */}
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-2">Beskrivning</h4>
            <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
              {assignment.description}
            </p>
          </div>

          {/* Details grid */}
          <div className="grid grid-cols-2 gap-3">
            {locationString && (
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-muted/50">
                <MapPin className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">Plats</p>
                  <p className="text-sm font-medium text-foreground">{locationString}</p>
                </div>
              </div>
            )}
            {assignment.deadline && (
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-muted/50">
                <Calendar className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">Deadline</p>
                  <p className="text-sm font-medium text-foreground">
                    {new Date(assignment.deadline).toLocaleDateString("sv-SE")}
                  </p>
                </div>
              </div>
            )}
            {assignment.budget_range && (
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-muted/50">
                <Banknote className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">Budget</p>
                  <p className="text-sm font-medium text-foreground">{formatBudget(assignment.budget_range)}</p>
                </div>
              </div>
            )}
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-muted/50">
              <Briefcase className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">Publicerad</p>
                <p className="text-sm font-medium text-foreground">
                  {new Date(assignment.created_at).toLocaleDateString("sv-SE")}
                </p>
              </div>
            </div>
          </div>

          {/* Info about contact details */}
          {assignment.status === "pending" && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-muted/50 border border-border text-xs text-muted-foreground">
              <Info className="w-4 h-4 flex-shrink-0" />
              <span>Kontaktuppgifter delas med dig när du accepterat uppdraget.</span>
            </div>
          )}

          {/* Warning if can't accept */}
          {cantAcceptReason && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-destructive/5 border border-destructive/20">
              <AlertTriangle className="w-4 h-4 text-destructive mt-0.5 flex-shrink-0" />
              <p className="text-sm text-destructive">{cantAcceptReason}</p>
            </div>
          )}

          {/* Accept button */}
          {assignment.status === "pending" && (
            <Button
              onClick={handleAccept}
              disabled={!!cantAcceptReason}
              className="w-full h-12 rounded-xl text-sm font-semibold bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-500/95 hover:to-emerald-600/95 text-white shadow-lg shadow-emerald-500/25 disabled:opacity-50 disabled:shadow-none disabled:from-muted disabled:to-muted disabled:text-muted-foreground"
            >
              <CheckCircle2 className="w-4 h-4 mr-2" />
              Godkänn uppdraget
            </Button>
          )}

          <p className="text-[11px] text-center text-muted-foreground">
            Genom att ta dig an uppdraget binder du dig till det. Ingen annan kan ta det.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
