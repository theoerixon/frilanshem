import { Mail, MessageCircle, Send, Loader2, Wrench, CreditCard, UserCog, FileText, CalendarOff, Handshake, HelpCircle } from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import TypewriterText from "./TypewriterText";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Button } from "./ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "./ui/form";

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

      toast.success("Tack för ditt meddelande! Vi återkommer så snart vi kan.");
      form.reset();
    } catch (error: any) {
      console.error("Contact form error:", error);
      toast.error("Något gick fel. Försök igen eller maila oss direkt.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="kontakt" className="section-padding bg-[#050505]/90 backdrop-blur-xl border-t border-white/5">
      <div className="container-custom">
        <div className="max-w-5xl mx-auto">
          <motion.div 
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="heading-lg mt-4">
              <TypewriterText 
                text="Hur kan vi hjälpa dig?" 
                delay={0.3}
                characterDelay={0.04}
              />
            </h2>
            <p className="text-muted-foreground mt-4 max-w-xl mx-auto">
              Fyll i formuläret nedan eller kontakta oss direkt via e-post.
            </p>
          </motion.div>

          <div className="grid lg:grid-cols-5 gap-8">
            {/* Contact Form */}
            <motion.div
              className="lg:col-span-3 bg-white/5 border border-white/10 rounded-2xl p-8"
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
            >
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                  <div className="grid sm:grid-cols-2 gap-5">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-foreground/80">Namn</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Ditt namn"
                              className="bg-white/5 border-white/10 focus:border-white/30 text-foreground placeholder:text-muted-foreground/50"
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
                          <FormLabel className="text-foreground/80">E-post</FormLabel>
                          <FormControl>
                            <Input
                              type="email"
                              placeholder="din@email.se"
                              className="bg-white/5 border-white/10 focus:border-white/30 text-foreground placeholder:text-muted-foreground/50"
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
                        <FormLabel className="text-foreground/80">Telefonnummer (valfritt)</FormLabel>
                        <FormControl>
                          <Input
                            type="tel"
                            placeholder="07X-XXX XX XX"
                            className="bg-white/5 border-white/10 focus:border-white/30 text-foreground placeholder:text-muted-foreground/50"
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
                        <FormLabel className="text-foreground/80">Ämne</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="bg-white/5 border-white/10 focus:border-white/30 text-foreground">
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
                        <FormLabel className="text-foreground/80">Meddelande</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Beskriv ditt ärende..."
                            rows={5}
                            className="bg-white/5 border-white/10 focus:border-white/30 text-foreground placeholder:text-muted-foreground/50 resize-none"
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
                    className="w-full bg-foreground text-background hover:bg-foreground/90 transition-colors"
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
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: 0.1, ease: [0.25, 0.1, 0.25, 1] }}
            >
              <div className="p-8 bg-white/5 border border-white/10 rounded-2xl text-center w-full">
                <motion.div
                  animate={{ y: [0, -3, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                >
                  <MessageCircle className="w-8 h-8 mx-auto mb-3 text-muted-foreground" strokeWidth={1.5} />
                </motion.div>
                <p className="font-semibold text-lg mb-1">Kundservice</p>
                <p className="text-sm text-muted-foreground">
                  Måndag–fredag, 07:00–16:00
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
