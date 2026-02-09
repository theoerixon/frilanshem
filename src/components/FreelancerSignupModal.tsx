import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { X, Upload, Plus, Trash2, PenLine, ArrowLeft, ArrowRight, Check, AlertTriangle } from "lucide-react";
import { motion, AnimatePresence, PanInfo } from "framer-motion";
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
import { useIsMobile } from "@/hooks/use-mobile";
import CategoryCombobox from "./CategoryCombobox";
import { getCategoryLabel, requiresCertification } from "@/data/freelancerCategories";

// Swedish personnummer validation (YYYYMMDD-XXXX or YYMMDD-XXXX)
const personnummerRegex = /^(\d{6}|\d{8})[-]?\d{4}$/;

const freelancerSchema = z.object({
  firstName: z.string().trim().min(2, "Förnamn måste vara minst 2 tecken").max(50, "Förnamn får vara max 50 tecken"),
  lastName: z.string().trim().min(2, "Efternamn måste vara minst 2 tecken").max(50, "Efternamn får vara max 50 tecken"),
  personnummer: z.string().regex(personnummerRegex, "Ogiltigt personnummer (format: YYYYMMDD-XXXX eller YYMMDD-XXXX)"),
  email: z.string().trim().email("Ogiltig e-postadress").max(255, "E-post får vara max 255 tecken"),
  phone: z.string().min(10, "Ogiltigt telefonnummer").max(20, "Telefonnummer får vara max 20 tecken"),
  city: z.string().trim().min(2, "Ange din stad").max(100, "Stad får vara max 100 tecken"),
  category: z.string().min(1, "Välj en kategori"),
  experience: z.string().min(1, "Ange antal års erfarenhet"),
  bio: z.string().trim().min(50, "Beskriv dig själv med minst 50 tecken").max(2000, "Beskrivning får vara max 2000 tecken"),
  portfolioUrl: z.string().url("Ogiltig URL").optional().or(z.literal("")),
});

type FreelancerFormData = z.infer<typeof freelancerSchema>;

interface FreelancerSignupModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// Mobile steps configuration - ONE FIELD PER STEP for optimal UX
const mobileSteps = [
  { id: 1, title: "Förnamn", fields: ["firstName"] },
  { id: 2, title: "Efternamn", fields: ["lastName"] },
  { id: 3, title: "Personnummer", fields: ["personnummer"] },
  { id: 4, title: "E-post", fields: ["email"] },
  { id: 5, title: "Telefon", fields: ["phone"] },
  { id: 6, title: "Stad", fields: ["city"] },
  { id: 7, title: "Kategori", fields: ["category"] },
  { id: 8, title: "Erfarenhet", fields: ["experience"] },
  { id: 9, title: "Om dig", fields: ["bio"] },
  { id: 10, title: "Portfolio", fields: ["portfolioUrl"] },
  { id: 11, title: "Dokument", fields: [] },
  { id: 12, title: "Signatur", fields: [] },
  { id: 13, title: "Bekräftelse", fields: [] },
];

