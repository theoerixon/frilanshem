import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Menu, X, LogIn } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import logo from "@/assets/logo-small.png";
import { useAuth } from "@/hooks/useAuth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface HeaderProps {
  onRequestFreelancer: () => void;
  onOpenCustomerPortal?: () => void;
}

const Header = ({ onRequestFreelancer, onOpenCustomerPortal }: HeaderProps) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Premium, eased scroll to top (slower & softer than native "smooth")
  const smoothScrollToTop = () => {
    const start = window.scrollY || document.documentElement.scrollTop;
    if (start <= 0) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }

    // Duration scales with distance, clamped for a controlled, luxurious feel
    const duration = Math.min(1400, Math.max(650, start * 0.6));
    const startTime = performance.now();
    // easeOutExpo — fast, confident start with a silky settle
    const ease = (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

    let cancelled = false;
    const cancel = () => {
      cancelled = true;
    };
    window.addEventListener("wheel", cancel, { passive: true, once: true });
    window.addEventListener("touchstart", cancel, { passive: true, once: true });

    const step = (now: number) => {
      if (cancelled) return;
      const t = Math.min(1, (now - startTime) / duration);
      window.scrollTo(0, start * (1 - ease(t)));
      if (t < 1) requestAnimationFrame(step);
      else {
        window.removeEventListener("wheel", cancel);
        window.removeEventListener("touchstart", cancel);
      }
    };
    requestAnimationFrame(step);
  };

  const handleLogoClick = (e: React.MouseEvent) => {
    if (location.pathname === "/") {
      e.preventDefault();
      smoothScrollToTop();
    }
  };

  const navLinks: { href: string; label: string }[] = [];

  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const handleDashboardClick = () => {
    navigate("/dashboard");
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/95 border-b border-border/50">
        <div className="container-custom flex items-center justify-between h-20">
          <Link
            to="/"
            aria-label="Frilanshem – till toppen"
            className="flex items-center gap-3 rounded-full transition-opacity duration-300 active:opacity-70"
            onClick={(e) => {
              if (location.pathname === "/") handleLogoClick(e);
              else window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
            }}
          >
            <img src={logo} alt="Frilanshem – hitta kvalitetsgranskade frilansare i Sverige" className="h-10 w-10 object-contain" width={40} height={40} loading="eager" />
            <span className="text-xl font-semibold tracking-tight text-foreground">Frilanshem</span>
          </Link>
          
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors duration-200"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2 md:gap-3">
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
            >
              <Link
                to="/#kontakt"
                onClick={closeMobileMenu}
                className="inline-flex items-center justify-center h-9 md:h-10 px-3 md:px-5 text-sm font-medium border border-border/50 text-foreground/80 rounded-full transition-all duration-200 hover:bg-secondary/60 hover:border-border hover:text-foreground"
              >
                Kontakta oss
              </Link>
            </motion.div>

            <div className="hidden md:flex items-center gap-3">
              {user && profile ? (
                <button
                  onClick={handleDashboardClick}
                  className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors duration-200"
                >
                  <Avatar className="h-8 w-8 border border-border">
                    <AvatarImage src={profile.avatar_url || undefined} alt={profile.full_name} />
                    <AvatarFallback className="bg-secondary text-foreground text-xs">
                      {getInitials(profile.full_name)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="max-w-[120px] truncate">{profile.full_name}</span>
                </button>
              ) : (
                <>
                  <Link
                    to="/frilansare/logga-in"
                    className="inline-flex items-center justify-center h-10 px-5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors duration-200"
                  >
                    Logga in
                  </Link>
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: "spring", stiffness: 400, damping: 20 }}
                  >
                    <Link
                      to="/frilansare/logga-in?mode=signup"
                      className="inline-flex items-center justify-center h-10 px-5 text-sm font-medium bg-foreground text-background rounded-full transition-all duration-200 hover:bg-foreground/90 hover:shadow-[0_4px_20px_rgba(255,255,255,0.12)]"
                    >
                      Skapa konto
                    </Link>
                  </motion.div>
                </>
              )}
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 text-foreground z-[110] relative"
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="md:hidden fixed inset-0 bg-background/60 backdrop-blur-sm z-[55]"
              onClick={closeMobileMenu}
            />
            
            <motion.div 
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
              className="md:hidden fixed inset-x-4 top-24 z-[60] max-w-sm mx-auto"
            >
              <nav className="bg-card/95 backdrop-blur-2xl rounded-2xl border border-border/50 shadow-2xl p-6">
                {user && profile ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 pb-4 border-b border-border/30">
                      <Avatar className="h-12 w-12 border-2 border-border">
                        <AvatarImage src={profile.avatar_url || undefined} alt={profile.full_name} />
                        <AvatarFallback className="bg-secondary text-foreground text-sm">
                          {getInitials(profile.full_name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-foreground truncate">{profile.full_name}</p>
                        <p className="text-xs text-muted-foreground">Inloggad som frilansare</p>
                      </div>
                    </div>
                    
                    <motion.button
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 }}
                      onClick={() => {
                        handleDashboardClick();
                        closeMobileMenu();
                      }}
                      className="w-full flex items-center justify-center gap-2 h-12 px-5 text-sm font-medium bg-foreground text-background rounded-xl hover:bg-foreground/90 transition-colors duration-200"
                    >
                      Gå till dashboard
                    </motion.button>
                  </div>
                ) : (
                <div className="space-y-3">
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 }}
                    >
                      <Link
                        to="/frilansare/logga-in"
                        onClick={closeMobileMenu}
                        className="w-full flex items-center justify-center gap-2 h-12 text-sm font-medium bg-foreground text-background rounded-xl hover:bg-foreground/90 transition-all duration-200"
                      >
                        <LogIn className="w-4 h-4" />
                        Logga in
                      </Link>
                    </motion.div>
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.15 }}
                    >
                      <Link
                        to="/frilansare/logga-in?mode=signup"
                        onClick={closeMobileMenu}
                        className="w-full flex items-center justify-center gap-2 h-12 text-sm font-medium border border-border text-foreground/80 rounded-xl hover:bg-secondary/50 hover:border-border transition-all duration-200"
                      >
                        Skapa konto
                      </Link>
                    </motion.div>
                  </div>
                )}
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Header;
