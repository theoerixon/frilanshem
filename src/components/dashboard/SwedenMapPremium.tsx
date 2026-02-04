import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { SWEDISH_COUNTIES } from "@/data/swedenGeoData";
import { MapPin } from "lucide-react";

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

// More detailed and realistic SVG paths for Swedish counties
const COUNTY_PATHS: Record<string, string> = {
  norrbotten: `M230,10 L250,8 L280,12 L310,5 L340,15 L365,10 L385,25 L390,50 L380,75 L365,90 
               L350,85 L340,100 L320,105 L300,95 L280,105 L260,95 L240,100 L220,90 
               L210,70 L215,45 L225,25 Z`,
  vasterbotten: `M220,90 L240,100 L260,95 L280,105 L300,95 L320,105 L330,120 L325,140 
                 L305,150 L285,145 L265,155 L245,148 L230,155 L215,145 L205,125 L210,105 Z`,
  jamtland: `M150,100 L175,95 L195,105 L215,100 L230,110 L245,120 L250,145 L240,165 
             L220,175 L195,180 L170,175 L150,165 L140,145 L145,120 Z`,
  vasternorrland: `M245,148 L265,155 L285,145 L305,150 L320,165 L325,185 L315,205 
                   L290,210 L270,205 L250,215 L235,205 L230,180 L240,165 Z`,
  gavleborg: `M235,205 L250,215 L270,205 L290,210 L310,220 L320,240 L310,260 
              L285,265 L260,260 L245,270 L230,260 L225,235 L230,220 Z`,
  dalarna: `M180,175 L200,180 L220,175 L240,185 L250,210 L245,235 L225,250 
            L200,255 L175,250 L155,240 L150,215 L160,195 Z`,
  varmland: `M140,220 L160,215 L180,225 L200,230 L210,255 L200,280 L175,290 
             L150,285 L130,270 L125,245 L135,230 Z`,
  orebro: `M200,255 L225,250 L245,260 L255,285 L245,305 L220,310 L195,305 
           L185,285 L190,265 Z`,
  vastmanland: `M245,260 L260,255 L280,260 L295,275 L290,295 L270,305 L250,300 
                L240,285 L245,270 Z`,
  uppsala: `M270,245 L290,240 L310,250 L320,270 L315,295 L295,305 L275,300 
            L265,280 L270,260 Z`,
  stockholm: `M295,295 L315,290 L335,300 L345,325 L335,350 L310,355 L290,345 
              L285,320 L290,305 Z`,
  sodermanland: `M250,310 L275,305 L295,315 L305,340 L295,365 L270,370 L250,360 
                 L245,335 L250,320 Z`,
  ostergotland: `M230,345 L255,340 L280,350 L295,380 L280,405 L255,410 L230,400 
                 L220,375 L225,355 Z`,
  jonkoping: `M185,370 L210,365 L235,375 L245,400 L235,425 L210,430 L185,420 
              L175,395 L180,380 Z`,
  kronoberg: `M200,430 L225,425 L250,435 L260,460 L250,480 L225,485 L200,475 
              L195,455 Z`,
  kalmar: `M255,400 L285,395 L310,410 L325,445 L320,480 L300,500 L275,495 
           L260,465 L255,430 Z`,
  gotland: `M340,370 L365,365 L380,390 L375,425 L355,445 L335,440 L325,415 
            L330,385 Z`,
  blekinge: `M230,490 L260,485 L285,495 L295,515 L280,535 L250,538 L230,525 
             L225,505 Z`,
  skane: `M185,510 L215,505 L250,515 L280,510 L300,530 L295,560 L270,580 
          L230,585 L195,575 L175,550 L180,525 Z`,
  halland: `M155,430 L180,425 L200,440 L205,470 L195,500 L170,510 L150,495 
            L145,465 L150,445 Z`,
  vastra_gotaland: `M125,340 L160,335 L195,350 L210,385 L200,420 L170,435 
                    L140,430 L120,405 L115,370 Z`
};

