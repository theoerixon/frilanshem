import { Mail, MessageCircle, Send, Loader2, Wrench, CreditCard, UserCog, FileText, CalendarOff, Handshake, HelpCircle } from "lucide-react";
import { motion } from "framer-motion";

// Touch/mobile browsers keep the transform compositing layer alive after
// whileInView finishes, causing sections to render twice while scrolling.
// On touch/small screens we animate opacity only — no y-transform.
const isMobileViewport =
  typeof window !== "undefined" &&
  (window.matchMedia("(max-width: 768px)").matches ||
    window.matchMedia("(pointer: coarse)").matches);
// Match the HowItWorks step-card reveal: a gentle, quick fade-up on desktop.
// På mobil animerar vi inte alls – rutorna renderas statiskt så att de inte
// blinkar till när whileInView triggar mitt under scroll.
const revealInitial = isMobileViewport ? { opacity: 0 } : { opacity: 0, y: 20 };
const revealAnimate = isMobileViewport ? { opacity: 1 } : { opacity: 1, y: 0 };
const revealTransition = { duration: 0.5 };
const makeRevealProps = (delay: number) =>
  isMobileViewport
    ? {}
    : {
        initial: revealInitial,
        whileInView: revealAnimate,
        viewport: { once: true, margin: "-80px" } as const,
        transition: { ...revealTransition, delay },
      };
import { useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import SectionHeader from "./SectionHeader";
import { ContactSuccessDialog } from "./ContactSuccess";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Button } from "./ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "./ui/form";

// Fältnamn: ren vit text med tydlig vikt – samma premiumkänsla i hela formuläret.
const fieldLabelCls = "text-foreground text-[0.9375rem] font-medium tracking-[0.01em]";

interface ContactProps {
  onRequestFreelancer: () => void;
  onFreelancerSignup: () => void;
}

const contactSchema = z.object({
  name: z.string().trim().min(1, "Namn krävs").max(100, "Max 100 tecken"),
  email: z.string().trim().email("Ogiltig e-postadress").max(255, "Max 255 tecken"),
  phone: z.string().trim().max(20, "Max 20 tecken").optional().or(z.literal("")),
  subject: z.string().min(1, "Välj ett ämne"),
  message: z.string().trim().min(1, "Meddelande krävs").max(2000, "Max 2000 tecken"),
});

type ContactFormValues = z.infer<typeof contactSchema>;

const Contact = ({ onRequestFreelancer, onFreelancerSignup }: ContactProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sentEmail, setSentEmail] = useState<string | null>(null);

  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      subject: "",
      message: "",
    },
  });

  const onSubmit = async (values: ContactFormValues) => {
    setIsSubmitting(true);
    try {
      const { data, error } = await supabase.functions.invoke("contact-form", {
        body: values,
      });

      if (error) throw error;

      setSentEmail(values.email);
      form.reset();
    } catch (error: any) {
      console.error("Contact form error:", error);
      toast.error("Något gick fel. Försök igen eller maila oss direkt.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="section-padding bg-background [content-visibility:visible]">
      <div className="container-custom">
        <div className="max-w-5xl mx-auto">
          <div id="kontakt">
            <SectionHeader
              title="Hur kan vi hjälpa dig?"
              subtitle="Beskriv vad du behöver hjälp med i formuläret så återkommer vi så fort vi kan."
            />
          </div>

          <div className="grid lg:grid-cols-5 gap-8">
            {/* Contact Form */}
            <motion.div
              className="step-border-beam relative lg:col-span-3 bg-card/80 border border-border rounded-2xl p-8 transition-all duration-300 hover:border-border/80 hover:shadow-[0_8px_30px_rgba(0,0,0,0.2)]"
              {...makeRevealProps(0)}
            >
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                  <div className="grid sm:grid-cols-2 gap-5">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className={fieldLabelCls}>Namn</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Ditt namn"
                              className="bg-secondary/50 border-border focus:border-foreground/30 text-foreground placeholder:text-muted-foreground/70"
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
                          <FormLabel className={fieldLabelCls}>E-post</FormLabel>
                          <FormControl>
                            <Input
                              type="email"
                              placeholder="din@email.se"
                              className="bg-secondary/50 border-border focus:border-foreground/30 text-foreground placeholder:text-muted-foreground/70"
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
                        <FormLabel className={fieldLabelCls}>
                          Telefonnummer <span className="font-normal text-muted-foreground">· valfritt</span>
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="tel"
                            placeholder="07X-XXX XX XX"
                            className="bg-secondary/50 border-border focus:border-foreground/30 text-foreground placeholder:text-muted-foreground/70"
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
                        <FormLabel className={fieldLabelCls}>Ämne</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger className="bg-secondary/50 border-border focus:border-foreground/30 text-foreground">
                              <SelectValue placeholder="Välj ämne" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Teknisk support"><span className="inline-flex items-center gap-2"><Wrench className="w-4 h-4 text-muted-foreground" />Teknisk support</span></SelectItem>
                            <SelectItem value="Betalning & faktura"><span className="inline-flex items-center gap-2"><CreditCard className="w-4 h-4 text-muted-foreground" />Betalning & faktura</span></SelectItem>
                            <SelectItem value="Konto & inloggning"><span className="inline-flex items-center gap-2"><UserCog className="w-4 h-4 text-muted-foreground" />Konto & inloggning</span></SelectItem>
                            <SelectItem value="Avtal & uppdrag"><span className="inline-flex items-center gap-2"><FileText className="w-4 h-4 text-muted-foreground" />Avtal & uppdrag</span></SelectItem>
                            <SelectItem value="Abonnemang & uppsägning"><span className="inline-flex items-center gap-2"><CalendarOff className="w-4 h-4 text-muted-foreground" />Abonnemang & uppsägning</span></SelectItem>
                            <SelectItem value="Samarbeten & partnerskap"><span className="inline-flex items-center gap-2"><Handshake className="w-4 h-4 text-muted-foreground" />Samarbeten & partnerskap</span></SelectItem>
                            <SelectItem value="Övrigt / Allmän fråga"><span className="inline-flex items-center gap-2"><HelpCircle className="w-4 h-4 text-muted-foreground" />Övrigt / Allmän fråga</span></SelectItem>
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
                        <FormLabel className={fieldLabelCls}>Meddelande</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Beskriv ditt ärende..."
                            rows={5}
                            className="bg-secondary/50 border-border focus:border-foreground/30 text-foreground placeholder:text-muted-foreground/70 resize-none"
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
                    className="w-full"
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
            </motion.div>

            {/* Kundservice info */}
            <motion.div
              className="lg:col-span-2 flex items-center justify-center"
              {...makeRevealProps(0.1)}
            >
              <div className="step-border-beam relative p-8 bg-card/80 border border-border rounded-2xl text-center w-full transition-all duration-300 hover:border-border/80 hover:shadow-[0_8px_30px_rgba(0,0,0,0.2)]">
                <motion.div
                  animate={isMobileViewport ? undefined : { y: [0, -3, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                >
                  <MessageCircle className="w-8 h-8 mx-auto mb-3 text-muted-foreground" strokeWidth={1.5} />
                </motion.div>
                <p className="font-bold text-lg text-foreground mb-1">Kundservice</p>
                <p className="text-sm text-muted-foreground font-medium">
                  Måndag–fredag, 07:00–16:00
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
      <ContactSuccessDialog
        open={sentEmail !== null}
        email={sentEmail ?? ""}
        onClose={() => setSentEmail(null)}
      />
    </section>
  );
};

export default Contact;
