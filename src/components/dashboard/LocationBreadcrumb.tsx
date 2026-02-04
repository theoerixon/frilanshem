import { ChevronRight, MapPin } from "lucide-react";
import { getCountyName, getMunicipalityName } from "@/data/swedenGeoData";

interface LocationBreadcrumbProps {
  county: string | null;
  municipality: string | null;
  city: string | null;
  onNavigate: (level: "root" | "county" | "municipality") => void;
}

export default function LocationBreadcrumb({
  county,
  municipality,
  city,
  onNavigate
}: LocationBreadcrumbProps) {
  return (
    <nav className="flex items-center gap-1 text-sm">
      <MapPin className="w-4 h-4 text-muted-foreground" />
      
      <button
        onClick={() => onNavigate("root")}
        className={`hover:text-foreground transition-colors ${
          !county ? "text-foreground font-medium" : "text-muted-foreground"
        }`}
      >
        Sverige
      </button>

      {county && (
        <>
          <ChevronRight className="w-4 h-4 text-muted-foreground" />
          <button
            onClick={() => onNavigate("county")}
            className={`hover:text-foreground transition-colors ${
              !municipality ? "text-foreground font-medium" : "text-muted-foreground"
            }`}
          >
            {getCountyName(county)}
          </button>
        </>
      )}

      {municipality && county && (
        <>
          <ChevronRight className="w-4 h-4 text-muted-foreground" />
          <button
            onClick={() => onNavigate("municipality")}
            className={`hover:text-foreground transition-colors ${
              !city ? "text-foreground font-medium" : "text-muted-foreground"
            }`}
          >
            {getMunicipalityName(county, municipality)}
          </button>
        </>
      )}

      {city && (
        <>
          <ChevronRight className="w-4 h-4 text-muted-foreground" />
          <span className="text-foreground font-medium">{city}</span>
        </>
      )}
    </nav>
  );
}