const FreelancerSignupModal = React.forwardRef<HTMLDivElement, FreelancerSignupModalProps>(({ open, onOpenChange }, _ref) => {
  const [files, setFiles] = useState<File[]>([]);
  const [certificationFiles, setCertificationFiles] = useState<File[]>([]);
  const [links, setLinks] = useState<string[]>([""]);
  const [signatureData, setSignatureData] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(1);
  const isMobile = useIsMobile();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    trigger,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<FreelancerFormData>({
    resolver: zodResolver(freelancerSchema),
    mode: "onChange",
  });

  const formValues = watch();
  const selectedCategory = formValues.category;
  const certificationRequirement = selectedCategory ? requiresCertification(selectedCategory) : null;

  // Reset step when modal closes
  useEffect(() => {
    if (!open) {
      setCurrentStep(1);
    }
  }, [open]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setFiles((prev) => [...prev, ...newFiles]);
    }
  };

  const handleCertificationFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setCertificationFiles((prev) => [...prev, ...newFiles]);
    }
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const removeCertificationFile = (index: number) => {
    setCertificationFiles((prev) => prev.filter((_, i) => i !== index));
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

    // Check certification requirement
    if (certificationRequirement && certificationFiles.length === 0) {
      toast.error("Du måste ladda upp certifiering/utbildningsbevis för denna kategori");
      return;
    }

    const validLinks = links.filter((link) => link.trim() !== "");

    try {
      // Save signature to database
      const documentReference = `freelancer-application-${Date.now()}`;
      const { error: signatureError } = await supabase
        .from('signatures')
        .insert({
          user_id: null,
          document_reference: documentReference,
          signature_data: signatureData,
          signer_name: `${data.firstName} ${data.lastName}`,
          signer_email: data.email,
          ip_address: null,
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
        certificationFiles: certificationFiles.map((f) => f.name),
        links: validLinks,
        documentReference,
      });

      toast.success("Din ansökan har skickats!", {
        description: "Vi granskar din profil och återkommer inom 3-5 arbetsdagar.",
      });

      reset();
      setFiles([]);
      setCertificationFiles([]);
      setLinks([""]);
      setSignatureData(null);
      setCurrentStep(1);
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

  // Mobile step navigation
  const validateCurrentStep = async (): Promise<boolean> => {
    const step = mobileSteps[currentStep - 1];
    if (step.fields.length === 0) return true;
    
    const result = await trigger(step.fields as (keyof FreelancerFormData)[]);
    return result;
  };

  const handleNext = async () => {
    const isValid = await validateCurrentStep();
    if (isValid) {
      setCurrentStep((prev) => Math.min(prev + 1, mobileSteps.length));
    }
  };

  const handlePrev = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  // Swipe direction tracking for animations
  const [swipeDirection, setSwipeDirection] = useState<'left' | 'right' | null>(null);

  // Premium swipe handler with velocity-based detection
  const handleSwipe = async (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const swipeThreshold = 40;
    const velocityThreshold = 300;
    
    const isSwipeLeft = info.offset.x < -swipeThreshold || info.velocity.x < -velocityThreshold;
    const isSwipeRight = info.offset.x > swipeThreshold || info.velocity.x > velocityThreshold;
    
    if (isSwipeLeft && currentStep < mobileSteps.length) {
      setSwipeDirection('left');
      const isValid = await validateCurrentStep();
      if (isValid) {
        setCurrentStep((prev) => Math.min(prev + 1, mobileSteps.length));
      }
    } else if (isSwipeRight && currentStep > 1) {
      setSwipeDirection('right');
      setCurrentStep((prev) => Math.max(prev - 1, 1));
    }
  };

  // Reset swipe direction after animation
  useEffect(() => {
    if (swipeDirection) {
      const timer = setTimeout(() => setSwipeDirection(null), 400);
      return () => clearTimeout(timer);
    }
  }, [swipeDirection, currentStep]);

  const getExperienceLabel = (value: string) => {
    const labels: Record<string, string> = {
      "0-1": "0-1 år",
      "1-3": "1-3 år",
      "3-5": "3-5 år",
      "5-10": "5-10 år",
      "10+": "10+ år",
    };
    return labels[value] || "Inte valt";
  };

  // Navigate to specific step from summary
  const goToStep = (stepId: number) => {
    setCurrentStep(stepId);
  };

  // Render mobile step content - ONE FIELD PER STEP
  const renderMobileStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-3">
            <Label htmlFor="firstName" className="text-base font-semibold">Vad heter du i förnamn?</Label>
            <Input
              id="firstName"
              {...register("firstName")}
              placeholder="Ditt förnamn"
              className="h-14 text-lg"
              autoFocus
            />
            {errors.firstName && (
              <p className="text-sm text-destructive">{errors.firstName.message}</p>
            )}
          </div>
        );
      case 2:
        return (
          <div className="space-y-3">
            <Label htmlFor="lastName" className="text-base font-semibold">Vad heter du i efternamn?</Label>
            <Input
              id="lastName"
              {...register("lastName")}
              placeholder="Ditt efternamn"
              className="h-14 text-lg"
              autoFocus
            />
            {errors.lastName && (
              <p className="text-sm text-destructive">{errors.lastName.message}</p>
            )}
          </div>
        );
      case 3:
        return (
          <div className="space-y-3">
            <Label htmlFor="personnummer" className="text-base font-semibold">Ditt personnummer</Label>
            <Input
              id="personnummer"
              {...register("personnummer")}
              placeholder="YYYYMMDD-XXXX"
              className="h-14 text-lg"
              autoFocus
            />
            <p className="text-xs text-muted-foreground">Format: YYYYMMDD-XXXX eller YYMMDD-XXXX</p>
            {errors.personnummer && (
              <p className="text-sm text-destructive">{errors.personnummer.message}</p>
            )}
          </div>
        );
      case 4:
        return (
          <div className="space-y-3">
            <Label htmlFor="email" className="text-base font-semibold">Din e-postadress</Label>
            <Input
              id="email"
              type="email"
              {...register("email")}
              placeholder="din@email.se"
              className="h-14 text-lg"
              autoFocus
            />
            {errors.email && (
              <p className="text-sm text-destructive">{errors.email.message}</p>
            )}
          </div>
        );
      case 5:
        return (
          <div className="space-y-3">
            <Label htmlFor="phone" className="text-base font-semibold">Ditt telefonnummer</Label>
            <Input
              id="phone"
              {...register("phone")}
              placeholder="070-123 45 67"
              className="h-14 text-lg"
              autoFocus
            />
            {errors.phone && (
              <p className="text-sm text-destructive">{errors.phone.message}</p>
            )}
          </div>
        );
      case 6:
        return (
          <div className="space-y-3">
            <Label htmlFor="city" className="text-base font-semibold">Vilken stad bor du i?</Label>
            <Input
              id="city"
              {...register("city")}
              placeholder="Stockholm"
              className="h-14 text-lg"
              autoFocus
            />
            {errors.city && (
              <p className="text-sm text-destructive">{errors.city.message}</p>
            )}
          </div>
        );
      case 7:
        return (
          <div className="space-y-3">
            <Label htmlFor="category" className="text-base font-semibold">Vilken kategori passar dig bäst?</Label>
            <CategoryCombobox
              value={formValues.category || ""}
              onValueChange={(value) => {
                setValue("category", value, { shouldValidate: true });
                setCertificationFiles([]);
              }}
            />
            {errors.category && (
              <p className="text-sm text-destructive">{errors.category.message}</p>
            )}
            
            {certificationRequirement && (
              <div className="mt-3 p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-amber-500">Certifiering krävs</p>
                    <p className="text-xs text-muted-foreground mt-1">{certificationRequirement}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      case 8:
        return (
          <div className="space-y-3">
            <Label htmlFor="experience" className="text-base font-semibold">Hur många års erfarenhet har du?</Label>
            <Select onValueChange={(value) => setValue("experience", value, { shouldValidate: true })} value={formValues.experience}>
              <SelectTrigger className="h-14 text-lg">
                <SelectValue placeholder="Välj antal år" />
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
        );
      case 9:
        return (
          <div className="space-y-3">
            <Label htmlFor="bio" className="text-base font-semibold">Berätta om dig själv</Label>
            <Textarea
              id="bio"
              {...register("bio")}
              placeholder="Berätta om din erfarenhet, specialområden och vad du erbjuder..."
              rows={5}
              className="text-base"
              autoFocus
            />
            <p className="text-xs text-muted-foreground">Minst 50 tecken</p>
            {errors.bio && (
              <p className="text-sm text-destructive">{errors.bio.message}</p>
            )}
          </div>
        );
      case 10:
        return (
          <div className="space-y-3">
            <Label htmlFor="portfolioUrl" className="text-base font-semibold">Länk till din portfolio (valfritt)</Label>
            <Input
              id="portfolioUrl"
              {...register("portfolioUrl")}
              placeholder="https://din-portfolio.se"
              className="h-14 text-lg"
              autoFocus
            />
            <p className="text-xs text-muted-foreground">Du kan hoppa över detta steg</p>
            {errors.portfolioUrl && (
              <p className="text-sm text-destructive">{errors.portfolioUrl.message}</p>
            )}
          </div>
        );
      case 11:
        return (
          <div className="space-y-4">
            {certificationRequirement && (
              <div className="space-y-3 pb-4 border-b border-border">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium">Certifiering krävs *</p>
                    <p className="text-xs text-muted-foreground mt-1">{certificationRequirement}</p>
                  </div>
                </div>
                
                <div className="border-2 border-dashed border-amber-500/50 rounded-xl p-6 text-center hover:border-amber-500 transition-colors bg-amber-500/5">
                  <input
                    type="file"
                    id="certification-files-mobile"
                    multiple
                    onChange={handleCertificationFileChange}
                    className="hidden"
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif"
                  />
                  <label
                    htmlFor="certification-files-mobile"
                    className="cursor-pointer flex flex-col items-center gap-2"
                  >
                    <Upload className="w-8 h-8 text-amber-500" />
                    <span className="text-sm text-amber-500 font-medium">
                      Ladda upp certifiering
                    </span>
                  </label>
                </div>

                {certificationFiles.length > 0 && (
                  <div className="space-y-2">
                    {certificationFiles.map((file, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between bg-amber-500/10 rounded-lg px-4 py-2 border border-amber-500/30"
                      >
                        <span className="text-sm truncate">{file.name}</span>
                        <button
                          type="button"
                          onClick={() => removeCertificationFile(index)}
                          className="text-muted-foreground hover:text-destructive transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            
            <p className="text-sm text-muted-foreground">
              Ladda upp CV eller portfolio (valfritt)
            </p>
            
            <div className="border-2 border-dashed border-border rounded-xl p-6 text-center hover:border-primary/50 transition-colors">
              <input
                type="file"
                id="files-mobile"
                multiple
                onChange={handleFileChange}
                className="hidden"
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif"
              />
              <label
                htmlFor="files-mobile"
                className="cursor-pointer flex flex-col items-center gap-2"
              >
                <Upload className="w-8 h-8 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  Klicka för att ladda upp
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

            <div className="space-y-3 pt-4">
              <p className="text-sm font-medium">Länkar till arbeten</p>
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
          </div>
        );
      case 12:
        return (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Genom att signera godkänner du våra villkor och bekräftar att uppgifterna är korrekta.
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
        );
      case 13:
        return (
          <div className="space-y-4">
            <div className="bg-muted/50 rounded-lg p-4 space-y-2">
              <h4 className="font-semibold text-base mb-3">Granska dina uppgifter</h4>
              
              <div className="space-y-1 text-sm">
                <button type="button" onClick={() => goToStep(1)} className="flex justify-between w-full py-1.5 hover:bg-muted rounded px-2 -mx-2 transition-colors">
                  <span className="text-muted-foreground">Namn:</span>
                  <span className="font-medium">{formValues.firstName} {formValues.lastName}</span>
                </button>
                <button type="button" onClick={() => goToStep(3)} className="flex justify-between w-full py-1.5 hover:bg-muted rounded px-2 -mx-2 transition-colors">
                  <span className="text-muted-foreground">Personnummer:</span>
                  <span className="font-medium">{formValues.personnummer}</span>
                </button>
                <button type="button" onClick={() => goToStep(4)} className="flex justify-between w-full py-1.5 hover:bg-muted rounded px-2 -mx-2 transition-colors">
                  <span className="text-muted-foreground">E-post:</span>
                  <span className="font-medium truncate max-w-[150px]">{formValues.email}</span>
                </button>
                <button type="button" onClick={() => goToStep(5)} className="flex justify-between w-full py-1.5 hover:bg-muted rounded px-2 -mx-2 transition-colors">
                  <span className="text-muted-foreground">Telefon:</span>
                  <span className="font-medium">{formValues.phone}</span>
                </button>
                <button type="button" onClick={() => goToStep(6)} className="flex justify-between w-full py-1.5 hover:bg-muted rounded px-2 -mx-2 transition-colors">
                  <span className="text-muted-foreground">Stad:</span>
                  <span className="font-medium">{formValues.city}</span>
                </button>
                <button type="button" onClick={() => goToStep(7)} className="flex justify-between w-full py-1.5 hover:bg-muted rounded px-2 -mx-2 transition-colors">
                  <span className="text-muted-foreground">Kategori:</span>
                  <span className="font-medium">{getCategoryLabel(formValues.category)}</span>
                </button>
                <button type="button" onClick={() => goToStep(8)} className="flex justify-between w-full py-1.5 hover:bg-muted rounded px-2 -mx-2 transition-colors">
                  <span className="text-muted-foreground">Erfarenhet:</span>
                  <span className="font-medium">{getExperienceLabel(formValues.experience)}</span>
                </button>
                <button type="button" onClick={() => goToStep(11)} className="flex justify-between w-full py-1.5 hover:bg-muted rounded px-2 -mx-2 transition-colors">
                  <span className="text-muted-foreground">Filer:</span>
                  <span className="font-medium">{files.length} st</span>
                </button>
                {certificationRequirement && (
                  <button type="button" onClick={() => goToStep(11)} className="flex justify-between w-full py-1.5 hover:bg-muted rounded px-2 -mx-2 transition-colors">
                    <span className="text-muted-foreground">Certifiering:</span>
                    <span className={certificationFiles.length > 0 ? "text-green-600 font-medium" : "text-destructive font-medium"}>
                      {certificationFiles.length > 0 ? `${certificationFiles.length} st` : "Saknas!"}
                    </span>
                  </button>
                )}
                <button type="button" onClick={() => goToStep(12)} className="flex justify-between w-full py-1.5 hover:bg-muted rounded px-2 -mx-2 transition-colors">
                  <span className="text-muted-foreground">Signatur:</span>
                  <span className={signatureData ? "text-green-600 font-medium" : "text-destructive font-medium"}>
                    {signatureData ? "✓ Signerad" : "Ej signerad"}
                  </span>
                </button>
              </div>
            </div>

            {!signatureData && (
              <p className="text-sm text-destructive">Du måste signera innan du kan skicka.</p>
            )}
            {certificationRequirement && certificationFiles.length === 0 && (
              <p className="text-sm text-destructive">Du måste ladda upp certifiering.</p>
            )}
          </div>
        );
      default:
        return null;
    }
  };

  const canSubmit = signatureData && (!certificationRequirement || certificationFiles.length > 0);

  // Mobile view
  if (isMobile) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-[calc(100%-2rem)] mx-4 h-auto max-h-[85dvh] p-0 bg-background rounded-[2rem] sm:rounded-2xl fixed bottom-4 sm:relative overflow-hidden">
          <div className="flex flex-col relative">
            {/* Drag handle indicator */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 bg-muted-foreground/30 rounded-full" />
            </div>
            
            {/* Progress bar */}
            <div className="bg-muted h-1.5 mx-6 rounded-full">
              <div 
                className="h-1.5 bg-primary transition-all duration-300 rounded-full"
                style={{ width: `${(currentStep / mobileSteps.length) * 100}%` }}
              />
            </div>

            {/* Header - compact */}
            <div className="px-6 pt-4 pb-2 text-center">
              <span className="text-xs text-muted-foreground mb-1 block">
                Steg {currentStep} av {mobileSteps.length}
              </span>
              <DialogTitle className="text-xl font-semibold">
                {mobileSteps[currentStep - 1].title}
              </DialogTitle>
            </div>

            {/* Content - with premium swipe support */}
            <form onSubmit={handleSubmit(onSubmit)} className="px-6">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={currentStep}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.15}
                  dragTransition={{ bounceStiffness: 300, bounceDamping: 30 }}
                  onDragEnd={handleSwipe}
                  initial={{ 
                    opacity: 0, 
                    x: swipeDirection === 'left' ? 100 : swipeDirection === 'right' ? -100 : 50,
                    scale: 0.95
                  }}
                  animate={{ 
                    opacity: 1, 
                    x: 0,
                    scale: 1
                  }}
                  exit={{ 
                    opacity: 0, 
                    x: swipeDirection === 'left' ? -100 : 100,
                    scale: 0.95
                  }}
                  transition={{ 
                    type: "spring",
                    stiffness: 350,
                    damping: 30,
                    mass: 0.8
                  }}
                  whileDrag={{ 
                    scale: 0.98,
                    cursor: "grabbing"
                  }}
                  className="touch-pan-y will-change-transform max-w-sm mx-auto w-full py-4 max-h-[45dvh] overflow-y-auto"
                >
                  {renderMobileStep()}
                </motion.div>
              </AnimatePresence>
            </form>

            {/* Navigation - compact */}
            <div className="px-6 pb-5 pt-3 space-y-2">
              <div className="flex gap-3 max-w-sm mx-auto w-full">
                {currentStep > 1 && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handlePrev}
                    className="flex-1 h-12 rounded-full text-sm"
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Tillbaka
                  </Button>
                )}
                
                {currentStep < mobileSteps.length ? (
                  <Button
                    type="button"
                    onClick={handleNext}
                    className="flex-1 h-12 rounded-full text-sm"
                  >
                    Nästa
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                ) : (
                  <Button
                    type="button"
                    onClick={handleSubmit(onSubmit)}
                    disabled={isSubmitting || !canSubmit}
                    className="flex-1 h-12 rounded-full text-sm"
                  >
                    <Check className="w-4 h-4 mr-2" />
                    {isSubmitting ? "Skickar..." : "Skicka ansökan"}
                  </Button>
                )}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  // Desktop view (full form)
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

            <div className="space-y-2">
              <Label htmlFor="personnummer">Personnummer *</Label>
              <Input
                id="personnummer"
                {...register("personnummer")}
                placeholder="YYYYMMDD-XXXX"
              />
              <p className="text-xs text-muted-foreground">Format: YYYYMMDD-XXXX eller YYMMDD-XXXX</p>
              {errors.personnummer && (
                <p className="text-sm text-destructive">{errors.personnummer.message}</p>
              )}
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
                <CategoryCombobox
                  value={formValues.category || ""}
                  onValueChange={(value) => {
                    setValue("category", value, { shouldValidate: true });
                    setCertificationFiles([]);
                  }}
                />
                {errors.category && (
                  <p className="text-sm text-destructive">{errors.category.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="experience">Erfarenhet *</Label>
                <Select onValueChange={(value) => setValue("experience", value, { shouldValidate: true })}>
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
            
            {/* Certification requirement warning - Desktop */}
            {certificationRequirement && (
              <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-lg">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-amber-500">Certifiering / Utbildningsbevis krävs</p>
                    <p className="text-xs text-muted-foreground mt-1">{certificationRequirement}</p>
                    
                    <div className="mt-3">
                      <div className="border-2 border-dashed border-amber-500/50 rounded-lg p-4 text-center hover:border-amber-500 transition-colors bg-amber-500/5">
                        <input
                          type="file"
                          id="certification-files"
                          multiple
                          onChange={handleCertificationFileChange}
                          className="hidden"
                          accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif"
                        />
                        <label
                          htmlFor="certification-files"
                          className="cursor-pointer flex flex-col items-center gap-2"
                        >
                          <Upload className="w-6 h-6 text-amber-500" />
                          <span className="text-sm text-amber-500 font-medium">
                            Ladda upp certifiering
                          </span>
                        </label>
                      </div>
                      
                      {certificationFiles.length > 0 && (
                        <div className="space-y-2 mt-3">
                          {certificationFiles.map((file, index) => (
                            <div
                              key={index}
                              className="flex items-center justify-between bg-amber-500/10 rounded-lg px-3 py-2 border border-amber-500/30"
                            >
                              <span className="text-sm truncate">{file.name}</span>
                              <button
                                type="button"
                                onClick={() => removeCertificationFile(index)}
                                className="text-muted-foreground hover:text-destructive transition-colors"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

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
              disabled={isSubmitting || !canSubmit}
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
