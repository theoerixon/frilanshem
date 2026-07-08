import { Link } from "react-router-dom";
import { ArrowLeft, Building2, Mail, MapPin, User, Receipt } from "lucide-react";
import { motion } from "framer-motion";
import PageTransition from "@/components/PageTransition";
import SEO from "@/components/SEO";
import Footer from "@/components/Footer";

const companyDetails = [
  {
    icon: Building2,
    label: "Företagsnamn",
    value: "Frilanshem",
  },
  {
    icon: Receipt,
    label: "Företagsform",
    value: "Enskild firma (EF)",
  },
  {
    icon: User,
    label: "Innehavare",
    value: "Theo Åke Erik Kjellström",
  },
  {
    icon: MapPin,
    label: "Adress",
    value: "Vilkmansgatan 40, 549 66 Skövde, Sverige",
  },
  {
    icon: Mail,
    label: "Kontakt",
    value: "support@frilanshem.se",
    href: "mailto:support@frilanshem.se",
  },
];

const CompanyInfo = () => {
  return (
    <PageTransition>
      <div className="min-h-screen bg-[#0F0F10] flex flex-col">
        <SEO
          title="Företagsinformation"
          description="Officiell företagsinformation för Frilanshem – kontaktuppgifter, adress, företagsform och GDPR-ansvarig."
          canonical="/foretagsinformation"
        />
        <div className="container-custom py-12 md:py-20 flex-grow">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-[#A1A1A6] hover:text-[#F5F5F7] transition-colors duration-300 mb-8"
          >
            <ArrowLeft className="h-4 w-4" />
            Tillbaka till startsidan
          </Link>

          <div className="max-w-2xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="text-center mb-12"
            >
              <span className="inline-block text-[11px] md:text-xs font-semibold uppercase tracking-[0.25em] text-[#A1A1A6] mb-4">
                Juridiskt
              </span>
              <h1 className="text-[2rem] leading-[1.1] md:text-4xl lg:text-5xl font-semibold tracking-[-0.03em] text-white mb-4">
                Företagsinformation
              </h1>
              <p className="text-[15px] md:text-lg text-[#A1A1A6] leading-relaxed">
                Officiell information om Frilanshem och verksamheten bakom plattformen.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.15, ease: "easeOut" }}
              className="bg-[#1C1C1E] border border-[#2A2A2E] rounded-2xl overflow-hidden"
            >
              <div className="px-6 md:px-8 py-6 border-b border-[#2A2A2E]">
                <h2 className="text-lg font-semibold text-[#F5F5F7]">Företagsuppgifter</h2>
                <p className="text-[13px] text-[#A1A1A6] mt-1">Frilanshem · Enskild firma</p>
              </div>
              <div className="px-6 md:px-8 py-6">
                <dl className="space-y-5">
                  {companyDetails.map((detail) => (
                    <div
                      key={detail.label}
                      className="flex items-start gap-4"
                    >
                      <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
                        <detail.icon className="w-5 h-5 text-[#A1A1A6]" />
                      </div>
                      <div>
                        <dt className="text-[13px] text-[#A1A1A6] mb-0.5">{detail.label}</dt>
                        <dd className="text-[15px] text-[#F5F5F7]">
                          {detail.href ? (
                            <a
                              href={detail.href}
                              className="hover:underline transition-colors duration-200"
                            >
                              {detail.value}
                            </a>
                          ) : (
                            detail.value
                          )}
                        </dd>
                      </div>
                    </div>
                  ))}
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
                      <Receipt className="w-5 h-5 text-[#A1A1A6]" />
                    </div>
                    <div>
                      <dt className="text-[13px] text-[#A1A1A6] mb-0.5">Moms</dt>
                      <dd className="text-[15px] text-[#F5F5F7]">Momsregistrerad i Sverige</dd>
                    </div>
                  </div>
                </dl>
              </div>
            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.35 }}
              className="text-[13px] text-[#A1A1A6] leading-relaxed mt-12 md:mt-16 mb-12 md:mb-16 text-center max-w-lg mx-auto"
            >
              Theo Åke Erik Kjellström är personuppgiftsansvarig och ansvarig för efterlevnad av GDPR,
              integritetspolicy, användarvillkor och cookiepolicy. Organisationsnummer (personnummer för enskild
              firma) lämnas ut på begäran till parter med rättsligt behov via{" "}
              <a href="mailto:support@frilanshem.se" className="text-[#F5F5F7] hover:underline">
                support@frilanshem.se
              </a>
              .
            </motion.p>
          </div>
        </div>

        <Footer />
      </div>
    </PageTransition>
  );
};

export default CompanyInfo;
