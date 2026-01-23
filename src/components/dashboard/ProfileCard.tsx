import { useState, useRef, useEffect } from "react";
import { User, Mail, Phone, CheckCircle2, Clock, Camera, Loader2, Star, MessageSquare, Reply, Send } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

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

interface Review {
  id: string;
  customer_name: string;
  rating: number;
  review_text: string | null;
  created_at: string;
  freelancer_response: string | null;
  freelancer_responded_at: string | null;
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
  const [reviews, setReviews] = useState<Review[]>([]);
  const [averageRating, setAverageRating] = useState<number | null>(null);
  const [isLoadingReviews, setIsLoadingReviews] = useState(true);
  const [respondingToReview, setRespondingToReview] = useState<string | null>(null);
  const [responseText, setResponseText] = useState("");
  const [isSubmittingResponse, setIsSubmittingResponse] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const { data: reviewsData, error: reviewsError } = await supabase
          .from("freelancer_reviews")
          .select("id, customer_name, rating, review_text, created_at, freelancer_response, freelancer_responded_at")
          .eq("freelancer_id", profile.id)
          .order("created_at", { ascending: false });

        if (reviewsError) {
          console.error("Error fetching reviews:", reviewsError);
          return;
        }

        setReviews(reviewsData || []);

        if (reviewsData && reviewsData.length > 0) {
          const avg = reviewsData.reduce((sum, r) => sum + r.rating, 0) / reviewsData.length;
          setAverageRating(Math.round(avg * 10) / 10);
        }
      } catch (err) {
        console.error("Error fetching reviews:", err);
      } finally {
        setIsLoadingReviews(false);
      }
    };

    fetchReviews();
  }, [profile.id]);

  const handleRespondToReview = async (reviewId: string) => {
    if (!responseText.trim()) return;
    
    setIsSubmittingResponse(true);
    try {
      const { data, error } = await supabase.rpc('respond_to_review', {
        p_review_id: reviewId,
        p_freelancer_id: profile.id,
        p_response: responseText.trim()
      });

      if (error) {
        console.error("Error responding to review:", error);
        toast.error("Kunde inte skicka svar");
        return;
      }

      const result = data as { success: boolean; error?: string };
      if (!result.success) {
        toast.error(result.error || "Kunde inte skicka svar");
        return;
      }

      // Update local state
      setReviews(prev => prev.map(r => 
        r.id === reviewId 
          ? { ...r, freelancer_response: responseText.trim(), freelancer_responded_at: new Date().toISOString() }
          : r
      ));
      
      setResponseText("");
      setRespondingToReview(null);
      toast.success("Svar skickat!");
    } catch (err) {
      console.error("Error responding:", err);
      toast.error("Ett fel uppstod");
    } finally {
      setIsSubmittingResponse(false);
    }
  };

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
            <div className="flex items-center gap-3">
              {profile.is_verified ? (
                <span className="inline-flex items-center gap-1 text-sm text-foreground/80">
                  <CheckCircle2 className="w-4 h-4" />
                  Verifierad profil
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
                  <Clock className="w-4 h-4" />
                  Väntar på verifiering
                </span>
              )}
              {/* Rating Display */}
              {!isLoadingReviews && reviews.length > 0 && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-sm bg-primary/10 text-primary border border-primary/20">
                  <Star className="w-3.5 h-3.5 fill-primary" />
                  {averageRating?.toFixed(1)} ({reviews.length})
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
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-primary/10 text-primary"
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
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-muted text-muted-foreground"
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

      <div className="bg-card rounded-xl p-6 border border-border mt-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-primary" />
            Recensioner
          </h3>
          {reviews.length > 0 && (
            <div className="flex items-center gap-2">
              <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-4 h-4 ${
                      star <= Math.round(averageRating || 0)
                        ? "fill-primary text-primary"
                        : "text-muted-foreground/20"
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm font-medium text-primary">
                {averageRating?.toFixed(1)} av 5
              </span>
              <span className="text-sm text-muted-foreground">
                ({reviews.length} {reviews.length === 1 ? "recension" : "recensioner"})
              </span>
            </div>
          )}
        </div>

        {isLoadingReviews ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : reviews.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Star className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p className="text-sm">Du har inga recensioner ännu.</p>
            <p className="text-xs mt-1">Recensioner visas här när kunder betygsätter ditt arbete.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((review) => (
              <div
                key={review.id}
                className="bg-muted/30 rounded-lg p-4 border border-border/50"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-medium text-sm">{review.customer_name}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(review.created_at).toLocaleDateString("sv-SE", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                  <div className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-4 h-4 ${
                          star <= review.rating
                            ? "fill-primary text-primary"
                            : "text-muted-foreground/20"
                        }`}
                      />
                    ))}
                  </div>
                </div>
                {review.review_text && (
                  <p className="text-sm text-foreground/80 italic mb-3">"{review.review_text}"</p>
                )}
                
                {/* Freelancer Response */}
                {review.freelancer_response ? (
                  <div className="mt-3 pl-4 border-l-2 border-primary/30 bg-primary/5 rounded-r-lg p-3">
                    <div className="flex items-center gap-2 mb-1">
                      <Reply className="w-3.5 h-3.5 text-primary" />
                      <span className="text-xs font-medium text-primary">Ditt svar</span>
                      {review.freelancer_responded_at && (
                        <span className="text-xs text-muted-foreground">
                          · {new Date(review.freelancer_responded_at).toLocaleDateString("sv-SE")}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-foreground/80">{review.freelancer_response}</p>
                  </div>
                ) : respondingToReview === review.id ? (
                  <div className="mt-3 space-y-2">
                    <Textarea
                      value={responseText}
                      onChange={(e) => setResponseText(e.target.value)}
                      placeholder="Skriv ett tack eller svar till kunden..."
                      className="min-h-[80px] resize-none text-sm"
                      maxLength={500}
                    />
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleRespondToReview(review.id)}
                        disabled={!responseText.trim() || isSubmittingResponse}
                        className="gap-1.5"
                      >
                        {isSubmittingResponse ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Send className="w-3.5 h-3.5" />
                        )}
                        Skicka svar
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setRespondingToReview(null);
                          setResponseText("");
                        }}
                      >
                        Avbryt
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    className="mt-2 gap-1.5 text-xs"
                    onClick={() => setRespondingToReview(review.id)}
                  >
                    <Reply className="w-3.5 h-3.5" />
                    Svara på recension
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <p className="text-sm text-muted-foreground mt-4">
        Kontakta en administratör om du vill uppdatera dina uppgifter eller lägga till fler kategorier.
      </p>
    </div>
  );
};

export default ProfileCard;
