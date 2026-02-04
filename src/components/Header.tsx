import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, X, LogIn, KeyRound } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import logo from "@/assets/logo-small.png";
import { useAuth } from "@/hooks/useAuth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface HeaderProps {
  onRequestFreelancer: () => void;
  onFreelancerSignup: () => void;
  onOpenCustomerPortal?: () => void;
}

const Header = ({ onRequestFreelancer, onFreelancerSignup, onOpenCustomerPortal }: HeaderProps) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user, profile, isAdmin } = useAuth();
  const navigate = useNavigate();

  const navLinks: { href: string; label: string }[] = [];

  const mobileNavLinks = navLinks.filter(
    (link) => link.href !== "/#for-foretag" && link.href !== "/#for-frilansare"
  );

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
    if (isAdmin) {
      navigate("/admin");
    } else {
      navigate("/dashboard");
    }
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-transparent backdrop-blur-md">
        <div className="container-custom flex items-center justify-between h-20">
          <Link to="/" className="flex items-center gap-3" onClick={() => window.scrollTo({ top: 0, behavior: 'instant' })}>
            <img src={logo} alt="Frilanshem" className="h-10 w-10 object-contain" width={40} height={40} loading="eager" />
            <span className="text-xl font-semibold tracking-tight text-white">Frilanshem</span>
          </Link>
          
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-white/80 hover:text-white transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {/* Customer Portal Button */}
            <button
              onClick={onOpenCustomerPortal}
              className="inline-flex items-center gap-2 h-10 px-4 text-sm font-medium border border-white/30 text-white rounded-full hover:bg-white/10 transition-all"
            >
              <KeyRound className="w-4 h-4" />
              Ange din kod
            </button>
            
            {user && profile ? (
              <button
                onClick={handleDashboardClick}
                className="inline-flex items-center gap-2 text-sm font-medium text-white/80 hover:text-white transition-colors"
              >
                <Avatar className="h-8 w-8 border border-white/20">
                  <AvatarImage src={profile.avatar_url || undefined} alt={profile.full_name} />
                  <AvatarFallback className="bg-white text-black text-xs">
                    {getInitials(profile.full_name)}
                  </AvatarFallback>
                </Avatar>
                <span className="max-w-[120px] truncate">{profile.full_name}</span>
              </button>
            ) : (
              <Link
                to="/frilansare/logga-in"
                className="inline-flex items-center gap-2 text-sm font-medium text-white/80 hover:text-white transition-colors"
              >
                <LogIn className="w-4 h-4" />
                Logga in
              </Link>
            )}
            <motion.button 
              onClick={onRequestFreelancer}
              className="inline-flex items-center justify-center h-10 px-5 text-sm font-medium bg-white text-black rounded-full transition-all"
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
            >
              Ansök om frilansare
            </motion.button>
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 text-white z-[110] relative"
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </header>

      {/* Mobile menu overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-[55]"
              onClick={closeMobileMenu}
            />
            
            {/* Centered menu panel with slide-in animation */}
            <motion.div 
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              transition={{ 
                type: "spring", 
                stiffness: 400, 
                damping: 30,
                duration: 0.3 
              }}
              className="md:hidden fixed inset-x-4 top-24 z-[60] max-w-sm mx-auto"
            >
              <nav className="bg-card/95 backdrop-blur-xl rounded-2xl border border-border/50 shadow-2xl p-6">
                {user && profile ? (
                  <div className="space-y-4">
                    {/* Compact user profile */}
                    <div className="flex items-center gap-3 pb-4 border-b border-border/30">
                      <Avatar className="h-12 w-12 border-2 border-primary/20">
                        <AvatarImage src={profile.avatar_url || undefined} alt={profile.full_name} />
                        <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                          {getInitials(profile.full_name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-foreground truncate">{profile.full_name}</p>
                        <p className="text-xs text-muted-foreground">Inloggad som frilansare</p>
                      </div>
                    </div>
                    
                    {/* Dashboard button */}
                    <motion.button
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 }}
                      onClick={() => {
                        handleDashboardClick();
                        closeMobileMenu();
                      }}
                      className="w-full flex items-center justify-center gap-2 h-12 px-5 text-sm font-medium bg-primary text-primary-foreground rounded-xl hover:opacity-90 transition-opacity"
                    >
                      Gå till dashboard
                    </motion.button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {/* Ange din kod */}
                    <motion.button
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.05 }}
                      onClick={() => {
                        onOpenCustomerPortal?.();
                        closeMobileMenu();
                      }}
                      className="w-full flex items-center justify-center gap-2 h-12 px-5 text-sm font-medium bg-card border border-border text-foreground rounded-xl hover:bg-accent transition-colors"
                    >
                      <KeyRound className="w-4 h-4" />
                      Ange din kod
                    </motion.button>
                    
                    {/* Bli frilansare */}
                    <motion.button 
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 }}
                      onClick={() => {
                        onFreelancerSignup();
                        closeMobileMenu();
                      }}
                      className="w-full flex items-center justify-center h-12 px-5 text-sm font-medium border border-foreground/30 text-foreground rounded-xl hover:bg-foreground hover:text-background transition-colors"
                    >
                      Bli frilansare
                    </motion.button>
                    
                    {/* Logga in link */}
                    <motion.div
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.15 }}
                    >
                      <Link
                        to="/frilansare/logga-in"
                        onClick={closeMobileMenu}
                        className="w-full flex items-center justify-center gap-2 h-10 text-sm text-muted-foreground hover:text-foreground transition-colors"
                      >
                        <LogIn className="w-4 h-4" />
                        Logga in som frilansare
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
