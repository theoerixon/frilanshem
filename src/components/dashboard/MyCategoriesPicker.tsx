import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Search, ChevronDown, Loader2, Sparkles } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { serviceCategories } from "@/data/serviceCategories";
import { cn } from "@/lib/utils";

interface MyCategoriesPickerProps {
  freelancerId: string;
  initialCategories: string[];
  onSaved?: (categories: string[]) => void;
}

interface CustomCategoryRow {
  category: string;
  label: string;
  usage_count: number;
}

const MyCategoriesPicker = ({ freelancerId, initialCategories, onSaved }: MyCategoriesPickerProps) => {
  const [selected, setSelected] = useState<Set<string>>(new Set(initialCategories));
  const [original, setOriginal] = useState<Set<string>>(new Set(initialCategories));
  const [search, setSearch] = useState("");
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [customCategories, setCustomCategories] = useState<CustomCategoryRow[]>([]);
  const [loadingCustom, setLoadingCustom] = useState(true);

  useEffect(() => {
    setSelected(new Set(initialCategories));
    setOriginal(new Set(initialCategories));
  }, [initialCategories.join("|")]);

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase.rpc("get_custom_categories");
      if (data) setCustomCategories(data as CustomCategoryRow[]);
      setLoadingCustom(false);
    };
    load();
  }, []);

  const hasChanges = useMemo(() => {
    if (selected.size !== original.size) return true;
    for (const v of selected) if (!original.has(v)) return true;
    return false;
  }, [selected, original]);

  const filteredGroups = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return serviceCategories;
    return serviceCategories
      .map((g) => ({
        ...g,
        subcategories: g.subcategories.filter(
          (s) => s.label.toLowerCase().includes(q) || g.label.toLowerCase().includes(q)
        ),
      }))
      .filter((g) => g.subcategories.length > 0);
  }, [search]);

  const filteredCustom = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customCategories;
    return customCategories.filter((c) => c.label.toLowerCase().includes(q));
  }, [search, customCategories]);

  const toggle = (value: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(value)) next.delete(value);
      else next.add(value);
      return next;
    });
  };

  const save = async () => {
    setSaving(true);
    const arr = Array.from(selected);
    const { error } = await supabase.rpc("set_my_categories", { p_categories: arr });
    setSaving(false);
    if (error) {
      toast.error("Kunde inte spara kategorierna");
      return;
    }
    setOriginal(new Set(arr));
    toast.success("Kategorier sparade");
    onSaved?.(arr);
  };

  const reset = () => setSelected(new Set(original));

  const selectedCount = selected.size;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h3 className="text-lg font-semibold text-[#F5F5F7] flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#A1A1A6]" />
            Mina kategorier
          </h3>
          <p className="text-sm text-[#A1A1A6] mt-1">
            Välj de kategorier du vill ta uppdrag i. {selectedCount > 0 && (
              <span className="text-[#F5F5F7] font-medium">{selectedCount} valda</span>
            )}
          </p>
        </div>
        {hasChanges && (
          <div className="flex items-center gap-2">
            <button
              onClick={reset}
              disabled={saving}
              className="px-3 py-2 text-xs font-medium text-[#A1A1A6] hover:text-[#F5F5F7] transition-colors"
            >
              Ångra
            </button>
            <button
              onClick={save}
              disabled={saving}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F5F5F7] text-[#0F0F10] text-sm font-semibold hover:bg-white transition-colors disabled:opacity-60"
            >
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
              Spara
            </button>
          </div>
        )}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6E6E73] pointer-events-none" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Sök kategori..."
          className="w-full bg-[#161618] border border-[#2A2A2E] rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#F5F5F7] placeholder:text-[#6E6E73] focus:outline-none focus:border-[#3A3A3E] transition-colors"
        />
      </div>

      {/* Selected pills (quick overview) */}
      {selectedCount > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {Array.from(selected).slice(0, 12).map((value) => {
            const label = findLabel(value, customCategories);
            return (
              <button
                key={value}
                onClick={() => toggle(value)}
                className="group inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[#F5F5F7] text-[#0F0F10] hover:bg-white transition-colors"
                title="Klicka för att ta bort"
              >
                <Check className="w-3 h-3" />
                {label}
              </button>
            );
          })}
          {selectedCount > 12 && (
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-[#1F1F22] text-[#A1A1A6]">
              +{selectedCount - 12}
            </span>
          )}
        </div>
      )}

      {/* Groups */}
      <div className="space-y-2">
        {filteredGroups.map((group) => {
          const Icon = group.icon;
          const isOpen = openGroup === group.id || !!search.trim();
          const groupSelectedCount = group.subcategories.filter((s) => selected.has(s.value)).length;
          return (
            <div
              key={group.id}
              className="bg-[#161618] border border-[#2A2A2E] rounded-2xl overflow-hidden"
            >
              <button
                onClick={() => !search.trim() && setOpenGroup(isOpen ? null : group.id)}
                className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-[#1F1F22] transition-colors"
              >
                <div className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-4 h-4 text-[#F5F5F7]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[#F5F5F7]">{group.label}</p>
                  <p className="text-xs text-[#A1A1A6]">
                    {group.subcategories.length} kategorier
                    {groupSelectedCount > 0 && ` · ${groupSelectedCount} valda`}
                  </p>
                </div>
                {!search.trim() && (
                  <ChevronDown
                    className={cn(
                      "w-4 h-4 text-[#A1A1A6] transition-transform",
                      isOpen && "rotate-180"
                    )}
                  />
                )}
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="px-3 pb-3 pt-1 flex flex-wrap gap-1.5">
                      {group.subcategories.map((sub) => {
                        const active = selected.has(sub.value);
                        return (
                          <button
                            key={sub.value}
                            onClick={() => toggle(sub.value)}
                            className={cn(
                              "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all",
                              active
                                ? "bg-[#F5F5F7] text-[#0F0F10] border-[#F5F5F7]"
                                : "bg-transparent text-[#F5F5F7] border-[#2A2A2E] hover:border-[#3A3A3E] hover:bg-[#1F1F22]"
                            )}
                          >
                            {sub.emoji && <span className="leading-none emoji-mono">{sub.emoji}</span>}
                            {sub.label}
                            {active && <Check className="w-3 h-3" />}
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}

        {/* Övriga kategorier */}
        {(loadingCustom || filteredCustom.length > 0) && (
          <div className="bg-[#161618] border border-[#2A2A2E] rounded-2xl overflow-hidden">
            <div className="flex items-center gap-3 px-4 py-3.5">
              <div className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-4 h-4 text-[#F5F5F7]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#F5F5F7]">Övriga kategorier</p>
                <p className="text-xs text-[#A1A1A6]">
                  Egna kategorier som kunder skrivit in
                </p>
              </div>
            </div>
            <div className="px-3 pb-3 pt-1 flex flex-wrap gap-1.5">
              {loadingCustom ? (
                <div className="flex items-center gap-2 px-3 py-2 text-xs text-[#A1A1A6]">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Laddar...
                </div>
              ) : filteredCustom.length === 0 ? (
                <p className="px-3 py-2 text-xs text-[#A1A1A6]">Inga övriga kategorier ännu.</p>
              ) : (
                filteredCustom.map((c) => {
                  const active = selected.has(c.category);
                  return (
                    <button
                      key={c.category}
                      onClick={() => toggle(c.category)}
                      className={cn(
                        "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all",
                        active
                          ? "bg-[#F5F5F7] text-[#0F0F10] border-[#F5F5F7]"
                          : "bg-transparent text-[#F5F5F7] border-[#2A2A2E] hover:border-[#3A3A3E] hover:bg-[#1F1F22]"
                      )}
                    >
                      {c.label}
                      {active && <Check className="w-3 h-3" />}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

function findLabel(value: string, custom: CustomCategoryRow[]): string {
  for (const g of serviceCategories) {
    const s = g.subcategories.find((sub) => sub.value === value);
    if (s) return s.label;
  }
  const c = custom.find((x) => x.category === value);
  if (c) return c.label;
  if (value.startsWith("annat:")) return value.substring(6);
  return value;
}

export default MyCategoriesPicker;
