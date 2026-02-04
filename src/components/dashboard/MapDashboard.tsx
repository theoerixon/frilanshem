import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import SwedenMap from "./SwedenMap";
import LocationBreadcrumb from "./LocationBreadcrumb";
import FilteredAssignmentList from "./FilteredAssignmentList";
import { getMunicipalitiesArray, getCitiesArray } from "@/data/swedenGeoData";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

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

interface MapDashboardProps {
  assignments: Assignment[];
  loading: boolean;
  categoryLabels: Record<string, string>;
  onAccept?: (id: string) => void;
  onDecline?: (id: string) => void;
  canAccept: boolean;
}

export default function MapDashboard({
  assignments,
  loading,
  categoryLabels,
  onAccept,
  onDecline,
  canAccept
}: MapDashboardProps) {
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
      <div className="bg-card border border-border rounded-xl p-4">
        <LocationBreadcrumb
          county={selectedCounty}
          municipality={selectedMunicipality}
          city={selectedCity}
          onNavigate={handleBreadcrumbNavigate}
        />
      </div>

      {/* Two-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Map column */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-card border border-border rounded-xl p-4 lg:p-6"
        >
          <h2 className="text-lg font-semibold mb-4">Uppdrag i Sverige</h2>
          <SwedenMap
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
              className="mt-4 space-y-3"
            >
              <Select
                value={selectedMunicipality || ""}
                onValueChange={(value) => {
                  setSelectedMunicipality(value || null);
                  setSelectedCity(null);
                }}
              >
                <SelectTrigger className="w-full">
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
                  <SelectTrigger className="w-full">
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
          className="bg-card border border-border rounded-xl p-4 lg:p-6 max-h-[700px] overflow-y-auto"
        >
          <h2 className="text-lg font-semibold mb-4">Tillgängliga uppdrag</h2>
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
