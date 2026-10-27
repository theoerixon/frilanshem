import React, { useState, useEffect, useCallback, useRef } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronLeft, ChevronRight, CheckCircle2, Mail, Clock, MapPin, Check, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { getServiceCategoryLabel, getServiceMainCategoryLabel } from "@/data/serviceCategories";
import ServiceCategoryPicker from "@/components/ServiceCategoryPicker";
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
import { OfferWarning } from "@/components/OfferWarning";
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

import { 
  getCountiesArray, 
  getMunicipalitiesArray, 
  getCitiesArray,
  getCountyName,
  getMunicipalityName 
} from "@/data/swedenGeoData";

const formSchema = z.object({
  requester_type: z.enum(["privat", "foretag"], { required_error: "Välj typ av uppdragsgivare" }),
  company_name: z.string().trim().max(100, "Max 100 tecken").optional().or(z.literal("")),
  org_number: z.string().trim().max(20).optional().or(z.literal("")),
  invoice_reference: z.string().trim().max(100, "Max 100 tecken").optional().or(z.literal("")),
  ip_transfer: z.boolean().optional(),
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
}).superRefine((data, ctx) => {
  if (data.requester_type === "foretag" && (!data.company_name || data.company_name.trim().length < 2)) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["company_name"], message: "Ange företagets namn" });
  }
  if (data.requester_type === "foretag" && data.org_number && data.org_number.replace(/\D/g, "").length !== 10) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["org_number"], message: "Organisationsnummer har 10 siffror" });
  }
});

type FormData = z.infer<typeof formSchema>;

interface RequestFreelancerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  prefilledCategory?: string;
}

const budgets = [
  { value: "0-5000", label: "0 – 5 000 kr" },
  { value: "5000-15000", label: "5 000 – 15 000 kr" },
  { value: "15000-30000", label: "15 000 – 30 000 kr" },
  { value: "30000-50000", label: "30 000 – 50 000 kr" },
  { value: "50000-100000", label: "50 000 – 100 000 kr" },
  { value: "100000+", label: "Över 100 000 kr" },
];

const timelines = [
  { value: "asap", label: "Så snart som möjligt" },
  { value: "1week", label: "Inom 1 vecka" },
  { value: "2weeks", label: "Inom 2 veckor" },
  { value: "1month", label: "Inom 1 månad" },
  { value: "flexible", label: "Flexibelt" },
];

const requesterTypes = [
  { value: "privat", label: "Privatperson" },
  { value: "foretag", label: "Företag" },
];

type MobileStep = {
  fields: string[];
  title: string;
  subtitle: string;
  isSummary?: boolean;
  onlyIf?: (v: Partial<FormData>) => boolean;
};

const mobileSteps: MobileStep[] = [
  { fields: ["requester_type"], title: "Är du privatperson eller företag?", subtitle: "Frilansaren ser detta på uppdraget" },
  { fields: ["company_name"], title: "Vad heter företaget?", subtitle: "Namnet visas för frilansaren", onlyIf: (v) => v.requester_type === "foretag" },
  { fields: ["org_number", "invoice_reference", "ip_transfer"], title: "Företagsuppgifter", subtitle: "För fakturering och avtal", onlyIf: (v) => v.requester_type === "foretag" },
  { fields: ["name"], title: "Vem är kontaktperson?", subtitle: "För- och efternamn på ansvarig", onlyIf: (v) => v.requester_type === "foretag" },
  { fields: ["name"], title: "Vad heter du?", subtitle: "Ditt för- och efternamn", onlyIf: (v) => v.requester_type !== "foretag" },
  { fields: ["email"], title: "Din e-post", subtitle: "Vi skickar bekräftelse hit" },
  { fields: ["phone"], title: "Ditt telefonnummer", subtitle: "Så att frilansaren kan nå dig via telefon" },
  { fields: ["category"], title: "Vad behöver du hjälp med?", subtitle: "Välj en kategori" },
  { fields: ["title"], title: "Ge uppdraget en titel", subtitle: "Kort och beskrivande" },
  { fields: ["description"], title: "Beskriv uppdraget", subtitle: "Ju mer detaljer, desto bättre matchning" },
  { fields: ["budget"], title: "Vad är din budget?", subtitle: "Välj det som passar bäst" },
  { fields: ["timeline"], title: "När behöver du det klart?", subtitle: "Välj en tidsram" },
  { fields: ["location"], title: "Var befinner du dig?", subtitle: "Välj län för uppdraget" },
  { fields: [], title: "Granska & skicka", subtitle: "Kontrollera att allt stämmer", isSummary: true },
];



const getBudgetLabel = (value: string) => budgets.find(b => b.value === value)?.label || value;
const getTimelineLabel = (value: string) => timelines.find(t => t.value === value)?.label || value;
const getRequesterTypeLabel = (value?: string) => requesterTypes.find(r => r.value === value)?.label || "";
const getLocationLabel = (county: string, municipality?: string, city?: string) => {
  const parts: string[] = [];
  if (county) parts.push(getCountyName(county));
  if (municipality && county) parts.push(getMunicipalityName(county, municipality));
  if (city) parts.push(city);
  return parts.join(", ") || "Ej valt";
};

const STORAGE_KEY = "freelancer_request_draft";

