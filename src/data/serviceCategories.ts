import {
  Hammer,
  Sparkles,
  Truck,
  TreePine,
  Wrench,
  Zap,
  Monitor,
  Globe,
  Camera,
  Megaphone,
  PenTool,
  Calculator,
  Scale,
  Headphones,
  PartyPopper,
  type LucideIcon,
} from "lucide-react";

export interface ServiceSubcategory {
  value: string;
  label: string;
}

export interface ServiceCategory {
  id: string;
  label: string;
  icon: LucideIcon;
  subcategories: ServiceSubcategory[];
}

export const serviceCategories: ServiceCategory[] = [
  {
    id: "bygg-renovering",
    label: "Bygg & Renovering",
    icon: Hammer,
    subcategories: [
      { value: "snickare", label: "Snickare" },
      { value: "maleri", label: "Måleri" },
      { value: "kakling-badrum", label: "Kakling & badrum" },
      { value: "golvlaggning", label: "Golvläggning" },
      { value: "takjobb", label: "Takjobb" },
      { value: "fasadjobb", label: "Fasadjobb" },
      { value: "rivning", label: "Rivning" },
      { value: "plat-byggdetaljer", label: "Plåt & byggdetaljer" },
      { value: "byggprojekt-renovering", label: "Byggprojekt / renovering" },
    ],
  },
  {
    id: "stadning",
    label: "Städning",
    icon: Sparkles,
    subcategories: [
      { value: "hemstad", label: "Hemstäd" },
      { value: "flyttstad", label: "Flyttstäd" },
      { value: "storstad", label: "Storstäd" },
      { value: "kontorsstad", label: "Kontorsstäd" },
      { value: "fonsterputs", label: "Fönsterputs" },
      { value: "byggstad", label: "Byggstäd" },
      { value: "mattvatt-mobelvatt", label: "Mattvätt / möbeltvätt" },
    ],
  },
  {
    id: "flytt-transport",
    label: "Flytt & Transport",
    icon: Truck,
    subcategories: [
      { value: "flytthjalp", label: "Flytthjälp" },
      { value: "barhjalp", label: "Bärhjälp" },
      { value: "packhjalp", label: "Packhjälp" },
      { value: "mobeltransport", label: "Möbeltransport" },
      { value: "bud-leverans", label: "Bud / leverans" },
      { value: "bortforsling", label: "Bortforsling" },
      { value: "atervinning-slanga", label: "Återvinning / slänga saker" },
    ],
  },
  {
    id: "tradgard-utejobb",
    label: "Trädgård & Utejobb",
    icon: TreePine,
    subcategories: [
      { value: "grasklippning", label: "Gräsklippning" },
      { value: "hackklippning", label: "Häckklippning" },
      { value: "tradfallning", label: "Trädfällning" },
      { value: "tradgardsfix", label: "Trädgårdsfix" },
      { value: "stenlaggning", label: "Stenläggning" },
      { value: "snorojning", label: "Snöröjning" },
      { value: "altan-utebygge", label: "Altan & utebygge" },
    ],
  },
  {
    id: "hemfix-montering",
    label: "Hemfix & Montering",
    icon: Wrench,
    subcategories: [
      { value: "mobelmontering-ikea", label: "Möbelmontering (IKEA)" },
      { value: "tv-vaggfaste", label: "Sätta upp TV / väggfäste" },
      { value: "hyllor-tavlor", label: "Sätta upp hyllor & tavlor" },
      { value: "gardiner-persienner", label: "Gardiner & persienner" },
      { value: "smafix-hemma", label: "Småfix hemma" },
      { value: "dorrar-las", label: "Dörrar & lås" },
      { value: "reparationer-hemmet", label: "Reparationer i hemmet" },
    ],
  },
  {
    id: "el-teknikhjalp",
    label: "El & Teknikhjälp",
    icon: Zap,
    subcategories: [
      { value: "installera-lampor", label: "Installera lampor" },
      { value: "eluttag-strombrytare", label: "Eluttag / strömbrytare" },
      { value: "felsokning-el", label: "Felsökning el" },
      { value: "montera-vitvaror", label: "Montera vitvaror" },
      { value: "larm-kamera", label: "Larm & kamera" },
      { value: "smart-hem", label: "Smart hem (Google Home, Alexa osv)" },
    ],
  },
  {
    id: "it-datorhjalp",
    label: "IT & Datorhjälp",
    icon: Monitor,
    subcategories: [
      { value: "it-support-hemma", label: "IT-support hemma" },
      { value: "fixa-dator-mobil", label: "Fixa dator / mobil" },
      { value: "installera-program", label: "Installera program" },
      { value: "wifi-natverk", label: "Wifi & nätverk" },
      { value: "rensa-virus", label: "Rensa virus / felsökning" },
      { value: "backup-lagring", label: "Backup & lagring" },
    ],
  },
  {
    id: "hemsida-webb",
    label: "Hemsida & Webb",
    icon: Globe,
    subcategories: [
      { value: "skapa-hemsida", label: "Skapa hemsida" },
      { value: "wordpress-hjalp", label: "WordPress-hjälp" },
      { value: "shopify-webshop", label: "Shopify / webshop" },
      { value: "webbutveckling", label: "Webbutveckling" },
      { value: "webdesign", label: "Webdesign" },
      { value: "fixa-buggar", label: "Fixa buggar / uppdateringar" },
      { value: "kopple-doman-epost", label: "Koppla domän & e-post" },
    ],
  },
  {
    id: "design-foto-video",
    label: "Design & Foto/Video",
    icon: Camera,
    subcategories: [
      { value: "logga-grafisk-design", label: "Logga & grafisk design" },
      { value: "design-sociala-medier", label: "Design för sociala medier" },
      { value: "fotojobb", label: "Fotojobb" },
      { value: "videoinspelning", label: "Videoinspelning" },
      { value: "videoredigering", label: "Videoredigering" },
      { value: "produktbilder", label: "Produktbilder" },
      { value: "presentationer", label: "Presentationer (PowerPoint)" },
    ],
  },
  {
    id: "marknadsforing-sociala-medier",
    label: "Marknadsföring & Sociala medier",
    icon: Megaphone,
    subcategories: [
      { value: "instagram-tiktok", label: "Instagram / TikTok hjälp" },
      { value: "skapa-annonser", label: "Skapa annonser (Meta/Google)" },
      { value: "seo-synas-google", label: "SEO (synas på Google)" },
      { value: "content-strategi", label: "Content & strategi" },
      { value: "epostmarknadsforing", label: "E-postmarknadsföring" },
      { value: "branding-varumarke", label: "Branding / varumärke" },
      { value: "skapa-kampanjer", label: "Skapa kampanjer" },
    ],
  },
  {
    id: "text-innehall",
    label: "Text & Innehåll",
    icon: PenTool,
    subcategories: [
      { value: "texter-hemsida", label: "Texter till hemsida" },
      { value: "copywriting", label: "Copywriting" },
      { value: "blogginlagg", label: "Blogginlägg" },
      { value: "produkttexter", label: "Produkttexter" },
      { value: "korrekturlasning", label: "Korrekturläsning" },
      { value: "oversattning", label: "Översättning" },
      { value: "cv-personligt-brev", label: "CV & personligt brev" },
    ],
  },
  {
    id: "ekonomi-administration",
    label: "Ekonomi & Administration",
    icon: Calculator,
    subcategories: [
      { value: "bokforing", label: "Bokföring" },
      { value: "redovisning", label: "Redovisning" },
      { value: "fakturor-kvitton", label: "Fakturor & kvitton" },
      { value: "lon-personal", label: "Lön & personal" },
      { value: "budget-ekonomi", label: "Budget & ekonomi" },
      { value: "administrativ-hjalp", label: "Administrativ hjälp" },
      { value: "virtuell-assistent", label: "Virtuell assistent" },
    ],
  },
  {
    id: "juridik-avtal",
    label: "Juridik & Avtal",
    icon: Scale,
    subcategories: [
      { value: "skriva-avtal", label: "Skriva avtal" },
      { value: "granska-avtal", label: "Granska avtal" },
      { value: "gdpr-hjalp", label: "GDPR-hjälp" },
      { value: "foretagsjuridik", label: "Företagsjuridik" },
      { value: "arbetsratt", label: "Arbetsrätt" },
      { value: "tvister-radgivning", label: "Tvister / rådgivning" },
    ],
  },
  {
    id: "kundservice-salj",
    label: "Kundservice & Sälj",
    icon: Headphones,
    subcategories: [
      { value: "kundtjanst", label: "Kundtjänst" },
      { value: "support-mail-chatt", label: "Support (mail/chatt)" },
      { value: "telefonsupport", label: "Telefonsupport" },
      { value: "motesbokning", label: "Mötesbokning" },
      { value: "saljhjalp", label: "Säljhjälp" },
      { value: "crm-hantering", label: "CRM-hantering" },
    ],
  },
  {
    id: "event-catering",
    label: "Event & Catering",
    icon: PartyPopper,
    subcategories: [
      { value: "eventplanering", label: "Eventplanering" },
      { value: "dj-musik", label: "DJ / musik" },
      { value: "bartender", label: "Bartender" },
      { value: "catering", label: "Catering" },
      { value: "foto-video-event", label: "Foto/video för event" },
      { value: "ljud-ljus", label: "Ljud & ljus" },
      { value: "dekoration-styling", label: "Dekoration & styling" },
    ],
  },
];

// Get label for a subcategory value
export const getServiceCategoryLabel = (value: string): string => {
  if (!value) return "";
  for (const cat of serviceCategories) {
    const sub = cat.subcategories.find((s) => s.value === value);
    if (sub) return sub.label;
  }
  // Could be a custom "Annat" value
  return value;
};

// Get main category label for a subcategory value
export const getServiceMainCategoryLabel = (value: string): string => {
  if (!value) return "";
  for (const cat of serviceCategories) {
    if (cat.subcategories.some((s) => s.value === value)) return cat.label;
  }
  return "";
};
