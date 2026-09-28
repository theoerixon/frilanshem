import { ReactNode } from "react";
import TypewriterText from "./TypewriterText";

interface SectionHeaderProps {
  title: string;
  subtitle?: ReactNode;
  className?: string;
}

const SectionHeader = ({ title, subtitle, className = "" }: SectionHeaderProps) => {
  return (
    <div className={`text-center max-w-3xl mx-auto mb-12 ${className}`}>
      <h2 className="heading-lg text-foreground">
        <TypewriterText 
          text={title} 
          delay={0.3}
          characterDelay={0.04}
        />
      </h2>
      {subtitle && (
        <p className="mt-6 max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground leading-relaxed font-medium tracking-tight">
          {subtitle}
        </p>
      )}
    </div>
  );
};

export default SectionHeader;
