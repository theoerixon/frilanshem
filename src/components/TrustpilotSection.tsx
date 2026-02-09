import { useEffect, useRef } from "react";

const TRUSTPILOT_BUSINESS_UNIT_ID = "ANGE_ERT_BUSINESS_UNIT_ID";

const TrustpilotSection = () => {
  const trustboxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://widget.trustpilot.com/bootstrap/v5/tp.widget.bootstrap.min.js";
    script.async = true;
    script.onload = () => {
      if (window.Trustpilot && trustboxRef.current) {
        window.Trustpilot.loadFromElement(trustboxRef.current, true);
      }
    };
    document.head.appendChild(script);

    return () => {
      document.head.removeChild(script);
    };
  }, []);

  if (TRUSTPILOT_BUSINESS_UNIT_ID === "ANGE_ERT_BUSINESS_UNIT_ID") {
    return (
      <section className="section-padding bg-[#050505]/90 backdrop-blur-xl border-t border-white/5">
        <div className="container-custom text-center">
          <h2 className="heading-lg mb-4">Våra kunders omdömen</h2>
          <p className="text-muted-foreground">
            Trustpilot-widgeten aktiveras när Business Unit ID har angetts.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="section-padding bg-[#050505]/90 backdrop-blur-xl border-t border-white/5">
      <div className="container-custom">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="heading-lg">Våra kunders omdömen</h2>
        </div>

        <div
          ref={trustboxRef}
          className="trustpilot-widget"
          data-locale="sv-SE"
          data-template-id="54ad5defc6454f065c28af8b"
          data-businessunit-id={TRUSTPILOT_BUSINESS_UNIT_ID}
          data-style-height="240px"
          data-style-width="100%"
          data-theme="dark"
          data-stars="4,5"
          data-review-languages="sv"
        >
          <a
            href={`https://se.trustpilot.com/review/${TRUSTPILOT_BUSINESS_UNIT_ID}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Trustpilot
          </a>
        </div>
      </div>
    </section>
  );
};

declare global {
  interface Window {
    Trustpilot?: {
      loadFromElement: (element: HTMLElement, force: boolean) => void;
    };
  }
}

export default TrustpilotSection;
