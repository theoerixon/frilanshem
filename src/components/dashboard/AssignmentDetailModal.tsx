import { type ElementType } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  MapPin,
  Calendar,
  Building2,
  Banknote,
  CheckCircle2,
  AlertTriangle,
  Info,
  Tag,
  Clock,
  Timer,
  User,
  Store,
} from "lucide-react";

const TIMELINE_LABELS: Record<string, string> = {
  asap: "Så snart som möjligt",
  "1week": "Inom 1 vecka",
  "2weeks": "Inom 2 veckor",
  "1month": "Inom 1 månad",
  flexible: "Flexibelt",
};
import { cn } from "@/lib/utils";
import { getCountyName, getMunicipalityName } from "@/data/swedenGeoData";


function formatBudget(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return trimmed;
  if (/\d\s*[-–]\s*\d/.test(trimmed)) {
    return /kr|sek|:-/i.test(trimmed) ? trimmed : `${trimmed} kr`;
  }
  if (/^[\d\s.,]+$/.test(trimmed)) return `Upp till ${trimmed} kr`;
  if (/kr|sek|:-/i.test(trimmed)) return trimmed;
  return trimmed;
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

function DetailItem({
  icon: Icon,
  label,
  value,
  containerClass,
  iconClass,
}: {
  icon: ElementType;
  label: string;
  value: string;
  containerClass?: string;
  iconClass?: string;
}) {
  return (
    <div className={cn("flex items-start gap-3 p-3.5 rounded-xl bg-muted/50 border border-border/60", containerClass)}>
      <div className={cn("p-2 rounded-lg bg-primary/10 text-primary shrink-0", iconClass)}>
        <Icon className="w-4 h-4" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-0.5">
          {label}
        </p>
        <p className="text-sm font-medium text-foreground leading-snug">{value}</p>
      </div>
    </div>
  );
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

  const categoryLabel = categoryLabels[assignment.required_category] || assignment.required_category;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90dvh] overflow-y-auto p-0 rounded-2xl bg-card border-border">
        {/* Premium centered header */}
        <div className="relative text-center px-6 pt-6 pb-5 bg-gradient-to-br from-primary/15 via-primary/5 to-transparent">
          <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />

          <DialogHeader className="space-y-3 text-center sm:text-center">
            <span className="inline-flex items-center gap-1.5 mx-auto px-3 py-1.5 bg-primary/15 text-primary text-xs font-semibold rounded-full backdrop-blur-sm border border-primary/10">
              <Tag className="w-3.5 h-3.5" />
              {categoryLabel}
            </span>
            <DialogTitle className="text-xl sm:text-2xl font-bold text-foreground leading-tight mx-auto max-w-[90%]">
              {assignment.title}
            </DialogTitle>
          </DialogHeader>

          <div className="flex items-center justify-center gap-2 mt-3 text-sm text-muted-foreground flex-wrap">
            <div className="p-1.5 rounded-full bg-secondary/60">
              <Building2 className="w-4 h-4" />
            </div>
            <span className="font-medium">{assignment.company_name}</span>
            {assignment.requester_type && (
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider rounded-full ${
                assignment.requester_type === "foretag"
                  ? "bg-blue-500/15 text-blue-400"
                  : "bg-emerald-500/15 text-emerald-400"
              }`}>
                {assignment.requester_type === "foretag" ? <Store className="w-3 h-3" /> : <User className="w-3 h-3" />}
                {assignment.requester_type === "foretag" ? "Företag" : "Privatperson"}
              </span>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="px-6 pb-6 space-y-6">
          {/* Description */}
          <div className="bg-muted/30 rounded-2xl p-4 border border-border/60">
            <div className="flex items-center gap-2 mb-2.5">
              <div className="h-4 w-1 rounded-full bg-primary" />
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Beskrivning
              </h4>
            </div>
            <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
              {assignment.description}
            </p>
          </div>

          {/* Details grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <DetailItem
              icon={Tag}
              label="Kategori"
              value={categoryLabel}
              iconClass="bg-primary/15 text-primary"
            />
            {locationString && (
              <DetailItem
                icon={MapPin}
                label="Plats"
                value={locationString}
                iconClass="bg-blue-500/10 text-blue-500"
              />
            )}
            {assignment.budget_range && (
              <DetailItem
                icon={Banknote}
                label="Budget"
                value={formatBudget(assignment.budget_range)}
                iconClass="bg-emerald-500/10 text-emerald-500"
              />
            )}
            {assignment.deadline && (
              <DetailItem
                icon={Calendar}
                label="Deadline"
                value={new Date(assignment.deadline).toLocaleDateString("sv-SE")}
                iconClass="bg-amber-500/10 text-amber-500"
              />
            )}
            {assignment.timeline && (
              <DetailItem
                icon={Timer}
                label="När behövs det"
                value={TIMELINE_LABELS[assignment.timeline] || assignment.timeline}
                iconClass="bg-purple-500/10 text-purple-500"
              />
            )}
            <DetailItem
              icon={Clock}
              label="Publicerad"
              value={new Date(assignment.created_at).toLocaleDateString("sv-SE")}
              iconClass="bg-muted text-muted-foreground"
            />
          </div>

          {/* Info about contact details */}
          {assignment.status === "pending" && (
            <div className="flex items-center gap-3 p-4 rounded-2xl bg-primary/5 border border-primary/10 text-sm text-foreground">
              <div className="p-1.5 rounded-full bg-primary/10 text-primary shrink-0">
                <Info className="w-4 h-4" />
              </div>
              <span>Kontaktuppgifter delas med dig när du accepterat uppdraget.</span>
            </div>
          )}

          {/* Warning if can't accept */}
          {cantAcceptReason && (
            <div className="flex items-start gap-3 p-4 rounded-2xl bg-destructive/5 border border-destructive/20">
              <div className="p-1.5 rounded-full bg-destructive/10 text-destructive shrink-0">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <p className="text-sm text-destructive font-medium">{cantAcceptReason}</p>
            </div>
          )}

          {/* Accept button */}
          {assignment.status === "pending" && (
            <div className="space-y-3">
              <Button
                onClick={handleAccept}
                disabled={!!cantAcceptReason}
                className="w-full h-12 rounded-xl text-sm font-semibold bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-500/95 hover:to-emerald-600/95 text-white shadow-lg shadow-emerald-500/25 disabled:opacity-50 disabled:shadow-none disabled:from-muted disabled:to-muted disabled:text-muted-foreground"
              >
                <CheckCircle2 className="w-4 h-4 mr-2" />
                Godkänn uppdraget
              </Button>
              <p className="text-[11px] text-center text-muted-foreground leading-relaxed">
                Genom att ta dig an uppdraget binder du dig till det. Ingen annan kan ta det.
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
