// Complete list of freelancer categories for the platform, organized by group
import { 
  Palette, 
  PenTool, 
  Camera, 
  Music, 
  Code, 
  Megaphone, 
  Briefcase, 
  Scale, 
  Users, 
  GraduationCap, 
  Headphones, 
  Hammer, 
  Calendar, 
  ShoppingCart,
  Gamepad2,
  type LucideIcon 
} from "lucide-react";

export interface FreelancerCategory {
  value: string;
  label: string;
  group: string;
}

export interface CategoryGroup {
  name: string;
  icon: LucideIcon;
  categories: FreelancerCategory[];
}

// Group icons mapping
export const groupIcons: Record<string, LucideIcon> = {
  "Design": Palette,
  "Text & Innehåll": PenTool,
  "Foto & Video": Camera,
  "Ljud & Musik": Music,
  "Utveckling & IT": Code,
  "Marknadsföring": Megaphone,
  "Affär & Konsulting": Briefcase,
  "Ekonomi & Juridik": Scale,
  "HR & Rekrytering": Users,
  "Utbildning & Coaching": GraduationCap,
  "Admin & Support": Headphones,
  "Hantverk & Bygg": Hammer,
  "Event & Produktion": Calendar,
  "E-handel": ShoppingCart,
  "Gaming": Gamepad2,
};

// Roles that require certification/education proof
export const certificationRequiredRoles: Record<string, string> = {
  "elektriker": "Kräver auktorisation från Elsäkerhetsverket.",
  "rormokare": "Kräver branschcertifiering, ofta Säker Vatten.",
  "svetsare": "Kräver svetscertifikat enligt ISO/EN-standard.",
  "platslagare": "Kräver branschcertifiering för många uppdrag.",
  "golvlaggare": "Kräver GVK eller BKR (våtrum).",
  "fastighetsskotare": "Kräver ibland el- eller driftbehörighet beroende på arbete.",
  "drone-pilot": "Kräver registrering och certifiering via Transportstyrelsen (A1/A2/A3).",
  "jurist": "Kräver juristexamen för juridiska uppdrag.",
  "bolagsjurist": "Kräver juristexamen.",
  "avtalsjurist": "Kräver juristexamen.",
  "redovisningskonsult": "Kräver certifiering via SRF eller FAR för många uppdrag (auktoriserad).",
  "loneadministrator": "Kräver ofta certifiering vid företagsuppdrag.",
  "arbetsmiljokonsult": "Kräver utbildning och ibland BAS-P / BAS-U.",
  "cybersecurity-specialist": "Kräver ofta formella säkerhetscertifieringar.",
  "penetrationstestare": "Kräver vanligtvis erkända säkerhetscertifieringar (t.ex. CEH, OSCP).",
};

