import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X, LogIn, User } from "lucide-react";
import logo from "@/assets/logo-small.png";
import { useAuth } from "@/hooks/useAuth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface HeaderProps {
  onRequestFreelancer: () => void;
  onFreelancerSignup: () => void;
}

const Header = ({ onRequestFreelancer, onFreelancerSignup }: HeaderProps) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user, profile } = useAuth();

  const navLinks = [
    { href: "/#hur-det-fungerar", label: "Hur det fungerar" },
    { href: "/#for-foretag", label: "För företag" },
    { href: "/#for-frilansare", label: "För frilansare" },
    { href: "/#faq", label: "FAQ" },
  ];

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

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-transparent backdrop-blur-md">
      <div className="container-custom flex items-center justify-between h-20">
        <a href="#" className="flex items-center gap-3">
          <img src={logo} alt="Frilanshem" className="h-10 w-10 object-contain" width={40} height={40} loading="eager" />
          <span className="text-xl font-semibold tracking-tight text-white">Frilanshem</span>
        </a>
        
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

        <div className="hidden md:flex items-center gap-4">
          <a 
            href="/#kontakt" 
            className="text-sm font-medium text-white/80 hover:text-white transition-colors"
          >
            Kontakt
          </a>
          {user && profile ? (
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 text-sm font-medium text-white/80 hover:text-white transition-colors"
            >
              <Avatar className="h-8 w-8 border border-white/20">
                <AvatarImage src={profile.avatar_url || undefined} alt={profile.full_name} />
                <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                  {getInitials(profile.full_name)}
                </AvatarFallback>
              </Avatar>
              <span className="max-w-[120px] truncate">{profile.full_name}</span>
            </Link>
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
            className="inline-flex items-center justify-center h-10 px-5 text-sm font-medium bg-primary text-primary-foreground rounded-full hover:opacity-90 transition-opacity"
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
        <div className="md:hidden bg-background border-b border-border">
          <nav className="container-custom py-4 flex flex-col gap-4">
            {mobileNavLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={closeMobileMenu}
                className="text-base font-medium text-muted-foreground hover:text-foreground transition-colors py-2"
              >
                {link.label}
              </a>
            ))}
            <a 
              href="/#kontakt" 
              onClick={closeMobileMenu}
              className="text-base font-medium text-muted-foreground hover:text-foreground transition-colors py-2"
            >
              Kontakt
            </a>
            <div className="flex flex-col gap-3 pt-4 border-t border-border">
              <button 
                onClick={() => {
                  onRequestFreelancer();
                  closeMobileMenu();
                }}
                className="inline-flex items-center justify-center h-12 px-6 text-sm font-medium bg-primary text-primary-foreground rounded-full hover:opacity-90 transition-opacity"
              >
                Hitta frilansare
              </button>
              {user && profile ? (
                <Link
                  to="/dashboard"
                  onClick={closeMobileMenu}
                  className="inline-flex items-center justify-center gap-3 h-12 px-6 text-sm font-medium text-foreground bg-muted rounded-full"
                >
                  <Avatar className="h-7 w-7">
                    <AvatarImage src={profile.avatar_url || undefined} alt={profile.full_name} />
                    <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                      {getInitials(profile.full_name)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="truncate">{profile.full_name}</span>
                </Link>
              ) : (
                <>
                  <button 
                    onClick={() => {
                      onFreelancerSignup();
                      closeMobileMenu();
                    }}
                    className="inline-flex items-center justify-center h-12 px-6 text-sm font-medium border-2 border-primary rounded-full hover:bg-primary hover:text-primary-foreground transition-colors"
                  >
                    Bli frilansare
                  </button>
                  <Link
                    to="/frilansare/logga-in"
                    onClick={closeMobileMenu}
                    className="inline-flex items-center justify-center gap-2 h-12 px-6 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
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
