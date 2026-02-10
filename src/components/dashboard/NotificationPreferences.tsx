import { useState, useEffect } from "react";
import { Bell, Plus, Trash2, Loader2, Mail, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { SWEDISH_COUNTIES, getCountiesArray, getMunicipalitiesArray, getCitiesArray } from "@/data/swedenGeoData";

interface NotificationPref {
  id: string;
  county: string | null;
  municipality: string | null;
  city: string | null;
  category: string | null;
  notify_email: boolean;
  notify_sms: boolean;
}

const CATEGORY_OPTIONS = [
  { value: "grafisk_designer", label: "Grafisk designer" },
  { value: "webbutvecklare", label: "Webbutvecklare" },
  { value: "filmproducent", label: "Filmproducent" },
  { value: "projektledare", label: "Projektledare" },
  { value: "marknadsforare", label: "Marknadsförare" },
  { value: "copywriter", label: "Copywriter" },
];

const NotificationPreferences = () => {
  const { profile } = useAuth();
  const [prefs, setPrefs] = useState<NotificationPref[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // New pref form
  const [newCounty, setNewCounty] = useState("");
  const [newMunicipality, setNewMunicipality] = useState("");
  const [newCity, setNewCity] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [newEmail, setNewEmail] = useState(true);
  const [newSms, setNewSms] = useState(false);

  useEffect(() => {
    if (profile) fetchPrefs();
  }, [profile]);

  const fetchPrefs = async () => {
    if (!profile) return;
    const { data, error } = await supabase
      .from("freelancer_notification_preferences" as any)
      .select("*")
      .eq("freelancer_id", profile.id);
    if (!error && data) {
      setPrefs(data as any);
    }
    setLoading(false);
  };

  const handleAdd = async () => {
    if (!profile) return;
    if (!newCounty && !newCategory) {
      toast.error("Välj minst ett län eller en kategori.");
      return;
    }
    setSaving(true);
    const { error } = await supabase.from("freelancer_notification_preferences" as any).insert({
      freelancer_id: profile.id,
      county: newCounty || null,
      municipality: newMunicipality || null,
      city: newCity || null,
      category: newCategory || null,
      notify_email: newEmail,
      notify_sms: newSms,
    } as any);
    if (error) {
      toast.error("Kunde inte spara bevakning.");
    } else {
      toast.success("Bevakning tillagd!");
      setNewCounty("");
      setNewMunicipality("");
      setNewCity("");
      setNewCategory("");
      setNewEmail(true);
      setNewSms(false);
      fetchPrefs();
    }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase
      .from("freelancer_notification_preferences" as any)
      .delete()
      .eq("id", id);
    if (!error) {
      setPrefs((prev) => prev.filter((p) => p.id !== id));
      toast.success("Bevakning borttagen.");
    }
  };

  const counties = getCountiesArray();
  const municipalities = newCounty ? getMunicipalitiesArray(newCounty) : [];
  const cities = newCounty && newMunicipality ? getCitiesArray(newCounty, newMunicipality) : [];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
          <Bell className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h3 className="font-semibold text-base">Uppdragsbevakning</h3>
          <p className="text-xs text-muted-foreground">
            Få notis när nya uppdrag publiceras inom ditt valda område.
          </p>
        </div>
      </div>

      {/* Existing preferences */}
      {prefs.length > 0 && (
        <div className="space-y-3">
          {prefs.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between bg-muted/50 rounded-xl px-4 py-3"
            >
              <div className="text-sm">
                <span className="font-medium">
                  {[p.county, p.municipality, p.city].filter(Boolean).join(" → ") || "Alla platser"}
                </span>
                {p.category && (
                  <span className="ml-2 text-muted-foreground">
                    · {CATEGORY_OPTIONS.find((c) => c.value === p.category)?.label || p.category}
                  </span>
                )}
                <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                  {p.notify_email && (
                    <span className="flex items-center gap-1">
                      <Mail className="w-3 h-3" /> E-post
                    </span>
                  )}
                  {p.notify_sms && (
                    <span className="flex items-center gap-1">
                      <Smartphone className="w-3 h-3" /> SMS
                    </span>
                  )}
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-destructive"
                onClick={() => handleDelete(p.id)}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* Add new preference */}
      <div className="border border-border rounded-xl p-4 space-y-4">
        <p className="text-sm font-medium">Lägg till bevakning</p>

        <div className="grid sm:grid-cols-3 gap-3">
          <div>
            <Label className="text-xs">Län</Label>
            <select
              className="w-full mt-1 h-9 rounded-lg border border-input bg-background px-3 text-sm"
              value={newCounty}
              onChange={(e) => {
                setNewCounty(e.target.value);
                setNewMunicipality("");
                setNewCity("");
              }}
            >
              <option value="">Alla län</option>
              {counties.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <Label className="text-xs">Kommun</Label>
            <select
              className="w-full mt-1 h-9 rounded-lg border border-input bg-background px-3 text-sm"
              value={newMunicipality}
              onChange={(e) => {
                setNewMunicipality(e.target.value);
                setNewCity("");
              }}
              disabled={!newCounty}
            >
              <option value="">Alla kommuner</option>
              {municipalities.map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
          </div>
          <div>
            <Label className="text-xs">Stad</Label>
            <select
              className="w-full mt-1 h-9 rounded-lg border border-input bg-background px-3 text-sm"
              value={newCity}
              onChange={(e) => setNewCity(e.target.value)}
              disabled={!newMunicipality}
            >
              <option value="">Alla städer</option>
              {cities.map((c: string) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <Label className="text-xs">Kategori (valfritt)</Label>
          <select
            className="w-full mt-1 h-9 rounded-lg border border-input bg-background px-3 text-sm"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
          >
            <option value="">Alla kategorier</option>
            {CATEGORY_OPTIONS.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Switch checked={newEmail} onCheckedChange={setNewEmail} id="notify-email" />
            <Label htmlFor="notify-email" className="text-sm flex items-center gap-1">
              <Mail className="w-3.5 h-3.5" /> E-post
            </Label>
          </div>
          <div className="flex items-center gap-2">
            <Switch checked={newSms} onCheckedChange={setNewSms} id="notify-sms" />
            <Label htmlFor="notify-sms" className="text-sm flex items-center gap-1">
              <Smartphone className="w-3.5 h-3.5" /> SMS
            </Label>
          </div>
        </div>

        <Button onClick={handleAdd} disabled={saving} className="gap-2" size="sm">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
          Lägg till bevakning
        </Button>
      </div>
    </div>
  );
};

export default NotificationPreferences;
