import { useState, useRef, useEffect } from "react";
import { User, Mail, Phone, CheckCircle2, Clock, Camera, Loader2, Pencil, Save, X, Star, Trash2 } from "lucide-react";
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
  const [isUploading, setIsUploading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [averageRating, setAverageRating] = useState<number | null>(null);
  const [totalReviews, setTotalReviews] = useState(0);
  const [isLoadingRating, setIsLoadingRating] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Editable fields
  const [fullName, setFullName] = useState(profile.full_name);
  const [phone, setPhone] = useState(profile.phone || "");
  const [bio, setBio] = useState(profile.bio || "");

  // Fetch average rating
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
      // Remove from storage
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

  return (
    <div className="bg-white dark:bg-card rounded-2xl border border-primary/10 shadow-sm overflow-hidden">
      {/* Header with gradient */}
      <div className="relative h-24 bg-gradient-to-br from-primary/20 via-primary/10 to-transparent">
        <div className="absolute -bottom-12 left-6">
          <div 
            className="relative w-24 h-24 rounded-2xl bg-white dark:bg-card shadow-lg border-4 border-white dark:border-card flex items-center justify-center cursor-pointer group overflow-hidden"
            onClick={handleAvatarClick}
          >
            {isUploading ? (
              <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
            ) : profile.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt={profile.full_name}
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="w-10 h-10 text-muted-foreground" />
            )}
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1">
              <Camera className="w-5 h-5 text-white" />
              <span className="text-white text-[10px] font-medium">Byt bild</span>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>
          {profile.avatar_url && !isUploading && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <button
                  className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center shadow-md hover:bg-destructive/90 transition-colors"
                  title="Ta bort profilbild"
                >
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
                  <AlertDialogAction onClick={handleRemoveAvatar} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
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
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setIsEditing(true)}
              className="gap-2"
            >
              <Pencil className="w-4 h-4" />
              Redigera
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={handleCancelEdit}
                disabled={isSaving}
              >
                <X className="w-4 h-4" />
              </Button>
              <Button
                size="sm"
                onClick={handleSaveProfile}
                disabled={isSaving}
                className="gap-2"
              >
                {isSaving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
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
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Verifierad profil
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-amber-100 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
              <Clock className="w-3.5 h-3.5" />
              Väntar på verifiering
            </span>
          )}
        </div>

        {isEditing ? (
          <div className="space-y-4">
            <div>
              <Label htmlFor="fullName" className="text-sm font-medium">Fullständigt namn</Label>
              <Input
                id="fullName"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ditt namn"
                className="mt-1.5"
              />
            </div>

            <div>
              <Label htmlFor="email" className="text-sm font-medium">E-postadress</Label>
              <div className="mt-1.5 flex items-center gap-2 px-3 py-2 bg-muted rounded-md text-sm text-muted-foreground">
                <Mail className="w-4 h-4" />
                {profile.email}
                <span className="text-xs">(kan inte ändras)</span>
              </div>
            </div>

            <div>
              <Label htmlFor="phone" className="text-sm font-medium">Telefonnummer</Label>
              <Input
                id="phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="070-123 45 67"
                className="mt-1.5"
              />
            </div>

            <div>
              <Label htmlFor="bio" className="text-sm font-medium">Om mig</Label>
              <Textarea
                id="bio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Beskriv dig själv och din expertis..."
                className="mt-1.5 min-h-[100px] resize-none"
                maxLength={500}
              />
              <p className="text-xs text-muted-foreground mt-1">{bio.length}/500 tecken</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold text-foreground">{profile.full_name}</h2>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Mail className="w-4 h-4 text-primary" />
                </div>
                <span className="text-foreground">{profile.email}</span>
              </div>

              {profile.phone && (
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Phone className="w-4 h-4 text-primary" />
                  </div>
                  <span className="text-foreground">{profile.phone}</span>
                </div>
              )}
            </div>

            {profile.bio && (
              <div className="pt-4 border-t border-border">
                <h3 className="text-sm font-medium text-muted-foreground mb-2">Om mig</h3>
                <p className="text-sm text-foreground leading-relaxed">{profile.bio}</p>
              </div>
            )}
          </div>
        )}

        {/* Average Rating */}
        <div className="mt-6 pt-6 border-t border-border">
          <h3 className="text-sm font-medium text-muted-foreground mb-3">Mitt snittbetyg</h3>
          
          {isLoadingRating ? (
            <div className="flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Laddar betyg...</span>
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
                          ? "fill-amber-400 text-amber-400"
                          : "text-muted-foreground/20"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xl font-bold text-foreground">
                  {averageRating?.toFixed(1)}
                </span>
              </div>
              <span className="text-sm text-muted-foreground">
                baserat på {totalReviews} {totalReviews === 1 ? "recension" : "recensioner"}
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-3 text-muted-foreground">
              <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} className="w-4 h-4 text-muted-foreground/20" />
                ))}
              </div>
              <span className="text-sm">Inga recensioner ännu</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EditableProfileCard;