const getSubmitErrorDescription = (error: unknown) => {
  if (!error || typeof error !== "object") {
    return "Kunde inte skicka din förfrågan. Försök igen.";
  }

  const err = error as { code?: string; message?: string; details?: string };
  const message = `${err.message ?? ""} ${err.details ?? ""}`.toLowerCase();

  if (err.code === "PGRST202" || message.includes("could not find the function")) {
    return "Formuläret behöver uppdateras. Ladda om sidan och försök igen.";
  }

  if (err.code === "42501" || message.includes("permission denied")) {
    return "Förfrågan kunde inte sparas just nu. Ladda om sidan och försök igen.";
  }

  if (message.includes("invalid input")) {
    return "Kontrollera att alla fält är korrekt ifyllda och försök igen.";
  }

  return "Kunde inte skicka din förfrågan. Försök igen.";
};

// --- Tappable card for budget/timeline ---
const TappableCard = ({ options, value, onChange }: { options: { value: string; label: string }[]; value: string; onChange: (v: string) => void }) => (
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
              ? "border-white bg-[#F5F5F7] text-[#0F0F10] shadow-[0_2px_12px_rgba(255,255,255,0.15)]"
              : "border-[#2A2A2E] bg-[#1C1C1E] text-[#A1A1A6] hover:border-white/20 hover:text-[#F5F5F7] active:scale-[0.97]"
          }`}
        >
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
  const [showLocationDetails, setShowLocationDetails] = useState(false);
  const [direction, setDirection] = useState(1);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [currentStep]);
  const { toast } = useToast();
  const isMobile = useIsMobile();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      requester_type: undefined as unknown as "privat",
      company_name: "", org_number: "", invoice_reference: "", ip_transfer: false,
      name: "", email: "", phone: "", category: "", title: "",
      description: "", budget: "", timeline: "", county: "", municipality: "", city: "",
    },
  });

  const watchedRequesterType = form.watch("requester_type");
  const isStepVisible = useCallback(
    (idx: number) => {
      const s = mobileSteps[idx];
      if (!s) return false;
      if (!s.onlyIf) return true;
      return s.onlyIf({ requester_type: watchedRequesterType });
    },
    [watchedRequesterType]
  );
  const visibleStepIndices = mobileSteps
    .map((_, i) => i)
    .filter((i) => isStepVisible(i));
  const currentVisibleIndex = Math.max(0, visibleStepIndices.indexOf(currentStep));

  // If requester_type changes and currentStep becomes hidden, snap to nearest previous visible.
  useEffect(() => {
    if (!visibleStepIndices.includes(currentStep)) {
      const fallback = [...visibleStepIndices].reverse().find((i) => i <= currentStep) ?? visibleStepIndices[0] ?? 0;
      setCurrentStep(fallback);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watchedRequesterType]);



  const watchedCounty = form.watch("county");
  const watchedMunicipality = form.watch("municipality");

  // Återställ sparat utkast när formuläret öppnas igen
  const restoredRef = useRef(false);
  useEffect(() => {
    if (!open) { restoredRef.current = false; return; }
    if (restoredRef.current || isSubmitted) return;
    restoredRef.current = true;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const draft = JSON.parse(raw) as { data?: Partial<FormData>; step?: number; timestamp?: number };
      // Utkast äldre än 7 dagar ignoreras
      if (!draft?.data || (draft.timestamp && Date.now() - draft.timestamp > 7 * 24 * 60 * 60 * 1000)) {
        localStorage.removeItem(STORAGE_KEY);
        return;
      }
      const hasValues = Object.values(draft.data).some((v) => v);
      if (!hasValues) return;
      form.reset({ ...form.getValues(), ...draft.data } as FormData);
      if (typeof draft.step === "number" && draft.step >= 0 && draft.step < mobileSteps.length) {
        setCurrentStep(draft.step);
      }
      if (draft.data.municipality || draft.data.city) setShowLocationDetails(true);
    } catch {}
  }, [open, isSubmitted, form]);

  useEffect(() => {
    if (open && !isSubmitted) {
      const sub = form.watch((values) => {
        if (Object.values(values).some(v => v)) {
          try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ data: values, step: currentStep, timestamp: Date.now() })); } catch {}
        }
      });
      return () => sub.unsubscribe();
    }
  }, [open, form, currentStep, isSubmitted]);

  // Spara även aktuellt steg direkt vid stegbyte
  useEffect(() => {
    if (!open || isSubmitted) return;
    const values = form.getValues();
    if (!Object.values(values).some((v) => v)) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ data: values, step: currentStep, timestamp: Date.now() })); } catch {}
  }, [currentStep, open, isSubmitted, form]);


  useEffect(() => {
    if (prefilledCategory && open) form.setValue("category", prefilledCategory);
  }, [prefilledCategory, open, form]);

  const clearDraft = () => { try { localStorage.removeItem(STORAGE_KEY); } catch {} };

  // --- Submission ---
  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    try {
      const submission: FormData = {
        ...data,
        name: data.name.trim(),
        company_name: data.company_name?.trim() || "",
        email: data.email.trim().toLowerCase(),
        phone: data.phone.trim(),
        title: data.title.trim(),
        description: data.description.trim(),
        municipality: data.municipality?.trim() || "",
        city: data.city?.trim() || "",
      };

      const isCompany = submission.requester_type === "foretag";
      // For companies: assignment.company_name = company, contact_person = person's name
      // For private: assignment.company_name = person's name, contact_person = null
      const displayName = isCompany && submission.company_name ? submission.company_name : submission.name;
      const contactPerson = isCompany ? submission.name : null;

      // Authorize confirmation only for this submission.
      const receipt = Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2, "0")).join("");
      const receiptHash = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(receipt))), b => b.toString(16).padStart(2, "0")).join("");
      const { data: rpcData, error } = await supabase.rpc('submit_secure_freelancer_request', {
        p_confirmation_receipt_hash: receiptHash,
        p_name: displayName,
        p_email: submission.email,
        p_phone: submission.phone,
        p_category: submission.category,
        p_title: submission.title,
        p_description: submission.description,
        p_budget: getBudgetLabel(submission.budget),
        p_timeline: submission.timeline,
        p_county: submission.county || null,
        p_municipality: submission.municipality || null,
        p_city: submission.city || null,
        p_requester_type: submission.requester_type,
        p_contact_person: contactPerson,
        p_org_number: isCompany ? submission.org_number?.trim() || null : null,
        p_invoice_reference: isCompany ? submission.invoice_reference?.trim() || null : null,
        p_ip_transfer: isCompany ? !!submission.ip_transfer : false,
      });

      if (error) {
        toast({ title: "Något gick fel", description: getSubmitErrorDescription(error), variant: "destructive" });
        return;
      }

      if (!rpcData || rpcData.length === 0) {
        toast({ title: "Något gick fel", description: "Förfrågan skickades inte. Kontrollera uppgifterna och försök igen.", variant: "destructive" });
        return;
      }

      const insertedRequestId = rpcData[0].request_id;
      clearDraft();

      // Send customer confirmation
      void supabase.functions.invoke('notify-customer-confirmation', {
        body: {
          name: submission.name,
          email: submission.email,
          title: submission.title,
          category: submission.category,
          budget: submission.budget,
          timeline: submission.timeline,
          description: submission.description,
          requestId: insertedRequestId,
          confirmationReceipt: receipt,
        },
      });


      setSubmittedData(submission);
      setIsSubmitted(true);
      // Scroll modal + page to top so user sees confirmation immediately
      requestAnimationFrame(() => {
        scrollRef.current?.scrollTo({ top: 0, behavior: "auto" });
        if (typeof window !== "undefined") {
          window.scrollTo({ top: 0, behavior: "auto" });
          document.documentElement.scrollTop = 0;
          document.body.scrollTop = 0;
        }
      });

    } catch {
      toast({ title: "Något gick fel", description: "Ett oväntat fel uppstod. Försök igen.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => { form.reset(); clearDraft(); setCurrentStep(0); setShowLocationDetails(false); setIsSubmitted(false); setSubmittedData(null); onOpenChange(false); };
  // Stänger utan att radera utkastet – användaren fortsätter där den slutade
  const handleClearAndClose = () => {
    try {
      const values = form.getValues();
      if (Object.values(values).some((v) => v)) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ data: values, step: currentStep, timestamp: Date.now() }));
      }
    } catch {}
    onOpenChange(false);
  };


  // --- Step navigation ---
  const validateCurrentStep = async () => {
    const step = mobileSteps[currentStep];
    if (step.isSummary) return true;
    const fieldNames: (keyof FormData)[] = step.fields.flatMap(f => f === "location" ? ["county" as keyof FormData] : [f as keyof FormData]);
    return form.trigger(fieldNames);
  };

  const triggerHaptic = (style: 'light' | 'medium' = 'light') => { if (navigator.vibrate) navigator.vibrate(style === 'light' ? 10 : 20); };

  const handleNext = async () => {
    const isValid = await validateCurrentStep();
    if (!isValid) return;
    const idxInVisible = visibleStepIndices.indexOf(currentStep);
    const nextIdx = visibleStepIndices[idxInVisible + 1];
    if (nextIdx !== undefined) {
      triggerHaptic('medium');
      setDirection(1);
      setCurrentStep(nextIdx);
    }
  };

  const handlePrev = () => {
    const idxInVisible = visibleStepIndices.indexOf(currentStep);
    const prevIdx = visibleStepIndices[idxInVisible - 1];
    if (prevIdx !== undefined) {
      triggerHaptic('light');
      setDirection(-1);
      setCurrentStep(prevIdx);
    }
  };


  const handleMobileSubmit = async () => {
    const isValid = await form.trigger();
    if (isValid) form.handleSubmit(onSubmit)();
  };

  // --- Confirmation screen ---
  const renderConfirmation = () => (
    <div className="flex flex-col items-center justify-center text-center px-6 py-8 sm:py-10 flex-1">
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 20, delay: 0.1 }}
        className="w-16 h-16 sm:w-20 sm:h-20 bg-white/10 rounded-full flex items-center justify-center mb-5 sm:mb-6"
      >
        <CheckCircle2 className="w-8 h-8 sm:w-10 sm:h-10 text-[#F5F5F7]" />
      </motion.div>
      
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
        <h2 className="text-xl sm:text-2xl font-semibold mb-2 sm:mb-3">Tack för din förfrågan!</h2>
        <p className="text-sm sm:text-base text-muted-foreground mb-6 sm:mb-8 max-w-sm mx-auto">
          Vi har tagit emot din förfrågan och börjar matcha dig med rätt frilansare direkt.
        </p>
      </motion.div>
      
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="w-full max-w-sm space-y-2.5 sm:space-y-3 mb-6 sm:mb-8">
        <div className="flex items-start gap-3 sm:gap-4 bg-[#1C1C1E] rounded-xl p-3.5 sm:p-4 text-left">
          <Mail className="w-5 h-5 text-[#F5F5F7] mt-0.5 flex-shrink-0" />
          <div className="min-w-0">
            <p className="font-medium text-sm text-[#F5F5F7]">Bekräftelse skickad</p>
            <p className="text-sm text-[#A1A1A6] break-words">En bekräftelse har skickats till {submittedData?.email}</p>
          </div>
        </div>
        <div className="flex items-start gap-3 sm:gap-4 bg-[#1C1C1E] rounded-xl p-3.5 sm:p-4 text-left">
          <Clock className="w-5 h-5 text-[#F5F5F7] mt-0.5 flex-shrink-0" />
          <div className="min-w-0">
            <p className="font-medium text-sm text-[#F5F5F7]">Vad händer nu?</p>
            <p className="text-sm text-[#A1A1A6]">Du får ett mejl så snart en frilansare godkänner ditt uppdrag.</p>
          </div>
        </div>
      </motion.div>
      
      <button type="button" onClick={handleClose} className="w-full max-w-sm h-12 sm:h-14 bg-white text-black font-medium rounded-full hover:bg-white/90 transition-opacity">
        Stäng
      </button>
    </div>
  );

  // --- B2B fields (shared mobile/desktop) ---
  const renderB2BField = (fieldName: "org_number" | "invoice_reference" | "ip_transfer", mobile: boolean) => {
    const labelCls = mobile ? "text-muted-foreground text-xs uppercase tracking-wider" : undefined;
    const inputCls = mobile ? "h-12 text-base rounded-xl bg-card" : "rounded-xl";
    if (fieldName === "ip_transfer") {
      return (
        <FormField control={form.control} name="ip_transfer" render={({ field }) => (
          <FormItem>
            <button
              type="button"
              onClick={() => field.onChange(!field.value)}
              className="w-full flex items-start gap-3 text-left rounded-xl border border-border/50 bg-card p-4 transition-colors hover:border-foreground/40"
            >
              <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${field.value ? "bg-foreground border-foreground text-background" : "border-border"}`}>
                {field.value && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
              </span>
              <span>
                <span className="block text-sm font-semibold text-foreground">Rättigheter överlåts till företaget</span>
                <span className="block text-xs text-muted-foreground mt-0.5">Upphovs- och nyttjanderätt till levererat material tillfaller er vid slutbetalning.</span>
              </span>
            </button>
          </FormItem>
        )} />
      );
    }
    const isOrg = fieldName === "org_number";
    return (
      <FormField control={form.control} name={fieldName} render={({ field }) => (
        <FormItem>
          <FormLabel className={labelCls}>{isOrg ? "Organisationsnummer" : "Fakturareferens"}</FormLabel>
          <FormControl>
            <Input
              placeholder={isOrg ? "556677-8899" : "T.ex. PO-1234 eller namn"}
              inputMode={isOrg ? "numeric" : undefined}
              className={inputCls}
              {...field}
              value={(field.value as string) ?? ""}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )} />
    );
  };

  // --- Mobile field renderers ---
  const renderMobileField = (fieldName: string) => {
    switch (fieldName) {
      case "requester_type":
        return (
          <FormField control={form.control} name="requester_type" render={({ field }) => (
            <FormItem>
              <TappableCard options={requesterTypes} value={field.value ?? ""} onChange={field.onChange} />
              <FormMessage />
            </FormItem>
          )} />
        );
      case "org_number":
      case "invoice_reference":
      case "ip_transfer":
        return renderB2BField(fieldName, true);
      case "company_name":
        return (
          <FormField control={form.control} name="company_name" render={({ field }) => (
            <FormItem>
              <FormLabel className="text-muted-foreground text-xs uppercase tracking-wider">Företagets namn</FormLabel>
              <FormControl><Input placeholder="T.ex. Acme AB" className="h-12 text-base rounded-xl bg-card" autoFocus {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
        );
      case "name": {
        const isCompany = watchedRequesterType === "foretag";
        return (
          <FormField control={form.control} name="name" render={({ field }) => (
            <FormItem>
              <FormLabel className="text-muted-foreground text-xs uppercase tracking-wider">
                {isCompany ? "Kontaktperson" : "Namn"}
              </FormLabel>
              <FormControl><Input placeholder={isCompany ? "För- och efternamn" : "Ditt namn"} className="h-12 text-base rounded-xl bg-card" autoFocus {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
        );
      }

      case "email":
        return (
          <FormField control={form.control} name="email" render={({ field }) => (
            <FormItem>
              <FormLabel className="text-muted-foreground text-xs uppercase tracking-wider">E-post</FormLabel>
              <FormControl><Input type="email" placeholder="din@email.se" className="h-12 text-base rounded-xl bg-card" autoFocus {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
        );
      case "phone":
        return (
          <FormField control={form.control} name="phone" render={({ field }) => (
            <FormItem>
              <FormLabel className="text-muted-foreground text-xs uppercase tracking-wider">Telefon</FormLabel>
              <FormControl><Input type="tel" placeholder="070-123 45 67" className="h-12 text-base rounded-xl bg-card" autoFocus {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
        );
      case "category":
        return (
          <FormField control={form.control} name="category" render={({ field }) => (
            <FormItem>
              <FormControl><ServiceCategoryPicker value={field.value} onValueChange={field.onChange} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
        );
      case "title":
        return (
          <FormField control={form.control} name="title" render={({ field }) => (
            <FormItem>
              <FormLabel className="text-muted-foreground text-xs uppercase tracking-wider">Uppdragstitel</FormLabel>
              <FormControl><Input placeholder="T.ex. 'Ny webbplats för restaurang'" className="h-12 text-base rounded-xl bg-card" autoFocus {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
        );
      case "description":
        return (
          <FormField control={form.control} name="description" render={({ field }) => (
            <FormItem>
              <FormControl>
                <Textarea 
                  placeholder="Beskriv vad du behöver hjälp med, vilka funktioner som är viktiga och eventuella önskemål..."
                  className="min-h-[160px] text-base resize-none rounded-xl bg-card"
                  autoFocus
                  {...field} 
                />
              </FormControl>
              <OfferWarning text={field.value} />
              <FormMessage />
            </FormItem>
          )} />
        );
      case "budget":
        return (
          <FormField control={form.control} name="budget" render={({ field }) => (
            <FormItem>
              <TappableCard options={budgets} value={field.value} onChange={field.onChange} />
              <FormMessage />
            </FormItem>
          )} />
        );
      case "timeline":
        return (
          <FormField control={form.control} name="timeline" render={({ field }) => (
            <FormItem>
              <TappableCard options={timelines} value={field.value} onChange={field.onChange} />
              <FormMessage />
            </FormItem>
          )} />
        );
      case "location":
        return (
          <div className="space-y-4">
            <FormField control={form.control} name="county" render={({ field }) => (
              <FormItem>
                <FormLabel className="text-muted-foreground text-xs uppercase tracking-wider">Län</FormLabel>
                <Select onValueChange={(value) => { field.onChange(value); form.setValue("municipality", ""); form.setValue("city", ""); }} value={field.value}>
                  <FormControl><SelectTrigger className="h-12 text-base rounded-xl bg-card"><SelectValue placeholder="Välj län" /></SelectTrigger></FormControl>
                  <SelectContent className="max-h-[min(300px,var(--radix-select-content-available-height))]" position="popper" side="bottom" align="start" sideOffset={8} avoidCollisions={false} collisionPadding={16}>
                    {getCountiesArray().map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />
            
            {watchedCounty && !showLocationDetails && (
              <button type="button" onClick={() => setShowLocationDetails(true)} className="text-sm text-[#F5F5F7] hover:underline">
                + Lägg till kommun och stad
              </button>
            )}

            {watchedCounty && showLocationDetails && (
              <>
                <FormField control={form.control} name="municipality" render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-muted-foreground text-xs uppercase tracking-wider">Kommun (valfritt)</FormLabel>
                    <Select onValueChange={(value) => { field.onChange(value); form.setValue("city", ""); }} value={field.value}>
                      <FormControl><SelectTrigger className="h-12 text-base rounded-xl bg-card"><SelectValue placeholder="Välj kommun" /></SelectTrigger></FormControl>
                      <SelectContent className="max-h-[min(300px,var(--radix-select-content-available-height))]" position="popper" side="bottom" align="start" sideOffset={8} avoidCollisions={false} collisionPadding={16}>
                        {getMunicipalitiesArray(watchedCounty).map((m) => <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                {watchedMunicipality && (
                  <FormField control={form.control} name="city" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-muted-foreground text-xs uppercase tracking-wider">Stad (valfritt)</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl><SelectTrigger className="h-12 text-base rounded-xl bg-card"><SelectValue placeholder="Välj stad" /></SelectTrigger></FormControl>
                        <SelectContent className="max-h-[min(300px,var(--radix-select-content-available-height))]" position="popper" side="bottom" align="start" sideOffset={8} avoidCollisions={false} collisionPadding={16}>
                          {getCitiesArray(watchedCounty, watchedMunicipality).map((city) => <SelectItem key={city} value={city}>{city}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                )}
              </>
            )}
          </div>
        );
      default:
        return null;
    }
  };

  // ========================
  //  MOBILE LAYOUT
  // ========================
  if (isMobile) {
    const step = mobileSteps[currentStep];
    const isLastStep = currentStep === visibleStepIndices[visibleStepIndices.length - 1];
    const formValues = form.getValues();
    const isCompany = formValues.requester_type === "foretag";

    // Find visible step index by field name (for summary edit links)
    const findStepByField = (fieldName: string) =>
      visibleStepIndices.find((i) => mobileSteps[i].fields.includes(fieldName)) ?? 0;

    const SummaryRow = ({ label, value, stepIndex }: { label: string; value: string; stepIndex: number }) => (
      <button type="button" onClick={() => { setDirection(-1); setCurrentStep(stepIndex); }}
        className="w-full flex justify-between items-center py-2.5 px-3 rounded-lg active:bg-muted/60 transition-colors text-left group"
      >
        <span className="text-muted-foreground text-sm">{label}</span>
        <span className="font-medium text-sm flex items-center gap-1.5 group-hover:text-primary transition-colors">
          {value || <span className="text-destructive text-xs">Saknas</span>}
          <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/40" />
        </span>
      </button>
    );

    const SummaryRowDescription = ({ label, value, stepIndex }: { label: string; value: string; stepIndex: number }) => (
      <button type="button" onClick={() => { setDirection(-1); setCurrentStep(stepIndex); }}
        className="w-full text-left py-2.5 px-3 rounded-lg active:bg-muted/60 transition-colors group"
      >
        <div className="flex justify-between items-center">
          <span className="text-muted-foreground text-sm">{label}</span>
          <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/40" />
        </div>
        <p className="font-medium mt-1 text-sm line-clamp-2">{value}</p>
      </button>
    );

    const renderSummary = () => (
      <div className="space-y-3 pb-6">
        <div className="bg-card rounded-xl border border-border/40 p-3.5">
          <h4 className="text-[11px] font-semibold text-muted-foreground mb-1.5 uppercase tracking-widest">Kontaktuppgifter</h4>
          <div className="divide-y divide-border/20">
            <SummaryRow label="Typ" value={getRequesterTypeLabel(formValues.requester_type)} stepIndex={findStepByField("requester_type")} />
            {isCompany && (
              <>
                <SummaryRow label="Företag" value={formValues.company_name || ""} stepIndex={findStepByField("company_name")} />
                <SummaryRow label="Org.nr" value={formValues.org_number || "–"} stepIndex={findStepByField("org_number")} />
                <SummaryRow label="Fakturaref." value={formValues.invoice_reference || "–"} stepIndex={findStepByField("org_number")} />
                <SummaryRow label="Rättigheter" value={formValues.ip_transfer ? "Överlåts till företaget" : "Enligt standard"} stepIndex={findStepByField("org_number")} />
              </>
            )}
            <SummaryRow label={isCompany ? "Kontaktperson" : "Namn"} value={formValues.name} stepIndex={findStepByField("name")} />
            <SummaryRow label="E-post" value={formValues.email} stepIndex={findStepByField("email")} />
            <SummaryRow label="Telefon" value={formValues.phone} stepIndex={findStepByField("phone")} />
          </div>
        </div>
        <div className="bg-card rounded-xl border border-border/40 p-3.5">
          <h4 className="text-[11px] font-semibold text-muted-foreground mb-1.5 uppercase tracking-widest">Uppdrag</h4>
          <div className="divide-y divide-border/20">
            <SummaryRow label="Kategori" value={getServiceCategoryLabel(formValues.category)} stepIndex={findStepByField("category")} />
            <SummaryRow label="Titel" value={formValues.title} stepIndex={findStepByField("title")} />
            <SummaryRowDescription label="Beskrivning" value={formValues.description} stepIndex={findStepByField("description")} />
          </div>
        </div>
        <div className="bg-card rounded-xl border border-border/40 p-3.5">
          <h4 className="text-[11px] font-semibold text-muted-foreground mb-1.5 uppercase tracking-widest">Budget & Tidsram</h4>
          <div className="divide-y divide-border/20">
            <SummaryRow label="Budget" value={getBudgetLabel(formValues.budget)} stepIndex={findStepByField("budget")} />
            <SummaryRow label="Tidsram" value={getTimelineLabel(formValues.timeline)} stepIndex={findStepByField("timeline")} />
          </div>
        </div>
        <div className="bg-card rounded-xl border border-border/40 p-3.5">
          <h4 className="text-[11px] font-semibold text-muted-foreground mb-1.5 uppercase tracking-widest flex items-center gap-1.5">
            <MapPin className="w-3 h-3" /> Plats
          </h4>
          <div className="divide-y divide-border/20">
            <SummaryRow label="Plats" value={getLocationLabel(formValues.county, formValues.municipality, formValues.city)} stepIndex={findStepByField("location")} />
          </div>
        </div>
      </div>
    );


    if (isSubmitted) {
      return (
        <Dialog open={open} onOpenChange={handleClose}>
          <DialogContent className="w-[calc(100%-2rem)] max-w-md max-h-[85dvh] overflow-y-auto p-0 bg-background rounded-2xl border border-border/40">
            <DialogTitle className="sr-only">Förfrågan skickad</DialogTitle>
            <DialogDescription className="sr-only">Bekräftelse på din skickade förfrågan.</DialogDescription>
            {renderConfirmation()}
          </DialogContent>
        </Dialog>
      );
    }

    return (
      <Dialog open={open} onOpenChange={(val) => { if (!val) handleClearAndClose(); else onOpenChange(val); }}>
        <DialogContent className="w-full h-[100dvh] max-w-full max-h-full p-0 bg-background rounded-none left-0 top-0 translate-x-0 translate-y-0 border-0 [&>button:last-child]:hidden">
          <DialogTitle className="sr-only">Ansök om frilansare</DialogTitle>
          <DialogDescription className="sr-only">Fyll i formuläret steg för steg för att skicka din förfrågan.</DialogDescription>
          <Form {...form}>
            <form className="h-full flex flex-col" style={{ height: '100dvh' }}>
              {/* Top bar: close + progress - fixed */}
              <div className="flex-shrink-0 flex items-center gap-3 px-4 pt-4 pb-2">
                {currentVisibleIndex > 0 ? (
                  <button type="button" onClick={handlePrev} className="p-2 -ml-2 rounded-full hover:bg-muted transition-colors" aria-label="Tillbaka">
                    <ChevronLeft className="w-5 h-5 text-muted-foreground" />
                  </button>
                ) : (
                  <div className="w-9 -ml-2" />
                )}
                <div className="flex-1 h-1.5 rounded-full bg-foreground/10 overflow-hidden relative">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-white/70 to-white shadow-[0_0_10px_rgba(255,255,255,0.5)]"
                    initial={false}
                    animate={{ width: `${((currentVisibleIndex + 1) / visibleStepIndices.length) * 100}%` }}
                    transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
                  />
                </div>

                <button type="button" onClick={handleClearAndClose} className="p-2 -mr-2 rounded-full hover:bg-muted transition-colors" aria-label="Stäng">
                  <X className="w-5 h-5 text-muted-foreground" />
                </button>
              </div>

              {/* Scrollable area: every step is vertically centered when it fits,
                  while long steps remain fully scrollable on short screens. */}
              <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto overscroll-contain"
                style={{ minHeight: 0, WebkitOverflowScrolling: 'touch' }}
              >
                <AnimatePresence mode="wait" initial={false} custom={direction}>
                  <motion.div
                    key={currentStep}
                    custom={direction}
                    initial={{ opacity: 0, x: direction * 60 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: direction * -60 }}
                    transition={{ type: "spring", stiffness: 400, damping: 35, mass: 0.8 }}
                    className="min-h-full flex px-6 py-6 sm:px-8 sm:py-8"
                  >
                    <div className={`w-full mx-auto my-auto ${step.isSummary ? "max-w-lg" : "max-w-sm"}`}>
                      <div className="text-center mb-6 sm:mb-8">
                        <h2 className="text-xl sm:text-2xl font-semibold leading-tight">{step.title}</h2>
                        <p className="text-muted-foreground text-sm sm:text-base mt-1.5">{step.subtitle}</p>
                      </div>

                      {step.isSummary ? (
                        renderSummary()
                      ) : (
                        <div className="w-full space-y-4">
                          {step.fields.map(f => <div key={f}>{renderMobileField(f)}</div>)}
                        </div>
                      )}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Bottom navigation - fixed */}
              <div className="flex-shrink-0 px-6 pt-3 pb-2 border-t border-border/20 bg-background" style={{ paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 1.25rem)' }}>
                {isLastStep ? (
                  <>
                    <button type="button" onClick={handleMobileSubmit} disabled={isSubmitting}
                      className="w-full h-14 bg-white text-black font-semibold rounded-full hover:bg-white/90 transition-opacity disabled:opacity-50 text-base"
                    >
                      {isSubmitting ? "Skickar..." : "Skicka förfrågan"}
                    </button>
                    <p className="text-[11px] text-muted-foreground text-center mt-2.5">
                      Genom att skicka godkänner du våra villkor och integritetspolicy.
                    </p>
                  </>
                ) : (
                  <button type="button" onClick={handleNext}
                    className="w-full h-14 bg-white text-black font-semibold rounded-full hover:bg-white/90 transition-opacity flex items-center justify-center gap-2 text-base"
                  >
                    Nästa
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    );
  }

  // ========================
  //  DESKTOP LAYOUT
  // ========================
  if (isSubmitted) {
    return (
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="max-w-md bg-background rounded-2xl">
          <DialogTitle className="sr-only">Förfrågan skickad</DialogTitle>
          <DialogDescription className="sr-only">Bekräftelse på din skickade förfrågan.</DialogDescription>
          {renderConfirmation()}
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={(val) => { if (!val) handleClearAndClose(); else onOpenChange(val); }}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-background rounded-2xl p-0">
        <div className="p-6 pb-0">
          <DialogHeader>
            <DialogTitle className="text-2xl font-semibold">Ansök om frilansare</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Beskriv ditt projekt så matchar vi dig med rätt frilansare – helt gratis.
            </DialogDescription>
          </DialogHeader>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="p-6 pt-4 space-y-8">
            {/* Contact */}
            <section className="space-y-4">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Kontaktuppgifter</h3>
              <FormField control={form.control} name="requester_type" render={({ field }) => (
                <FormItem>
                  <FormLabel>Jag är *</FormLabel>
                  <FormControl>
                    <div className="grid grid-cols-2 gap-2.5">
                      {requesterTypes.map((opt) => {
                        const selected = field.value === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => field.onChange(opt.value)}
                            className={`relative flex items-center justify-center rounded-xl border px-3 py-3 text-sm font-medium transition-all duration-200 ${
                              selected
                                ? "border-white bg-[#F5F5F7] text-[#0F0F10] shadow-[0_2px_12px_rgba(255,255,255,0.15)]"
                                : "border-border bg-card text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              {form.watch("requester_type") === "foretag" && (
                <>
                <FormField control={form.control} name="company_name" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Företagets namn *</FormLabel>
                    <FormControl><Input placeholder="T.ex. Acme AB" className="rounded-xl" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <div className="grid sm:grid-cols-2 gap-4">
                  {renderB2BField("org_number", false)}
                  {renderB2BField("invoice_reference", false)}
                </div>
                {renderB2BField("ip_transfer", false)}
                </>
              )}
              <div className="grid sm:grid-cols-2 gap-4">
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{form.watch("requester_type") === "foretag" ? "Kontaktperson *" : "Namn *"}</FormLabel>
                    <FormControl><Input placeholder={form.watch("requester_type") === "foretag" ? "För- och efternamn" : "Ditt namn"} className="rounded-xl" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="phone" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Telefon *</FormLabel>
                    <FormControl><Input type="tel" placeholder="070-123 45 67" className="rounded-xl" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              <FormField control={form.control} name="email" render={({ field }) => (
                <FormItem>
                  <FormLabel>E-post *</FormLabel>
                  <FormControl><Input type="email" placeholder="din@email.se" className="rounded-xl" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </section>

            {/* Project details */}
            <section className="space-y-4 pt-4 border-t border-border/40">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Om uppdraget</h3>
              <FormField control={form.control} name="category" render={({ field }) => (
                <FormItem>
                  <FormLabel>Kategori *</FormLabel>
                  <FormControl><ServiceCategoryPicker value={field.value} onValueChange={field.onChange} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="title" render={({ field }) => (
                <FormItem>
                  <FormLabel>Uppdragstitel *</FormLabel>
                  <FormControl><Input placeholder="T.ex. 'Ny webbplats för restaurang'" className="rounded-xl" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="description" render={({ field }) => (
                <FormItem>
                  <FormLabel>Beskrivning *</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Beskriv vad du behöver hjälp med. Ju mer detaljer desto bättre kan vi matcha dig med rätt frilansare." className="min-h-[120px] resize-none rounded-xl" {...field} />
                  </FormControl>
                  <OfferWarning text={field.value} />
                  <FormMessage />
                </FormItem>
              )} />
              <div className="grid sm:grid-cols-2 gap-4">
                <FormField control={form.control} name="budget" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Budget *</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl><SelectTrigger className="rounded-xl"><SelectValue placeholder="Välj budget" /></SelectTrigger></FormControl>
                      <SelectContent>{budgets.map((b) => <SelectItem key={b.value} value={b.value}>{b.label}</SelectItem>)}</SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="timeline" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tidsram *</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl><SelectTrigger className="rounded-xl"><SelectValue placeholder="Välj tidsram" /></SelectTrigger></FormControl>
                      <SelectContent>{timelines.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}</SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
            </section>

            {/* Location */}
            <section className="space-y-4 pt-4 border-t border-border/40">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5" /> Plats
              </h3>
              <div className="grid sm:grid-cols-3 gap-4">
                <FormField control={form.control} name="county" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Län *</FormLabel>
                    <Select onValueChange={(v) => { field.onChange(v); form.setValue("municipality", ""); form.setValue("city", ""); }} value={field.value}>
                      <FormControl><SelectTrigger className="rounded-xl"><SelectValue placeholder="Välj län" /></SelectTrigger></FormControl>
                      <SelectContent className="max-h-[min(300px,var(--radix-select-content-available-height))]" position="popper" side="bottom" align="start" sideOffset={8} avoidCollisions={false} collisionPadding={16}>{getCountiesArray().map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="municipality" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Kommun</FormLabel>
                    <Select onValueChange={(v) => { field.onChange(v); form.setValue("city", ""); }} value={field.value} disabled={!watchedCounty}>
                      <FormControl><SelectTrigger className="rounded-xl"><SelectValue placeholder="Välj kommun" /></SelectTrigger></FormControl>
                      <SelectContent className="max-h-[min(300px,var(--radix-select-content-available-height))]" position="popper" side="bottom" align="start" sideOffset={8} avoidCollisions={false} collisionPadding={16}>{watchedCounty && getMunicipalitiesArray(watchedCounty).map((m) => <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>)}</SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="city" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Stad</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value} disabled={!watchedMunicipality}>
                      <FormControl><SelectTrigger className="rounded-xl"><SelectValue placeholder="Välj stad" /></SelectTrigger></FormControl>
                      <SelectContent className="max-h-[min(300px,var(--radix-select-content-available-height))]" position="popper" side="bottom" align="start" sideOffset={8} avoidCollisions={false} collisionPadding={16}>{watchedCounty && watchedMunicipality && getCitiesArray(watchedCounty, watchedMunicipality).map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
            </section>

            {/* Submit */}
            <section className="pt-4 border-t border-border/40">
              <button type="submit" disabled={isSubmitting}
                className="w-full h-12 bg-primary text-primary-foreground font-semibold rounded-full hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? "Skickar..." : "Skicka förfrågan"}
              </button>
              <p className="text-xs text-muted-foreground text-center mt-3">
                Genom att skicka godkänner du våra villkor och integritetspolicy.
              </p>
            </section>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default RequestFreelancerModal;
