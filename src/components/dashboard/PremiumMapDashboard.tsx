import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import FilteredAssignmentList from "./FilteredAssignmentList";
import AssignmentDetailModal from "./AssignmentDetailModal";
import WatchPanel from "./WatchPanel";
import { getCountiesArray, getMunicipalitiesArray, getCitiesArray } from "@/data/swedenGeoData";
import { serviceCategories } from "@/data/serviceCategories";
import { supabase } from "@/integrations/supabase/client";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Filter, X, Sparkles, ChevronDown, Bell } from "lucide-react";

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

interface PremiumMapDashboardProps {
  assignments: Assignment[];
  loading: boolean;
  categoryLabels: Record<string, string>;
  myCategories?: string[];
  freelancerId?: string;
  onAccept?: (id: string) => void;
  canAccept: boolean;
  hasIncompleteAssignment: boolean;
  isSubscribed: boolean;
  newAssignmentIds?: Set<string>;
}


const CATEGORY_ALL = "__all__";
const CATEGORY_MINE = "__mine__";

export default function PremiumMapDashboard({
  assignments,
  loading,
  categoryLabels,
  myCategories = [],
  freelancerId,
  onAccept,
  canAccept,
  hasIncompleteAssignment,
  isSubscribed,
  newAssignmentIds,
}: PremiumMapDashboardProps) {

  const [selectedCounty, setSelectedCounty] = useState<string | null>(null);
  const [selectedMunicipality, setSelectedMunicipality] = useState<string | null>(null);
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string>(
    myCategories.length > 0 ? CATEGORY_MINE : CATEGORY_ALL
  );
  const [customCategories, setCustomCategories] = useState<Array<{ category: string; label: string }>>([]);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [activePanel, setActivePanel] = useState<"filter" | "watch" | null>(null);
  const [watchCount, setWatchCount] = useState(0);

  const counties = useMemo(() => getCountiesArray(), []);

  useEffect(() => {
    supabase.rpc("get_custom_categories").then(({ data }) => {
      if (data) setCustomCategories(data as any);
    });
  }, []);

  useEffect(() => {
    if (myCategories.length > 0 && categoryFilter === CATEGORY_ALL) {
      setCategoryFilter(CATEGORY_MINE);
    }
  }, [myCategories.length]);

  const myCategoriesSet = useMemo(() => new Set(myCategories), [myCategories]);

  const filteredAssignments = useMemo(() => {
    const filtered = assignments.filter((assignment) => {
      if (selectedCity && assignment.city !== selectedCity) return false;
      if (selectedMunicipality && assignment.municipality !== selectedMunicipality) return false;
      if (selectedCounty && assignment.county !== selectedCounty) return false;
      if (categoryFilter === CATEGORY_MINE) {
        if (!myCategoriesSet.has(assignment.required_category)) return false;
      } else if (categoryFilter !== CATEGORY_ALL) {
        if (assignment.required_category !== categoryFilter) return false;
      }
      return true;
    });

    // Sort: "new" first, then matches my categories, then newest
    return filtered.slice().sort((a, b) => {
      const aNew = newAssignmentIds?.has(a.id) ? 1 : 0;
      const bNew = newAssignmentIds?.has(b.id) ? 1 : 0;
      if (aNew !== bNew) return bNew - aNew;

      const aMine = myCategoriesSet.has(a.required_category) ? 1 : 0;
      const bMine = myCategoriesSet.has(b.required_category) ? 1 : 0;
      if (aMine !== bMine) return bMine - aMine;

      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [assignments, selectedCounty, selectedMunicipality, selectedCity, categoryFilter, myCategoriesSet, newAssignmentIds]);


  const availableMunicipalities = useMemo(() => {
    if (!selectedCounty) return [];
    return getMunicipalitiesArray(selectedCounty);
  }, [selectedCounty]);

  const availableCities = useMemo(() => {
    if (!selectedCounty || !selectedMunicipality) return [];
    return getCitiesArray(selectedCounty, selectedMunicipality);
  }, [selectedCounty, selectedMunicipality]);

  const handleReset = () => {
    setSelectedCounty(null);
    setSelectedMunicipality(null);
    setSelectedCity(null);
    setCategoryFilter(myCategories.length > 0 ? CATEGORY_MINE : CATEGORY_ALL);
  };

  const hasActiveFilter =
    selectedCounty ||
    selectedMunicipality ||
    selectedCity ||
    (categoryFilter !== CATEGORY_ALL && categoryFilter !== CATEGORY_MINE);

  const activeFilterSummary = useMemo(() => {
    const parts: string[] = [];
    if (categoryFilter === CATEGORY_MINE) parts.push("Mina kategorier");
    else if (categoryFilter !== CATEGORY_ALL) parts.push(categoryLabels[categoryFilter] || categoryFilter);
    if (selectedCounty) parts.push(getCountiesArray().find((c) => c.id === selectedCounty)?.name || selectedCounty);
    if (selectedMunicipality) parts.push(getMunicipalitiesArray(selectedCounty || "").find((m) => m.id === selectedMunicipality)?.name || selectedMunicipality);
    if (selectedCity) parts.push(selectedCity);
    return parts;
  }, [categoryFilter, selectedCounty, selectedMunicipality, selectedCity, categoryLabels]);

  const panelTransition = { duration: 0.32, ease: [0.22, 0.61, 0.36, 1] as const };

  const toggle = (panel: "filter" | "watch") =>
    setActivePanel((cur) => (cur === panel ? null : panel));

  return (
    <div className="space-y-5">
      {/* Trigger row: Filter + Bevakning */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-center gap-2.5 pt-1"
      >
        {/* Filter */}
        <button
          onClick={() => toggle("filter")}
          aria-expanded={activePanel === "filter"}
          className={`group relative inline-flex items-center gap-2.5 rounded-full border pl-1.5 pr-3.5 py-1.5 text-sm font-medium transition-all duration-300 ${
            activePanel === "filter"
              ? "bg-foreground text-background border-foreground"
              : "bg-card text-foreground border-border hover:border-border/80"
          }`}
        >
          <span
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
              activePanel === "filter" ? "bg-background/15" : "bg-primary/10"
            }`}
          >
            <Filter className={`w-4 h-4 ${activePanel === "filter" ? "text-background" : "text-primary"}`} />
          </span>
          <span>Filter</span>
          <motion.span animate={{ rotate: activePanel === "filter" ? 180 : 0 }} transition={{ duration: 0.25 }}>
            <ChevronDown className="w-4 h-4 opacity-70" />
          </motion.span>
          {hasActiveFilter && activePanel !== "filter" && (
            <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-primary text-primary-foreground text-[10px] font-semibold flex items-center justify-center ring-2 ring-background">
              {activeFilterSummary.length}
            </span>
          )}
        </button>

        {/* Bevakning */}
        {freelancerId && (
          <button
            onClick={() => toggle("watch")}
            aria-expanded={activePanel === "watch"}
            className={`group relative inline-flex items-center gap-2.5 rounded-full border pl-1.5 pr-3.5 py-1.5 text-sm font-medium transition-all duration-300 ${
              activePanel === "watch"
                ? "bg-foreground text-background border-foreground"
                : "bg-card text-foreground border-border hover:border-border/80"
            }`}
          >
            <span
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                activePanel === "watch" ? "bg-background/15" : "bg-primary/10"
              }`}
            >
              <Bell className={`w-4 h-4 ${activePanel === "watch" ? "text-background" : "text-primary"}`} />
            </span>
            <span>Bevakning</span>
            <motion.span animate={{ rotate: activePanel === "watch" ? 180 : 0 }} transition={{ duration: 0.25 }}>
              <ChevronDown className="w-4 h-4 opacity-70" />
            </motion.span>
            {watchCount > 0 && activePanel !== "watch" && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-primary text-primary-foreground text-[10px] font-semibold flex items-center justify-center ring-2 ring-background">
                {watchCount}
              </span>
            )}
          </button>
        )}
      </motion.div>

      {/* Expanding panel — always directly under the buttons, only one at a time */}
      <AnimatePresence initial={false} mode="wait">
        {activePanel && (
          <motion.div
            key={activePanel}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={panelTransition}
            className="overflow-hidden"
          >
            <motion.div
              initial={{ y: -8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ ...panelTransition, delay: 0.04 }}
              className="bg-card border border-border rounded-2xl overflow-hidden"
            >
              {activePanel === "filter" ? (
                <div className="p-5 space-y-5">
                  {/* Category filter */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Kategori
                    </label>
                    <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                      <SelectTrigger className="w-full bg-background border-border text-foreground focus:ring-1 focus:ring-primary focus:ring-offset-0">
                        <SelectValue placeholder="Välj kategori" />
                      </SelectTrigger>
                      <SelectContent position="popper" side="bottom" sideOffset={6} avoidCollisions={false} className="bg-popover z-50 max-h-[min(400px,var(--radix-select-content-available-height))]">
                        {myCategories.length > 0 && (
                          <SelectItem value={CATEGORY_MINE}>
                            <span className="inline-flex items-center gap-2">
                              <Sparkles className="w-3.5 h-3.5" />
                              Mina kategorier ({myCategories.length})
                            </span>
                          </SelectItem>
                        )}
                        <SelectItem value={CATEGORY_ALL}>Alla kategorier</SelectItem>
                        {serviceCategories.map((group) => (
                          <div key={group.id}>
                            <div className="px-2 pt-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                              {group.label}
                            </div>
                            {group.subcategories.map((sub) => (
                              <SelectItem key={sub.value} value={sub.value}>
                                {sub.emoji ? `${sub.emoji} ${sub.label}` : sub.label}
                              </SelectItem>
                            ))}
                          </div>
                        ))}
                        {customCategories.length > 0 && (
                          <>
                            <div className="px-2 pt-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                              Övriga kategorier
                            </div>
                            {customCategories.map((c) => (
                              <SelectItem key={c.category} value={c.category}>
                                {c.label}
                              </SelectItem>
                            ))}
                          </>
                        )}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Location filters */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Plats
                    </label>
                    <div className="grid grid-cols-1 gap-3">
                      <Select
                        value={selectedCounty || ""}
                        onValueChange={(value) => {
                          setSelectedCounty(value || null);
                          setSelectedMunicipality(null);
                          setSelectedCity(null);
                        }}
                      >
                        <SelectTrigger className="w-full bg-background border-border text-foreground focus:ring-1 focus:ring-primary focus:ring-offset-0">
                          <SelectValue placeholder="Välj län" />
                        </SelectTrigger>
                        <SelectContent position="popper" side="bottom" sideOffset={6} avoidCollisions={false} className="bg-popover z-50 max-h-[min(320px,var(--radix-select-content-available-height))]">
                          {counties.map((county) => (
                            <SelectItem key={county.id} value={county.id}>{county.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      {selectedCounty && availableMunicipalities.length > 0 && (
                        <Select
                          value={selectedMunicipality || ""}
                          onValueChange={(value) => {
                            setSelectedMunicipality(value || null);
                            setSelectedCity(null);
                          }}
                        >
                          <SelectTrigger className="w-full bg-background border-border text-foreground focus:ring-1 focus:ring-primary focus:ring-offset-0">
                            <SelectValue placeholder="Välj kommun" />
                          </SelectTrigger>
                          <SelectContent position="popper" side="bottom" sideOffset={6} avoidCollisions={false} className="bg-popover z-50 max-h-[min(320px,var(--radix-select-content-available-height))]">
                            {availableMunicipalities.map((m) => (
                              <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}

                      {selectedMunicipality && availableCities.length > 0 && (
                        <Select
                          value={selectedCity || ""}
                          onValueChange={(value) => setSelectedCity(value || null)}
                        >
                          <SelectTrigger className="w-full bg-background border-border text-foreground focus:ring-1 focus:ring-primary focus:ring-offset-0">
                            <SelectValue placeholder="Välj stad" />
                          </SelectTrigger>
                          <SelectContent position="popper" side="bottom" sideOffset={6} avoidCollisions={false} className="bg-popover z-50 max-h-[min(320px,var(--radix-select-content-available-height))]">
                            {availableCities.map((city) => (
                              <SelectItem key={city} value={city}>{city}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    </div>
                  </div>

                  {/* Active filter chips */}
                  {hasActiveFilter && (
                    <div className="space-y-2">
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Aktiva filter</p>
                      <div className="flex flex-wrap gap-2">
                        {activeFilterSummary.map((part, i) => (
                          <span
                            key={`${part}-${i}`}
                            className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-xs text-foreground"
                          >
                            {part}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-3 pt-1">
                    {hasActiveFilter && (
                      <button
                        onClick={handleReset}
                        className="flex-1 inline-flex items-center justify-center gap-2 rounded-full border border-border bg-background px-4 py-2.5 text-sm font-medium text-foreground hover:bg-muted transition-colors"
                      >
                        <X className="w-4 h-4" />
                        Rensa filter
                      </button>
                    )}
                    <button
                      onClick={() => setActivePanel(null)}
                      className="flex-1 inline-flex items-center justify-center rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
                    >
                      Visa uppdrag
                    </button>
                  </div>
                </div>
              ) : (
                freelancerId && (
                  <div className="pt-5">
                    <WatchPanel
                      embedded
                      onCountChange={setWatchCount}
                      freelancerId={freelancerId}
                      categoryLabels={categoryLabels}
                      customCategories={customCategories}
                      currentCategory={
                        categoryFilter !== CATEGORY_ALL && categoryFilter !== CATEGORY_MINE ? categoryFilter : null
                      }
                      currentCounty={selectedCounty}
                      currentMunicipality={selectedMunicipality}
                      currentCity={selectedCity}
                    />
                  </div>
                )
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>




      {/* Assignment list */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="pt-1"
      >
        <div className="flex items-baseline justify-between mb-4 px-1">
          <h2 className="text-[15px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Tillgängliga uppdrag
          </h2>
          <span className="text-sm font-medium text-foreground/80 tabular-nums">
            {filteredAssignments.length} st
          </span>
        </div>


        <FilteredAssignmentList
          assignments={filteredAssignments}
          loading={loading}
          categoryLabels={categoryLabels}
          selectedCounty={selectedCounty}
          selectedMunicipality={selectedMunicipality}
          onSelect={setSelectedAssignment}
          newAssignmentIds={newAssignmentIds}
          myCategories={myCategoriesSet}
        />

      </motion.div>

      {/* Detail modal */}
      <AssignmentDetailModal
        assignment={selectedAssignment}
        open={!!selectedAssignment}
        onOpenChange={(open) => { if (!open) setSelectedAssignment(null); }}
        categoryLabels={categoryLabels}
        onAccept={onAccept}
        canAccept={canAccept}
        hasIncompleteAssignment={hasIncompleteAssignment}
        isSubscribed={isSubscribed}
      />
    </div>
  );
}
