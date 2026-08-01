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
    <div className="flex items-start gap-3 py-3.5">
      <Icon className="w-4 h-4 mt-0.5 text-muted-foreground shrink-0" strokeWidth={1.75} />
      <p className="text-[13px] text-muted-foreground shrink-0 w-[92px]">{label}</p>
      <p className="text-[14px] text-foreground leading-snug flex-1 min-w-0 text-right">{value}</p>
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
  const timelineLabel = assignment.timeline
    ? TIMELINE_LABELS[assignment.timeline] || assignment.timeline
    : "Ej angiven";

  const rows: Array<{ icon: ElementType; label: string; value: string }> = [];
  if (locationString) rows.push({ icon: MapPin, label: "Plats", value: locationString });
  rows.push({ icon: Tag, label: "Kategori", value: categoryLabel });
  if (assignment.deadline)
    rows.push({
      icon: Calendar,
      label: "Deadline",
      value: new Date(assignment.deadline).toLocaleDateString("sv-SE"),
    });
  rows.push({
    icon: Clock,
    label: "Publicerad",
    value: new Date(assignment.created_at).toLocaleDateString("sv-SE"),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90dvh] p-0 rounded-[28px] bg-[#F5F5F7] dark:bg-[#F5F5F7] border border-white/60 shadow-2xl shadow-black/40 overflow-hidden flex flex-col gap-0">
        <div className="overflow-y-auto flex-1">
          {/* Header */}
          <div className="px-6 pt-8 pb-6 bg-[#F5F5F7]">
            <DialogHeader className="space-y-3 text-left sm:text-left">
              <span className="inline-flex w-fit items-center gap-1.5 px-3 py-1.5 bg-black/5 text-black/60 text-[11px] font-semibold rounded-full">
                <Tag className="w-3 h-3" strokeWidth={2} />
                {categoryLabel}
              </span>
              <DialogTitle className="text-[22px] sm:text-[26px] font-semibold text-[#0F0F10] leading-tight tracking-tight">
                {assignment.title}
              </DialogTitle>
            </DialogHeader>

            <div className="flex items-center gap-3 mt-5">
              <span
                className={cn(
                  "flex items-center justify-center w-10 h-10 rounded-full shrink-0",
                  isCompany ? "bg-[#0F0F10]/8" : "bg-[#0F0F10]/8"
                )}
              >
                <RequesterIcon
                  className={cn("w-5 h-5", isCompany ? "text-[#0F0F10]/80" : "text-[#0F0F10]/80")}
                  strokeWidth={2}
                />
              </span>
              <div className="min-w-0">
                <p className="text-[15px] font-semibold text-[#0F0F10] truncate">
                  {assignment.company_name}
                </p>
                <p className="text-[12px] text-black/50 truncate">
                  {isCompany ? "Företag" : "Privatperson"}
                  {isCompany && assignment.contact_person ? ` · ${assignment.contact_person}` : ""}
                </p>
              </div>
            </div>
          </div>

          {/* Key facts */}
          <div className="px-6 pb-6 bg-[#F5F5F7]">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-white border border-black/5 px-4 py-4 shadow-sm">
                <div className="flex items-center gap-1.5 text-[#0F0F10]/60 mb-2">
                  <Banknote className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span className="text-[10.5px] font-semibold uppercase tracking-[0.12em]">
                    Ersättning
                  </span>
                </div>
                <p className="text-[17px] font-bold text-[#0F0F10] leading-snug">
                  {assignment.budget_range ? formatBudget(assignment.budget_range) : "Ej angiven"}
                </p>
              </div>
              <div className="rounded-2xl bg-white border border-black/5 px-4 py-4 shadow-sm">
                <div className="flex items-center gap-1.5 text-[#0F0F10]/60 mb-2">
                  <Timer className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span className="text-[10.5px] font-semibold uppercase tracking-[0.12em]">
                    Tidsram
                  </span>
                </div>
                <p className="text-[17px] font-bold text-[#0F0F10] leading-snug">
                  {timelineLabel}
                </p>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="px-6 pt-6 pb-8 space-y-6 bg-[#FAFAFA]">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-black/40 mb-2">
                Beskrivning
              </p>
              <p className="text-[15px] text-[#0F0F10]/85 leading-relaxed whitespace-pre-wrap">
                {assignment.description}
              </p>
            </div>

            <div className="rounded-2xl border border-black/5 bg-white px-4 divide-y divide-black/[0.06]">
              {rows.map((r) => (
                <DetailRow key={r.label} icon={r.icon} label={r.label} value={r.value} />
              ))}
            </div>

            {assignment.status === "pending" && (
              <div className="flex items-start gap-2.5 rounded-2xl bg-[#0F0F10]/[0.03] border border-black/5 px-3.5 py-3 text-[12.5px] text-black/55">
                <Info className="w-4 h-4 shrink-0 mt-px" strokeWidth={1.75} />
                <span className="leading-snug">Kontaktuppgifter delas när du accepterat uppdraget.</span>
              </div>
            )}
          </div>
        </div>

        {/* Sticky footer */}
        {assignment.status === "pending" && (
          <div className="border-t border-black/5 bg-[#F5F5F7]/95 backdrop-blur px-6 py-5 space-y-3">
            {cantAcceptReason && (
              <div className="flex items-start gap-2.5 rounded-2xl bg-[#fff0f0] border border-[#ffcece] px-3.5 py-3">
                <AlertTriangle className="w-4 h-4 text-[#d32f2f] shrink-0 mt-px" strokeWidth={2} />
                <p className="text-[12.5px] text-[#d32f2f] leading-snug font-medium">{cantAcceptReason}</p>
              </div>
            )}
            <Button
              onClick={handleAccept}
              disabled={!!cantAcceptReason}
              className="w-full h-12 rounded-2xl text-[14px] font-semibold bg-[#0F0F10] hover:bg-[#0F0F10]/85 text-white shadow-lg shadow-black/10 disabled:opacity-50 disabled:shadow-none disabled:bg-black/20 disabled:text-black/40"
            >
              <CheckCircle2 className="w-4 h-4 mr-2" strokeWidth={2.25} />
              Godkänn uppdraget
            </Button>
            <p className="text-[11px] text-center text-black/45 leading-relaxed">
              Genom att ta dig an uppdraget binder du dig till det. Ingen annan kan ta det.
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
