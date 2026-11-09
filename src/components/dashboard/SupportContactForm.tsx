import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Mail, Send, Loader2, Wrench, CreditCard, UserCog, FileText, CalendarOff, Handshake, HelpCircle } from "lucide-react";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { ContactSuccessContent } from "@/components/ContactSuccess";

interface FreelancerProfile {
  id: string;
  user_id: string;
  email: string;
  full_name: string;
  phone: string | null;
}

interface SupportContactFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profile: FreelancerProfile;
}

const supportSchema = z.object({
  name: z.string().trim().min(1, "Namn krävs").max(100, "Max 100 tecken"),
  email: z.string().trim().email("Ogiltig e-postadress").max(255, "Max 255 tecken"),
  phone: z.string().trim().max(20, "Max 20 tecken").optional().or(z.literal("")),
  subject: z.string().min(1, "Välj ett ämne"),
  message: z.string().trim().min(1, "Meddelande krävs").max(2000, "Max 2000 tecken"),
});

type SupportFormValues = z.infer<typeof supportSchema>;

const SUBJECTS = [
  { value: "Teknisk support", icon: Wrench },
  { value: "Betalning & faktura", icon: CreditCard },
  { value: "Konto & inloggning", icon: UserCog },
  { value: "Avtal & uppdrag", icon: FileText },
  { value: "Abonnemang & uppsägning", icon: CalendarOff },
  { value: "Samarbeten & partnerskap", icon: Handshake },
  { value: "Övrigt / Allmän fråga", icon: HelpCircle },
];

export default function SupportContactForm({ open, onOpenChange, profile }: SupportContactFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sentEmail, setSentEmail] = useState<string | null>(null);

  const form = useForm<SupportFormValues>({
    resolver: zodResolver(supportSchema),
    defaultValues: {
      name: profile.full_name || "",
      email: profile.email || "",
      phone: profile.phone || "",
      subject: "",
      message: "",
    },
  });

  const onSubmit = async (values: SupportFormValues) => {
    setIsSubmitting(true);
    try {
      const { error } = await supabase.functions.invoke("contact-form", {
        body: values,
      });

      if (error) throw error;

      setSentEmail(values.email);
      form.reset();
    } catch (error: any) {
      console.error("Support form error:", error);
      toast.error("Något gick fel. Försök igen eller maila oss direkt.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenChange = (next: boolean) => {
    if (!next) setSentEmail(null);
    onOpenChange(next);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="premium-card !fixed p-0 gap-0 max-w-lg w-[calc(100%-1rem)] z-[200] top-2 translate-y-0 sm:top-1/2 sm:-translate-y-1/2 max-h-[calc(100dvh-1rem)] sm:max-h-[88dvh] overflow-y-auto overscroll-contain">
        {sentEmail !== null ? (
          <>
            <DialogTitle className="sr-only">Meddelande skickat</DialogTitle>
            <DialogDescription className="sr-only">Bekräftelse på ditt skickade meddelande.</DialogDescription>
            <ContactSuccessContent email={sentEmail} onDone={() => handleOpenChange(false)} />
          </>
        ) : (
        <div className="p-5 pt-7 sm:p-8" style={{ paddingBottom: "calc(1.5rem + env(safe-area-inset-bottom, 0px))" }}>
          <DialogHeader className="text-center sm:text-center mb-6">
            <div className="mx-auto w-12 h-12 rounded-full bg-white/[0.06] border border-white/[0.08] flex items-center justify-center mb-4">
              <Mail className="w-5 h-5 text-[#F5F5F7]" />
            </div>
            <DialogTitle className="text-xl font-semibold text-[#F5F5F7] tracking-tight">
              Kontakta oss
            </DialogTitle>
            <DialogDescription className="text-sm text-[#A1A1A6] mt-1.5">
              Skicka ett ärende till vår support. Vi svarar inom 24 timmar på vardagar.
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <div className="grid sm:grid-cols-2 gap-5">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-foreground text-[0.9375rem] font-medium tracking-[0.01em]">Namn</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Ditt namn"
                          className="bg-[#161618] border-[#2A2A2E] focus:border-[#F5F5F7]/30 text-[#F5F5F7] placeholder:text-[#A1A1A6]/50 rounded-xl h-11"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-foreground text-[0.9375rem] font-medium tracking-[0.01em]">E-post</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="din@email.se"
                          className="bg-[#161618] border-[#2A2A2E] focus:border-[#F5F5F7]/30 text-[#F5F5F7] placeholder:text-[#A1A1A6]/50 rounded-xl h-11"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-foreground text-[0.9375rem] font-medium tracking-[0.01em]">
                      Telefonnummer <span className="font-normal text-[#A1A1A6]">· valfritt</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="tel"
                        placeholder="07X-XXX XX XX"
                        className="bg-[#161618] border-[#2A2A2E] focus:border-[#F5F5F7]/30 text-[#F5F5F7] placeholder:text-[#A1A1A6]/50 rounded-xl h-11"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="subject"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-foreground text-[0.9375rem] font-medium tracking-[0.01em]">Ämne</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="bg-[#161618] border-[#2A2A2E] focus:border-[#F5F5F7]/30 text-[#F5F5F7] rounded-xl h-11">
                          <SelectValue placeholder="Välj ämne" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent
                        position="popper"
                        sideOffset={6}
                        className="z-[300] bg-[#161618] border-[#2A2A2E] rounded-xl max-h-[45dvh] overflow-y-auto"
                      >
                        {SUBJECTS.map((subject) => {
                          const Icon = subject.icon;
                          return (
                            <SelectItem
                              key={subject.value}
                              value={subject.value}
                              className="text-[#F5F5F7] focus:bg-white/[0.06] focus:text-[#F5F5F7]"
                            >
                              <span className="inline-flex items-center gap-2">
                                <Icon className="w-4 h-4 text-[#A1A1A6]" />
                                {subject.value}
                              </span>
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="message"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-foreground text-[0.9375rem] font-medium tracking-[0.01em]">Meddelande</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Beskriv ditt ärende..."
                        rows={5}
                        className="bg-[#161618] border-[#2A2A2E] focus:border-[#F5F5F7]/30 text-[#F5F5F7] placeholder:text-[#A1A1A6]/50 resize-none rounded-xl"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-11 rounded-full bg-[#F5F5F7] text-[#0F0F10] hover:bg-[#F5F5F7]/90 font-medium transition-all duration-200 hover:shadow-[0_4px_20px_rgba(255,255,255,0.12)]"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Skickar...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Skicka meddelande
                  </>
                )}
              </Button>
            </form>
          </Form>
        </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
