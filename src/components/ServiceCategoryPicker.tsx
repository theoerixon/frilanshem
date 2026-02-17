import React, { useState, useMemo } from "react";
import { Search, Check, ChevronLeft, X, PenLine, SearchX, ChevronRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { serviceCategories, getServiceCategoryLabel, getServiceMainCategoryLabel } from "@/data/serviceCategories";
import type { ServiceCategory } from "@/data/serviceCategories";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

interface ServiceCategoryPickerProps {
  value: string;
  onValueChange: (value: string) => void;
  className?: string;
}

const ServiceCategoryPicker = ({ value, onValueChange, className }: ServiceCategoryPickerProps) => {
  const [search, setSearch] = useState("");
  const [activeGroup, setActiveGroup] = useState<string | null>(null);
  const [showAnnat, setShowAnnat] = useState(false);
  const [annatText, setAnnatText] = useState("");
  const [direction, setDirection] = useState(1);

  const isCustomValue = value && !serviceCategories.some(c => c.subcategories.some(s => s.value === value));

  const filteredCategories = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return serviceCategories;
    return serviceCategories
      .map((cat) => ({
        ...cat,
        subcategories: cat.subcategories.filter((s) => s.label.toLowerCase().includes(q)),
      }))
      .filter((cat) => cat.label.toLowerCase().includes(q) || cat.subcategories.length > 0);
  }, [search]);

  // Flat search results
  const flatSearchResults = useMemo(() => {
    if (!search.trim()) return [];
    return filteredCategories.flatMap(cat =>
      cat.subcategories.map(sub => ({ ...sub, parentLabel: cat.label, parentIcon: cat.icon }))
    );
  }, [search, filteredCategories]);

  const handleSelect = (subcategoryValue: string) => {
    onValueChange(subcategoryValue);
    setSearch("");
    setActiveGroup(null);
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
    setActiveGroup(null);
  };

  const handleOpenGroup = (groupId: string) => {
    setDirection(1);
    setActiveGroup(groupId);
  };

  const handleBackToGrid = () => {
    setDirection(-1);
    setActiveGroup(null);
  };

  // Selected state
  if (value && !showAnnat) {
    const mainLabel = getServiceMainCategoryLabel(value);
    const subLabel = isCustomValue ? value.replace("annat:", "") : getServiceCategoryLabel(value);
    const parentCat = serviceCategories.find(c => c.subcategories.some(s => s.value === value));
    const ParentIcon = parentCat?.icon;

    return (
      <div className={cn("space-y-2", className)}>
        <div className="flex items-center gap-3 rounded-xl border border-primary/40 bg-primary/5 p-4 ring-1 ring-primary/20">
          {ParentIcon && (
            <div className="w-9 h-9 rounded-lg bg-primary/15 flex items-center justify-center flex-shrink-0">
              <ParentIcon className="w-4.5 h-4.5 text-primary" />
            </div>
          )}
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

  const activeCategory = activeGroup ? serviceCategories.find(c => c.id === activeGroup) : null;

  return (
    <div className={cn("space-y-3", className)}>
      {/* Search - only show in grid view */}
      {!activeGroup && (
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
      )}

      {/* Search results - flat list */}
      {search.trim() ? (
        <div className="space-y-1">
          {flatSearchResults.length > 0 && (
            <p className="text-xs text-muted-foreground px-1 mb-2">
              {flatSearchResults.length} träff{flatSearchResults.length !== 1 ? "ar" : ""}
            </p>
          )}
          {flatSearchResults.length === 0 && !showAnnat ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <div className="w-12 h-12 rounded-full bg-muted/30 flex items-center justify-center mb-3">
                <SearchX className="w-5 h-5 text-muted-foreground/60" />
              </div>
              <p className="text-sm font-medium text-foreground/70 mb-1">Ingen träff för "{search}"</p>
              <p className="text-xs text-muted-foreground mb-3">Prova ett annat sökord eller skriv in en egen kategori</p>
              <button
                type="button"
                onClick={() => { setShowAnnat(true); setAnnatText(search); setSearch(""); }}
                className="inline-flex items-center gap-1.5 text-primary hover:underline text-sm font-medium"
              >
                <PenLine className="w-3.5 h-3.5" />
                Skriv in egen kategori
              </button>
            </div>
          ) : (
            flatSearchResults.map((sub) => {
              const isSelected = value === sub.value;
              const Icon = sub.parentIcon;
              return (
                <button
                  key={sub.value}
                  type="button"
                  onClick={() => handleSelect(sub.value)}
                  className={cn(
                    "w-full flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition-all text-left",
                    isSelected
                      ? "bg-primary/10 border border-primary/30 font-medium"
                      : "bg-card border border-border/40 hover:border-border active:scale-[0.98]"
                  )}
                >
                  {sub.emoji && <span className="text-lg leading-none">{sub.emoji}</span>}
                  <div className="flex-1 min-w-0">
                    <span className="block truncate">{sub.label}</span>
                    <span className="text-xs text-muted-foreground">{sub.parentLabel}</span>
                  </div>
                  {isSelected && <Check className="w-4 h-4 text-primary flex-shrink-0" />}
                </button>
              );
            })
          )}
        </div>
      ) : (
        /* Main view: grid or subcategory list */
        <div className="relative overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false} custom={direction}>
            {!activeGroup ? (
              /* Category grid */
              <motion.div
                key="grid"
                custom={direction}
                initial={{ opacity: 0, x: direction * 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction * -40 }}
                transition={{ type: "spring", stiffness: 400, damping: 35, mass: 0.8 }}
              >
                <div className="grid grid-cols-3 gap-2">
                  {serviceCategories.map((cat) => {
                    const Icon = cat.icon;
                    const hasSelectedSub = cat.subcategories.some(s => s.value === value);
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => handleOpenGroup(cat.id)}
                        className={cn(
                          "flex flex-col items-center gap-1.5 rounded-xl border px-2 py-3.5 text-center transition-all active:scale-[0.96]",
                          hasSelectedSub
                            ? "border-primary/40 bg-primary/5 ring-1 ring-primary/20"
                            : "border-border/40 bg-card hover:border-border/70 hover:bg-muted/20"
                        )}
                      >
                        <div className={cn(
                          "w-10 h-10 rounded-xl flex items-center justify-center transition-colors",
                          hasSelectedSub ? "bg-primary/15 text-primary" : "bg-muted/40 text-muted-foreground"
                        )}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className={cn(
                          "text-[11px] leading-tight font-medium line-clamp-2",
                          hasSelectedSub ? "text-primary" : "text-foreground/70"
                        )}>
                          {cat.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* "Annat" option */}
                <div className="mt-2">
                  {!showAnnat ? (
                    <button
                      type="button"
                      onClick={() => setShowAnnat(true)}
                      className="w-full flex items-center justify-center gap-2 rounded-xl border border-dashed border-border/50 px-4 py-3 text-sm text-muted-foreground hover:border-border hover:text-foreground transition-colors active:scale-[0.98]"
                    >
                      <PenLine className="w-4 h-4" />
                      <span className="font-medium">Hittar du inte? Skriv eget</span>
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
                        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAnnatSubmit(); } }}
                      />
                      <div className="flex gap-2">
                        <button type="button" onClick={() => setShowAnnat(false)}
                          className="flex-1 h-10 border border-border rounded-lg text-sm font-medium hover:bg-muted transition-colors">
                          Avbryt
                        </button>
                        <button type="button" onClick={handleAnnatSubmit} disabled={!annatText.trim()}
                          className="flex-1 h-10 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50">
                          Välj
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            ) : activeCategory && (
              /* Subcategory list */
              <motion.div
                key={`sub-${activeGroup}`}
                custom={direction}
                initial={{ opacity: 0, x: direction * 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction * -40 }}
                transition={{ type: "spring", stiffness: 400, damping: 35, mass: 0.8 }}
              >
                {/* Back header */}
                <button
                  type="button"
                  onClick={handleBackToGrid}
                  className="flex items-center gap-2 mb-3 text-sm text-muted-foreground hover:text-foreground transition-colors active:scale-[0.98] -ml-1"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Alla kategorier</span>
                </button>

                {/* Category title */}
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center flex-shrink-0">
                    <activeCategory.icon className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm">{activeCategory.label}</h3>
                    <p className="text-xs text-muted-foreground">{activeCategory.subcategories.length} tjänster</p>
                  </div>
                </div>

                {/* Subcategory buttons */}
                <div className="space-y-1">
                  {activeCategory.subcategories.map((sub) => {
                    const isSelected = value === sub.value;
                    return (
                      <button
                        key={sub.value}
                        type="button"
                        onClick={() => handleSelect(sub.value)}
                        className={cn(
                          "w-full flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm transition-all text-left",
                          isSelected
                            ? "bg-primary/10 border border-primary/30 font-medium"
                            : "bg-card border border-border/30 hover:border-border/60 active:scale-[0.98]"
                        )}
                      >
                        {sub.emoji && <span className="text-lg leading-none">{sub.emoji}</span>}
                        <span className="flex-1">{sub.label}</span>
                        {isSelected ? (
                          <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                            <Check className="w-3 h-3 text-primary-foreground" />
                          </div>
                        ) : (
                          <ChevronRight className="w-4 h-4 text-muted-foreground/40 flex-shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};

export default ServiceCategoryPicker;
