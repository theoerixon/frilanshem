import { useState, useEffect } from "react";
import { Bell, Plus, Trash2, Loader2, Mail, Pencil, X, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { getCountiesArray, getMunicipalitiesArray, getCitiesArray } from "@/data/swedenGeoData";

interface NotificationPref {
  id: string;
  county: string | null;
  municipality: string | null;
  city: string | null;
  category: string | null;
  notify_email: boolean;
}

const CATEGORY_OPTIONS = [
  { value: "grafisk_designer", label: "Grafisk designer" },
  { value: "webbutvecklare", label: "Webbutvecklare" },
  { value: "filmproducent", label: "Filmproducent" },
  { value: "projektledare", label: "Projektledare" },
  { value: "marknadsforare", label: "Marknadsförare" },
  { value: "copywriter", label: "Copywriter" },
];

interface PrefFormState {
  county: string;
  municipality: string;
  city: string;
  category: string;
  notify_email: boolean;
}

const emptyForm: PrefFormState = { county: "", municipality: "", city: "", category: "", notify_email: true };

function PrefForm({
  form,
  onChange,
  onSubmit,
  onCancel,
  saving,
  submitLabel,
  submitIcon,
}: {
  form: PrefFormState;
  onChange: (f: PrefFormState) => void;
  onSubmit: () => void;
  onCancel?: () => void;
  saving: boolean;
  submitLabel: string;
  submitIcon: React.ReactNode;
}) {
  const counties = getCountiesArray();
  const municipalities = form.county ? getMunicipalitiesArray(form.county) : [];
  const cities = form.county && form.municipality ? getCitiesArray(form.county, form.municipality) : [];

  return (
    <div className="space-y-4">
      <div className="grid sm:grid-cols-3 gap-3">
        <div>
          <Label className="text-xs">Län</Label>
          <select
            className="w-full mt-1 h-9 rounded-lg border border-input bg-background px-3 text-sm"
            value={form.county}
            onChange={(e) => onChange({ ...form, county: e.target.value, municipality: "", city: "" })}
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
            value={form.municipality}
            onChange={(e) => onChange({ ...form, municipality: e.target.value, city: "" })}
            disabled={!form.county}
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
            value={form.city}
            onChange={(e) => onChange({ ...form, city: e.target.value })}
            disabled={!form.municipality}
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
          value={form.category}
          onChange={(e) => onChange({ ...form, category: e.target.value })}
        >
          <option value="">Alla kategorier</option>
          {CATEGORY_OPTIONS.map((c) => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-2">
        <Switch checked={form.notify_email} onCheckedChange={(v) => onChange({ ...form, notify_email: v })} id={`notify-email-form`} />
        <Label htmlFor="notify-email-form" className="text-sm flex items-center gap-1">
          <Mail className="w-3.5 h-3.5" /> E-postnotis
        </Label>
      </div>

      <div className="flex gap-2">
        <Button onClick={onSubmit} disabled={saving} className="gap-2" size="sm">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : submitIcon}
          {submitLabel}
        </Button>
        {onCancel && (
          <Button onClick={onCancel} variant="ghost" size="sm" className="gap-1">
            <X className="w-4 h-4" /> Avbryt
          </Button>
        )}
      </div>
    </div>
  );
}

const NotificationPreferences = () => {
  const { profile } = useAuth();
  const [prefs, setPrefs] = useState<NotificationPref[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<PrefFormState>(emptyForm);
  const [addForm, setAddForm] = useState<PrefFormState>(emptyForm);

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
    if (!addForm.county && !addForm.category) {
      toast.error("Välj minst ett län eller en kategori.");
      return;
    }
    setSaving(true);
    const { error } = await supabase.from("freelancer_notification_preferences" as any).insert({
      freelancer_id: profile.id,
      county: addForm.county || null,
      municipality: addForm.municipality || null,
      city: addForm.city || null,
      category: addForm.category || null,
      notify_email: addForm.notify_email,
      notify_sms: false,
    } as any);
    if (error) {
      toast.error("Kunde inte spara bevakning.");
    } else {
      toast.success("Bevakning tillagd!");
      setAddForm(emptyForm);
      fetchPrefs();
    }
    setSaving(false);
  };

  const startEdit = (p: NotificationPref) => {
    setEditingId(p.id);
    setEditForm({
      county: p.county || "",
      municipality: p.municipality || "",
      city: p.city || "",
      category: p.category || "",
      notify_email: p.notify_email,
    });
  };

  const handleUpdate = async () => {
    if (!editingId) return;
    if (!editForm.county && !editForm.category) {
      toast.error("Välj minst ett län eller en kategori.");
      return;
    }
    setSaving(true);
    const { error } = await supabase
      .from("freelancer_notification_preferences" as any)
      .update({
        county: editForm.county || null,
        municipality: editForm.municipality || null,
        city: editForm.city || null,
        category: editForm.category || null,
        notify_email: editForm.notify_email,
      } as any)
      .eq("id", editingId);
    if (error) {
      toast.error("Kunde inte uppdatera bevakning.");
    } else {
      toast.success("Bevakning uppdaterad!");
      setEditingId(null);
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
            Få e-postnotis när nya uppdrag publiceras inom ditt valda område.
          </p>
        </div>
      </div>

      {/* Existing preferences */}
      {prefs.length > 0 && (
        <div className="space-y-3">
          {prefs.map((p) =>
            editingId === p.id ? (
              <div key={p.id} className="border border-primary/30 rounded-xl p-4 bg-primary/5">
                <p className="text-sm font-medium mb-3">Redigera bevakning</p>
                <PrefForm
                  form={editForm}
                  onChange={setEditForm}
                  onSubmit={handleUpdate}
                  onCancel={() => setEditingId(null)}
                  saving={saving}
                  submitLabel="Spara ändringar"
                  submitIcon={<Check className="w-4 h-4" />}
                />
              </div>
            ) : (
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
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-primary"
                    onClick={() => startEdit(p)}
                  >
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Ta bort bevakning?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Är du säker på att du vill ta bort denna bevakning? Du kommer inte längre att få notiser för matchande uppdrag.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Avbryt</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleDelete(p.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                          Ta bort
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            )
          )}
        </div>
      )}

      {/* Add new preference */}
      <div className="border border-border rounded-xl p-4">
        <p className="text-sm font-medium mb-4">Lägg till bevakning</p>
        <PrefForm
          form={addForm}
          onChange={setAddForm}
          onSubmit={handleAdd}
          saving={saving && !editingId}
          submitLabel="Lägg till bevakning"
          submitIcon={<Plus className="w-4 h-4" />}
        />
      </div>
    </div>
  );
};

export default NotificationPreferences;
