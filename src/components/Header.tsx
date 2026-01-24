import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, X, LogIn, KeyRound } from "lucide-react";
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
          <Link to="/" className="flex items-center gap-3">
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
            <button 
              onClick={onRequestFreelancer}
              className="inline-flex items-center justify-center h-10 px-5 text-sm font-medium bg-white text-black rounded-full hover:bg-white/90 transition-all shadow-[0_4px_16px_rgba(255,255,255,0.15)]"
            >
              Hitta frilansare
            </button>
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

      {/* Mobile menu - outside header for proper z-index stacking */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-x-0 top-20 bottom-0 bg-[#0a0a0c] z-[60] overflow-y-auto">
          <nav className="container-custom py-8 flex flex-col min-h-full">
            {/* User section */}
            <div className="flex-1 flex flex-col">
              {user && profile ? (
                <>
                  {/* User profile card */}
                  <div className="bg-card/80 rounded-2xl p-5 mb-6 border border-border/50">
                    <div className="flex items-center gap-4">
                      <Avatar className="h-14 w-14 border-2 border-primary/20">
                        <AvatarImage src={profile.avatar_url || undefined} alt={profile.full_name} />
                        <AvatarFallback className="bg-primary text-primary-foreground text-base">
                          {getInitials(profile.full_name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-lg text-foreground truncate">{profile.full_name}</p>
                        <p className="text-sm text-muted-foreground">Inloggad som frilansare</p>
                      </div>
                    </div>
                  </div>
                  
                  {/* Action button */}
                  <button
                    onClick={() => {
                      handleDashboardClick();
                      closeMobileMenu();
                    }}
                    className="w-full flex items-center justify-center gap-3 h-14 px-6 text-base font-medium bg-primary text-primary-foreground rounded-xl hover:opacity-90 transition-opacity"
                  >
                    Gå till dashboard
                  </button>
                </>
              ) : (
                <div className="space-y-4">
                  {/* Primary action - Ange din kod */}
                  <button
                    onClick={() => {
                      onOpenCustomerPortal?.();
                      closeMobileMenu();
                    }}
                    className="w-full flex items-center justify-center gap-3 h-14 px-6 text-base font-medium bg-card border-2 border-border text-foreground rounded-xl hover:bg-accent transition-colors"
                  >
                    <KeyRound className="w-5 h-5" />
                    Ange din kod
                  </button>
                  
                  {/* Secondary action - Bli frilansare */}
                  <button 
                    onClick={() => {
                      onFreelancerSignup();
                      closeMobileMenu();
                    }}
                    className="w-full flex items-center justify-center h-14 px-6 text-base font-medium border-2 border-foreground text-foreground rounded-xl hover:bg-foreground hover:text-background transition-colors"
                  >
                    Bli frilansare
                  </button>
                  
                  {/* Tertiary action - Logga in */}
                  <div className="pt-4 border-t border-border/50">
                    <Link
                      to="/frilansare/logga-in"
                      onClick={closeMobileMenu}
                      className="w-full flex items-center justify-center gap-3 h-12 px-6 text-base font-medium text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <LogIn className="w-5 h-5" />
                      Logga in som frilansare
                    </Link>
                  </div>
                </div>
              )}
            </div>
            
            {/* Bottom spacer */}
            <div className="py-8" />
          </nav>
        </div>
      )}
    </>
  );
};

export default Header;
