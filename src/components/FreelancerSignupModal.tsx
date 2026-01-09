import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { X, Upload, Plus, Trash2, PenLine } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import SignaturePad from "./SignaturePad";
import { supabase } from "@/integrations/supabase/client";
const freelancerSchema = z.object({
  firstName: z.string().min(2, "Förnamn måste vara minst 2 tecken"),
  lastName: z.string().min(2, "Efternamn måste vara minst 2 tecken"),
  email: z.string().email("Ogiltig e-postadress"),
  phone: z.string().min(10, "Ogiltigt telefonnummer"),
  city: z.string().min(2, "Ange din stad"),
  category: z.string().min(1, "Välj en kategori"),
  experience: z.string().min(1, "Ange antal års erfarenhet"),
  bio: z.string().min(50, "Beskriv dig själv med minst 50 tecken"),
  portfolioUrl: z.string().url("Ogiltig URL").optional().or(z.literal("")),
});

type FreelancerFormData = z.infer<typeof freelancerSchema>;

interface FreelancerSignupModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const categories = [
  "Webbutveckling",
  "Grafisk design",
  "Foto & Video",
  "Copywriting",
  "Marknadsföring",
  "Översättning",
  "Programmering",
  "Illustration",
  "UI/UX Design",
  "Annat",
];

