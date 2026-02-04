import { useMemo } from "react";
import { motion } from "framer-motion";
import { SWEDISH_COUNTIES } from "@/data/swedenGeoData";

interface AssignmentCount {
  countyId: string;
  count: number;
}

interface SwedenMapProps {
  assignmentCounts: AssignmentCount[];
  selectedCounty: string | null;
  onCountyClick: (countyId: string) => void;
  onReset: () => void;
}

// Simplified SVG paths for Swedish counties (approximate shapes)
const COUNTY_PATHS: Record<string, string> = {
  stockholm: "M310,265 L335,260 L340,280 L330,300 L310,295 L305,275 Z",
  uppsala: "M290,230 L320,225 L330,250 L310,265 L290,260 Z",
  sodermanland: "M275,290 L310,295 L305,320 L280,325 L270,305 Z",
  ostergotland: "M255,320 L290,315 L300,345 L270,360 L250,340 Z",
  jonkoping: "M215,350 L255,340 L265,375 L230,390 L210,370 Z",
  kronoberg: "M225,385 L260,375 L270,410 L240,420 L220,400 Z",
  kalmar: "M265,365 L295,355 L310,420 L280,435 L260,400 Z",
  gotland: "M330,350 L355,345 L360,390 L335,395 L325,370 Z",
  blekinge: "M245,430 L280,425 L285,450 L250,455 L240,440 Z",
  skane: "M200,445 L260,435 L275,480 L220,495 L195,465 Z",
  halland: "M165,385 L200,375 L210,425 L180,440 L160,410 Z",
  vastra_gotaland: "M155,310 L220,295 L240,355 L200,380 L150,365 Z",
  varmland: "M175,230 L220,215 L235,270 L200,290 L170,260 Z",
  orebro: "M225,255 L265,245 L275,285 L245,300 L220,275 Z",
  vastmanland: "M260,240 L295,235 L305,265 L275,280 L255,260 Z",
  dalarna: "M200,170 L260,155 L280,220 L240,240 L195,210 Z",
  gavleborg: "M265,175 L310,160 L325,210 L290,230 L260,205 Z",
  vasternorrland: "M260,120 L315,100 L335,155 L295,175 L255,150 Z",
  jamtland: "M185,90 L265,70 L285,140 L230,165 L180,130 Z",
  vasterbotten: "M255,60 L325,40 L350,100 L300,125 L250,95 Z",
  norrbotten: "M280,10 L380,5 L400,80 L340,110 L275,70 Z"
};

export default function SwedenMap({ 
  assignmentCounts, 
  selectedCounty, 
  onCountyClick,
  onReset 
}: SwedenMapProps) {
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

  return (
    <div className="relative w-full h-full min-h-[400px] flex items-center justify-center">
      {/* Reset button */}
      {selectedCounty && (
        <motion.button
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={onReset}
          className="absolute top-4 left-4 z-10 px-3 py-1.5 bg-primary/10 hover:bg-primary/20 text-primary text-sm rounded-full transition-colors"
        >
          ← Visa hela Sverige
        </motion.button>
      )}

      {/* Total count badge */}
      <div className="absolute top-4 right-4 z-10 px-3 py-1.5 bg-muted rounded-full text-sm text-muted-foreground">
        {totalAssignments} uppdrag totalt
      </div>

      <svg
        viewBox="0 0 420 520"
        className="w-full h-full max-w-md"
        style={{ maxHeight: "500px" }}
      >
        {/* Background */}
        <rect x="0" y="0" width="420" height="520" fill="transparent" />
        
        {/* County paths */}
        {Object.entries(COUNTY_PATHS).map(([countyId, path]) => {
          const count = countsByCounty.get(countyId) || 0;
          const county = SWEDISH_COUNTIES[countyId];
          const isSelected = selectedCounty === countyId;
          const hasAssignments = count > 0;
          
          return (
            <g key={countyId}>
              <motion.path
                d={path}
                fill={isSelected ? "hsl(var(--primary))" : hasAssignments ? "hsl(var(--primary) / 0.3)" : "hsl(var(--muted))"}
                stroke={isSelected ? "hsl(var(--primary-foreground))" : "hsl(var(--border))"}
                strokeWidth={isSelected ? 2 : 1}
                className="cursor-pointer transition-colors"
                whileHover={{ 
                  fill: hasAssignments ? "hsl(var(--primary) / 0.5)" : "hsl(var(--muted-foreground) / 0.2)",
                  scale: 1.02,
                  transition: { duration: 0.2 }
                }}
                onClick={() => onCountyClick(countyId)}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.05 * Object.keys(COUNTY_PATHS).indexOf(countyId) }}
              />
              
              {/* County name tooltip on hover - using title for now */}
              <title>{county?.name}: {count} uppdrag</title>
            </g>
          );
        })}
        
        {/* Assignment count bubbles */}
        {Object.entries(SWEDISH_COUNTIES).map(([countyId, county]) => {
          const count = countsByCounty.get(countyId) || 0;
          if (count === 0) return null;
          
          const isSelected = selectedCounty === countyId;
          
          return (
            <motion.g 
              key={`bubble-${countyId}`}
              onClick={() => onCountyClick(countyId)}
              className="cursor-pointer"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
            >
              <circle
                cx={county.center.x}
                cy={county.center.y}
                r={Math.min(20, 12 + count * 2)}
                fill={isSelected ? "hsl(var(--primary-foreground))" : "hsl(var(--primary))"}
                stroke={isSelected ? "hsl(var(--primary))" : "hsl(var(--primary-foreground))"}
                strokeWidth={2}
                className="drop-shadow-md"
              />
              <text
                x={county.center.x}
                y={county.center.y}
                textAnchor="middle"
                dominantBaseline="central"
                fill={isSelected ? "hsl(var(--primary))" : "hsl(var(--primary-foreground))"}
                fontSize={count > 9 ? 10 : 12}
                fontWeight="bold"
              >
                {count}
              </text>
            </motion.g>
          );
        })}
      </svg>
    </div>
  );
}
