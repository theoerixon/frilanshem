import { useEffect, useMemo, useState } from "react";
import { Search, Star, BadgeCheck, X, ExternalLink } from "lucide-react";
import { motion } from "framer-motion";
import PageTransition from "@/components/PageTransition";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import RequestFreelancerModal from "@/components/RequestFreelancerModal";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { getCategoryLabel } from "@/data/freelancerCategories";

type Freelancer = {
  id: string; full_name: string; bio: string | null; avatar_url: string | null;
  categories: string[]; rating: number | null; review_count: number; portfolio_count: number;
};
type PortfolioItem = { id: string; title: string; description: string | null; image_url: string | null; project_url: string | null };

const initials = (n: string) => n.split(" ").map((p) => p[0]).join("").toUpperCase().slice(0, 2);
const firstNameOnly = (n: string) => {
  const [first, last] = n.trim().split(/\s+/);
  return last ? `${first} ${last[0]}.` : first;
};

const FreelancerCatalog = () => {
  const [items, setItems] = useState<Freelancer[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("");
  const [selected, setSelected] = useState<Freelancer | null>(null);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [requestOpen, setRequestOpen] = useState(false);

  useEffect(() => {
    supabase.rpc("get_public_freelancers").then(({ data }) => {
      setItems((data as Freelancer[]) || []);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!selected) return setPortfolio([]);
    supabase.rpc("get_public_freelancer_portfolio", { p_freelancer_id: selected.id })
      .then(({ data }) => setPortfolio((data as PortfolioItem[]) || []));
  }, [selected]);

  const allCategories = useMemo(
    () => Array.from(new Set(items.flatMap((f) => f.categories))).sort((a, b) => getCategoryLabel(a).localeCompare(getCategoryLabel(b), "sv")),
    [items]
  );

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    return items.filter((f) =>
      (!category || f.categories.includes(category)) &&
      (!q || f.full_name.toLowerCase().includes(q) || (f.bio || "").toLowerCase().includes(q) ||
        f.categories.some((c) => getCategoryLabel(c).toLowerCase().includes(q)))
    );
  }, [items, query, category]);

  return (
    <PageTransition>
      <SEO
        title="Hitta verifierade frilansare – Frilanshem"
        description="Bläddra bland kvalitetsgranskade frilansare i Sverige. Se kompetenser, betyg och portfolio innan du skickar en förfrågan."
        canonical="/hitta-frilansare"
      />
      <div className="min-h-screen">
        <Header onRequestFreelancer={() => setRequestOpen(true)} />
        <main className="pt-28 pb-20 container-custom">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-center max-w-2xl mx-auto mb-10">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground">Hitta frilansare</h1>
            <p className="mt-4 text-base md:text-lg font-medium text-foreground/80">Verifierade proffs, granskade per kompetens.</p>
          </motion.div>

          <div className="max-w-3xl mx-auto mb-6 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Sök namn, kompetens eller beskrivning"
              className="w-full h-13 py-3.5 pl-11 pr-4 rounded-full bg-card border border-border/60 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-foreground/50 transition-colors"
            />
          </div>

          {allCategories.length > 0 && (
            <div className="flex gap-2 overflow-x-auto pb-2 mb-8 justify-start md:justify-center max-w-5xl mx-auto">
              {["", ...allCategories].map((c) => (
                <button
                  key={c || "all"}
                  onClick={() => setCategory(c)}
                  className={`shrink-0 h-9 px-4 rounded-full text-sm font-semibold border transition-colors ${category === c ? "bg-foreground text-background border-foreground" : "border-border/60 text-foreground/80 hover:border-foreground/50"}`}
                >
                  {c ? getCategoryLabel(c) : "Alla"}
                </button>
              ))}
            </div>
          )}

          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-48 rounded-2xl bg-card animate-pulse" />)}
            </div>
          ) : filtered.length === 0 ? (
            <p className="text-center text-muted-foreground py-16">Inga frilansare matchar din sökning.</p>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((f, i) => (
                <motion.button
                  key={f.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.4, delay: Math.min(i, 8) * 0.04 }}
                  onClick={() => setSelected(f)}
                  className="text-left rounded-2xl bg-card border border-border/40 p-5 hover:border-foreground/30 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Avatar className="h-12 w-12 border border-border">
                      <AvatarImage src={f.avatar_url || undefined} alt={f.full_name} />
                      <AvatarFallback className="bg-secondary text-foreground text-sm">{initials(f.full_name)}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground truncate flex items-center gap-1.5">
                        {firstNameOnly(f.full_name)} <BadgeCheck className="h-4 w-4 shrink-0" />
                      </p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        {f.rating ? <><Star className="h-3 w-3 fill-current" /> {f.rating} ({f.review_count})</> : "Ny på Frilanshem"}
                        {f.portfolio_count > 0 && <> · {f.portfolio_count} projekt</>}
                      </p>
                    </div>
                  </div>
                  {f.bio && <p className="mt-4 text-sm text-foreground/80 line-clamp-3">{f.bio}</p>}
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {f.categories.slice(0, 3).map((c) => (
                      <span key={c} className="text-xs font-medium px-2.5 py-1 rounded-full bg-secondary text-foreground/90">{getCategoryLabel(c)}</span>
                    ))}
                    {f.categories.length > 3 && <span className="text-xs text-muted-foreground px-1 py-1">+{f.categories.length - 3}</span>}
                  </div>
                </motion.button>
              ))}
            </div>
          )}
        </main>
        <Footer />

        <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
          <DialogContent className="max-w-2xl max-h-[90dvh] overflow-y-auto bg-card border-border/50 rounded-2xl">
            {selected && (
              <div>
                <div className="flex items-center gap-4">
                  <Avatar className="h-16 w-16 border border-border">
                    <AvatarImage src={selected.avatar_url || undefined} alt={selected.full_name} />
                    <AvatarFallback className="bg-secondary text-foreground">{initials(selected.full_name)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <DialogTitle className="text-2xl font-bold text-foreground flex items-center gap-2">
                      {firstNameOnly(selected.full_name)} <BadgeCheck className="h-5 w-5" />
                    </DialogTitle>
                    {selected.rating && (
                      <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                        <Star className="h-3.5 w-3.5 fill-current" /> {selected.rating} · {selected.review_count} omdömen
                      </p>
                    )}
                  </div>
                </div>
                {selected.bio && <p className="mt-5 text-sm leading-relaxed text-foreground/85 whitespace-pre-line">{selected.bio}</p>}
                <div className="mt-5 flex flex-wrap gap-1.5">
                  {selected.categories.map((c) => (
                    <span key={c} className="text-xs font-medium px-2.5 py-1 rounded-full bg-secondary text-foreground/90">{getCategoryLabel(c)}</span>
                  ))}
                </div>
                {portfolio.length > 0 && (
                  <div className="mt-6">
                    <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">Portfolio</h3>
                    <div className="grid sm:grid-cols-2 gap-3">
                      {portfolio.map((p) => (
                        <div key={p.id} className="rounded-xl overflow-hidden border border-border/40 bg-background">
                          {p.image_url && <img src={p.image_url} alt={p.title} loading="lazy" className="w-full aspect-video object-cover" />}
                          <div className="p-3">
                            <p className="text-sm font-semibold text-foreground">{p.title}</p>
                            {p.description && <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{p.description}</p>}
                            {p.project_url && (
                              <a href={p.project_url} target="_blank" rel="noopener noreferrer nofollow" className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-foreground/80 hover:text-foreground">
                                Visa projekt <ExternalLink className="h-3 w-3" />
                              </a>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                <button
                  onClick={() => { setSelected(null); setRequestOpen(true); }}
                  className="mt-7 w-full h-12 rounded-full bg-foreground text-background font-bold tracking-tight hover:bg-foreground/90 transition-colors"
                >
                  Skicka förfrågan
                </button>
              </div>
            )}
          </DialogContent>
        </Dialog>

        <RequestFreelancerModal open={requestOpen} onOpenChange={setRequestOpen} />
      </div>
    </PageTransition>
  );
};

export default FreelancerCatalog;
