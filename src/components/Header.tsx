import logo from "@/assets/logo.png";

interface HeaderProps {
  onRequestFreelancer: () => void;
}

const Header = ({ onRequestFreelancer }: HeaderProps) => {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
      <div className="container-custom flex items-center justify-between h-20">
        <a href="#" className="flex items-center gap-3">
          <img src={logo} alt="Frilanshem" className="h-10 w-10 object-contain" />
          <span className="text-xl font-semibold tracking-tight">Frilanshem</span>
        </a>
        
        <nav className="hidden md:flex items-center gap-8">
          <a href="#hur-det-fungerar" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            Hur det fungerar
          </a>
          <a href="#for-foretag" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            För företag
          </a>
          <a href="#for-frilansare" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            För frilansare
          </a>
          <a href="#faq" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            FAQ
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <a 
            href="#kontakt" 
            className="hidden sm:inline-flex text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            Kontakt
          </a>
          <button 
            onClick={onRequestFreelancer}
            className="inline-flex items-center justify-center h-10 px-5 text-sm font-medium bg-primary text-primary-foreground rounded-full hover:opacity-90 transition-opacity"
          >
            Hitta frilansare
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
