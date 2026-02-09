import React, { useState, useEffect } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronLeft, ChevronRight, CheckCircle2, Mail, Clock, MapPin } from "lucide-react";
import { motion, AnimatePresence, PanInfo } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useIsMobile } from "@/hooks/use-mobile";
import { supabase } from "@/integrations/supabase/client";
import { getCategoryLabel } from "@/data/freelancerCategories";
import CategoryCombobox from "@/components/CategoryCombobox";
import { 
  getCountiesArray, 
  getMunicipalitiesArray, 
  getCitiesArray,
  getCountyName,
  getMunicipalityName 
} from "@/data/swedenGeoData";

const formSchema = z.object({
  name: z.string().trim().min(2, "Ange ditt namn").max(100, "Max 100 tecken"),
  email: z.string().trim().email("Ange en giltig e-postadress").max(255, "Max 255 tecken"),
  phone: z.string().trim().min(6, "Ange ditt telefonnummer").max(20, "Max 20 tecken"),
  personnummer: z.string().trim().min(10, "Ange ett giltigt personnummer").max(13, "Max 13 tecken").regex(/^(\d{6,8}[-+]?\d{4}|\d{10,12})$/, "Ange ett giltigt personnummer (ÅÅÅÅMMDD-XXXX eller ÅÅMMDD-XXXX)"),
  company: z.string().trim().max(100, "Max 100 tecken").optional(),
  category: z.string().min(1, "Välj en kategori"),
  title: z.string().trim().min(5, "Ange en titel för uppdraget").max(100, "Max 100 tecken"),
  description: z.string().trim().min(20, "Beskriv uppdraget mer utförligt (minst 20 tecken)").max(2000, "Max 2000 tecken"),
  budget: z.string().min(1, "Välj en budget"),
  timeline: z.string().min(1, "Välj en tidsram"),
  county: z.string().min(1, "Välj ett län"),
  municipality: z.string().optional(),
  city: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

interface RequestFreelancerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  prefilledCategory?: string;
}

const budgets = [
  { value: "5000", label: "Under 5 000 kr" },
  { value: "15000", label: "5 000 - 15 000 kr" },
  { value: "30000", label: "15 000 - 30 000 kr" },
  { value: "50000", label: "30 000 - 50 000 kr" },
  { value: "100000", label: "50 000 - 100 000 kr" },
  { value: "100000+", label: "Över 100 000 kr" },
];

const timelines = [
  { value: "asap", label: "Så snart som möjligt" },
  { value: "1week", label: "Inom 1 vecka" },
  { value: "2weeks", label: "Inom 2 veckor" },
  { value: "1month", label: "Inom 1 månad" },
  { value: "flexible", label: "Flexibelt" },
];

// Mobile step configuration
const mobileSteps = [
  { fields: ["name"], title: "Vad heter du?", subtitle: "Ange ditt namn", isSummary: false },
  { fields: ["email"], title: "Din e-postadress", subtitle: "Vi kontaktar dig här", isSummary: false },
  { fields: ["phone"], title: "Ditt telefonnummer", subtitle: "För snabb kontakt", isSummary: false },
  { fields: ["personnummer"], title: "Ditt personnummer", subtitle: "Krävs för verifiering", isSummary: false },
  { fields: ["company"], title: "Företagsnamn", subtitle: "Valfritt", isSummary: false },
  { fields: ["category"], title: "Vilken kategori?", subtitle: "Välj typ av uppdrag", isSummary: false },
  { fields: ["title"], title: "Uppdragstitel", subtitle: "Beskriv uppdraget kort", isSummary: false },
  { fields: ["description"], title: "Beskrivning", subtitle: "Berätta mer om uppdraget", isSummary: false },
  { fields: ["budget"], title: "Din budget", subtitle: "Välj budgetintervall", isSummary: false },
  { fields: ["timeline"], title: "Tidsram", subtitle: "När behöver du hjälp?", isSummary: false },
  { fields: ["location"], title: "Var befinner du dig?", subtitle: "Välj plats för uppdraget", isSummary: false },
  { fields: [], title: "Granska dina svar", subtitle: "Kontrollera att allt stämmer", isSummary: true },
];

// Helper functions for displaying values
const getBudgetLabel = (value: string) => budgets.find(b => b.value === value)?.label || value;
const getTimelineLabel = (value: string) => timelines.find(t => t.value === value)?.label || value;
const getLocationLabel = (county: string, municipality?: string, city?: string) => {
  const parts = [];
  if (county) parts.push(getCountyName(county));
  if (municipality && county) parts.push(getMunicipalityName(county, municipality));
  if (city) parts.push(city);
  return parts.join(", ") || "Ej valt";
};

const STORAGE_KEY = "freelancer_request_draft";

const RequestFreelancerModal = ({ open, onOpenChange, prefilledCategory }: RequestFreelancerModalProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submittedData, setSubmittedData] = useState<FormData | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [hasDraft, setHasDraft] = useState(false);
  const { toast } = useToast();
  const isMobile = useIsMobile();

  // Load saved draft from localStorage
  const loadDraft = (): Partial<FormData> | null => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.data || null;
      }
    } catch (e) {
      console.error("Failed to load draft:", e);
    }
    return null;
  };

  // Save draft to localStorage
  const saveDraft = (data: Partial<FormData>, step: number) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ data, step, timestamp: Date.now() }));
    } catch (e) {
      console.error("Failed to save draft:", e);
    }
  };

  // Clear draft from localStorage
  const clearDraft = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      setHasDraft(false);
    } catch (e) {
      console.error("Failed to clear draft:", e);
    }
  };

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      personnummer: "",
      company: "",
      category: "",
      title: "",
      description: "",
      budget: "",
      timeline: "",
      county: "",
      municipality: "",
      city: "",
    },
  });

  // Watch county and municipality for cascading selects
  const watchedCounty = form.watch("county");
  const watchedMunicipality = form.watch("municipality");

  // Check for existing draft on mount
  useEffect(() => {
    const draft = loadDraft();
    if (draft && Object.values(draft).some(v => v)) {
      setHasDraft(true);
    }
  }, []);

  // Load draft when modal opens
  useEffect(() => {
    if (open && !isSubmitted) {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (parsed.data) {
            Object.entries(parsed.data).forEach(([key, value]) => {
              if (value) {
                form.setValue(key as keyof FormData, value as string);
              }
            });
            if (typeof parsed.step === "number") {
              setCurrentStep(parsed.step);
            }
          }
        } catch (e) {
          console.error("Failed to restore draft:", e);
        }
      }
      setIsSubmitted(false);
      setSubmittedData(null);
    }
  }, [open, form, isSubmitted]);

  // Save draft when form values change
  useEffect(() => {
    if (open && !isSubmitted) {
      const subscription = form.watch((values) => {
        if (Object.values(values).some(v => v)) {
          saveDraft(values as Partial<FormData>, currentStep);
          setHasDraft(true);
        }
      });
      return () => subscription.unsubscribe();
    }
  }, [open, form, currentStep, isSubmitted]);

  // Save step changes
  useEffect(() => {
    if (open && !isSubmitted) {
      const values = form.getValues();
      if (Object.values(values).some(v => v)) {
        saveDraft(values, currentStep);
      }
    }
  }, [currentStep, open, form, isSubmitted]);

  useEffect(() => {
    if (prefilledCategory && open) {
      form.setValue("category", prefilledCategory);
    }
  }, [prefilledCategory, open, form]);

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    
    try {
      const { data: insertedData, error } = await supabase
        .from('freelancer_requests')
        .insert({
          name: data.name,
          email: data.email,
          phone: data.phone,
          personnummer: data.personnummer,
          company: data.company || null,
          category: data.category,
          title: data.title,
          description: data.description,
          budget: data.budget,
          timeline: data.timeline,
          county: data.county || null,
          municipality: data.municipality || null,
          city: data.city || null,
        })
        .select('id')
        .single();

      if (error) {
        console.error("Error submitting request:", error);
        toast({
          title: "Något gick fel",
          description: "Kunde inte skicka din förfrågan. Försök igen.",
          variant: "destructive",
        });
        setIsSubmitting(false);
        return;
      }

      // Clear draft on successful submission
      clearDraft();

      // Send notifications (fire and forget - don't block UI)
      const notificationPayload = {
        name: data.name,
        email: data.email,
        phone: data.phone,
        company: data.company || undefined,
        category: data.category,
        title: data.title,
        description: data.description,
        budget: data.budget,
        timeline: data.timeline,
      };

      // Send admin notification
      supabase.functions.invoke('notify-admin-new-request', {
        body: notificationPayload,
      }).then(({ error: notifyError }) => {
        if (notifyError) {
          console.error("Failed to send admin notification:", notifyError);
        } else {
          console.log("Admin notification sent successfully");
        }
      });

      // Send customer confirmation email with request ID for code generation
      supabase.functions.invoke('notify-customer-confirmation', {
        body: {
          name: data.name,
          email: data.email,
          title: data.title,
          category: data.category,
          budget: data.budget,
          timeline: data.timeline,
          description: data.description,
          requestId: insertedData.id,
        },
      }).then(({ error: confirmError }) => {
        if (confirmError) {
          console.error("Failed to send customer confirmation:", confirmError);
        } else {
          console.log("Customer confirmation sent successfully");
        }
      });
      
      setSubmittedData(data);
      setIsSubmitted(true);
    } catch (err) {
      console.error("Unexpected error:", err);
      toast({
        title: "Något gick fel",
        description: "Ett oväntat fel uppstod. Försök igen.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    // Don't clear draft on close - user might want to continue later
    setCurrentStep(0);
    setIsSubmitted(false);
    setSubmittedData(null);
    onOpenChange(false);
  };

  const handleClearAndClose = () => {
    form.reset();
    clearDraft();
    setCurrentStep(0);
    setIsSubmitted(false);
    setSubmittedData(null);
    onOpenChange(false);
  };

  const renderConfirmation = () => (
    <div className="flex flex-col items-center justify-center text-center px-6 py-8 flex-1">
      <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6">
        <CheckCircle2 className="w-10 h-10 text-primary" />
      </div>
      
      <h2 className="text-2xl font-semibold mb-3">Tack för din förfrågan!</h2>
      <p className="text-muted-foreground mb-8 max-w-sm">
        Vi har tagit emot din förfrågan och börjar matcha dig med rätt frilansare direkt.
      </p>
      
      <div className="w-full max-w-sm space-y-4 mb-8">
        <div className="flex items-start gap-4 bg-muted/50 rounded-lg p-4 text-left">
          <Mail className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
          <div>
            <p className="font-medium text-sm">Bekräftelse skickad</p>
            <p className="text-sm text-muted-foreground">
              En bekräftelse har skickats till {submittedData?.email}
            </p>
          </div>
        </div>
        
        <div className="flex items-start gap-4 bg-muted/50 rounded-lg p-4 text-left">
          <Clock className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
          <div>
            <p className="font-medium text-sm">Vad händer nu?</p>
            <p className="text-sm text-muted-foreground">
              Vi återkommer inom 24 timmar med förslag på matchande frilansare.
            </p>
          </div>
        </div>
      </div>
      
      <button
        type="button"
        onClick={handleClose}
        className="w-full max-w-sm h-14 bg-primary text-primary-foreground font-medium rounded-full hover:opacity-90 transition-opacity"
      >
        Stäng
      </button>
    </div>
  );

  const validateCurrentStep = async () => {
    const currentFields = mobileSteps[currentStep].fields as (keyof FormData)[];
    const result = await form.trigger(currentFields);
    return result;
  };

  const handleNext = async () => {
    const isValid = await validateCurrentStep();
    if (isValid && currentStep < mobileSteps.length - 1) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleMobileSubmit = async () => {
    const isValid = await form.trigger();
    if (isValid) {
      form.handleSubmit(onSubmit)();
    }
  };

  // Swipe direction tracking for animations
  const [swipeDirection, setSwipeDirection] = useState<'left' | 'right' | null>(null);

  // Premium swipe handler with velocity-based detection
  const handleSwipe = async (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const swipeThreshold = 40; // Lower threshold for more responsive feel
    const velocityThreshold = 300; // Velocity-based detection for quick swipes
    const isLastStep = currentStep === mobileSteps.length - 1;
    
    // Use velocity for quick swipes, offset for slow drags
    const isSwipeLeft = info.offset.x < -swipeThreshold || info.velocity.x < -velocityThreshold;
    const isSwipeRight = info.offset.x > swipeThreshold || info.velocity.x > velocityThreshold;
    
    if (isSwipeLeft && !isLastStep) {
      setSwipeDirection('left');
      const isValid = await validateCurrentStep();
      if (isValid) {
        setCurrentStep(prev => prev + 1);
      }
    } else if (isSwipeRight && currentStep > 0) {
      setSwipeDirection('right');
      setCurrentStep(prev => prev - 1);
    }
  };

  // Reset swipe direction after animation
  useEffect(() => {
    if (swipeDirection) {
      const timer = setTimeout(() => setSwipeDirection(null), 400);
      return () => clearTimeout(timer);
    }
  }, [swipeDirection, currentStep]);

  const renderMobileField = (fieldName: string) => {
    switch (fieldName) {
      case "name":
        return (
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input placeholder="Ditt namn" className="h-14 text-lg" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        );
      case "email":
        return (
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input type="email" placeholder="din@email.se" className="h-14 text-lg" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        );
      case "phone":
        return (
          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input type="tel" placeholder="070-123 45 67" className="h-14 text-lg" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        );
      case "personnummer":
        return (
          <FormField
            control={form.control}
            name="personnummer"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input placeholder="ÅÅÅÅMMDD-XXXX" className="h-14 text-lg" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        );
      case "company":
        return (
          <FormField
            control={form.control}
            name="company"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input placeholder="Företagsnamn (valfritt)" className="h-14 text-lg" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        );
      case "category":
        return (
          <FormField
            control={form.control}
            name="category"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <CategoryCombobox
                    value={field.value}
                    onValueChange={field.onChange}
                    placeholder="Sök eller välj kategori..."
                    triggerClassName="h-14 text-lg"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        );
      case "title":
        return (
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input placeholder="T.ex. 'Ny webbplats för restaurang'" className="h-14 text-lg" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        );
      case "description":
        return (
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Textarea 
                    placeholder="Beskriv vad du behöver hjälp med..."
                    className="min-h-[150px] text-lg resize-none"
                    {...field} 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        );
      case "budget":
        return (
          <FormField
            control={form.control}
            name="budget"
            render={({ field }) => (
              <FormItem>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger className="h-14 text-lg">
                      <SelectValue placeholder="Välj budget" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {budgets.map((b) => (
                      <SelectItem key={b.value} value={b.value}>
                        {b.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        );
      case "timeline":
        return (
          <FormField
            control={form.control}
            name="timeline"
            render={({ field }) => (
              <FormItem>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger className="h-14 text-lg">
                      <SelectValue placeholder="Välj tidsram" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {timelines.map((t) => (
                      <SelectItem key={t.value} value={t.value}>
                        {t.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        );
      case "location":
        return (
          <div className="space-y-4">
            <FormField
              control={form.control}
              name="county"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-muted-foreground">Län *</FormLabel>
                  <Select 
                    onValueChange={(value) => {
                      field.onChange(value);
                      form.setValue("municipality", "");
                      form.setValue("city", "");
                    }} 
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger className="h-14 text-lg">
                        <SelectValue placeholder="Välj län" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="max-h-[300px]">
                      {getCountiesArray().map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            {watchedCounty && (
              <FormField
                control={form.control}
                name="municipality"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-muted-foreground">Kommun (valfritt)</FormLabel>
                    <Select 
                      onValueChange={(value) => {
                        field.onChange(value);
                        form.setValue("city", "");
                      }} 
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="h-14 text-lg">
                          <SelectValue placeholder="Välj kommun" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="max-h-[300px]">
                        {getMunicipalitiesArray(watchedCounty).map((m) => (
                          <SelectItem key={m.id} value={m.id}>
                            {m.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            
            {watchedCounty && watchedMunicipality && (
              <FormField
                control={form.control}
                name="city"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-muted-foreground">Stad (valfritt)</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="h-14 text-lg">
                          <SelectValue placeholder="Välj stad" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="max-h-[300px]">
                        {getCitiesArray(watchedCounty, watchedMunicipality).map((city) => (
                          <SelectItem key={city} value={city}>
                            {city}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
          </div>
        );
      default:
        return null;
    }
  };

  // Mobile version - step by step
  if (isMobile) {
    const step = mobileSteps[currentStep];
    const isLastStep = currentStep === mobileSteps.length - 1;
    const formValues = form.getValues();

    const SummaryRow = ({ label, value, stepIndex }: { label: string; value: string; stepIndex: number }) => (
      <button
        type="button"
        onClick={() => setCurrentStep(stepIndex)}
        className="w-full flex justify-between items-center py-1 px-2 -mx-2 rounded hover:bg-background/60 transition-colors group text-left"
      >
        <span className="text-muted-foreground">{label}:</span>
        <span className="font-medium flex items-center gap-2">
          {value}
          <span className="text-primary opacity-0 group-hover:opacity-100 transition-opacity text-xs">Ändra</span>
        </span>
      </button>
    );

    const SummaryRowDescription = ({ label, value, stepIndex }: { label: string; value: string; stepIndex: number }) => (
      <button
        type="button"
        onClick={() => setCurrentStep(stepIndex)}
        className="w-full text-left py-1 px-2 -mx-2 rounded hover:bg-background/60 transition-colors group"
      >
        <div className="flex justify-between items-center">
          <span className="text-muted-foreground">{label}:</span>
          <span className="text-primary opacity-0 group-hover:opacity-100 transition-opacity text-xs">Ändra</span>
        </div>
        <p className="font-medium mt-1 text-sm">{value}</p>
      </button>
    );

    const renderSummary = () => (
      <div className="flex-1 overflow-y-auto">
        <div className="space-y-4">
          <div className="bg-muted/50 rounded-lg p-4">
            <h4 className="text-sm font-medium text-muted-foreground mb-2">Kontaktuppgifter</h4>
            <div className="space-y-1">
              <SummaryRow label="Namn" value={formValues.name} stepIndex={0} />
              <SummaryRow label="E-post" value={formValues.email} stepIndex={1} />
              <SummaryRow label="Telefon" value={formValues.phone} stepIndex={2} />
              <SummaryRow label="Personnummer" value={formValues.personnummer} stepIndex={3} />
              {formValues.company && (
                <SummaryRow label="Företag" value={formValues.company} stepIndex={4} />
              )}
            </div>
          </div>

          <div className="bg-muted/50 rounded-lg p-4">
            <h4 className="text-sm font-medium text-muted-foreground mb-2">Uppdragsdetaljer</h4>
            <div className="space-y-1">
              <SummaryRow label="Kategori" value={getCategoryLabel(formValues.category)} stepIndex={5} />
              <SummaryRow label="Titel" value={formValues.title} stepIndex={6} />
              <SummaryRowDescription label="Beskrivning" value={formValues.description} stepIndex={7} />
            </div>
          </div>

          <div className="bg-muted/50 rounded-lg p-4">
            <h4 className="text-sm font-medium text-muted-foreground mb-2">Budget & Tidsram</h4>
            <div className="space-y-1">
              <SummaryRow label="Budget" value={getBudgetLabel(formValues.budget)} stepIndex={8} />
              <SummaryRow label="Tidsram" value={getTimelineLabel(formValues.timeline)} stepIndex={9} />
            </div>
          </div>

          <div className="bg-muted/50 rounded-lg p-4">
            <h4 className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              Plats
            </h4>
            <div className="space-y-1">
              <SummaryRow 
                label="Plats" 
                value={getLocationLabel(formValues.county, formValues.municipality, formValues.city)} 
                stepIndex={10} 
              />
            </div>
          </div>
        </div>
      </div>
    );

    // Show confirmation page after successful submission
    if (isSubmitted) {
      return (
        <Dialog open={open} onOpenChange={handleClose}>
          <DialogContent className="max-w-[calc(100%-2rem)] mx-4 h-auto max-h-[85dvh] p-0 bg-background rounded-[2rem] sm:rounded-2xl fixed bottom-4 sm:relative">
            {renderConfirmation()}
          </DialogContent>
        </Dialog>
      );
    }

    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="w-full h-[100dvh] max-w-full max-h-full p-0 bg-background rounded-none left-0 top-0 translate-x-0 translate-y-0 overflow-hidden">
          <div className="flex flex-col h-full">
            {/* Progress bar - sparkler effect */}
            <div className="px-6 pt-4">
              <div className="bg-muted/30 h-2 rounded-full overflow-visible relative">
                <motion.div 
                  className="h-full rounded-full relative"
                  style={{
                    background: "linear-gradient(90deg, rgba(255,200,60,0.3) 0%, rgba(255,180,40,0.6) 50%, rgba(255,220,100,0.9) 100%)",
                    boxShadow: "0 0 8px rgba(255,200,60,0.5), 0 0 16px rgba(255,180,40,0.3)",
                  }}
                  initial={false}
                  animate={{ width: `${((currentStep + 1) / mobileSteps.length) * 100}%` }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                >
                  {/* Sparkler tip glow */}
                  <motion.div
                    className="absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none"
                    style={{
                      width: 20,
                      height: 20,
                      marginRight: -10,
                      borderRadius: "50%",
                      background: "radial-gradient(circle, rgba(255,255,240,1) 0%, rgba(255,220,100,0.8) 25%, rgba(255,180,40,0.4) 50%, transparent 70%)",
                      boxShadow: "0 0 12px rgba(255,220,100,0.9), 0 0 24px rgba(255,180,40,0.6), 0 0 40px rgba(255,150,20,0.3)",
                    }}
                    animate={{
                      scale: [1, 1.3, 0.9, 1.2, 1],
                      opacity: [0.9, 1, 0.8, 1, 0.9],
                    }}
                    transition={{
                      duration: 0.6,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  />
                  {/* Spark particles */}
                  {[...Array(6)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="absolute right-0 top-1/2 pointer-events-none rounded-full"
                      style={{
                        width: i % 2 === 0 ? 3 : 2,
                        height: i % 2 === 0 ? 3 : 2,
                        background: i % 3 === 0 ? "rgba(255,255,220,1)" : "rgba(255,200,60,1)",
                        boxShadow: `0 0 ${3 + i}px rgba(255,220,100,0.8)`,
                      }}
                      animate={{
                        x: [0, (i % 2 === 0 ? 1 : -1) * (8 + i * 4)],
                        y: [-1, (i < 3 ? -1 : 1) * (6 + i * 3)],
                        opacity: [1, 0],
                        scale: [1, 0.3],
                      }}
                      transition={{
                        duration: 0.5 + (i * 0.1),
                        repeat: Infinity,
                        delay: i * 0.12,
                        ease: "easeOut",
                      }}
                    />
                  ))}
                </motion.div>
              </div>
            </div>

            {/* Header - more compact */}
            <DialogHeader className="px-6 pt-4 pb-2 text-center relative">
              <p className="text-xs text-muted-foreground mb-1">
                Steg {currentStep + 1} av {mobileSteps.length}
              </p>
              <DialogTitle className="text-xl font-semibold">{step.title}</DialogTitle>
              <DialogDescription className="text-muted-foreground text-sm mt-1">
                {step.subtitle}
              </DialogDescription>
            </DialogHeader>

            {/* Form content - with premium swipe support */}
            <Form {...form}>
              <form className="flex flex-col flex-1 px-6 overflow-hidden">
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
                    className="touch-pan-y will-change-transform flex-1"
                  >
                    {step.isSummary ? (
                      <div className="flex-1 overflow-y-auto pb-2">
                        {renderSummary()}
                      </div>
                    ) : (
                      <div className="py-6 max-w-sm mx-auto w-full">
                        {step.fields.map(fieldName => (
                          <div key={fieldName}>
                            {renderMobileField(fieldName)}
                          </div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>

                {/* Navigation - fixed at bottom */}
                <div className="pb-8 pt-4 space-y-2 mt-auto">
                  <div className="flex gap-3">
                    {currentStep > 0 && (
                      <button
                        type="button"
                        onClick={handlePrev}
                        className="flex-1 h-12 border border-border rounded-full font-medium flex items-center justify-center gap-2 hover:bg-muted transition-colors text-sm"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        Tillbaka
                      </button>
                    )}
                    
                    {isLastStep ? (
                      <button
                        type="button"
                        onClick={handleMobileSubmit}
                        disabled={isSubmitting}
                        className="flex-1 h-12 bg-primary text-primary-foreground font-medium rounded-full hover:opacity-90 transition-opacity disabled:opacity-50 text-sm"
                      >
                        {isSubmitting ? "Skickar..." : "Skicka förfrågan"}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleNext}
                        className="flex-1 h-12 bg-primary text-primary-foreground font-medium rounded-full hover:opacity-90 transition-opacity flex items-center justify-center gap-2 text-sm"
                      >
                        Nästa
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  
                  {isLastStep && (
                    <p className="text-xs text-muted-foreground text-center">
                      Genom att skicka godkänner du våra villkor och integritetspolicy.
                    </p>
                  )}
                </div>
              </form>
            </Form>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  // Show confirmation page after successful submission (desktop)
  if (isSubmitted) {
    return (
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="max-w-md bg-background">
          {renderConfirmation()}
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-background">
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold">Ansök om frilansare</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Beskriv ditt projekt så matchar vi dig med rätt frilansare.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 mt-4">
            {/* Contact Information */}
            <div className="space-y-4">
              <h3 className="font-medium text-sm text-muted-foreground uppercase tracking-wider">
                Kontaktuppgifter
              </h3>
              
              <div className="grid sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Namn *</FormLabel>
                      <FormControl>
                        <Input placeholder="Ditt namn" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="company"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Företag</FormLabel>
                      <FormControl>
                        <Input placeholder="Företagsnamn (valfritt)" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>E-post *</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="din@email.se" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Telefon *</FormLabel>
                      <FormControl>
                        <Input type="tel" placeholder="070-123 45 67" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="personnummer"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Personnummer *</FormLabel>
                    <FormControl>
                      <Input placeholder="ÅÅÅÅMMDD-XXXX" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Project Details */}
            <div className="space-y-4 pt-4 border-t border-border">
              <h3 className="font-medium text-sm text-muted-foreground uppercase tracking-wider">
                Om uppdraget
              </h3>

              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Kategori *</FormLabel>
                    <FormControl>
                      <CategoryCombobox
                        value={field.value}
                        onValueChange={field.onChange}
                        placeholder="Sök eller välj kategori..."
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Uppdragstitel *</FormLabel>
                    <FormControl>
                      <Input placeholder="T.ex. 'Ny webbplats för restaurang'" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Beskrivning *</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Beskriv vad du behöver hjälp med. Ju mer detaljer desto bättre kan vi matcha dig med rätt frilansare."
                        className="min-h-[120px] resize-none"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="budget"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Budget *</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Välj budget" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {budgets.map((b) => (
                            <SelectItem key={b.value} value={b.value}>
                              {b.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="timeline"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tidsram *</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Välj tidsram" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {timelines.map((t) => (
                            <SelectItem key={t.value} value={t.value}>
                              {t.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Location */}
            <div className="space-y-4 pt-4 border-t border-border">
              <h3 className="font-medium text-sm text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                Plats
              </h3>

              <div className="grid sm:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="county"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Län *</FormLabel>
                      <Select 
                        onValueChange={(value) => {
                          field.onChange(value);
                          form.setValue("municipality", "");
                          form.setValue("city", "");
                        }} 
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Välj län" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="max-h-[300px]">
                          {getCountiesArray().map((c) => (
                            <SelectItem key={c.id} value={c.id}>
                              {c.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="municipality"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Kommun</FormLabel>
                      <Select 
                        onValueChange={(value) => {
                          field.onChange(value);
                          form.setValue("city", "");
                        }} 
                        value={field.value}
                        disabled={!watchedCounty}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Välj kommun" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="max-h-[300px]">
                          {watchedCounty && getMunicipalitiesArray(watchedCounty).map((m) => (
                            <SelectItem key={m.id} value={m.id}>
                              {m.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="city"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Stad</FormLabel>
                      <Select 
                        onValueChange={field.onChange} 
                        value={field.value}
                        disabled={!watchedMunicipality}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Välj stad" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="max-h-[300px]">
                          {watchedCounty && watchedMunicipality && getCitiesArray(watchedCounty, watchedMunicipality).map((city) => (
                            <SelectItem key={city} value={city}>
                              {city}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Submit */}
            <div className="pt-4 border-t border-border">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-12 bg-primary text-primary-foreground font-medium rounded-full hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? "Skickar..." : "Skicka förfrågan"}
              </button>
              <p className="text-xs text-muted-foreground text-center mt-3">
                Genom att skicka godkänner du våra villkor och integritetspolicy.
              </p>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default RequestFreelancerModal;
