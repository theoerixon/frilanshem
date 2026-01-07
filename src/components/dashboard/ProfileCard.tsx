import { useState, useRef } from "react";
import { User, Mail, Phone, CheckCircle2, Clock, Camera, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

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

interface ProfileCardProps {
  profile: FreelancerProfile;
  verifiedCategories: FreelancerCategory[];
  pendingCategories: FreelancerCategory[];
  categoryLabels: Record<string, string>;
  onProfileUpdate?: () => void;
}

const ProfileCard = ({
  profile,
  verifiedCategories,
  pendingCategories,
  categoryLabels,
  onProfileUpdate,
}: ProfileCardProps) => {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.error("Endast bildfiler är tillåtna");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Bilden får max vara 5MB");
      return;
    }

    setIsUploading(true);

    try {
      const fileExt = file.name.split(".").pop();
      const filePath = `${profile.user_id}/avatar.${fileExt}`;

      // Upload to storage
      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: urlData } = supabase.storage
        .from("avatars")
        .getPublicUrl(filePath);

      // Update profile with new avatar URL (add timestamp to bust cache)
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

  return (
    <div className="max-w-2xl">
      <div className="bg-card rounded-xl p-6 border border-border">
        <div className="flex items-start gap-4 mb-6">
          <div 
            className="relative w-16 h-16 rounded-full bg-secondary flex items-center justify-center cursor-pointer group"
            onClick={handleAvatarClick}
          >
            {isUploading ? (
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            ) : profile.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt={profile.full_name}
                className="w-16 h-16 rounded-full object-cover"
              />
            ) : (
              <User className="w-8 h-8 text-muted-foreground" />
            )}
            <div className="absolute inset-0 bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <Camera className="w-5 h-5 text-white" />
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-semibold mb-1">{profile.full_name}</h2>
            <div className="flex items-center gap-2">
              {profile.is_verified ? (
                <span className="inline-flex items-center gap-1 text-sm text-green-700">
                  <CheckCircle2 className="w-4 h-4" />
                  Verifierad profil
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-sm text-amber-600">
                  <Clock className="w-4 h-4" />
                  Väntar på verifiering
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-1">
              E-postadress
            </label>
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-muted-foreground" />
              <span>{profile.email}</span>
            </div>
          </div>

          {profile.phone && (
            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-1">
                Telefonnummer
              </label>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-muted-foreground" />
                <span>{profile.phone}</span>
              </div>
            </div>
          )}

          {profile.bio && (
            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-1">
                Om mig
              </label>
              <p className="text-foreground">{profile.bio}</p>
            </div>
          )}
        </div>
      </div>

      {/* Categories */}
      <div className="bg-card rounded-xl p-6 border border-border mt-6">
        <h3 className="text-lg font-semibold mb-4">Mina kategorier</h3>

        {verifiedCategories.length > 0 && (
          <div className="mb-4">
            <label className="block text-sm font-medium text-muted-foreground mb-2">
              Verifierade kategorier
            </label>
            <div className="flex flex-wrap gap-2">
              {verifiedCategories.map((cat) => (
                <span
                  key={cat.id}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {categoryLabels[cat.category] || cat.category}
                </span>
              ))}
            </div>
          </div>
        )}

        {pendingCategories.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-2">
              Väntar på verifiering
            </label>
            <div className="flex flex-wrap gap-2">
              {pendingCategories.map((cat) => (
                <span
                  key={cat.id}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-amber-100 text-amber-800"
                >
                  <Clock className="w-3.5 h-3.5" />
                  {categoryLabels[cat.category] || cat.category}
                </span>
              ))}
            </div>
          </div>
        )}

        {verifiedCategories.length === 0 && pendingCategories.length === 0 && (
          <p className="text-muted-foreground text-sm">
            Du har inga kategorier ännu. Kontakta en administratör för att lägga till kategorier.
          </p>
        )}
      </div>

      <p className="text-sm text-muted-foreground mt-4">
        Kontakta en administratör om du vill uppdatera dina uppgifter eller lägga till fler kategorier.
      </p>
    </div>
  );
};

export default ProfileCard;
