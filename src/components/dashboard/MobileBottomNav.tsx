import { Briefcase, User, CreditCard, MessageSquare, Filter, Archive } from "lucide-react";
import { motion } from "framer-motion";
import { createPortal } from "react-dom";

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

  // Rendered through a portal on <body>: any animated/transformed ancestor
  // (page transitions) would otherwise become the containing block for
  // `position: fixed` and the nav would disappear off-screen on mobile.
  const nav = (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-[60] bg-[#0F0F10]/95 backdrop-blur-xl border-t border-[#2A2A2E] safe-area-left safe-area-right"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <div className="flex items-center justify-around px-1 pt-2 pb-1">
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
                    className="absolute -inset-1.5 rounded-xl bg-[#2A2A2E]"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <Icon
                  className={`relative w-5 h-5 transition-colors ${
                    isActive ? "text-[#F5F5F7]" : "text-[#A1A1A6]"
                  }`}
                />
                {tab.id === "assignments" && pendingCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 w-4 h-4 bg-white text-black text-[10px] font-bold rounded-full flex items-center justify-center">
                    {pendingCount > 9 ? "9+" : pendingCount}
                  </span>
                )}
              </div>
              <span
                className={`text-[10px] font-medium transition-colors truncate ${
                  isActive ? "text-[#F5F5F7]" : "text-[#A1A1A6]"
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

  if (typeof document === "undefined") return null;
  return createPortal(nav, document.body);
};

export default MobileBottomNav;