const FreelancerSignupModal = React.forwardRef<HTMLDivElement, FreelancerSignupModalProps>(({ open, onOpenChange }, ref) => {
  const [files, setFiles] = useState<File[]>([]);
  const [links, setLinks] = useState<string[]>([""]);
  const [signatureData, setSignatureData] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<FreelancerFormData>({
    resolver: zodResolver(freelancerSchema),
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setFiles((prev) => [...prev, ...newFiles]);
    }
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const addLink = () => {
    setLinks((prev) => [...prev, ""]);
  };

  const removeLink = (index: number) => {
    setLinks((prev) => prev.filter((_, i) => i !== index));
  };

  const updateLink = (index: number, value: string) => {
    setLinks((prev) => prev.map((link, i) => (i === index ? value : link)));
  };

  const onSubmit = async (data: FreelancerFormData) => {
    if (!signatureData) {
      toast.error("Du måste signera villkoren för att skicka ansökan");
      return;
    }

    const validLinks = links.filter((link) => link.trim() !== "");

    try {
      // Save signature to database
      const documentReference = `freelancer-application-${Date.now()}`;
      const { error: signatureError } = await supabase
        .from('signatures')
        .insert({
          user_id: null, // No user yet during registration
          document_reference: documentReference,
          signature_data: signatureData,
          signer_name: `${data.firstName} ${data.lastName}`,
          signer_email: data.email,
          ip_address: null, // Will be captured server-side if needed
          user_agent: navigator.userAgent,
        });

      if (signatureError) {
        console.error('Signature save error:', signatureError);
        toast.error("Kunde inte spara signaturen. Försök igen.");
        return;
      }

      console.log("Freelancer application submitted:", {
        ...data,
        files: files.map((f) => f.name),
        links: validLinks,
        documentReference,
      });

      toast.success("Din ansökan har skickats!", {
        description: "Vi granskar din profil och återkommer inom 3-5 arbetsdagar.",
      });

      reset();
      setFiles([]);
      setLinks([""]);
      setSignatureData(null);
      onOpenChange(false);
    } catch (error) {
      console.error('Application submit error:', error);
      toast.error("Något gick fel. Försök igen.");
    }
  };

  const handleSignatureSave = (data: string) => {
    setSignatureData(data);
    toast.success("Signatur sparad!");
  };

  const handleSignatureClear = () => {
    setSignatureData(null);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold">
            Ansök som frilansare
          </DialogTitle>
          <p className="text-muted-foreground mt-2">
            Fyll i dina uppgifter och bifoga din portfolio för att ansöka.
          </p>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 mt-4">
          {/* Personal Information */}
          <div className="space-y-4">
            <h3 className="font-medium text-foreground">Personliga uppgifter</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">Förnamn *</Label>
                <Input
                  id="firstName"
                  {...register("firstName")}
                  placeholder="Ditt förnamn"
                />
                {errors.firstName && (
                  <p className="text-sm text-destructive">{errors.firstName.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Efternamn *</Label>
                <Input
                  id="lastName"
                  {...register("lastName")}
                  placeholder="Ditt efternamn"
                />
                {errors.lastName && (
                  <p className="text-sm text-destructive">{errors.lastName.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="email">E-post *</Label>
                <Input
                  id="email"
                  type="email"
                  {...register("email")}
                  placeholder="din@email.se"
                />
                {errors.email && (
                  <p className="text-sm text-destructive">{errors.email.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Telefon *</Label>
                <Input
                  id="phone"
                  {...register("phone")}
                  placeholder="070-123 45 67"
                />
                {errors.phone && (
                  <p className="text-sm text-destructive">{errors.phone.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="city">Stad *</Label>
              <Input
                id="city"
                {...register("city")}
                placeholder="Var bor du?"
              />
              {errors.city && (
                <p className="text-sm text-destructive">{errors.city.message}</p>
              )}
            </div>
          </div>

          {/* Professional Information */}
          <div className="space-y-4">
            <h3 className="font-medium text-foreground">Professionell information</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="category">Kategori *</Label>
                <Select onValueChange={(value) => setValue("category", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Välj kategori" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.category && (
                  <p className="text-sm text-destructive">{errors.category.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="experience">Erfarenhet *</Label>
                <Select onValueChange={(value) => setValue("experience", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Antal år" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0-1">0-1 år</SelectItem>
                    <SelectItem value="1-3">1-3 år</SelectItem>
                    <SelectItem value="3-5">3-5 år</SelectItem>
                    <SelectItem value="5-10">5-10 år</SelectItem>
                    <SelectItem value="10+">10+ år</SelectItem>
                  </SelectContent>
                </Select>
                {errors.experience && (
                  <p className="text-sm text-destructive">{errors.experience.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="bio">Om dig *</Label>
              <Textarea
                id="bio"
                {...register("bio")}
                placeholder="Berätta om din erfarenhet, specialområden och vad du erbjuder..."
                rows={4}
              />
              {errors.bio && (
                <p className="text-sm text-destructive">{errors.bio.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="portfolioUrl">Portfolio-länk</Label>
              <Input
                id="portfolioUrl"
                {...register("portfolioUrl")}
                placeholder="https://din-portfolio.se"
              />
              {errors.portfolioUrl && (
                <p className="text-sm text-destructive">{errors.portfolioUrl.message}</p>
              )}
            </div>
          </div>

          {/* File Upload */}
          <div className="space-y-4">
            <h3 className="font-medium text-foreground">Bifoga dokument & portfolio</h3>
            <p className="text-sm text-muted-foreground">
              Ladda upp CV, portfolio, arbetsprover eller andra relevanta dokument.
            </p>
            
            <div className="border-2 border-dashed border-border rounded-xl p-6 text-center hover:border-primary/50 transition-colors">
              <input
                type="file"
                id="files"
                multiple
                onChange={handleFileChange}
                className="hidden"
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif"
              />
              <label
                htmlFor="files"
                className="cursor-pointer flex flex-col items-center gap-2"
              >
                <Upload className="w-8 h-8 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  Klicka för att ladda upp filer
                </span>
                <span className="text-xs text-muted-foreground">
                  PDF, DOC, DOCX, JPG, PNG (max 10MB per fil)
                </span>
              </label>
            </div>

            {files.length > 0 && (
              <div className="space-y-2">
                {files.map((file, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between bg-secondary/50 rounded-lg px-4 py-2"
                  >
                    <span className="text-sm truncate">{file.name}</span>
                    <button
                      type="button"
                      onClick={() => removeFile(index)}
                      className="text-muted-foreground hover:text-destructive transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* External Links */}
          <div className="space-y-4">
            <h3 className="font-medium text-foreground">Länkar till tidigare arbeten</h3>
            <p className="text-sm text-muted-foreground">
              Lägg till länkar till projekt, profiler eller annat relevant material.
            </p>
            
            <div className="space-y-3">
              {links.map((link, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    value={link}
                    onChange={(e) => updateLink(index, e.target.value)}
                    placeholder="https://..."
                    className="flex-1"
                  />
                  {links.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeLink(index)}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
            
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addLink}
              className="gap-2"
            >
              <Plus className="w-4 h-4" />
              Lägg till länk
            </Button>
          </div>

          {/* Signature */}
          <div className="space-y-4">
            <h3 className="font-medium text-foreground flex items-center gap-2">
              <PenLine className="w-4 h-4" />
              Signera villkor *
            </h3>
            <p className="text-sm text-muted-foreground">
              Genom att signera nedan godkänner du våra användarvillkor och bekräftar att uppgifterna är korrekta.
            </p>
            
            {!signatureData ? (
              <div className="flex justify-center">
                <SignaturePad
                  onSave={handleSignatureSave}
                  onClear={handleSignatureClear}
                  disabled={isSubmitting}
                />
              </div>
            ) : (
              <div className="p-4 bg-muted rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-sm text-green-600">✓ Signatur bekräftad</h4>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleSignatureClear}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    Signera om
                  </Button>
                </div>
                <img
                  src={signatureData}
                  alt="Din signatur"
                  className="max-h-16 mx-auto border rounded bg-background p-2"
                />
              </div>
            )}
          </div>

          {/* Submit */}
          <div className="flex gap-4 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1"
            >
              Avbryt
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || !signatureData}
              className="flex-1 bg-primary hover:bg-primary/90"
            >
              {isSubmitting ? "Skickar..." : "Skicka ansökan"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
});

FreelancerSignupModal.displayName = "FreelancerSignupModal";

export default FreelancerSignupModal;
