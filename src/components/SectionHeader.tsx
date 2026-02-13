import TypewriterText from "./TypewriterText";
import TextFluxUnveil from "./TextFluxUnveil";

interface SectionHeaderProps {
  title: string;
  subtitle: string;
  className?: string;
}

const SectionHeader = ({ title, subtitle, className = "" }: SectionHeaderProps) => {
  return (
    <div className={`text-center max-w-3xl mx-auto mb-12 ${className}`}>
      <h2 className="heading-lg">
        <TypewriterText 
          text={title} 
          delay={0.3}
          characterDelay={0.04}
        />
      </h2>
      <div className="mt-6 max-w-2xl mx-auto">
        <TextFluxUnveil 
          text={subtitle}
          className="text-lg md:text-xl text-muted-foreground leading-relaxed font-medium tracking-tight"
          fullRevealDistance={400}
          initialOpacity={0.03}
          fadeDuration={0.5}
          as="p"
        />
      </div>
    </div>
  );
};

export default SectionHeader;
