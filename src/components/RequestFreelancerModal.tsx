import React, { useState, useEffect } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronLeft, ChevronRight, CheckCircle2, Mail, Clock, MapPin, Check, ArrowLeft } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { groupOrder, groupIcons, freelancerCategories } from "@/data/freelancerCategories";
import type { LucideIcon } from "lucide-react";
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
  { value: "15000", label: "5 000 – 15 000 kr" },
  { value: "30000", label: "15 000 – 30 000 kr" },
  { value: "50000", label: "30 000 – 50 000 kr" },
  { value: "100000", label: "50 000 – 100 000 kr" },
  { value: "100000+", label: "Över 100 000 kr" },
];

const timelines = [
  { value: "asap", label: "Så snart som möjligt" },
  { value: "1week", label: "Inom 1 vecka" },
  { value: "2weeks", label: "Inom 2 veckor" },
  { value: "1month", label: "Inom 1 månad" },
  { value: "flexible", label: "Flexibelt" },
];

// Mobile step configuration — 6 steps
const mobileSteps = [
  { fields: ["name", "email", "phone"], title: "Kontaktuppgifter", subtitle: "Hur når vi dig?", isSummary: false },
  { fields: ["category", "title"], title: "Vad behöver du?", subtitle: "Välj typ av uppdrag och ge det en titel", isSummary: false },
  { fields: ["description"], title: "Beskriv uppdraget", subtitle: "Ju mer detaljer, desto bättre matchning", isSummary: false },
  { fields: ["budget", "timeline"], title: "Budget & tidsram", subtitle: "Välj det som passar dig bäst", isSummary: false },
  { fields: ["location"], title: "Var befinner du dig?", subtitle: "Välj län för uppdraget", isSummary: false },
  { fields: [], title: "Granska & skicka", subtitle: "Kontrollera att allt stämmer", isSummary: true },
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

// Tappable card component for budget/timeline
const TappableCard = ({ 
  options, 
  value, 
  onChange 
}: { 
  options: { value: string; label: string }[]; 
  value: string; 
  onChange: (val: string) => void;
}) => (
  <div className="grid grid-cols-2 gap-2.5">
    {options.map((opt) => {
      const selected = value === opt.value;
      return (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={`relative flex items-center justify-center rounded-xl border px-3 py-3.5 text-sm font-medium transition-all duration-200 ${
            selected
              ? "border-primary bg-primary/15 text-foreground ring-1 ring-primary/30 shadow-sm shadow-primary/10"
              : "border-border/60 bg-muted/20 text-muted-foreground active:scale-[0.97]"
          }`}
        >
          {selected && (
            <Check className="absolute top-2.5 right-2.5 w-3.5 h-3.5 text-primary" />
          )}
          {opt.label}
        </button>
      );
    })}
  </div>
);

const RequestFreelancerModal = ({ open, onOpenChange, prefilledCategory }: RequestFreelancerModalProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submittedData, setSubmittedData] = useState<FormData | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [hasDraft, setHasDraft] = useState(false);
  const [showLocationDetails, setShowLocationDetails] = useState(false);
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
              // Map old step indices to new ones if draft was from old format
              const newStep = Math.min(parsed.step, mobileSteps.length - 1);
              setCurrentStep(newStep);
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
          personnummer: "0000000000", // Placeholder – collected later in process
          company: null,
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
        category: data.category,
        title: data.title,
        description: data.description,
        budget: data.budget,
        timeline: data.timeline,
      };

      supabase.functions.invoke('notify-admin-new-request', {
        body: notificationPayload,
      }).then(({ error: notifyError }) => {
        if (notifyError) console.error("Failed to send admin notification:", notifyError);
      });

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
        if (confirmError) console.error("Failed to send customer confirmation:", confirmError);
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
    const step = mobileSteps[currentStep];
    if (step.isSummary) return true;
    
    // Map "location" to actual field names
    const fieldNames: (keyof FormData)[] = step.fields.flatMap(f => 
      f === "location" ? ["county" as keyof FormData] : [f as keyof FormData]
    );
    
    const result = await form.trigger(fieldNames);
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

  // Category group browsing state
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);

  // Render multiple fields for a step
  const renderMobileStepContent = (fields: string[]) => {
    return (
      <div className="space-y-5">
        {fields.map(fieldName => (
          <div key={fieldName}>
            {renderMobileField(fieldName)}
          </div>
        ))}
      </div>
    );
  };

  const renderMobileField = (fieldName: string) => {
    switch (fieldName) {
      case "name":
        return (
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-muted-foreground text-xs uppercase tracking-wider">Namn</FormLabel>
                <FormControl>
                  <Input placeholder="Ditt namn" className="h-12 text-base" {...field} />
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
                <FormLabel className="text-muted-foreground text-xs uppercase tracking-wider">E-post</FormLabel>
                <FormControl>
                  <Input type="email" placeholder="din@email.se" className="h-12 text-base" {...field} />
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
                <FormLabel className="text-muted-foreground text-xs uppercase tracking-wider">Telefon</FormLabel>
                <FormControl>
                  <Input type="tel" placeholder="070-123 45 67" className="h-12 text-base" {...field} />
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
                <FormLabel className="text-muted-foreground text-xs uppercase tracking-wider">Kategori</FormLabel>
                <FormControl>
                  {isMobile ? (
                    <div>
                      {!selectedGroup ? (
                        <div className="grid grid-cols-2 gap-2">
                          {groupOrder.map((groupName) => {
                            const Icon = groupIcons[groupName];
                            const isActive = freelancerCategories.some(c => c.group === groupName && c.value === field.value);
                            return (
                              <button
                                key={groupName}
                                type="button"
                                onClick={() => setSelectedGroup(groupName)}
                                className={`flex items-center gap-2.5 rounded-xl border px-3 py-3.5 text-left text-sm font-medium transition-all duration-200 active:scale-[0.97] ${
                                  isActive
                                    ? "border-primary bg-primary/15 text-foreground ring-1 ring-primary/30"
                                    : "border-border/60 bg-muted/20 text-muted-foreground"
                                }`}
                              >
                                {Icon && <Icon className="w-4 h-4 flex-shrink-0" />}
                                <span className="truncate">{groupName}</span>
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <div>
                          <button
                            type="button"
                            onClick={() => setSelectedGroup(null)}
                            className="flex items-center gap-1.5 text-sm text-primary mb-3 hover:underline"
                          >
                            <ArrowLeft className="w-4 h-4" />
                            Alla kategorier
                          </button>
                          <div className="space-y-1">
                            {freelancerCategories
                              .filter(c => c.group === selectedGroup)
                              .map((cat) => {
                                const selected = field.value === cat.value;
                                return (
                                  <button
                                    key={cat.value}
                                    type="button"
                                    onClick={() => {
                                      field.onChange(cat.value);
                                      setSelectedGroup(null);
                                    }}
                                    className={`relative flex w-full items-center rounded-xl border px-4 py-3.5 text-sm font-medium transition-all duration-200 active:scale-[0.98] ${
                                      selected
                                        ? "border-primary bg-primary/15 text-foreground ring-1 ring-primary/30"
                                        : "border-border/60 bg-muted/20 text-muted-foreground"
                                    }`}
                                  >
                                    {selected && <Check className="absolute right-3 w-4 h-4 text-primary" />}
                                    {cat.label}
                                  </button>
                                );
                              })}
                          </div>
                        </div>
                      )}
                      {field.value && !selectedGroup && (
                        <p className="mt-2 text-sm text-foreground font-medium">
                          Vald: {getCategoryLabel(field.value)}
                        </p>
                      )}
                    </div>
                  ) : (
                    <CategoryCombobox
                      value={field.value}
                      onValueChange={field.onChange}
                      placeholder="Sök eller välj kategori..."
                      triggerClassName="h-12 text-base"
                    />
                  )}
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
                <FormLabel className="text-muted-foreground text-xs uppercase tracking-wider">Uppdragstitel</FormLabel>
                <FormControl>
                  <Input placeholder="T.ex. 'Ny webbplats för restaurang'" className="h-12 text-base" {...field} />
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
                    placeholder="Beskriv vad du behöver hjälp med, vilka funktioner som är viktiga och eventuella önskemål..."
                    className="min-h-[160px] text-base resize-none"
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
                <FormLabel className="text-muted-foreground text-xs uppercase tracking-wider">Budget</FormLabel>
                <TappableCard options={budgets} value={field.value} onChange={field.onChange} />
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
                <FormLabel className="text-muted-foreground text-xs uppercase tracking-wider mt-2">Tidsram</FormLabel>
                <TappableCard options={timelines} value={field.value} onChange={field.onChange} />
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
                  <FormLabel className="text-muted-foreground text-xs uppercase tracking-wider">Län</FormLabel>
                  <Select 
                    onValueChange={(value) => {
                      field.onChange(value);
                      form.setValue("municipality", "");
                      form.setValue("city", "");
                    }} 
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger className="h-12 text-base">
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
            
            {watchedCounty && !showLocationDetails && (
              <button
                type="button"
                onClick={() => setShowLocationDetails(true)}
                className="text-sm text-primary hover:underline"
              >
                + Lägg till kommun och stad
              </button>
            )}

            {watchedCounty && showLocationDetails && (
              <>
                <FormField
                  control={form.control}
                  name="municipality"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-muted-foreground text-xs uppercase tracking-wider">Kommun (valfritt)</FormLabel>
                      <Select 
                        onValueChange={(value) => {
                          field.onChange(value);
                          form.setValue("city", "");
                        }} 
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger className="h-12 text-base">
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
                
                {watchedMunicipality && (
                  <FormField
                    control={form.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-muted-foreground text-xs uppercase tracking-wider">Stad (valfritt)</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger className="h-12 text-base">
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
              </>
            )}
          </div>
        );
      default:
        return null;
    }
  };

  // Mobile version - step by step (6 steps)
  if (isMobile) {
    const step = mobileSteps[currentStep];
    const isLastStep = currentStep === mobileSteps.length - 1;
    const formValues = form.getValues();

    const SummaryRow = ({ label, value, stepIndex }: { label: string; value: string; stepIndex: number }) => (
      <button
        type="button"
        onClick={() => setCurrentStep(stepIndex)}
        className="w-full flex justify-between items-center py-2 px-2 -mx-2 rounded-lg active:bg-background/60 transition-colors text-left"
      >
        <span className="text-muted-foreground text-sm">{label}</span>
        <span className="font-medium text-sm flex items-center gap-1.5">
          {value}
          <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/50" />
        </span>
      </button>
    );

    const SummaryRowDescription = ({ label, value, stepIndex }: { label: string; value: string; stepIndex: number }) => (
      <button
        type="button"
        onClick={() => setCurrentStep(stepIndex)}
        className="w-full text-left py-2 px-2 -mx-2 rounded-lg active:bg-background/60 transition-colors"
      >
        <div className="flex justify-between items-center">
          <span className="text-muted-foreground text-sm">{label}</span>
          <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/50" />
        </div>
        <p className="font-medium mt-1 text-sm line-clamp-2">{value}</p>
      </button>
    );

    const renderSummary = () => (
      <div className="space-y-3 pb-4">
        <div className="bg-muted/50 rounded-lg p-3">
          <h4 className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">Kontaktuppgifter</h4>
          <div className="space-y-0.5">
            <SummaryRow label="Namn" value={formValues.name} stepIndex={0} />
            <SummaryRow label="E-post" value={formValues.email} stepIndex={0} />
            <SummaryRow label="Telefon" value={formValues.phone} stepIndex={0} />
          </div>
        </div>

        <div className="bg-muted/50 rounded-lg p-3">
          <h4 className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">Uppdrag</h4>
          <div className="space-y-0.5">
            <SummaryRow label="Kategori" value={getCategoryLabel(formValues.category)} stepIndex={1} />
            <SummaryRow label="Titel" value={formValues.title} stepIndex={1} />
            <SummaryRowDescription label="Beskrivning" value={formValues.description} stepIndex={2} />
          </div>
        </div>

        <div className="bg-muted/50 rounded-lg p-3">
          <h4 className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">Budget & Tidsram</h4>
          <div className="space-y-0.5">
            <SummaryRow label="Budget" value={getBudgetLabel(formValues.budget)} stepIndex={3} />
            <SummaryRow label="Tidsram" value={getTimelineLabel(formValues.timeline)} stepIndex={3} />
          </div>
        </div>

        <div className="bg-muted/50 rounded-lg p-3">
          <h4 className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" />
            Plats
          </h4>
          <div className="space-y-0.5">
            <SummaryRow 
              label="Plats" 
              value={getLocationLabel(formValues.county, formValues.municipality, formValues.city)} 
              stepIndex={4} 
            />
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
            {/* Progress bar */}
            <div className="px-6 pt-4">
              <div className="bg-muted h-1.5 rounded-full overflow-hidden">
                <motion.div 
                  className="bg-primary h-full rounded-full"
                  initial={false}
                  animate={{ width: `${((currentStep + 1) / mobileSteps.length) * 100}%` }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              </div>
            </div>

            {/* Header */}
            <DialogHeader className="px-6 pt-3 pb-1 text-center relative">
              <p className="text-xs text-muted-foreground mb-0.5">
                Steg {currentStep + 1} av {mobileSteps.length}
              </p>
              <DialogTitle className="text-xl font-semibold">{step.title}</DialogTitle>
              <DialogDescription className="text-muted-foreground text-sm mt-0.5">
                {step.subtitle}
              </DialogDescription>
            </DialogHeader>

            {/* Form content */}
            <Form {...form}>
              <form className="flex flex-col flex-1 min-h-0">
                <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-6">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.div
                      key={currentStep}
                      initial={{ opacity: 0, x: 50 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -50 }}
                      transition={{ type: "spring", stiffness: 350, damping: 30, mass: 0.8 }}
                      className="will-change-transform"
                    >
                      {step.isSummary ? (
                        <div className="pt-2 pb-4">
                          {renderSummary()}
                        </div>
                      ) : (
                        <div className="py-4 max-w-sm mx-auto w-full">
                          {renderMobileStepContent(step.fields)}
                        </div>
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Navigation */}
                <div className="px-6 pb-[env(safe-area-inset-bottom,8px)] pt-3 space-y-2 flex-shrink-0 border-t border-border/30" style={{ paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 2rem)' }}>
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

  // Desktop version — no personnummer/company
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
