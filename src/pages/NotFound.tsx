import { useEffect } from "react";
import { Link } from "react-router-dom";
import PageTransition from "@/components/PageTransition";

const NotFound = () => {
  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    return () => {
      document.head.removeChild(meta);
    };
  }, []);

  return (
    <PageTransition>
      <div className="flex min-h-screen items-center justify-center bg-[#0F0F10]">
        <div className="text-center">
          <h1 className="mb-4 text-4xl font-semibold text-[#F5F5F7]">404</h1>
          <p className="mb-4 text-xl text-[#A1A1A6]">Oops! Page not found</p>
          <Link to="/" className="text-[#F5F5F7] underline hover:text-white">
            Tillbaka till startsidan
          </Link>
        </div>
      </div>
    </PageTransition>
  );
};

export default NotFound;
