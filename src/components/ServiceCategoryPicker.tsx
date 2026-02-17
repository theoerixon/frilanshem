import React, { useState, useMemo, useRef, useCallback } from "react";
import { Search, Check, ChevronDown, X, PenLine, SearchX } from "lucide-react";
import { Input } from "@/components/ui/input";
import { serviceCategories, getServiceCategoryLabel, getServiceMainCategoryLabel } from "@/data/serviceCategories";
import type { ServiceCategory } from "@/data/serviceCategories";
import { cn } from "@/lib/utils";

interface ServiceCategoryPickerProps {
  value: string;
  onValueChange: (value: string) => void;
  className?: string;
}

const ServiceCategoryPicker = ({ value, onValueChange, className }: ServiceCategoryPickerProps) => {
  const [search, setSearch] = useState("");
  const [expandedGroup, setExpandedGroup] = useState<string | null>(null);
  const [showAnnat, setShowAnnat] = useState(false);
  const [annatText, setAnnatText] = useState("");

  // Check if current value is a custom "Annat" value
  const isCustomValue = value && !serviceCategories.some(c => c.subcategories.some(s => s.value === value));

  const filteredCategories = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return serviceCategories;

    return serviceCategories
      .map((cat) => ({
        ...cat,
        subcategories: cat.subcategories.filter(
          (s) => s.label.toLowerCase().includes(q)
        ),
      }))
      .filter(
        (cat) =>
          cat.label.toLowerCase().includes(q) || cat.subcategories.length > 0
      );
  }, [search]);

  // Auto-expand groups that match search
  const effectiveExpanded = useMemo(() => {
    if (search.trim()) {
      // Expand all matching groups during search
      return filteredCategories.map(c => c.id);
    }
    return expandedGroup ? [expandedGroup] : [];
  }, [search, filteredCategories, expandedGroup]);

  const groupRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const handleToggleGroup = useCallback((groupId: string) => {
    if (search.trim()) return;
    setExpandedGroup(prev => {
      const next = prev === groupId ? null : groupId;
      if (next) {
        // Scroll the expanded group into view after the animation starts
        setTimeout(() => {
          groupRefs.current[next]?.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }, 100);
      }
      return next;
    });
  }, [search]);

  const handleSelect = (subcategoryValue: string) => {
    onValueChange(subcategoryValue);
    setSearch("");
    setExpandedGroup(null);
    setShowAnnat(false);
  };

  const handleAnnatSubmit = () => {
    if (annatText.trim()) {
      onValueChange(`annat:${annatText.trim()}`);
      setShowAnnat(false);
      setSearch("");
    }
  };

  const handleClear = () => {
    onValueChange("");
    setAnnatText("");
    setShowAnnat(false);
  };

  // If a value is selected, show the selected state
  if (value && !showAnnat) {
    const mainLabel = getServiceMainCategoryLabel(value);
    const subLabel = isCustomValue ? value.replace("annat:", "") : getServiceCategoryLabel(value);

    return (
      <div className={cn("space-y-2", className)}>
        <div className="flex items-center gap-3 rounded-xl border border-primary/40 bg-primary/5 p-4 ring-1 ring-primary/20">
          <div className="flex-1 min-w-0">
            {mainLabel && (
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">{mainLabel}</p>
            )}
            {isCustomValue && (
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">Egen kategori</p>
            )}
            <p className="font-medium text-sm truncate">{subLabel}</p>
          </div>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <Check className="w-4 h-4 text-primary" />
            <button
              type="button"
              onClick={handleClear}
              className="p-1.5 rounded-full hover:bg-muted transition-colors"
              aria-label="Ändra val"
            >
              <X className="w-3.5 h-3.5 text-muted-foreground" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("space-y-3", className)}>
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
        <Input
          placeholder="Sök tjänst..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 pr-9 h-11 text-sm rounded-xl border-border/60 bg-muted/20"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded-full hover:bg-muted transition-colors"
          >
            <X className="w-3.5 h-3.5 text-muted-foreground" />
          </button>
        )}
      </div>

      {/* Search indicator */}
      {search.trim() && filteredCategories.length > 0 && (
        <div className="flex items-center gap-2 px-1">
          <span className="text-xs text-muted-foreground">
            {filteredCategories.reduce((sum, c) => sum + c.subcategories.length, 0)} träffar i {filteredCategories.length} {filteredCategories.length === 1 ? "kategori" : "kategorier"}
          </span>
        </div>
      )}

      {/* Categories list */}
      <div className="space-y-2">
          {filteredCategories.length === 0 && !showAnnat && (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <div className="w-12 h-12 rounded-full bg-muted/30 flex items-center justify-center mb-3">
                <SearchX className="w-5 h-5 text-muted-foreground/60" />
              </div>
              <p className="text-sm font-medium text-foreground/70 mb-1">Ingen träff för "{search}"</p>
              <p className="text-xs text-muted-foreground mb-3">Prova ett annat sökord eller skriv in en egen kategori</p>
              <button
                type="button"
                onClick={() => {
                  setShowAnnat(true);
                  setAnnatText(search);
                  setSearch("");
                }}
                className="inline-flex items-center gap-1.5 text-primary hover:underline text-sm font-medium"
              >
                <PenLine className="w-3.5 h-3.5" />
                Skriv in egen kategori
              </button>
            </div>
          )}

          {filteredCategories.map((cat) => {
            const isExpanded = effectiveExpanded.includes(cat.id);
            const Icon = cat.icon;
            const hasSelectedSub = cat.subcategories.some(s => s.value === value);
            // Show subcategories: either show all when no search, or only matching ones
            const displayedSubs = search.trim()
              ? cat.subcategories
              : cat.subcategories;

            return (
              <div
                ref={(el) => { groupRefs.current[cat.id] = el; }}
                key={cat.id}
                className={cn(
                  "rounded-xl border transition-all duration-200 overflow-hidden",
                  isExpanded
                    ? "border-border bg-muted/10 shadow-sm"
                    : hasSelectedSub
                    ? "border-primary/40 bg-primary/5"
                    : "border-border/50 bg-muted/5 hover:border-border/80"
                )}
              >
                {/* Main category header */}
                <button
                  type="button"
                  onClick={() => handleToggleGroup(cat.id)}
                  className="w-full flex items-center gap-3 px-4 py-3.5 text-left active:scale-[0.99] transition-transform"
                >
                  <div className={cn(
                    "w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors",
                    isExpanded ? "bg-primary/15 text-primary" : "bg-muted/40 text-muted-foreground"
                  )}>
                    <Icon className="w-4.5 h-4.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className={cn(
                      "text-sm font-medium block truncate",
                      isExpanded ? "text-foreground" : "text-foreground/80"
                    )}>
                      {cat.label}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {cat.subcategories.length} tjänster
                    </span>
                  </div>
                  <ChevronDown className={cn(
                    "w-4 h-4 text-muted-foreground flex-shrink-0 transition-transform duration-300",
                    isExpanded && "rotate-180"
                  )} />
                </button>

                {/* Subcategories - animated */}
                <div
                  className={cn(
                    "grid transition-all duration-300 ease-out",
                    isExpanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  )}
                >
                  <div className="overflow-hidden">
                    <div className="px-3 pb-3 pt-0">
                      <div className="border-t border-border/30 pt-2 space-y-0.5">
                        {displayedSubs.map((sub, i) => {
                          const isSelected = value === sub.value;
                          return (
                            <button
                              key={sub.value}
                              type="button"
                              onClick={() => handleSelect(sub.value)}
                              className={cn(
                                "w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all duration-150 text-left",
                                isSelected
                                  ? "bg-primary/15 text-foreground font-medium"
                                  : "text-muted-foreground hover:text-foreground hover:bg-muted/40 active:scale-[0.98]"
                              )}
                              style={{
                                animationDelay: isExpanded ? `${i * 30}ms` : "0ms",
                              }}
                            >
                              <div className={cn(
                                "w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors",
                                isSelected
                                  ? "border-primary bg-primary"
                                  : "border-muted-foreground/30"
                              )}>
                                {isSelected && <Check className="w-3 h-3 text-primary-foreground" />}
                              </div>
                              {sub.emoji && <span className="text-base leading-none">{sub.emoji}</span>}
                              {sub.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {/* "Annat" option */}
          {!showAnnat ? (
            <button
              type="button"
              onClick={() => setShowAnnat(true)}
              className="w-full flex items-center gap-3 rounded-xl border border-dashed border-border/60 px-4 py-3.5 text-left text-sm text-muted-foreground hover:border-border hover:text-foreground transition-colors active:scale-[0.99]"
            >
              <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-muted/30 flex-shrink-0">
                <PenLine className="w-4 h-4" />
              </div>
              <div>
                <span className="font-medium block">Annat</span>
                <span className="text-xs">Beskriv vad du behöver</span>
              </div>
            </button>
          ) : (
            <div className="rounded-xl border border-primary/40 bg-primary/5 p-4 space-y-3">
              <p className="text-sm font-medium">Beskriv vilken tjänst du söker</p>
              <Input
                placeholder="T.ex. 'Pianostämning'"
                value={annatText}
                onChange={(e) => setAnnatText(e.target.value)}
                className="h-11 text-sm rounded-xl"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAnnatSubmit();
                  }
                }}
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowAnnat(false)}
                  className="flex-1 h-10 border border-border rounded-lg text-sm font-medium hover:bg-muted transition-colors"
                >
                  Avbryt
                </button>
                <button
                  type="button"
                  onClick={handleAnnatSubmit}
                  disabled={!annatText.trim()}
                  className="flex-1 h-10 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                  Välj
                </button>
              </div>
            </div>
          )}
      </div>
    </div>
  );
};

export default ServiceCategoryPicker;
