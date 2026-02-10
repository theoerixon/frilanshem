import { Briefcase, User, CreditCard, MessageSquare, Filter, Archive } from "lucide-react";
import { motion } from "framer-motion";

type TabType = "map" | "assignments" | "archive" | "profile" | "subscription" | "community";

interface MobileBottomNavProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  showCommunity: boolean;
  pendingCount: number;
}

const MobileBottomNav = ({ activeTab, onTabChange, showCommunity, pendingCount }: MobileBottomNavProps) => {
  const tabs: { id: TabType; label: string; icon: React.ElementType; premium?: boolean }[] = [
    { id: "map", label: "Sök", icon: Filter },
    { id: "assignments", label: "Uppdrag", icon: Briefcase },
    { id: "archive", label: "Arkiv", icon: Archive },
    { id: "profile", label: "Profil", icon: User },
    { id: "subscription", label: "Plan", icon: CreditCard },
    ...(showCommunity ? [{ id: "community" as TabType, label: "Chatt", icon: MessageSquare, premium: true }] : []),
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 dark:bg-card/95 backdrop-blur-xl border-t border-border safe-area-bottom">
      <div className="flex items-center justify-around px-1 pt-1.5 pb-1.5">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className="relative flex flex-col items-center gap-0.5 py-1 px-2 min-w-0 flex-1"
            >
              <div className="relative">
                {isActive && (
                  <motion.div
                    layoutId="mobile-tab-bg"
                    className={`absolute -inset-1.5 rounded-xl ${
                      tab.premium
                        ? "bg-gradient-to-r from-amber-100 to-yellow-100 dark:from-amber-950/40 dark:to-yellow-950/40"
                        : "bg-primary/10"
                    }`}
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <Icon
                  className={`relative w-5 h-5 transition-colors ${
                    isActive
                      ? tab.premium
                        ? "text-amber-600 dark:text-amber-400"
                        : "text-primary"
                      : "text-muted-foreground"
                  }`}
                />
                {tab.id === "assignments" && pendingCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {pendingCount > 9 ? "9+" : pendingCount}
                  </span>
                )}
              </div>
              <span
                className={`text-[10px] font-medium transition-colors truncate ${
                  isActive
                    ? tab.premium
                      ? "text-amber-600 dark:text-amber-400"
                      : "text-primary"
                    : "text-muted-foreground"
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default MobileBottomNav;
