import { useMemo, useEffect, useRef } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { SWEDISH_COUNTIES } from "@/data/swedenGeoData";

interface AssignmentCount {
  countyId: string;
  count: number;
}

interface SwedenMapPremiumProps {
  assignmentCounts: AssignmentCount[];
  selectedCounty: string | null;
  onCountyClick: (countyId: string) => void;
  onReset: () => void;
}

// Real lat/lng coordinates for Swedish county centers
const COUNTY_COORDS: Record<string, { lat: number; lng: number }> = {
  stockholm: { lat: 59.33, lng: 18.07 },
  uppsala: { lat: 59.86, lng: 17.64 },
  sodermanland: { lat: 59.0, lng: 16.75 },
  ostergotland: { lat: 58.41, lng: 15.63 },
  jonkoping: { lat: 57.78, lng: 14.16 },
  kronoberg: { lat: 56.88, lng: 14.81 },
  kalmar: { lat: 56.66, lng: 16.36 },
  gotland: { lat: 57.63, lng: 18.3 },
  blekinge: { lat: 56.17, lng: 15.59 },
  skane: { lat: 55.99, lng: 13.6 },
  halland: { lat: 56.9, lng: 12.8 },
  vastra_gotaland: { lat: 58.25, lng: 12.0 },
  varmland: { lat: 59.73, lng: 13.5 },
  orebro: { lat: 59.27, lng: 15.21 },
  vastmanland: { lat: 59.62, lng: 16.55 },
  dalarna: { lat: 61.0, lng: 14.5 },
  gavleborg: { lat: 60.67, lng: 17.15 },
  vasternorrland: { lat: 62.63, lng: 17.94 },
  jamtland: { lat: 63.18, lng: 14.64 },
  vasterbotten: { lat: 64.75, lng: 17.5 },
  norrbotten: { lat: 66.83, lng: 20.2 },
};

// Component to handle map view changes
function MapController({ selectedCounty, onReset }: { selectedCounty: string | null; onReset: () => void }) {
  const map = useMap();

  useEffect(() => {
    if (selectedCounty && COUNTY_COORDS[selectedCounty]) {
      const { lat, lng } = COUNTY_COORDS[selectedCounty];
      map.flyTo([lat, lng], 8, { duration: 0.8 });
    } else {
      // Sweden overview
      map.flyTo([62.5, 16.5], 4.5, { duration: 0.8 });
    }
  }, [selectedCounty, map]);

  return null;
}

export default function SwedenMapPremium({
  assignmentCounts,
  selectedCounty,
  onCountyClick,
  onReset,
}: SwedenMapPremiumProps) {
  const countsByCounty = useMemo(() => {
    const map = new Map<string, number>();
    assignmentCounts.forEach(({ countyId, count }) => {
      map.set(countyId, count);
    });
    return map;
  }, [assignmentCounts]);

  const totalAssignments = useMemo(() => {
    return assignmentCounts.reduce((sum, { count }) => sum + count, 0);
  }, [assignmentCounts]);

  const maxCount = useMemo(() => {
    return Math.max(...assignmentCounts.map((a) => a.count), 1);
  }, [assignmentCounts]);

  const getMarkerRadius = (count: number) => {
    return Math.max(8, Math.min(24, 8 + (count / maxCount) * 16));
  };

  const getMarkerColor = (count: number, isSelected: boolean) => {
    if (isSelected) return "#0f172a";
    const intensity = Math.min(1, count / maxCount);
    // Blue gradient from light to saturated
    const r = Math.round(59 - intensity * 30);
    const g = Math.round(130 - intensity * 50);
    const b = Math.round(246 - intensity * 30);
    return `rgb(${r}, ${g}, ${b})`;
  };

  return (
    <div className="relative w-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-3 px-1">
        {selectedCounty && (
          <button
            onClick={onReset}
            className="flex items-center gap-2 px-3 py-1.5 bg-primary/5 hover:bg-primary/10 text-primary text-sm font-medium rounded-full transition-all border border-primary/10"
          >
            ← Hela Sverige
          </button>
        )}
        <div className="ml-auto flex items-center gap-2 px-3 py-1.5 bg-primary/5 rounded-full border border-primary/10">
          <span className="text-lg font-bold text-primary">{totalAssignments}</span>
          <span className="text-xs text-muted-foreground">uppdrag</span>
        </div>
      </div>

      {/* Map */}
      <div className="w-full rounded-2xl overflow-hidden border border-primary/10 shadow-sm" style={{ height: "500px" }}>
        <MapContainer
          center={[62.5, 16.5]}
          zoom={4.5}
          className="w-full h-full"
          zoomControl={true}
          scrollWheelZoom={true}
          style={{ background: "#f0f4f8" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
          />
          <MapController selectedCounty={selectedCounty} onReset={onReset} />

          {Object.entries(COUNTY_COORDS).map(([countyId, coords]) => {
            const count = countsByCounty.get(countyId) || 0;
            if (count === 0) return null;

            const isSelected = selectedCounty === countyId;
            const countyName = SWEDISH_COUNTIES[countyId]?.name || countyId;

            return (
              <CircleMarker
                key={countyId}
                center={[coords.lat, coords.lng]}
                radius={getMarkerRadius(count)}
                pathOptions={{
                  fillColor: getMarkerColor(count, isSelected),
                  fillOpacity: isSelected ? 0.9 : 0.75,
                  color: isSelected ? "#0f172a" : "#3b82f6",
                  weight: isSelected ? 3 : 2,
                }}
                eventHandlers={{
                  click: () => onCountyClick(countyId),
                }}
              >
                <Popup>
                  <div className="text-center">
                    <p className="font-semibold text-sm">{countyName}</p>
                    <p className="text-xs text-muted-foreground">{count} uppdrag</p>
                  </div>
                </Popup>
              </CircleMarker>
            );
          })}
        </MapContainer>
      </div>
    </div>
  );
}
