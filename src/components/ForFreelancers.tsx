import { UserCheck, TrendingUp, Wallet } from "lucide-react";

const perks = [
  {
    icon: UserCheck,
    title: "Manuell granskning",
    description: "Alla konton granskas manuellt för att säkerställa kvalitet.",
  },
  {
    icon: TrendingUp,
    title: "Fler uppdrag",
    description: "Få tillgång till uppdrag från företag och privatpersoner.",
  },
  {
    icon: Wallet,
    title: "Säker betalning",
    description: "Vi hanterar fakturering och säkerställer att du får betalt.",
  },
];

interface ForFreelancersProps {
  onFreelancerSignup: () => void;
}

const ForFreelancers = ({ onFreelancerSignup }: ForFreelancersProps) => {
  return (
    <section id="for-frilansare" className="section-padding bg-primary text-primary-foreground">
      <div className="container-custom">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div className="order-2 lg:order-1">
            <div className="grid grid-cols-2 gap-4">
              {perks.map((perk) => (
                <div 
                  key={perk.title}
                  className="bg-primary-foreground/10 backdrop-blur-sm rounded-2xl p-6 hover-lift"
                >
                  <perk.icon className="w-8 h-8 mb-4 opacity-80" strokeWidth={1.5} />
                  <h3 className="font-semibold mb-2">{perk.title}</h3>
                  <p className="text-sm opacity-70">{perk.description}</p>
                </div>
              ))}
              <div className="bg-primary-foreground/5 rounded-2xl p-6 flex items-center justify-center">
                <span className="text-4xl font-bold opacity-20">+</span>
              </div>
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <span className="text-sm font-medium opacity-60 uppercase tracking-wider">
              För frilansare
            </span>
            <h2 className="heading-lg mt-4">
              Bygg din karriär med oss
            </h2>
            <p className="text-lg opacity-80 mt-6 leading-relaxed">
              Ansök om att bli en del av Frilanshem och få tillgång till spännande uppdrag. 
              Alla konton granskas manuellt för att säkerställa kvalitet på plattformen.
            </p>

            <div className="mt-8 p-6 bg-primary-foreground/10 rounded-2xl border border-primary-foreground/20">
              <h4 className="font-semibold mb-2">Ansökningsprocessen</h4>
              <ol className="text-sm opacity-80 space-y-2">
                <li>1. Fyll i din ansökan med portfolio och erfarenhet</li>
                <li>2. Vi granskar din profil inom 3-5 arbetsdagar</li>
                <li>3. Godkända frilansare får tillgång till plattformen</li>
              </ol>
            </div>

            <button 
              onClick={onFreelancerSignup}
              className="inline-flex items-center justify-center h-12 px-6 mt-8 text-sm font-medium bg-primary-foreground text-primary rounded-full hover:opacity-90 transition-opacity hover-lift"
            >
              Ansök nu
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ForFreelancers;