// All categories with their groups
export const freelancerCategories: FreelancerCategory[] = [
  // Design
  { value: "grafisk-designer", label: "Grafisk designer", group: "Design" },
  { value: "visuell-designer", label: "Visuell designer", group: "Design" },
  { value: "brand-designer", label: "Brand designer", group: "Design" },
  { value: "logotypdesigner", label: "Logotypdesigner", group: "Design" },
  { value: "ui-designer", label: "UI-designer", group: "Design" },
  { value: "ux-designer", label: "UX-designer", group: "Design" },
  { value: "ui-ux-designer", label: "UI/UX-designer", group: "Design" },
  { value: "webbdesigner", label: "Webbdesigner", group: "Design" },
  { value: "produktdesigner", label: "Produktdesigner", group: "Design" },
  { value: "motion-designer", label: "Motion designer", group: "Design" },
  { value: "animator", label: "Animatör", group: "Design" },
  { value: "illustrator", label: "Illustratör", group: "Design" },
  { value: "digital-illustrator", label: "Digital illustratör", group: "Design" },
  { value: "konceptdesigner", label: "Konceptdesigner", group: "Design" },
  { value: "art-director", label: "Art director", group: "Design" },
  { value: "creative-director", label: "Creative director", group: "Design" },
  { value: "layoutdesigner", label: "Layoutdesigner", group: "Design" },
  { value: "trycksaksdesigner", label: "Trycksaksdesigner", group: "Design" },
  { value: "forpackningsdesigner", label: "Förpackningsdesigner", group: "Design" },
  { value: "typograf", label: "Typograf", group: "Design" },
  { value: "speldesigner", label: "Speldesigner", group: "Design" },
  { value: "level-designer", label: "Level designer", group: "Design" },
  { value: "3d-designer", label: "3D-designer", group: "Design" },
  { value: "3d-artist", label: "3D-artist", group: "Design" },
  { value: "cad-designer", label: "CAD-designer", group: "Design" },
  { value: "industridesigner", label: "Industridesigner", group: "Design" },

  // Copywriting & Text
  { value: "copywriter", label: "Copywriter", group: "Text & Innehåll" },
  { value: "seo-copywriter", label: "SEO-copywriter", group: "Text & Innehåll" },
  { value: "content-writer", label: "Content writer", group: "Text & Innehåll" },
  { value: "content-creator", label: "Content creator", group: "Text & Innehåll" },
  { value: "innehallsskapare", label: "Innehållsskapare", group: "Text & Innehåll" },
  { value: "teknisk-skribent", label: "Teknisk skribent", group: "Text & Innehåll" },
  { value: "manusforfattare", label: "Manusförfattare", group: "Text & Innehåll" },
  { value: "ghostwriter", label: "Ghostwriter", group: "Text & Innehåll" },
  { value: "bloggskribent", label: "Bloggskribent", group: "Text & Innehåll" },
  { value: "redaktor", label: "Redaktör", group: "Text & Innehåll" },
  { value: "korrektulasare", label: "Korrekturläsare", group: "Text & Innehåll" },
  { value: "sprakgranskare", label: "Språkgranskare", group: "Text & Innehåll" },
  { value: "oversattare", label: "Översättare", group: "Text & Innehåll" },
  { value: "transkriberare", label: "Transkriberare", group: "Text & Innehåll" },
  { value: "ux-writer", label: "UX-writer", group: "Text & Innehåll" },
  { value: "journalist", label: "Journalist", group: "Text & Innehåll" },
  { value: "storyteller", label: "Storyteller", group: "Text & Innehåll" },
  { value: "presskommunikator", label: "Presskommunikatör", group: "Text & Innehåll" },

  // Photo & Video
  { value: "fotograf", label: "Fotograf", group: "Foto & Video" },
  { value: "portrattfotograf", label: "Porträttfotograf", group: "Foto & Video" },
  { value: "produktfotograf", label: "Produktfotograf", group: "Foto & Video" },
  { value: "eventfotograf", label: "Eventfotograf", group: "Foto & Video" },
  { value: "videograf", label: "Videograf", group: "Foto & Video" },
  { value: "videoproducent", label: "Videoproducent", group: "Foto & Video" },
  { value: "videoredigerare", label: "Videoredigerare", group: "Foto & Video" },
  { value: "klippare", label: "Klippare", group: "Foto & Video" },
  { value: "motion-graphics-artist", label: "Motion graphics artist", group: "Foto & Video" },
  { value: "drone-pilot", label: "Drone-pilot", group: "Foto & Video" },
  { value: "filmare", label: "Filmare", group: "Foto & Video" },

  // Audio
  { value: "ljudtekniker", label: "Ljudtekniker", group: "Ljud & Musik" },
  { value: "podcastproducent", label: "Podcastproducent", group: "Ljud & Musik" },
  { value: "voice-over-artist", label: "Voice-over artist", group: "Ljud & Musik" },
  { value: "rostskadespelare", label: "Röstskådespelare", group: "Ljud & Musik" },
  { value: "sound-designer", label: "Sound designer", group: "Ljud & Musik" },
  { value: "musikproducent", label: "Musikproducent", group: "Ljud & Musik" },
  { value: "kompositor", label: "Kompositör", group: "Ljud & Musik" },

  // Development
  { value: "frontend-utvecklare", label: "Frontend-utvecklare", group: "Utveckling & IT" },
  { value: "backend-utvecklare", label: "Backend-utvecklare", group: "Utveckling & IT" },
  { value: "fullstack-utvecklare", label: "Fullstack-utvecklare", group: "Utveckling & IT" },
  { value: "webbutvecklare", label: "Webbutvecklare", group: "Utveckling & IT" },
  { value: "apputvecklare", label: "Apputvecklare", group: "Utveckling & IT" },
  { value: "ios-utvecklare", label: "iOS-utvecklare", group: "Utveckling & IT" },
  { value: "android-utvecklare", label: "Android-utvecklare", group: "Utveckling & IT" },
  { value: "systemutvecklare", label: "Systemutvecklare", group: "Utveckling & IT" },
  { value: "spelutvecklare", label: "Spelutvecklare", group: "Utveckling & IT" },
  { value: "api-utvecklare", label: "API-utvecklare", group: "Utveckling & IT" },
  { value: "devops-konsult", label: "DevOps-konsult", group: "Utveckling & IT" },
  { value: "cloud-arkitekt", label: "Cloud-arkitekt", group: "Utveckling & IT" },
  { value: "it-konsult", label: "IT-konsult", group: "Utveckling & IT" },
  { value: "it-supporttekniker", label: "IT-supporttekniker", group: "Utveckling & IT" },
  { value: "systemadministrator", label: "Systemadministratör", group: "Utveckling & IT" },
  { value: "natverkstekniker", label: "Nätverkstekniker", group: "Utveckling & IT" },
  { value: "testare-qa", label: "Testare / QA", group: "Utveckling & IT" },
  { value: "testautomatiserare", label: "Testautomatiserare", group: "Utveckling & IT" },
  { value: "dataanalytiker", label: "Dataanalytiker", group: "Utveckling & IT" },
  { value: "data-scientist", label: "Data scientist", group: "Utveckling & IT" },
  { value: "bi-utvecklare", label: "BI-utvecklare", group: "Utveckling & IT" },
  { value: "ai-utvecklare", label: "AI-utvecklare", group: "Utveckling & IT" },
  { value: "machine-learning-engineer", label: "Machine learning engineer", group: "Utveckling & IT" },
  { value: "prompt-engineer", label: "Prompt engineer", group: "Utveckling & IT" },
  { value: "cybersecurity-specialist", label: "Cybersecurity-specialist", group: "Utveckling & IT" },
  { value: "penetrationstestare", label: "Penetrationstestare", group: "Utveckling & IT" },
  { value: "blockchain-utvecklare", label: "Blockchain-utvecklare", group: "Utveckling & IT" },
  { value: "web3-konsult", label: "Web3-konsult", group: "Utveckling & IT" },
  { value: "no-code-utvecklare", label: "No-code-utvecklare", group: "Utveckling & IT" },
  { value: "webflow-utvecklare", label: "Webflow-utvecklare", group: "Utveckling & IT" },

  // Marketing
  { value: "digital-marknadsfoare", label: "Digital marknadsförare", group: "Marknadsföring" },
  { value: "marknadsforigskonsult", label: "Marknadsföringskonsult", group: "Marknadsföring" },
  { value: "growth-hacker", label: "Growth hacker", group: "Marknadsföring" },
  { value: "seo-specialist", label: "SEO-specialist", group: "Marknadsföring" },
  { value: "sem-specialist", label: "SEM-specialist", group: "Marknadsföring" },
  { value: "ppc-specialist", label: "PPC-specialist", group: "Marknadsföring" },
  { value: "google-ads-specialist", label: "Google Ads-specialist", group: "Marknadsföring" },
  { value: "meta-ads-specialist", label: "Meta Ads-specialist", group: "Marknadsföring" },
  { value: "social-media-manager", label: "Social media manager", group: "Marknadsföring" },
  { value: "social-media-strategist", label: "Social media strategist", group: "Marknadsföring" },
  { value: "community-manager", label: "Community manager", group: "Marknadsföring" },
  { value: "influencer-manager", label: "Influencer manager", group: "Marknadsföring" },
  { value: "performance-marketer", label: "Performance marketer", group: "Marknadsföring" },
  { value: "crm-konsult", label: "CRM-konsult", group: "Marknadsföring" },
  { value: "marketing-automation-specialist", label: "Marketing automation-specialist", group: "Marknadsföring" },
  { value: "email-marketing-specialist", label: "E-mail marketing-specialist", group: "Marknadsföring" },
  { value: "content-strategist", label: "Content strategist", group: "Marknadsföring" },
  { value: "pr-konsult", label: "PR-konsult", group: "Marknadsföring" },
  { value: "kommunikationskonsult", label: "Kommunikationskonsult", group: "Marknadsföring" },
  { value: "varumarkesstrateg", label: "Varumärkesstrateg", group: "Marknadsföring" },
  { value: "tiktok-ads-specialist", label: "TikTok Ads-specialist", group: "Marknadsföring" },
  { value: "youtube-strateg", label: "YouTube-strateg", group: "Marknadsföring" },
  { value: "youtube-redigerare", label: "YouTube-redigerare", group: "Marknadsföring" },
  { value: "podcast-redaktor", label: "Podcast-redaktör", group: "Marknadsföring" },

  // Business & Consulting
  { value: "affarskonsult", label: "Affärskonsult", group: "Affär & Konsulting" },
  { value: "managementkonsult", label: "Managementkonsult", group: "Affär & Konsulting" },
  { value: "projektledare", label: "Projektledare", group: "Affär & Konsulting" },
  { value: "programledare", label: "Programledare", group: "Affär & Konsulting" },
  { value: "product-owner", label: "Produktägare (Product Owner)", group: "Affär & Konsulting" },
  { value: "scrum-master", label: "Scrum master", group: "Affär & Konsulting" },
  { value: "agil-coach", label: "Agil coach", group: "Affär & Konsulting" },
  { value: "processutvecklare", label: "Processutvecklare", group: "Affär & Konsulting" },
  { value: "verksamhetsutvecklare", label: "Verksamhetsutvecklare", group: "Affär & Konsulting" },
  { value: "affarsanalytiker", label: "Affärsanalytiker", group: "Affär & Konsulting" },

  // Finance & Legal
  { value: "controller", label: "Controller", group: "Ekonomi & Juridik" },
  { value: "ekonomikonsult", label: "Ekonomikonsult", group: "Ekonomi & Juridik" },
  { value: "redovisningskonsult", label: "Redovisningskonsult", group: "Ekonomi & Juridik" },
  { value: "bokforare", label: "Bokförare", group: "Ekonomi & Juridik" },
  { value: "loneadministrator", label: "Löneadministratör", group: "Ekonomi & Juridik" },
  { value: "cfo-konsult", label: "CFO-konsult", group: "Ekonomi & Juridik" },
  { value: "finansiell-radgivare", label: "Finansiell rådgivare", group: "Ekonomi & Juridik" },
  { value: "jurist", label: "Jurist", group: "Ekonomi & Juridik" },
  { value: "bolagsjurist", label: "Bolagsjurist", group: "Ekonomi & Juridik" },
  { value: "avtalsjurist", label: "Avtalsjurist", group: "Ekonomi & Juridik" },
  { value: "compliance-konsult", label: "Compliance-konsult", group: "Ekonomi & Juridik" },

  // HR & Recruitment
  { value: "hr-konsult", label: "HR-konsult", group: "HR & Rekrytering" },
  { value: "hr-business-partner", label: "HR Business Partner", group: "HR & Rekrytering" },
  { value: "rekryterare", label: "Rekryterare", group: "HR & Rekrytering" },
  { value: "talent-acquisition-consultant", label: "Talent acquisition consultant", group: "HR & Rekrytering" },
  { value: "headhunter", label: "Headhunter", group: "HR & Rekrytering" },
  { value: "arbetsmiljokonsult", label: "Arbetsmiljökonsult", group: "HR & Rekrytering" },
  { value: "organisationskonsult", label: "Organisationskonsult", group: "HR & Rekrytering" },

  // Coaching & Education
  { value: "online-coach", label: "Online-coach", group: "Utbildning & Coaching" },
  { value: "livscoach", label: "Livscoach", group: "Utbildning & Coaching" },
  { value: "karriarcoach", label: "Karriärcoach", group: "Utbildning & Coaching" },
  { value: "affarscoach", label: "Affärscoach", group: "Utbildning & Coaching" },
  { value: "ledarskapscoach", label: "Ledarskapscoach", group: "Utbildning & Coaching" },
  { value: "mentor", label: "Mentor", group: "Utbildning & Coaching" },
  { value: "forelasare", label: "Föreläsare", group: "Utbildning & Coaching" },
  { value: "kursledare", label: "Kursledare", group: "Utbildning & Coaching" },
  { value: "workshopledare", label: "Workshopledare", group: "Utbildning & Coaching" },
  { value: "privatlarare", label: "Privatlärare", group: "Utbildning & Coaching" },
  { value: "spraklarare", label: "Språklärare", group: "Utbildning & Coaching" },
  { value: "musiklarare", label: "Musiklärare", group: "Utbildning & Coaching" },
  { value: "programmeringslarare", label: "Programmeringslärare", group: "Utbildning & Coaching" },

  // Admin & Support
  { value: "virtuell-assistent", label: "Virtuell assistent", group: "Admin & Support" },
  { value: "administrator", label: "Administratör", group: "Admin & Support" },
  { value: "kundsupportagent", label: "Kundsupportagent", group: "Admin & Support" },
  { value: "customer-success-manager", label: "Customer success manager", group: "Admin & Support" },
  { value: "kundtjanstmedarbetare", label: "Kundtjänstmedarbetare", group: "Admin & Support" },
  { value: "supporttekniker", label: "Supporttekniker", group: "Admin & Support" },
  { value: "crm-administrator", label: "CRM-administratör", group: "Admin & Support" },
  { value: "data-entry-specialist", label: "Data entry-specialist", group: "Admin & Support" },
  { value: "office-manager", label: "Office manager (konsult)", group: "Admin & Support" },

  // Trades & Craft
  { value: "snickare", label: "Snickare", group: "Hantverk & Bygg" },
  { value: "malare", label: "Målare", group: "Hantverk & Bygg" },
  { value: "elektriker", label: "Elektriker", group: "Hantverk & Bygg" },
  { value: "rormokare", label: "Rörmokare", group: "Hantverk & Bygg" },
  { value: "svetsare", label: "Svetsare", group: "Hantverk & Bygg" },
  { value: "montor", label: "Montör", group: "Hantverk & Bygg" },
  { value: "mekaniker", label: "Mekaniker", group: "Hantverk & Bygg" },
  { value: "platslagare", label: "Plåtslagare", group: "Hantverk & Bygg" },
  { value: "golvlaggare", label: "Golvläggare", group: "Hantverk & Bygg" },
  { value: "inredare", label: "Inredare", group: "Hantverk & Bygg" },
  { value: "homestylist", label: "Homestylist", group: "Hantverk & Bygg" },
  { value: "mobelmontor", label: "Möbelmontör", group: "Hantverk & Bygg" },
  { value: "fastighetsskotare", label: "Fastighetsskötare", group: "Hantverk & Bygg" },
  { value: "tradgardsdesigner", label: "Trädgårdsdesigner", group: "Hantverk & Bygg" },
  { value: "tradgardsarbetare", label: "Trädgårdsarbetare", group: "Hantverk & Bygg" },

  // Events & Production
  { value: "eventkoordinator", label: "Eventkoordinator", group: "Event & Produktion" },
  { value: "eventproducent", label: "Eventproducent", group: "Event & Produktion" },
  { value: "projektassistent", label: "Projektassistent", group: "Event & Produktion" },
  { value: "produktionsledare", label: "Produktionsledare", group: "Event & Produktion" },
  { value: "logistikkoordinator", label: "Logistikkoordinator", group: "Event & Produktion" },
  { value: "moderator", label: "Moderator", group: "Event & Produktion" },
  { value: "konferencier", label: "Konferencier", group: "Event & Produktion" },
  { value: "content-moderator", label: "Content moderator", group: "Event & Produktion" },

  // E-commerce & Platforms
  { value: "shopify-expert", label: "Shopify-expert", group: "E-handel" },
  { value: "woocommerce-specialist", label: "WooCommerce-specialist", group: "E-handel" },
  { value: "amazon-konsult", label: "Amazon-konsult", group: "E-handel" },
  { value: "etsy-expert", label: "Etsy-expert", group: "E-handel" },

  // Gaming
  { value: "speltestare", label: "Speltestare", group: "Gaming" },
  { value: "esport-coach", label: "E-sport coach", group: "Gaming" },
];

// Group order for display
export const groupOrder = [
  "Design",
  "Text & Innehåll",
  "Foto & Video",
  "Ljud & Musik",
  "Utveckling & IT",
  "Marknadsföring",
  "Affär & Konsulting",
  "Ekonomi & Juridik",
  "HR & Rekrytering",
  "Utbildning & Coaching",
  "Admin & Support",
  "Hantverk & Bygg",
  "Event & Produktion",
  "E-handel",
  "Gaming",
];

// Get categories grouped with icons
export const getGroupedCategories = (): CategoryGroup[] => {
  return groupOrder.map(groupName => ({
    name: groupName,
    icon: groupIcons[groupName],
    categories: freelancerCategories.filter(cat => cat.group === groupName),
  }));
};

// Get category label by value
export const getCategoryLabel = (value: string): string => {
  const category = freelancerCategories.find(c => c.value === value);
  return category?.label || value;
};

// Check if a category requires certification
export const requiresCertification = (categoryValue: string): string | null => {
  return certificationRequiredRoles[categoryValue] || null;
};
