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

function DetailRow({
  icon: Icon,
  label,
  value,
}: {
  icon: ElementType;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-4 py-3.5">
      <div className="p-2 rounded-lg bg-muted/60 text-muted-foreground shrink-0">
        <Icon className="w-4 h-4" strokeWidth={1.75} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[10.5px] font-medium uppercase tracking-[0.14em] text-muted-foreground/80">
          {label}
        </p>
        <p className="text-[15px] text-foreground leading-snug mt-0.5">{value}</p>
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
  const isCompany = assignment.requester_type === "foretag";
  const RequesterIcon = isCompany ? Building2 : User;

  const rows: Array<{ icon: ElementType; label: string; value: string }> = [
    { icon: Tag, label: "Kategori", value: categoryLabel },
  ];
  if (locationString) rows.push({ icon: MapPin, label: "Plats", value: locationString });
  if (assignment.budget_range) rows.push({ icon: Banknote, label: "Ersättning", value: formatBudget(assignment.budget_range) });
  rows.push({ icon: Timer, label: "När behövs det", value: assignment.timeline ? (TIMELINE_LABELS[assignment.timeline] || assignment.timeline) : "Ej angiven" });
  if (assignment.deadline) rows.push({ icon: Calendar, label: "Deadline", value: new Date(assignment.deadline).toLocaleDateString("sv-SE") });
  rows.push({ icon: Clock, label: "Publicerad", value: new Date(assignment.created_at).toLocaleDateString("sv-SE") });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90dvh] overflow-y-auto p-0 rounded-2xl bg-card border-border">
        {/* Minimal, sophisticated header */}
        <div className="px-6 pt-8 pb-6">
          <DialogHeader className="space-y-4 text-center sm:text-center">
            <span className="inline-flex items-center gap-1.5 mx-auto px-2.5 py-1 bg-muted/60 text-muted-foreground text-[11px] font-medium rounded-full">
              <Tag className="w-3 h-3" strokeWidth={2} />
              {categoryLabel}
            </span>
            <DialogTitle className="text-[22px] sm:text-2xl font-semibold text-foreground leading-tight tracking-tight mx-auto max-w-[92%]">
              {assignment.title}
            </DialogTitle>
          </DialogHeader>

          <div className="flex items-center justify-center mt-4">
            <div className={cn(
              "inline-flex items-center gap-2.5 px-3.5 py-2 rounded-2xl border max-w-full",
              isCompany
                ? "bg-blue-500/10 border-blue-500/20"
                : "bg-emerald-500/10 border-emerald-500/20"
            )}>
              <RequesterIcon
                className={cn("w-4 h-4 shrink-0", isCompany ? "text-blue-400" : "text-emerald-400")}
                strokeWidth={2}
              />
              <div className="min-w-0 text-left">
                <div className="flex items-baseline gap-2 min-w-0">
                  <span className="text-[14px] font-semibold text-foreground truncate">{assignment.company_name}</span>
                  <span className={cn(
                    "text-[10px] font-semibold uppercase tracking-wider shrink-0",
                    isCompany ? "text-blue-400" : "text-emerald-400"
                  )}>
                    {isCompany ? "Företag" : "Privatperson"}
                  </span>
                </div>
                {isCompany && assignment.contact_person && (
                  <div className="text-[12px] text-muted-foreground truncate">
                    Kontakt: {assignment.contact_person}
                  </div>
                )}
              </div>
            </div>
          </div>

        </div>

        <div className="h-px bg-border/60 mx-6" />

        {/* Content */}
        <div className="px-6 py-5 space-y-5">
          {/* Description */}
          <div>
            <p className="text-[10.5px] font-medium uppercase tracking-[0.14em] text-muted-foreground/80 mb-2">
              Beskrivning
            </p>
            <p className="text-[15px] text-foreground/90 leading-relaxed whitespace-pre-wrap">
              {assignment.description}
            </p>
          </div>

          {/* Details list */}
          <div className="rounded-2xl bg-muted/25 border border-border/50 px-4 divide-y divide-border/50">
            {rows.map((r) => (
              <DetailRow key={r.label} icon={r.icon} label={r.label} value={r.value} />
            ))}
          </div>

          {assignment.status === "pending" && (
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-muted/40 border border-border/50 text-[13px] text-muted-foreground">
              <Info className="w-4 h-4 shrink-0" strokeWidth={1.75} />
              <span>Kontaktuppgifter delas när du accepterat uppdraget.</span>
            </div>
          )}

          {cantAcceptReason && (
            <div className="flex items-start gap-3 px-4 py-3 rounded-xl bg-destructive/5 border border-destructive/20">
              <AlertTriangle className="w-4 h-4 text-destructive shrink-0 mt-0.5" strokeWidth={1.75} />
              <p className="text-[13px] text-destructive font-medium leading-snug">{cantAcceptReason}</p>
            </div>
          )}

          {assignment.status === "pending" && (
            <div className="space-y-2.5 pt-1">
              <Button
                onClick={handleAccept}
                disabled={!!cantAcceptReason}
                className="w-full h-12 rounded-xl text-[14px] font-semibold bg-emerald-600 hover:bg-emerald-600/90 text-white shadow-lg shadow-emerald-600/20 disabled:opacity-50 disabled:shadow-none disabled:bg-muted disabled:text-muted-foreground"
              >
                <CheckCircle2 className="w-4 h-4 mr-2" strokeWidth={2.25} />
                Godkänn uppdraget
              </Button>
              <p className="text-[11px] text-center text-muted-foreground/80 leading-relaxed">
                Genom att ta dig an uppdraget binder du dig till det. Ingen annan kan ta det.
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
