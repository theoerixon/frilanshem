import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import FilteredAssignmentList from "./FilteredAssignmentList";
import AssignmentDetailModal from "./AssignmentDetailModal";
import { getCountiesArray, getMunicipalitiesArray, getCitiesArray } from "@/data/swedenGeoData";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Filter, X } from "lucide-react";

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

interface PremiumMapDashboardProps {
  assignments: Assignment[];
  loading: boolean;
  categoryLabels: Record<string, string>;
  onAccept?: (id: string) => void;
  canAccept: boolean;
  hasIncompleteAssignment: boolean;
  isSubscribed: boolean;
}

export default function PremiumMapDashboard({
  assignments,
  loading,
  categoryLabels,
  onAccept,
  canAccept,
  hasIncompleteAssignment,
  isSubscribed,
}: PremiumMapDashboardProps) {
  const [selectedCounty, setSelectedCounty] = useState<string | null>(null);
  const [selectedMunicipality, setSelectedMunicipality] = useState<string | null>(null);
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);

  const counties = useMemo(() => getCountiesArray(), []);

  const filteredAssignments = useMemo(() => {
    return assignments.filter((assignment) => {
      if (selectedCity && assignment.city !== selectedCity) return false;
      if (selectedMunicipality && assignment.municipality !== selectedMunicipality) return false;
      if (selectedCounty && assignment.county !== selectedCounty) return false;
      return true;
    });
  }, [assignments, selectedCounty, selectedMunicipality, selectedCity]);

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
  };

  const hasActiveFilter = selectedCounty || selectedMunicipality || selectedCity;

  return (
    <div className="space-y-5">
      {/* Filter bar */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-[#1C1C1E] border border-[#2A2A2E] rounded-2xl p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
              <Filter className="w-4 h-4 text-[#F5F5F7]" />
            </div>
            <h3 className="font-semibold text-sm text-[#F5F5F7]">Filtrera uppdrag</h3>
          </div>
          {hasActiveFilter && (
            <button
              onClick={handleReset}
              className="flex items-center gap-1.5 text-xs font-medium text-[#A1A1A6] hover:text-[#F5F5F7] transition-colors px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10"
            >
              <X className="w-3.5 h-3.5" />
              Rensa filter
            </button>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <Select
            value={selectedCounty || ""}
            onValueChange={(value) => {
              setSelectedCounty(value || null);
              setSelectedMunicipality(null);
              setSelectedCity(null);
            }}
          >
            <SelectTrigger className="w-full sm:flex-1 bg-[#1C1C1E] border-[#2A2A2E] text-[#F5F5F7]">
              <SelectValue placeholder="Välj län" />
            </SelectTrigger>
            <SelectContent className="bg-popover z-50">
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
              <SelectTrigger className="w-full sm:flex-1 bg-[#1C1C1E] border-[#2A2A2E] text-[#F5F5F7]">
                <SelectValue placeholder="Välj kommun" />
              </SelectTrigger>
              <SelectContent className="bg-popover z-50">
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
              <SelectTrigger className="w-full sm:flex-1 bg-[#1C1C1E] border-[#2A2A2E] text-[#F5F5F7]">
                <SelectValue placeholder="Välj stad" />
              </SelectTrigger>
              <SelectContent className="bg-popover z-50">
                {availableCities.map((city) => (
                  <SelectItem key={city} value={city}>{city}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
      </motion.div>

      {/* Assignment list */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-[#1C1C1E] border border-[#2A2A2E] rounded-2xl p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-[#F5F5F7]">Tillgängliga uppdrag</h2>
          <span className="text-sm text-[#A1A1A6] bg-white/5 px-3 py-1 rounded-full">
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
