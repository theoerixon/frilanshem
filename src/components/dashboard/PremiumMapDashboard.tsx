import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import FilteredAssignmentList from "./FilteredAssignmentList";
import AssignmentDetailModal from "./AssignmentDetailModal";
import WatchPanel from "./WatchPanel";
import { getCountiesArray, getMunicipalitiesArray, getCitiesArray } from "@/data/swedenGeoData";
import { serviceCategories } from "@/data/serviceCategories";
import { supabase } from "@/integrations/supabase/client";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Filter, X, Sparkles, ChevronDown } from "lucide-react";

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
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);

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

  return (
    <div className="space-y-5">
      {/* Filter bar — collapsible by default */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card border border-border rounded-2xl overflow-hidden"
      >
        <button
          onClick={() => setIsFilterOpen((v) => !v)}
          className="w-full flex items-center justify-between p-5 hover:bg-white/[0.02] transition-colors"
          aria-expanded={isFilterOpen}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
              <Filter className="w-4 h-4 text-primary" />
            </div>
            <div className="text-left min-w-0">
              <h3 className="font-semibold text-sm text-foreground">Filtrera uppdrag</h3>
              {!isFilterOpen && (
                <p className="text-xs text-muted-foreground truncate mt-0.5">
                  {activeFilterSummary.length > 0
                    ? activeFilterSummary.join(" • ")
                    : "Klicka för att välja filter"}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {hasActiveFilter && !isFilterOpen && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleReset();
                }}
                className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors px-3 py-1.5 rounded-full bg-muted hover:bg-muted/80"
              >
                <X className="w-3.5 h-3.5" />
                Rensa
              </button>
            )}
            <motion.div
              animate={{ rotate: isFilterOpen ? 180 : 0 }}
              transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              <ChevronDown className="w-5 h-5 text-muted-foreground" />
            </motion.div>
          </div>
        </button>

        <AnimatePresence initial={false}>
          {isFilterOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="overflow-hidden"
            >
              <div className="px-4 pb-5 pt-0 sm:px-5">
                <div className="flex flex-col gap-4">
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
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>


      {/* Bevakning */}
      {freelancerId && (
        <WatchPanel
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
      )}


      {/* Assignment list */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card border border-border rounded-2xl p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-foreground">Tillgängliga uppdrag</h2>
          <span className="text-sm text-muted-foreground bg-muted px-3 py-1 rounded-full">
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
