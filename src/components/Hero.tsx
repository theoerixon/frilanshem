import heroImage from "@/assets/hero-image.jpeg";

interface HeroProps {
  onRequestFreelancer: () => void;
  onFreelancerSignup: () => void;
}

const Hero = ({ onRequestFreelancer, onFreelancerSignup }: HeroProps) => {
  return (
    <section className="relative min-h-screen flex items-center pt-20">
      {/* Background Image */}
      <div 
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: `url(${heroImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="absolute inset-0 bg-background/70 backdrop-blur-[2px]" />
      </div>

      {/* Content */}
      <div className="relative z-10 container-custom">
        <div className="max-w-3xl">
          <h1 className="heading-xl opacity-0 animate-fade-up">
            Hitta rätt frilansare för ditt projekt
          </h1>
          
          <p className="body-lg mt-6 max-w-xl opacity-0 animate-fade-up animation-delay-100">
            Vi kopplar ihop företag och privatpersoner med kvalitetsgranskade frilansare. 
            Snabbt, enkelt och tryggt.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 mt-10 opacity-0 animate-fade-up animation-delay-200">
            <button 
              onClick={onRequestFreelancer}
              className="inline-flex items-center justify-center h-14 px-8 text-base font-medium bg-primary text-primary-foreground rounded-full hover:opacity-90 transition-opacity hover-lift"
            >
              Ansök om frilansare
            </button>
            <button 
              onClick={onFreelancerSignup}
              className="inline-flex items-center justify-center h-14 px-8 text-base font-medium border-2 border-primary text-foreground rounded-full hover:bg-primary hover:text-primary-foreground transition-colors hover-lift"
            >
              Skapa konto som frilansare
            </button>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 opacity-0 animate-fade-in animation-delay-500">
        <div className="w-6 h-10 border-2 border-foreground/30 rounded-full flex justify-center pt-2">
          <div className="w-1 h-2 bg-foreground/50 rounded-full animate-bounce" />
        </div>
      </div>
    </section>
  );
};

export default Hero;
