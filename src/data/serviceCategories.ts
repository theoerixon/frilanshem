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
  emoji?: string;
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
      { value: "snickare", label: "Snickare", emoji: "🪚" },
      { value: "maleri", label: "Måleri", emoji: "🎨" },
      { value: "kakling-badrum", label: "Kakling & badrum", emoji: "🚿" },
      { value: "golvlaggning", label: "Golvläggning", emoji: "🪵" },
      { value: "takjobb", label: "Takjobb", emoji: "🏠" },
      { value: "fasadjobb", label: "Fasadjobb", emoji: "🧱" },
      { value: "rivning", label: "Rivning", emoji: "💥" },
      { value: "plat-byggdetaljer", label: "Plåt & byggdetaljer", emoji: "🔩" },
      { value: "byggprojekt-renovering", label: "Byggprojekt / renovering", emoji: "🏗️" },
    ],
  },
  {
    id: "stadning",
    label: "Städning",
    icon: Sparkles,
    subcategories: [
      { value: "hemstad", label: "Hemstäd", emoji: "🧹" },
      { value: "flyttstad", label: "Flyttstäd", emoji: "📦" },
      { value: "storstad", label: "Storstäd", emoji: "✨" },
      { value: "kontorsstad", label: "Kontorsstäd", emoji: "🏢" },
      { value: "fonsterputs", label: "Fönsterputs", emoji: "🪟" },
      { value: "byggstad", label: "Byggstäd", emoji: "🏗️" },
      { value: "mattvatt-mobelvatt", label: "Mattvätt / möbeltvätt", emoji: "🧽" },
    ],
  },
  {
    id: "flytt-transport",
    label: "Flytt & Transport",
    icon: Truck,
    subcategories: [
      { value: "flytthjalp", label: "Flytthjälp", emoji: "🚚" },
      { value: "barhjalp", label: "Bärhjälp", emoji: "💪" },
      { value: "packhjalp", label: "Packhjälp", emoji: "📦" },
      { value: "mobeltransport", label: "Möbeltransport", emoji: "🛋️" },
      { value: "bud-leverans", label: "Bud / leverans", emoji: "🏍️" },
      { value: "bortforsling", label: "Bortforsling", emoji: "🗑️" },
      { value: "atervinning-slanga", label: "Återvinning / slänga saker", emoji: "♻️" },
    ],
  },
  {
    id: "tradgard-utejobb",
    label: "Trädgård & Utejobb",
    icon: TreePine,
    subcategories: [
      { value: "grasklippning", label: "Gräsklippning", emoji: "🌿" },
      { value: "hackklippning", label: "Häckklippning", emoji: "✂️" },
      { value: "tradfallning", label: "Trädfällning", emoji: "🪓" },
      { value: "tradgardsfix", label: "Trädgårdsfix", emoji: "🌻" },
      { value: "stenlaggning", label: "Stenläggning", emoji: "🪨" },
      { value: "snorojning", label: "Snöröjning", emoji: "❄️" },
      { value: "altan-utebygge", label: "Altan & utebygge", emoji: "🪜" },
    ],
  },
  {
    id: "hemfix-montering",
    label: "Hemfix & Montering",
    icon: Wrench,
    subcategories: [
      { value: "mobelmontering-ikea", label: "Möbelmontering (IKEA)", emoji: "🪑" },
      { value: "tv-vaggfaste", label: "Sätta upp TV / väggfäste", emoji: "📺" },
      { value: "hyllor-tavlor", label: "Sätta upp hyllor & tavlor", emoji: "🖼️" },
      { value: "gardiner-persienner", label: "Gardiner & persienner", emoji: "🪟" },
      { value: "smafix-hemma", label: "Småfix hemma", emoji: "🔧" },
      { value: "dorrar-las", label: "Dörrar & lås", emoji: "🚪" },
      { value: "reparationer-hemmet", label: "Reparationer i hemmet", emoji: "🏠" },
    ],
  },
  {
    id: "el-teknikhjalp",
    label: "El & Teknikhjälp",
    icon: Zap,
    subcategories: [
      { value: "installera-lampor", label: "Installera lampor", emoji: "💡" },
      { value: "eluttag-strombrytare", label: "Eluttag / strömbrytare", emoji: "🔌" },
      { value: "felsokning-el", label: "Felsökning el", emoji: "⚡" },
      { value: "montera-vitvaror", label: "Montera vitvaror", emoji: "🧊" },
      { value: "larm-kamera", label: "Larm & kamera", emoji: "📹" },
      { value: "smart-hem", label: "Smart hem (Google Home, Alexa osv)", emoji: "🏡" },
    ],
  },
  {
    id: "it-datorhjalp",
    label: "IT & Datorhjälp",
    icon: Monitor,
    subcategories: [
      { value: "it-support-hemma", label: "IT-support hemma", emoji: "🖥️" },
      { value: "fixa-dator-mobil", label: "Fixa dator / mobil", emoji: "💻" },
      { value: "installera-program", label: "Installera program", emoji: "📀" },
      { value: "wifi-natverk", label: "Wifi & nätverk", emoji: "📶" },
      { value: "rensa-virus", label: "Rensa virus / felsökning", emoji: "🛡️" },
      { value: "backup-lagring", label: "Backup & lagring", emoji: "💾" },
    ],
  },
  {
    id: "hemsida-webb",
    label: "Hemsida & Webb",
    icon: Globe,
    subcategories: [
      { value: "skapa-hemsida", label: "Skapa hemsida", emoji: "🌐" },
      { value: "wordpress-hjalp", label: "WordPress-hjälp", emoji: "📝" },
      { value: "shopify-webshop", label: "Shopify / webshop", emoji: "🛒" },
      { value: "webbutveckling", label: "Webbutveckling", emoji: "👨‍💻" },
      { value: "webdesign", label: "Webdesign", emoji: "🎨" },
      { value: "fixa-buggar", label: "Fixa buggar / uppdateringar", emoji: "🐛" },
      { value: "kopple-doman-epost", label: "Koppla domän & e-post", emoji: "📧" },
    ],
  },
  {
    id: "design-foto-video",
    label: "Design & Foto/Video",
    icon: Camera,
    subcategories: [
      { value: "logga-grafisk-design", label: "Logga & grafisk design", emoji: "✏️" },
      { value: "design-sociala-medier", label: "Design för sociala medier", emoji: "📱" },
      { value: "fotojobb", label: "Fotojobb", emoji: "📸" },
      { value: "videoinspelning", label: "Videoinspelning", emoji: "🎬" },
      { value: "videoredigering", label: "Videoredigering", emoji: "🎞️" },
      { value: "produktbilder", label: "Produktbilder", emoji: "🖼️" },
      { value: "presentationer", label: "Presentationer (PowerPoint)", emoji: "📊" },
    ],
  },
  {
    id: "marknadsforing-sociala-medier",
    label: "Marknadsföring & Sociala medier",
    icon: Megaphone,
    subcategories: [
      { value: "instagram-tiktok", label: "Instagram / TikTok hjälp", emoji: "📲" },
      { value: "skapa-annonser", label: "Skapa annonser (Meta/Google)", emoji: "📣" },
      { value: "seo-synas-google", label: "SEO (synas på Google)", emoji: "🔍" },
      { value: "content-strategi", label: "Content & strategi", emoji: "📋" },
      { value: "epostmarknadsforing", label: "E-postmarknadsföring", emoji: "✉️" },
      { value: "branding-varumarke", label: "Branding / varumärke", emoji: "🏷️" },
      { value: "skapa-kampanjer", label: "Skapa kampanjer", emoji: "🎯" },
    ],
  },
  {
    id: "text-innehall",
    label: "Text & Innehåll",
    icon: PenTool,
    subcategories: [
      { value: "texter-hemsida", label: "Texter till hemsida", emoji: "📄" },
      { value: "copywriting", label: "Copywriting", emoji: "✍️" },
      { value: "blogginlagg", label: "Blogginlägg", emoji: "📰" },
      { value: "produkttexter", label: "Produkttexter", emoji: "🏷️" },
      { value: "korrekturlasning", label: "Korrekturläsning", emoji: "🔎" },
      { value: "oversattning", label: "Översättning", emoji: "🌍" },
      { value: "cv-personligt-brev", label: "CV & personligt brev", emoji: "📝" },
    ],
  },
  {
    id: "ekonomi-administration",
    label: "Ekonomi & Administration",
    icon: Calculator,
    subcategories: [
      { value: "bokforing", label: "Bokföring", emoji: "📒" },
      { value: "redovisning", label: "Redovisning", emoji: "📊" },
      { value: "fakturor-kvitton", label: "Fakturor & kvitton", emoji: "🧾" },
      { value: "lon-personal", label: "Lön & personal", emoji: "💰" },
      { value: "budget-ekonomi", label: "Budget & ekonomi", emoji: "💹" },
      { value: "administrativ-hjalp", label: "Administrativ hjälp", emoji: "📁" },
      { value: "virtuell-assistent", label: "Virtuell assistent", emoji: "🤖" },
    ],
  },
  {
    id: "juridik-avtal",
    label: "Juridik & Avtal",
    icon: Scale,
    subcategories: [
      { value: "skriva-avtal", label: "Skriva avtal", emoji: "📜" },
      { value: "granska-avtal", label: "Granska avtal", emoji: "🔍" },
      { value: "gdpr-hjalp", label: "GDPR-hjälp", emoji: "🔒" },
      { value: "foretagsjuridik", label: "Företagsjuridik", emoji: "🏛️" },
      { value: "arbetsratt", label: "Arbetsrätt", emoji: "⚖️" },
      { value: "tvister-radgivning", label: "Tvister / rådgivning", emoji: "🗣️" },
    ],
  },
  {
    id: "kundservice-salj",
    label: "Kundservice & Sälj",
    icon: Headphones,
    subcategories: [
      { value: "kundtjanst", label: "Kundtjänst", emoji: "🎧" },
      { value: "support-mail-chatt", label: "Support (mail/chatt)", emoji: "💬" },
      { value: "telefonsupport", label: "Telefonsupport", emoji: "📞" },
      { value: "motesbokning", label: "Mötesbokning", emoji: "📅" },
      { value: "saljhjalp", label: "Säljhjälp", emoji: "🤝" },
      { value: "crm-hantering", label: "CRM-hantering", emoji: "📇" },
    ],
  },
  {
    id: "event-catering",
    label: "Event & Catering",
    icon: PartyPopper,
    subcategories: [
      { value: "eventplanering", label: "Eventplanering", emoji: "🎉" },
      { value: "dj-musik", label: "DJ / musik", emoji: "🎵" },
      { value: "bartender", label: "Bartender", emoji: "🍸" },
      { value: "catering", label: "Catering", emoji: "🍽️" },
      { value: "foto-video-event", label: "Foto/video för event", emoji: "📷" },
      { value: "ljud-ljus", label: "Ljud & ljus", emoji: "🔊" },
      { value: "dekoration-styling", label: "Dekoration & styling", emoji: "🎀" },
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
