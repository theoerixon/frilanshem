import { Star } from "lucide-react";

const testimonials = [
  {
    name: "Anna Lindström",
    role: "VD, Kreativa Byrån",
    type: "Kund",
    content: "Frilanshem hjälpte oss hitta en fantastisk UX-designer på rekordtid. Processen var smidig och resultatet överträffade våra förväntningar.",
    rating: 5,
  },
  {
    name: "Erik Johansson",
    role: "Frilansande utvecklare",
    type: "Frilansare",
    content: "Som frilansare har Frilanshem gett mig tillgång till spännande projekt och seriösa kunder. Deras matchning är verkligen träffsäker.",
    rating: 5,
  },
  {
    name: "Maria Bergqvist",
    role: "Projektledare, TechStart AB",
    type: "Kund",
    content: "Vi har anlitat frilansare genom Frilanshem vid flera tillfällen. Kvaliteten är alltid hög och supporten är exemplarisk.",
    rating: 5,
  },
  {
    name: "Johan Andersson",
    role: "Frilansande grafisk designer",
    type: "Frilansare",
    content: "Äntligen en plattform som värdesätter kvalitet framför kvantitet. Jag känner mig trygg med att alla uppdrag är seriösa.",
    rating: 5,
  },
];

const Testimonials = () => {
  return (
    <section className="section-padding bg-accent/30">
      <div className="container-custom">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
            Omdömen
          </span>
          <h2 className="heading-lg mt-4">
            Vad våra kunder och frilansare säger
          </h2>
          <p className="body-md mt-4 text-muted-foreground">
            Läs vad andra har upplevt med Frilanshem
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className="bg-background p-8 rounded-2xl border border-border/50 hover-lift transition-all duration-300"
            >
              <div className="flex gap-1 mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-primary text-primary" />
                ))}
              </div>
              
              <p className="body-md text-foreground/90 mb-6">
                "{testimonial.content}"
              </p>
              
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-foreground">
                    {testimonial.name}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {testimonial.role}
                  </div>
                </div>
                <span className="text-xs font-medium px-3 py-1 rounded-full bg-accent text-muted-foreground">
                  {testimonial.type}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
