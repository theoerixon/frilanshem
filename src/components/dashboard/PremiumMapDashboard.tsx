import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import SwedenMapPremium from "./SwedenMapPremium";
import LocationBreadcrumb from "./LocationBreadcrumb";
import FilteredAssignmentList from "./FilteredAssignmentList";
import { getMunicipalitiesArray, getCitiesArray, getCountyName } from "@/data/swedenGeoData";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MapPin, Filter } from "lucide-react";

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

interface PremiumMapDashboardProps {
  assignments: Assignment[];
  loading: boolean;
  categoryLabels: Record<string, string>;
  onAccept?: (id: string) => void;
  onDecline?: (id: string) => void;
  canAccept: boolean;
}

export default function PremiumMapDashboard({
  assignments,
  loading,
  categoryLabels,
  onAccept,
  onDecline,
  canAccept
}: PremiumMapDashboardProps) {
  const [selectedCounty, setSelectedCounty] = useState<string | null>(null);
  const [selectedMunicipality, setSelectedMunicipality] = useState<string | null>(null);
  const [selectedCity, setSelectedCity] = useState<string | null>(null);

  // Calculate assignment counts per county
  const assignmentCounts = useMemo(() => {
    const counts = new Map<string, number>();
    
    assignments.forEach((assignment) => {
      if (assignment.county) {
        counts.set(assignment.county, (counts.get(assignment.county) || 0) + 1);
      }
    });
    
    return Array.from(counts.entries()).map(([countyId, count]) => ({
      countyId,
      count
    }));
  }, [assignments]);

  // Filter assignments based on selected location
  const filteredAssignments = useMemo(() => {
    return assignments.filter((assignment) => {
      if (selectedCity && assignment.city !== selectedCity) return false;
      if (selectedMunicipality && assignment.municipality !== selectedMunicipality) return false;
      if (selectedCounty && assignment.county !== selectedCounty) return false;
      return true;
    });
  }, [assignments, selectedCounty, selectedMunicipality, selectedCity]);

  // Get available municipalities for selected county
  const availableMunicipalities = useMemo(() => {
    if (!selectedCounty) return [];
    return getMunicipalitiesArray(selectedCounty);
  }, [selectedCounty]);

  // Get available cities for selected municipality
  const availableCities = useMemo(() => {
    if (!selectedCounty || !selectedMunicipality) return [];
    return getCitiesArray(selectedCounty, selectedMunicipality);
  }, [selectedCounty, selectedMunicipality]);

  const handleCountyClick = (countyId: string) => {
    setSelectedCounty(countyId);
    setSelectedMunicipality(null);
    setSelectedCity(null);
  };

  const handleReset = () => {
    setSelectedCounty(null);
    setSelectedMunicipality(null);
    setSelectedCity(null);
  };

  const handleBreadcrumbNavigate = (level: "root" | "county" | "municipality") => {
    if (level === "root") {
      handleReset();
    } else if (level === "county") {
      setSelectedMunicipality(null);
      setSelectedCity(null);
    } else if (level === "municipality") {
      setSelectedCity(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb navigation */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-slate-50 to-blue-50/50 dark:from-slate-900/50 dark:to-blue-950/30 border border-primary/10 rounded-2xl p-5 shadow-sm"
      >
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <MapPin className="w-4 h-4 text-primary" />
          </div>
          <h3 className="font-semibold text-sm text-foreground">Platsfilter</h3>
        </div>
        <LocationBreadcrumb
          county={selectedCounty}
          municipality={selectedMunicipality}
          city={selectedCity}
          onNavigate={handleBreadcrumbNavigate}
        />
      </motion.div>

      {/* Two-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Map column */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white dark:bg-card border border-primary/10 rounded-2xl p-6 shadow-sm"
        >
          <div className="flex items-center gap-3 mb-4">
            <h2 className="text-lg font-semibold text-foreground">Uppdrag i Sverige</h2>
          </div>
          
          <SwedenMapPremium
            assignmentCounts={assignmentCounts}
            selectedCounty={selectedCounty}
            onCountyClick={handleCountyClick}
            onReset={handleReset}
          />
          
          {/* Sub-filters when county is selected */}
          {selectedCounty && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 space-y-4 p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-primary/5"
            >
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-2">
                <Filter className="w-4 h-4" />
                Filtrera inom {getCountyName(selectedCounty)}
              </div>
              
              <Select
                value={selectedMunicipality || ""}
                onValueChange={(value) => {
                  setSelectedMunicipality(value || null);
                  setSelectedCity(null);
                }}
              >
                <SelectTrigger className="w-full bg-white dark:bg-card">
                  <SelectValue placeholder="Välj kommun (valfritt)" />
                </SelectTrigger>
                <SelectContent>
                  {availableMunicipalities.map((municipality) => (
                    <SelectItem key={municipality.id} value={municipality.id}>
                      {municipality.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {selectedMunicipality && availableCities.length > 0 && (
                <Select
                  value={selectedCity || ""}
                  onValueChange={(value) => setSelectedCity(value || null)}
                >
                  <SelectTrigger className="w-full bg-white dark:bg-card">
                    <SelectValue placeholder="Välj stad (valfritt)" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableCities.map((city) => (
                      <SelectItem key={city} value={city}>
                        {city}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </motion.div>
          )}
        </motion.div>

        {/* Assignments list column */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white dark:bg-card border border-primary/10 rounded-2xl p-6 shadow-sm max-h-[750px] overflow-y-auto"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-foreground">Tillgängliga uppdrag</h2>
            <span className="text-sm text-muted-foreground bg-primary/5 px-3 py-1 rounded-full">
              {filteredAssignments.length} st
            </span>
          </div>
          
          <FilteredAssignmentList
            assignments={filteredAssignments}
            loading={loading}
            categoryLabels={categoryLabels}
            selectedCounty={selectedCounty}
            selectedMunicipality={selectedMunicipality}
            onAccept={onAccept}
            onDecline={onDecline}
            canAccept={canAccept}
          />
        </motion.div>
      </div>
    </div>
  );
}
