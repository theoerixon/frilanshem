import { useCallback, useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, BellPlus, ChevronDown, Loader2, MailCheck, MapPin, RefreshCw, Tag, Wand2, X } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { serviceCategories } from "@/data/serviceCategories";
import { getCountiesArray, getMunicipalitiesArray, getCitiesArray } from "@/data/swedenGeoData";
import { toast } from "sonner";

const ANY = "__any__";
const MAX_WATCHES = 10;

interface Watch {
  id: string;
  category: string | null;
  county: string | null;
  municipality: string | null;
  city: string | null;
}

interface EmailStatus {
  message_id: string;
  status: string;
  error_message: string | null;
  created_at: string;
}


interface WatchPanelProps {
  freelancerId: string;
  categoryLabels: Record<string, string>;
  customCategories: Array<{ category: string; label: string }>;
  /** Current filter values, used by the "watch current filter" shortcut */
  currentCategory?: string | null;
  currentCounty?: string | null;
  currentMunicipality?: string | null;
  currentCity?: string | null;
}

export default function WatchPanel({
  freelancerId,
  categoryLabels,
  customCategories,
  currentCategory,
  currentCounty,
  currentMunicipality,
  currentCity,
}: WatchPanelProps) {
  const [open, setOpen] = useState(false);
  const [watches, setWatches] = useState<Watch[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [emailStatus, setEmailStatus] = useState<EmailStatus[]>([]);
  const [statusLoading, setStatusLoading] = useState(true);

  const [category, setCategory] = useState<string>(ANY);
  const [county, setCounty] = useState<string>(ANY);
  const [municipality, setMunicipality] = useState<string>(ANY);
  const [city, setCity] = useState<string>(ANY);

  const counties = useMemo(() => getCountiesArray(), []);
  const municipalities = useMemo(
    () => (county !== ANY ? getMunicipalitiesArray(county) : []),
    [county]
  );
  const cities = useMemo(
    () => (county !== ANY && municipality !== ANY ? getCitiesArray(county, municipality) : []),
    [county, municipality]
  );

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from("freelancer_notification_preferences")
      .select("id, category, county, municipality, city")
      .eq("freelancer_id", freelancerId)
      .order("created_at", { ascending: false });
    if (!error && data) setWatches(data as Watch[]);
    setLoading(false);
  }, [freelancerId]);

  const loadStatus = useCallback(async () => {
    setStatusLoading(true);
    const { data } = await supabase.rpc("get_my_watch_email_status" as any, { p_limit: 5 });
    setEmailStatus((data as EmailStatus[]) || []);
    setStatusLoading(false);
  }, []);

  useEffect(() => {
    load();
    loadStatus();
  }, [load, loadStatus]);



  const labelForCategory = (value: string) =>
    categoryLabels[value] ||
    customCategories.find((c) => c.category === value)?.label ||
    (value.startsWith("annat:") ? value.slice(6) : value);

  const labelForCounty = (id: string) => counties.find((c) => c.id === id)?.name || id;
  const labelForMunicipality = (countyId: string | null, id: string) =>
    (countyId ? getMunicipalitiesArray(countyId) : []).find((m) => m.id === id)?.name || id;

  const describe = (w: Watch) => {
    const parts: string[] = [];
    parts.push(w.category ? labelForCategory(w.category) : "Alla kategorier");
    if (w.city) parts.push(w.city);
    else if (w.municipality) parts.push(labelForMunicipality(w.county, w.municipality));
    else if (w.county) parts.push(labelForCounty(w.county));
    else parts.push("Hela Sverige");
    return parts.join(" · ");
  };

  const resetForm = () => {
    setCategory(ANY);
    setCounty(ANY);
    setMunicipality(ANY);
    setCity(ANY);
  };

  const prefillFromFilter = () => {
    setCategory(currentCategory || ANY);
    setCounty(currentCounty || ANY);
    setMunicipality(currentMunicipality || ANY);
    setCity(currentCity || ANY);
    setFormOpen(true);
  };

  const handleCreate = async () => {
    if (watches.length >= MAX_WATCHES) {
      toast.error(`Du kan ha max ${MAX_WATCHES} bevakningar`);
      return;
    }
    const payload = {
      freelancer_id: freelancerId,
      category: category === ANY ? null : category,
      county: county === ANY ? null : county,
      municipality: municipality === ANY ? null : municipality,
      city: city === ANY ? null : city,
      notify_email: true,
    };

    const duplicate = watches.some(
      (w) =>
        w.category === payload.category &&
        w.county === payload.county &&
        w.municipality === payload.municipality &&
        w.city === payload.city
    );
    if (duplicate) {
      toast.error("Du har redan denna bevakning");
      return;
    }

    setSaving(true);
    const { data, error } = await supabase
      .from("freelancer_notification_preferences")
      .insert(payload)
      .select("id, category, county, municipality, city")
      .single();
    setSaving(false);

    if (error) {
      toast.error("Kunde inte skapa bevakningen");
      return;
    }
    setWatches((prev) => [data as Watch, ...prev]);
    setFormOpen(false);
    resetForm();
    toast.success("Bevakning skapad ✓", { description: "Du får ett mejl när ett uppdrag matchar." });
  };

  const handleDelete = async (id: string) => {
    const prev = watches;
    setWatches((w) => w.filter((x) => x.id !== id));
    const { error } = await supabase.from("freelancer_notification_preferences").delete().eq("id", id);
    if (error) {
      setWatches(prev);
      toast.error("Kunde inte ta bort bevakningen");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card border border-border rounded-2xl overflow-hidden"
    >
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between p-5 hover:bg-white/[0.02] transition-colors"
        aria-expanded={open}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
            <Bell className="w-4 h-4 text-primary" />
          </div>
          <div className="text-left min-w-0">
            <h3 className="font-semibold text-sm text-foreground">Bevakning</h3>
            <p className="text-xs text-muted-foreground truncate mt-0.5">
              {loading
                ? "Laddar…"
                : watches.length === 0
                ? "Få mejl när nya uppdrag matchar"
                : `${watches.length} aktiv${watches.length === 1 ? "" : "a"} bevakning${watches.length === 1 ? "" : "ar"}`}
            </p>
          </div>
        </div>
        <motion.div
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          <ChevronDown className="w-5 h-5 text-muted-foreground" />
        </motion.div>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-5 sm:px-5 space-y-4">
              {/* Active watches */}
              {loading ? (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" /> Laddar bevakningar…
                </div>
              ) : watches.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {watches.map((w) => (
                    <motion.span
                      key={w.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/60 pl-3 pr-1.5 py-1.5 text-xs text-foreground"
                    >
                      <Bell className="w-3 h-3 text-primary shrink-0" />
                      <span className="truncate max-w-[220px]">{describe(w)}</span>
                      <button
                        onClick={() => handleDelete(w.id)}
                        aria-label="Ta bort bevakning"
                        className="w-5 h-5 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-background transition-colors"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </motion.span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Du har inga bevakningar än. Skapa en så mejlar vi dig så fort ett matchande uppdrag publiceras.
                </p>
              )}

              {/* Mejlstatus */}
              <div className="rounded-xl border border-border bg-background/50 p-4">
                <div className="flex items-center justify-between gap-3 mb-2">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
                    <MailCheck className="w-3.5 h-3.5" /> Mejlstatus
                  </p>
                  <button
                    onClick={loadStatus}
                    className="text-[11px] text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1"
                  >
                    <RefreshCw className={`w-3 h-3 ${statusLoading ? "animate-spin" : ""}`} />
                    Uppdatera
                  </button>
                </div>

                {statusLoading ? (
                  <p className="text-xs text-muted-foreground">Hämtar status…</p>
                ) : emailStatus.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    Inga bevakningsmejl skickade än. Så fort ett uppdrag matchar en bevakning visas leveransstatusen här.
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {emailStatus.map((s) => {
                      const sent = s.status === "sent";
                      const pending = s.status === "pending";
                      return (
                        <li key={s.message_id} className="flex items-start gap-2 text-xs">
                          <span
                            className={`mt-1 w-1.5 h-1.5 rounded-full shrink-0 ${
                              sent ? "bg-emerald-500" : pending ? "bg-amber-500" : "bg-destructive"
                            }`}
                          />
                          <span className="min-w-0">
                            <span className="text-foreground font-medium">
                              {sent ? "Skickat" : pending ? "Skickas…" : "Misslyckades"}
                            </span>
                            <span className="text-muted-foreground">
                              {" · "}
                              {new Date(s.created_at).toLocaleString("sv-SE", {
                                dateStyle: "short",
                                timeStyle: "short",
                              })}
                            </span>
                            {!sent && !pending && s.error_message && (
                              <span className="block text-muted-foreground truncate max-w-[260px]">
                                {s.error_message}
                              </span>
                            )}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>



              {/* Form */}
              <AnimatePresence initial={false}>
                {formOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.22 }}
                    className="overflow-hidden"
                  >
                    <div className="rounded-xl border border-border bg-background/50 p-4 space-y-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
                          <Tag className="w-3 h-3" /> Kategori
                        </label>
                        <Select value={category} onValueChange={setCategory}>
                          <SelectTrigger className="w-full bg-background border-border text-foreground focus:ring-1 focus:ring-primary focus:ring-offset-0">
                            <SelectValue placeholder="Välj kategori" />
                          </SelectTrigger>
                          <SelectContent
                            position="popper"
                            side="bottom"
                            sideOffset={6}
                            avoidCollisions={false}
                            className="bg-popover z-50 max-h-[min(400px,var(--radix-select-content-available-height))]"
                          >
                            <SelectItem value={ANY}>Alla kategorier</SelectItem>
                            {serviceCategories.map((group) => (
                              <div key={group.id}>
                                <div className="px-2 pt-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                                  {group.label}
                                </div>
                                {group.subcategories.map((sub) => (
                                  <SelectItem key={sub.value} value={sub.value}>
                                    {sub.emoji ? `${sub.emoji} ${sub.label}` : sub.label}
                                  </SelectItem>
                                ))}
                              </div>
                            ))}
                            {customCategories.length > 0 && (
                              <>
                                <div className="px-2 pt-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                                  Övriga kategorier
                                </div>
                                {customCategories.map((c) => (
                                  <SelectItem key={c.category} value={c.category}>
                                    {c.label}
                                  </SelectItem>
                                ))}
                              </>
                            )}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
                          <MapPin className="w-3 h-3" /> Plats
                        </label>
                        <div className="grid grid-cols-1 gap-3">
                          <Select
                            value={county}
                            onValueChange={(v) => {
                              setCounty(v);
                              setMunicipality(ANY);
                              setCity(ANY);
                            }}
                          >
                            <SelectTrigger className="w-full bg-background border-border text-foreground focus:ring-1 focus:ring-primary focus:ring-offset-0">
                              <SelectValue placeholder="Välj län" />
                            </SelectTrigger>
                            <SelectContent
                              position="popper"
                              side="bottom"
                              sideOffset={6}
                              avoidCollisions={false}
                              className="bg-popover z-50 max-h-[min(320px,var(--radix-select-content-available-height))]"
                            >
                              <SelectItem value={ANY}>Hela Sverige</SelectItem>
                              {counties.map((c) => (
                                <SelectItem key={c.id} value={c.id}>
                                  {c.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>

                          {county !== ANY && municipalities.length > 0 && (
                            <Select
                              value={municipality}
                              onValueChange={(v) => {
                                setMunicipality(v);
                                setCity(ANY);
                              }}
                            >
                              <SelectTrigger className="w-full bg-background border-border text-foreground focus:ring-1 focus:ring-primary focus:ring-offset-0">
                                <SelectValue placeholder="Välj kommun" />
                              </SelectTrigger>
                              <SelectContent
                                position="popper"
                                side="bottom"
                                sideOffset={6}
                                avoidCollisions={false}
                                className="bg-popover z-50 max-h-[min(320px,var(--radix-select-content-available-height))]"
                              >
                                <SelectItem value={ANY}>Alla kommuner</SelectItem>
                                {municipalities.map((m) => (
                                  <SelectItem key={m.id} value={m.id}>
                                    {m.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          )}

                          {municipality !== ANY && cities.length > 0 && (
                            <Select value={city} onValueChange={setCity}>
                              <SelectTrigger className="w-full bg-background border-border text-foreground focus:ring-1 focus:ring-primary focus:ring-offset-0">
                                <SelectValue placeholder="Välj stad" />
                              </SelectTrigger>
                              <SelectContent
                                position="popper"
                                side="bottom"
                                sideOffset={6}
                                avoidCollisions={false}
                                className="bg-popover z-50 max-h-[min(320px,var(--radix-select-content-available-height))]"
                              >
                                <SelectItem value={ANY}>Alla städer</SelectItem>
                                {cities.map((c: string) => (
                                  <SelectItem key={c} value={c}>
                                    {c}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          onClick={handleCreate}
                          disabled={saving}
                          className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-4 py-2 text-sm font-semibold hover:opacity-90 active:scale-[0.98] transition disabled:opacity-60"
                        >
                          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <BellPlus className="w-4 h-4" />}
                          Spara bevakning
                        </button>
                        <button
                          onClick={() => {
                            setFormOpen(false);
                            resetForm();
                          }}
                          className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                        >
                          Avbryt
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {!formOpen && (
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setFormOpen(true)}
                    className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-4 py-2 text-sm font-semibold hover:opacity-90 active:scale-[0.98] transition"
                  >
                    <BellPlus className="w-4 h-4" />
                    Skapa bevakning
                  </button>
                  {(currentCategory || currentCounty) && (
                    <button
                      onClick={prefillFromFilter}
                      className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/60 px-4 py-2 text-sm font-medium text-foreground hover:bg-muted transition-colors"
                    >
                      <Wand2 className="w-4 h-4" />
                      Bevaka nuvarande filter
                    </button>
                  )}
                </div>
              )}

              <p className="text-[11px] text-muted-foreground">
                Bevakningar skickas via e-post till din registrerade adress.
              </p>
    </div>
  );

  if (embedded) return body;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card border border-border rounded-2xl overflow-hidden"
    >
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between p-5 hover:bg-white/[0.02] transition-colors"
        aria-expanded={open}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
            <Bell className="w-4 h-4 text-primary" />
          </div>
          <div className="text-left min-w-0">
            <h3 className="font-semibold text-sm text-foreground">Bevakning</h3>
            <p className="text-xs text-muted-foreground truncate mt-0.5">
              {loading ? "Laddar…" : `${watches.length} aktiva`}
            </p>
          </div>
        </div>
        <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.25 }}>
          <ChevronDown className="w-5 h-5 text-muted-foreground" />
        </motion.div>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="overflow-hidden"
          >
            {body}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