export default function SwedenMapPremium({ 
  assignmentCounts, 
  selectedCounty, 
  onCountyClick,
  onReset 
}: SwedenMapPremiumProps) {
  const [hoveredCounty, setHoveredCounty] = useState<string | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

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
    return Math.max(...assignmentCounts.map(a => a.count), 1);
  }, [assignmentCounts]);

  const getCountyOpacity = (count: number) => {
    if (count === 0) return 0.1;
    return 0.2 + (count / maxCount) * 0.6;
  };

  return (
    <div className="relative w-full h-full min-h-[500px] flex flex-col">
      {/* Header with stats */}
      <div className="flex items-center justify-between mb-4 px-2">
        {selectedCounty && (
          <motion.button
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            onClick={onReset}
            className="flex items-center gap-2 px-4 py-2 bg-primary/5 hover:bg-primary/10 text-primary text-sm font-medium rounded-full transition-all border border-primary/10"
          >
            <MapPin className="w-4 h-4" />
            Visa hela Sverige
          </motion.button>
        )}
        <div className="ml-auto flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-primary/5 to-primary/10 rounded-full border border-primary/10">
          <span className="text-2xl font-bold text-primary">{totalAssignments}</span>
          <span className="text-sm text-muted-foreground">uppdrag tillgängliga</span>
        </div>
      </div>

      {/* Map container with gradient background */}
      <div className="flex-1 relative rounded-2xl overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-100 border border-primary/5">
        {/* Decorative grid pattern */}
        <div 
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `linear-gradient(to right, currentColor 1px, transparent 1px), 
                              linear-gradient(to bottom, currentColor 1px, transparent 1px)`,
            backgroundSize: '40px 40px'
          }}
        />
        
        <svg
          viewBox="100 0 310 600"
          className="w-full h-full"
          style={{ maxHeight: "500px" }}
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            {/* Gradient for water effect */}
            <linearGradient id="waterGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#bae6fd" stopOpacity="0.2" />
            </linearGradient>
            
            {/* Gradient for selected county */}
            <linearGradient id="selectedGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0f172a" />
              <stop offset="100%" stopColor="#334155" />
            </linearGradient>

            {/* Gradient for counties with assignments */}
            <linearGradient id="activeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0.3" />
            </linearGradient>

            {/* Shadow filter */}
            <filter id="dropShadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.15" />
            </filter>

            {/* Glow filter for bubbles */}
            <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="2" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Background water-like effect */}
          <rect x="100" y="0" width="310" height="600" fill="url(#waterGradient)" />
          
          {/* County paths */}
          {Object.entries(COUNTY_PATHS).map(([countyId, path], index) => {
            const count = countsByCounty.get(countyId) || 0;
            const county = SWEDISH_COUNTIES[countyId];
            const isSelected = selectedCounty === countyId;
            const isHovered = hoveredCounty === countyId;
            const hasAssignments = count > 0;
            const opacity = getCountyOpacity(count);
            
            return (
              <g key={countyId}>
                <motion.path
                  d={path}
                  fill={
                    isSelected 
                      ? "url(#selectedGradient)" 
                      : isHovered
                        ? "rgba(59, 130, 246, 0.5)"
                        : hasAssignments 
                          ? `rgba(59, 130, 246, ${opacity})`
                          : "rgba(248, 250, 252, 0.8)"
                  }
                  stroke={isSelected ? "#0f172a" : isHovered ? "#1d4ed8" : hasAssignments ? "#3b82f6" : "#e2e8f0"}
                  strokeWidth={isSelected ? 2.5 : isHovered ? 2 : 1.5}
                  className="cursor-pointer transition-colors"
                  filter={isSelected || isHovered ? "url(#dropShadow)" : undefined}
                  whileHover={{ 
                    scale: 1.02,
                    transition: { duration: 0.2 }
                  }}
                  onClick={() => onCountyClick(countyId)}
                  onMouseEnter={(e) => {
                    setHoveredCounty(countyId);
                    const rect = (e.target as SVGPathElement).getBoundingClientRect();
                    setTooltipPos({ x: rect.left + rect.width / 2, y: rect.top });
                  }}
                  onMouseLeave={() => setHoveredCounty(null)}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.02 * index, duration: 0.3 }}
                />
              </g>
            );
          })}
          
          {/* Assignment count bubbles */}
          {Object.entries(SWEDISH_COUNTIES).map(([countyId, county]) => {
            const count = countsByCounty.get(countyId) || 0;
            if (count === 0) return null;
            
            const isSelected = selectedCounty === countyId;
            const bubbleSize = Math.min(18, 10 + count * 1.5);
            
            return (
              <motion.g 
                key={`bubble-${countyId}`}
                onClick={() => onCountyClick(countyId)}
                className="cursor-pointer"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.4, type: "spring", stiffness: 300, damping: 20 }}
              >
                {/* Outer glow ring */}
                <circle
                  cx={county.center.x}
                  cy={county.center.y}
                  r={bubbleSize + 4}
                  fill="none"
                  stroke={isSelected ? "#0f172a" : "#3b82f6"}
                  strokeWidth={1}
                  opacity={0.3}
                />
                
                {/* Main bubble */}
                <circle
                  cx={county.center.x}
                  cy={county.center.y}
                  r={bubbleSize}
                  fill={isSelected ? "#0f172a" : "#3b82f6"}
                  filter="url(#glow)"
                  className="drop-shadow-lg"
                />
                
                {/* Count text */}
                <text
                  x={county.center.x}
                  y={county.center.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="white"
                  fontSize={count > 9 ? 10 : 12}
                  fontWeight="bold"
                  style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}
                >
                  {count}
                </text>
              </motion.g>
            );
          })}
        </svg>
      </div>

      {/* Tooltip */}
      {hoveredCounty && (
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 5 }}
          className="absolute z-50 pointer-events-none"
          style={{
            left: tooltipPos.x,
            top: tooltipPos.y - 60,
            transform: 'translateX(-50%)'
          }}
        >
          <div className="bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-xl border border-slate-700">
            <div className="font-semibold text-sm">{SWEDISH_COUNTIES[hoveredCounty]?.name}</div>
            <div className="text-xs text-slate-300 mt-0.5">
              {countsByCounty.get(hoveredCounty) || 0} {(countsByCounty.get(hoveredCounty) || 0) === 1 ? 'uppdrag' : 'uppdrag'}
            </div>
          </div>
          <div className="w-3 h-3 bg-slate-900 rotate-45 mx-auto -mt-1.5 border-r border-b border-slate-700" />
        </motion.div>
      )}

      {/* Legend */}
      <div className="flex items-center justify-center gap-6 mt-4 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-blue-500/20 border border-blue-500/40" />
          <span>Få uppdrag</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-blue-500/50 border border-blue-500" />
          <span>Flera uppdrag</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-primary border border-primary" />
          <span>Valt län</span>
        </div>
      </div>
    </div>
  );
}
