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
          className="md:hidden p-2 text-white"
          aria-label="Toggle menu"
        >
          {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-x-0 top-20 bg-background/95 backdrop-blur-lg border-b border-border shadow-xl z-40">
          <nav className="container-custom py-6">
            {/* Main navigation links */}
            {mobileNavLinks.length > 0 && (
              <div className="space-y-1 mb-6">
                {mobileNavLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={closeMobileMenu}
                    className="flex items-center gap-3 px-4 py-3 text-base font-medium text-foreground hover:bg-accent rounded-xl transition-colors"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            )}
            
            {/* User section */}
            <div className="space-y-3">
              {user && profile ? (
                <>
                  {/* User profile card */}
                  <div className="bg-accent/50 rounded-xl p-4 mb-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-12 w-12 border-2 border-border">
                        <AvatarImage src={profile.avatar_url || undefined} alt={profile.full_name} />
                        <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                          {getInitials(profile.full_name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-foreground truncate">{profile.full_name}</p>
                        <p className="text-sm text-muted-foreground">Inloggad som frilansare</p>
                      </div>
                    </div>
                  </div>
                  
                  {/* Action buttons */}
                  <button
                    onClick={() => {
                      handleDashboardClick();
                      closeMobileMenu();
                    }}
                    className="w-full flex items-center justify-center gap-2 h-12 px-6 text-sm font-medium bg-primary text-primary-foreground rounded-xl hover:opacity-90 transition-opacity"
                  >
                    Gå till dashboard
                  </button>
                </>
              ) : (
                <>
                  {/* CTA buttons for non-logged in users */}
                  <button
                    onClick={() => {
                      onOpenCustomerPortal?.();
                      closeMobileMenu();
                    }}
                    className="w-full flex items-center justify-center gap-2 h-12 px-6 text-sm font-medium border border-border text-foreground rounded-xl hover:bg-accent transition-colors"
                  >
                    <KeyRound className="w-4 h-4" />
                    Ange din kod
                  </button>
                  
                  <button 
                    onClick={() => {
                      onFreelancerSignup();
                      closeMobileMenu();
                    }}
                    className="w-full flex items-center justify-center h-12 px-6 text-sm font-medium border-2 border-foreground text-foreground rounded-xl hover:bg-foreground hover:text-background transition-colors"
                  >
                    Bli frilansare
                  </button>
                  
                  <Link
                    to="/frilansare/logga-in"
                    onClick={closeMobileMenu}
                    className="w-full flex items-center justify-center gap-2 h-12 px-6 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <LogIn className="w-4 h-4" />
                    Logga in som frilansare
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;
