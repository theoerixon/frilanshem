import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { User, Mail, Phone, CheckCircle2, Clock, Camera, Loader2, Pencil, Save, X, Star, Trash2, ShieldCheck, Lock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import MyCategoriesPicker from "./MyCategoriesPicker";

interface FreelancerProfile {
  id: string;
  user_id: string;
  email: string;
  full_name: string;
  phone: string | null;
  bio: string | null;
  avatar_url: string | null;
  is_verified: boolean;
}

interface FreelancerCategory {
  id: string;
  category: string;
  is_verified: boolean;
}

interface EditableProfileCardProps {
  profile: FreelancerProfile;
  verifiedCategories: FreelancerCategory[];
  pendingCategories: FreelancerCategory[];
  categoryLabels: Record<string, string>;
  onProfileUpdate?: () => void;
}

const EditableProfileCard = ({
  profile,
  verifiedCategories,
  pendingCategories,
  categoryLabels,
  onProfileUpdate,
}: EditableProfileCardProps) => {
  const navigate = useNavigate();
  const [isUploading, setIsUploading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [averageRating, setAverageRating] = useState<number | null>(null);
  const [totalReviews, setTotalReviews] = useState(0);
  const [isLoadingRating, setIsLoadingRating] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [fullName, setFullName] = useState(profile.full_name);
  const [phone, setPhone] = useState(profile.phone || "");
  const [bio, setBio] = useState(profile.bio || "");

  useEffect(() => {
    const fetchRating = async () => {
      try {
        const { data, error } = await supabase.rpc('get_freelancer_rating', {
          p_freelancer_id: profile.id
        });
        if (!error && data && data.length > 0) {
          setAverageRating(data[0].average_rating);
          setTotalReviews(data[0].total_reviews || 0);
        }
      } catch (err) {
        console.error("Error fetching rating:", err);
      } finally {
        setIsLoadingRating(false);
      }
    };
    fetchRating();
  }, [profile.id]);

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Endast bildfiler är tillåtna");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Bilden får max vara 5MB");
      return;
    }
    setIsUploading(true);
    try {
      const fileExt = file.name.split(".").pop();
      const filePath = `${profile.user_id}/avatar.${fileExt}`;
      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(filePath, file, { upsert: true });
      if (uploadError) throw uploadError;
      const { data: urlData } = supabase.storage
        .from("avatars")
        .getPublicUrl(filePath);
      const { error: updateError } = await supabase
        .from("freelancer_profiles")
        .update({ avatar_url: `${urlData.publicUrl}?t=${Date.now()}` })
        .eq("id", profile.id);
      if (updateError) throw updateError;
      toast.success("Profilbild uppdaterad!");
      onProfileUpdate?.();
    } catch (error) {
      console.error("Error uploading avatar:", error);
      toast.error("Kunde inte ladda upp bilden");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleRemoveAvatar = async () => {
    if (!profile.avatar_url) return;
    setIsUploading(true);
    try {
      const pathMatch = profile.avatar_url.match(/avatars\/(.+?)(\?|$)/);
      if (pathMatch) {
        await supabase.storage.from("avatars").remove([pathMatch[1]]);
      }
      const { error } = await supabase
        .from("freelancer_profiles")
        .update({ avatar_url: null })
        .eq("id", profile.id);
      if (error) throw error;
      toast.success("Profilbild borttagen!");
      onProfileUpdate?.();
    } catch (error) {
      console.error("Error removing avatar:", error);
      toast.error("Kunde inte ta bort bilden");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!fullName.trim()) {
      toast.error("Namn är obligatoriskt");
      return;
    }
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from("freelancer_profiles")
        .update({
          full_name: fullName.trim(),
          phone: phone.trim() || null,
          bio: bio.trim() || null,
        })
        .eq("id", profile.id);
      if (error) throw error;
      toast.success("Profil uppdaterad!");
      setIsEditing(false);
      onProfileUpdate?.();
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error("Kunde inte spara profilen");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setFullName(profile.full_name);
    setPhone(profile.phone || "");
    setBio(profile.bio || "");
    setIsEditing(false);
  };

  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    try {
      const { data: session } = await supabase.auth.getSession();
      const token = session.session?.access_token;
      if (!token) throw new Error("Inte inloggad");
      const { data, error } = await supabase.functions.invoke("delete-account", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (error) throw error;
      if (!data?.success) throw new Error(data?.error || "Kunde inte radera kontot");
      await supabase.auth.signOut();
      toast.success("Ditt konto har raderats permanent");
      navigate("/", { replace: true });
    } catch (err: any) {
      console.error("Delete account error:", err);
      toast.error(err.message || "Kunde inte radera kontot");
      setIsDeleting(false);
    }
  };

  return (
    <div className="bg-[#1C1C1E] rounded-2xl border border-[#2A2A2E] overflow-hidden">
      {/* Header with subtle gradient */}
      <div className="relative h-24 bg-gradient-to-br from-white/5 via-white/[0.02] to-transparent">

        <div className="absolute -bottom-12 left-6">
          <div 
            className="relative w-24 h-24 rounded-2xl bg-[#2A2A2E] shadow-lg border-4 border-[#1C1C1E] flex items-center justify-center cursor-pointer group overflow-hidden"
            onClick={handleAvatarClick}
          >
            {isUploading ? (
              <Loader2 className="w-8 h-8 animate-spin text-[#A1A1A6]" />
            ) : profile.avatar_url ? (
              <img src={profile.avatar_url} alt={profile.full_name} className="w-full h-full object-cover" />
            ) : (
              <User className="w-10 h-10 text-[#A1A1A6]" />
            )}
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1">
              <Camera className="w-5 h-5 text-white" />
              <span className="text-white text-[10px] font-medium">Byt bild</span>
            </div>
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
          </div>
          {profile.avatar_url && !isUploading && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <button className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-red-600 text-white flex items-center justify-center shadow-md hover:bg-red-500 transition-colors" title="Ta bort profilbild">
                  <Trash2 className="w-3 h-3" />
                </button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Ta bort profilbild?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Är du säker på att du vill ta bort din profilbild? Du kan ladda upp en ny bild efteråt.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Avbryt</AlertDialogCancel>
                  <AlertDialogAction onClick={handleRemoveAvatar} className="bg-red-600 text-white hover:bg-red-500">
                    Ta bort
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
        
        {/* Edit button */}
        <div className="absolute top-4 right-4">
          {!isEditing ? (
            <Button variant="secondary" size="sm" onClick={() => setIsEditing(true)} className="gap-2 bg-[#2A2A2E] text-[#F5F5F7] border-none hover:bg-[#3A3A3E]">
              <Pencil className="w-4 h-4" />
              Redigera
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" onClick={handleCancelEdit} disabled={isSaving} className="bg-[#2A2A2E] text-[#F5F5F7] border-none hover:bg-[#3A3A3E]">
                <X className="w-4 h-4" />
              </Button>
              <Button size="sm" onClick={handleSaveProfile} disabled={isSaving} className="gap-2 bg-white text-black hover:bg-white/90">
                {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Spara
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Profile content */}
      <div className="pt-16 px-6 pb-6">
        {/* Verification badge */}
        <div className="flex items-center gap-2 mb-4">
          {profile.is_verified ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-white/10 text-[#F5F5F7] border border-[#2A2A2E]">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Verifierad profil
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-white/5 text-[#A1A1A6] border border-[#2A2A2E]">
              <Clock className="w-3.5 h-3.5" />
              Väntar på verifiering
            </span>
          )}
        </div>

        {isEditing ? (
          <div className="space-y-4">
            <div>
              <Label htmlFor="fullName" className="text-sm font-medium text-[#A1A1A6]">Fullständigt namn</Label>
              <Input id="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Ditt namn" className="mt-1.5 bg-[#2A2A2E] border-[#3A3A3E] text-[#F5F5F7]" />
            </div>
            <div>
              <Label htmlFor="email" className="text-sm font-medium text-[#A1A1A6]">E-postadress</Label>
              <div className="mt-1.5 flex items-center gap-2 px-3 py-2 bg-[#2A2A2E] rounded-md text-sm text-[#A1A1A6]">
                <Mail className="w-4 h-4" />
                {profile.email}
                <span className="text-xs">(kan inte ändras)</span>
              </div>
            </div>
            <div>
              <Label htmlFor="phone" className="text-sm font-medium text-[#A1A1A6]">Telefonnummer</Label>
              <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="070-123 45 67" className="mt-1.5 bg-[#2A2A2E] border-[#3A3A3E] text-[#F5F5F7]" />
            </div>
            <div>
              <Label htmlFor="bio" className="text-sm font-medium text-[#A1A1A6]">Om mig</Label>
              <Textarea id="bio" value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Beskriv dig själv och din expertis..." className="mt-1.5 min-h-[100px] resize-none bg-[#2A2A2E] border-[#3A3A3E] text-[#F5F5F7]" maxLength={500} />
              <p className="text-xs text-[#A1A1A6] mt-1">{bio.length}/500 tecken</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold text-[#F5F5F7]">{profile.full_name}</h2>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm">
                <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
                  <Mail className="w-4 h-4 text-[#A1A1A6]" />
                </div>
                <span className="text-[#F5F5F7]">{profile.email}</span>
              </div>
              {profile.phone && (
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
                    <Phone className="w-4 h-4 text-[#A1A1A6]" />
                  </div>
                  <span className="text-[#F5F5F7]">{profile.phone}</span>
                </div>
              )}
            </div>
            {profile.bio && (
              <div className="pt-4 border-t border-[#2A2A2E]">
                <h3 className="text-sm font-medium text-[#A1A1A6] mb-2">Om mig</h3>
                <p className="text-sm text-[#F5F5F7] leading-relaxed">{profile.bio}</p>
              </div>
            )}
          </div>
        )}

        {/* My Categories */}
        <div className="mt-6 pt-6 border-t border-[#2A2A2E]">
          <MyCategoriesPicker
            freelancerId={profile.id}
            initialCategories={[...verifiedCategories, ...pendingCategories].map((c) => c.category)}
            onSaved={() => onProfileUpdate?.()}
          />
        </div>

        {/* Average Rating */}
        <div className="mt-6 pt-6 border-t border-[#2A2A2E]">
          <h3 className="text-sm font-medium text-[#A1A1A6] mb-3">Mitt snittbetyg</h3>
          {isLoadingRating ? (
            <div className="flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-[#A1A1A6]" />
              <span className="text-sm text-[#A1A1A6]">Laddar betyg...</span>
            </div>
          ) : totalReviews > 0 ? (
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-5 h-5 ${
                        star <= Math.round(averageRating || 0)
                          ? "fill-white text-white"
                          : "text-[#2A2A2E]"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xl font-bold text-[#F5F5F7]">
                  {averageRating?.toFixed(1)}
                </span>
              </div>
              <span className="text-sm text-[#A1A1A6]">
                baserat på {totalReviews} {totalReviews === 1 ? "recension" : "recensioner"}
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-3 text-[#A1A1A6]">
              <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} className="w-4 h-4 text-[#2A2A2E]" />
                ))}
              </div>
              <span className="text-sm">Inga recensioner ännu</span>
            </div>
          )}
        </div>

        {/* Säkerhet & integritet */}
        <div className="mt-6 pt-6 border-t border-[#2A2A2E]">
          <h3 className="text-sm font-medium text-[#A1A1A6] mb-3">Säkerhet & integritet</h3>
          <div className="space-y-2 mb-5">
            <div className="flex items-start gap-3 text-sm text-[#F5F5F7]">
              <Lock className="w-4 h-4 text-[#A1A1A6] mt-0.5 shrink-0" />
              <span>All trafik och data krypteras med TLS 1.3 — uppgifter lämnar aldrig databasen okrypterade.</span>
            </div>
            <div className="flex items-start gap-3 text-sm text-[#F5F5F7]">
              <ShieldCheck className="w-4 h-4 text-[#A1A1A6] mt-0.5 shrink-0" />
              <span>Vi följer GDPR. Ändringar i din profil skrivs över direkt och tidigare värden behålls inte.</span>
            </div>
          </div>

          <AlertDialog onOpenChange={(open) => !open && setDeleteConfirm("")}>
            <AlertDialogTrigger asChild>
              <Button
                variant="outline"
                className="w-full gap-2 bg-transparent border-red-900/50 text-red-400 hover:bg-red-950/30 hover:text-red-300"
              >
                <Trash2 className="w-4 h-4" />
                Radera mitt konto permanent
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="bg-[#1C1C1E] border-[#2A2A2E]">
              <AlertDialogHeader>
                <AlertDialogTitle className="text-[#F5F5F7]">Radera konto permanent?</AlertDialogTitle>
                <AlertDialogDescription className="text-[#A1A1A6] space-y-2">
                  <span className="block">Detta tar bort all din persondata permanent — profil, kategorier, bilder, recensioner och prenumeration avslutas. Åtgärden går inte att ångra.</span>
                  <span className="block pt-2">Skriv <strong className="text-[#F5F5F7]">RADERA</strong> nedan för att bekräfta:</span>
                </AlertDialogDescription>
              </AlertDialogHeader>
              <Input
                value={deleteConfirm}
                onChange={(e) => setDeleteConfirm(e.target.value)}
                placeholder="RADERA"
                className="bg-[#2A2A2E] border-[#3A3A3E] text-[#F5F5F7]"
              />
              <AlertDialogFooter>
                <AlertDialogCancel disabled={isDeleting} className="bg-[#2A2A2E] text-[#F5F5F7] border-[#3A3A3E] hover:bg-[#3A3A3E]">Avbryt</AlertDialogCancel>
                <AlertDialogAction
                  onClick={(e) => { e.preventDefault(); handleDeleteAccount(); }}
                  disabled={isDeleting || deleteConfirm !== "RADERA"}
                  className="bg-red-600 text-white hover:bg-red-500 disabled:opacity-50"
                >
                  {isDeleting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Trash2 className="w-4 h-4 mr-2" />}
                  Radera permanent
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </div>
  );
};

export default EditableProfileCard;
