import { Link } from "react-router-dom";
import PageTransition from "@/components/PageTransition";
import SEO from "@/components/SEO";

const NotFound = () => {
  return (
    <PageTransition>
      <SEO
        title="Sidan hittades inte"
        description="Sidan du letar efter finns inte. Gå tillbaka till Frilanshems startsida för att hitta kvalitetsgranskade frilansare."
        noindex
      />
      <div className="flex min-h-screen items-center justify-center bg-[#0F0F10]">
        <div className="text-center">
          <h1 className="mb-4 text-4xl font-semibold text-[#F5F5F7]">404</h1>
          <p className="mb-4 text-xl text-[#A1A1A6]">Sidan kunde tyvärr inte hittas</p>
          <Link to="/" className="text-[#F5F5F7] underline hover:text-white">
            Tillbaka till startsidan
          </Link>
        </div>
      </div>
    </PageTransition>
  );
};

export default NotFound;
