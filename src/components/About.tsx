const About = () => {
  return (
    <section id="om-oss" className="section-padding">
      <div className="container-custom">
        <div className="max-w-3xl mx-auto text-center">
          <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
            Om Frilanshem
          </span>
          <h2 className="heading-lg mt-4">
            Vi tror på kraften i frihet
          </h2>
          <p className="body-md mt-6">
            Frilanshem grundades med en enkel vision: att göra det enklare för företag att hitta rätt 
            kompetens och för frilansare att hitta meningsfulla uppdrag. Vi bygger bryggor mellan 
            talang och möjligheter.
          </p>
          
          <div className="grid grid-cols-3 gap-8 mt-16">
            <div className="text-center">
              <div className="text-4xl md:text-5xl font-bold">500+</div>
              <div className="text-sm text-muted-foreground mt-2">Frilansare</div>
            </div>
            <div className="text-center">
              <div className="text-4xl md:text-5xl font-bold">2k+</div>
              <div className="text-sm text-muted-foreground mt-2">Avslutade projekt</div>
            </div>
            <div className="text-center">
              <div className="text-4xl md:text-5xl font-bold">98%</div>
              <div className="text-sm text-muted-foreground mt-2">Nöjda kunder</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
