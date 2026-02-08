import { Mail, MessageCircle, Send, Loader2 } from "lucide-react";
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
import { Button } from "./ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "./ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";

interface ContactProps {
  onRequestFreelancer: () => void;
  onFreelancerSignup: () => void;
}

const contactSchema = z.object({
  name: z.string().trim().min(1, "Namn krävs").max(100, "Max 100 tecken"),
  email: z.string().trim().email("Ogiltig e-postadress").max(255, "Max 255 tecken"),
  subject: z.string().min(1, "Välj ett ämne"),
  message: z.string().trim().min(1, "Meddelande krävs").max(2000, "Max 2000 tecken"),
});

type ContactFormValues = z.infer<typeof contactSchema>;

const subjects = [
  { value: "Faktura & Betalning", email: "ekonomi@frilanshem.se" },
  { value: "Support", email: "support@frilanshem.se" },
  { value: "Partnerskap", email: "partnerskap@frilanshem.se" },
  { value: "Övrigt", email: "support@frilanshem.se" },
];

const Contact = ({ onRequestFreelancer, onFreelancerSignup }: ContactProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      email: "",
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
                    name="subject"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-foreground/80">Ämne</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger className="bg-white/5 border-white/10 focus:border-white/30 text-foreground">
                              <SelectValue placeholder="Välj ämne" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {subjects.map((s) => (
                              <SelectItem key={s.value} value={s.value}>
                                {s.value}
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

            {/* Email Cards */}
            <motion.div
              className="lg:col-span-2 flex flex-col gap-4"
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: 0.1, ease: [0.25, 0.1, 0.25, 1] }}
            >
              {subjects.filter(s => s.value !== "Övrigt").map((s, i) => (
                <motion.a
                  key={s.value}
                  href={`mailto:${s.email}`}
                  className="group bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 rounded-2xl p-6 transition-all text-center flex-1"
                  whileHover={{ y: -4, scale: 1.01 }}
                >
                  <Mail className="w-6 h-6 mb-3 text-muted-foreground group-hover:text-foreground transition-colors mx-auto" strokeWidth={1.5} />
                  <h3 className="text-lg font-semibold mb-1">{s.value}</h3>
                  <span className="text-sm text-muted-foreground group-hover:text-foreground/80 transition-colors">
                    {s.email}
                  </span>
                </motion.a>
              ))}

              <div className="p-5 bg-white/5 border border-white/10 rounded-2xl text-center">
                <motion.div
                  animate={{ y: [0, -3, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                >
                  <MessageCircle className="w-5 h-5 mx-auto mb-2 text-muted-foreground" strokeWidth={1.5} />
                </motion.div>
                <p className="font-medium text-sm mb-1">Kundservice</p>
                <p className="text-xs text-muted-foreground">
                  Måndag–fredag, 09:00–17:00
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
