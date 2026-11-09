import { useEffect, useLayoutEffect, useState, useRef, useMemo } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import SEO from "@/components/SEO";
import {
  User,
  Briefcase,
  CheckCircle2,
  Clock,
  AlertCircle,
  CreditCard,
  MessageSquare,
  Filter,
  Sparkles,
  Archive,
  Mail,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useSubscription } from "@/hooks/useSubscription";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useIsMobile } from "@/hooks/use-mobile";
import logo from "@/assets/logo-small.png";
import AssignmentCard from "@/components/dashboard/AssignmentCard";
import ProfileCard from "@/components/dashboard/ProfileCard";
import EditableProfileCard from "@/components/dashboard/EditableProfileCard";
import SubscriptionTab from "@/components/dashboard/SubscriptionTab";
import PremiumMapDashboard from "@/components/dashboard/PremiumMapDashboard";
import NotificationPreferences from "@/components/dashboard/NotificationPreferences";
import SubscriptionGate from "@/components/dashboard/SubscriptionGate";

import MobileBottomNav from "@/components/dashboard/MobileBottomNav";
import GreetingOverlay from "@/components/GreetingOverlay";
import SupportContactForm from "@/components/dashboard/SupportContactForm";


interface Assignment {
  id: string;
  title: string;
  description: string;
  company_name: string;
  contact_person: string | null;
  contact_email: string;
  contact_phone: string | null;
  required_category: string;
  budget_range: string | null;
  deadline: string | null;
  timeline: string | null;
  requester_type: string | null;
  status: string;
  assigned_freelancer_id?: string | null;
  created_at: string;
  county: string | null;
  municipality: string | null;
  city: string | null;
  expires_at: string | null;
}

import { serviceCategories as _serviceCategoriesForLabels } from "@/data/serviceCategories";
const CATEGORY_LABELS: Record<string, string> = (() => {
  const map: Record<string, string> = {
    grafisk_designer: "Grafisk designer",
    webbutvecklare: "Webbutvecklare",
    filmproducent: "Filmproducent",
    projektledare: "Projektledare",
    marknadsforare: "Marknadsförare",
    copywriter: "Copywriter",
  };
  for (const group of _serviceCategoriesForLabels) {
    for (const sub of group.subcategories) {
      if (!map[sub.value]) map[sub.value] = sub.label;
    }
  }
  return map;
})();

const TAB_ORDER: TabType[] = ["map", "assignments", "archive", "profile", "subscription"];

const tabTransitionVariants = {
  // Opacity-only + tiny vertical offset: no scale/x, which caused repaint
  // jank and horizontal flicker on mobile with long lists.
  enter: { opacity: 0, y: 6 },
  center: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -4 },
};

const tabTransition = {
  type: "tween" as const,
  ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
  duration: 0.22,
};


type TabType = "map" | "assignments" | "archive" | "profile" | "subscription";

const Dashboard = () => {
  const { user, profile, categories, loading, signOut, refreshProfile } = useAuth();
  const { subscribed, plan, canAcceptAssignments, monthlyUsage, monthlyLimit, refresh: refreshSubscription } = useSubscription();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { toast } = useToast();
  const isMobile = useIsMobile();

  const [activeTab, setActiveTab] = useState<TabType>("assignments");
  const [supportOpen, setSupportOpen] = useState(false);
  const [tabDirection, setTabDirection] = useState(0);
  const prevTabRef = useRef<TabType>("assignments");
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loadingAssignments, setLoadingAssignments] = useState(true);
  const [assignmentsLoadError, setAssignmentsLoadError] = useState(false);
  const [newAssignmentIds, setNewAssignmentIds] = useState<Set<string>>(new Set());
  const knownAssignmentIdsRef = useRef<Set<string>>(new Set());
  const notificationSoundRef = useRef<HTMLAudioElement | null>(null);
  const [showWelcome, setShowWelcome] = useState(
    () => typeof window !== "undefined" && sessionStorage.getItem("fh_show_welcome") === "1"
  );

  useEffect(() => {
    if (!showWelcome) return;
    sessionStorage.removeItem("fh_show_welcome");
    // Freeze the page underneath so nothing scrolls/reflows behind the overlay.
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.scrollTo(0, 0);
    const timer = window.setTimeout(() => setShowWelcome(false), 1900);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
    };
  }, [showWelcome]);

  const scrollTimersRef = useRef<number[]>([]);

  useEffect(() => () => {
    scrollTimersRef.current.forEach((id) => window.clearTimeout(id));
  }, []);

  const scrollDashboardToTop = () => {
    if (typeof window === "undefined") return;
    // Clear pending jumps so overlapping tab switches never fight each other
    scrollTimersRef.current.forEach((id) => window.clearTimeout(id));
    scrollTimersRef.current = [];

    const jump = () => {
      // The global `scroll-behavior: smooth` rule can turn a tab-switch jump
      // into an animated scroll that gets cancelled midway by the tab
      // transition, leaving the user stranded halfway down. Temporarily
      // disable smooth scrolling so the jump is truly instant on every
      // browser (older Safari ignores behavior:"instant").
      const root = document.documentElement;
      root.classList.add("scroll-instant");
      window.scrollTo(0, 0);
      root.scrollTop = 0;
      document.body.scrollTop = 0;
      root.classList.remove("scroll-instant");
    };
    jump();
    requestAnimationFrame(jump);
    // One short follow-up covers the enter animation; longer timers used to
    // hijack the scroll position while the user was already interacting.
    scrollTimersRef.current.push(window.setTimeout(jump, 120));
  };


  const handleTabChange = (tab: TabType) => {
    const oldIndex = TAB_ORDER.indexOf(prevTabRef.current);
    const newIndex = TAB_ORDER.indexOf(tab);
    setTabDirection(newIndex >= oldIndex ? 1 : -1);
    prevTabRef.current = tab;
    setActiveTab(tab);
    // Always scroll to top for premium UX when switching tabs
    scrollDashboardToTop();
  };

  // Safety net: whenever the rendered tab changes, force the view to the top
  useLayoutEffect(() => {
    scrollDashboardToTop();
  }, [activeTab, profile?.id]);

  // On first mount (e.g. straight after login) the browser can restore the
  // scroll offset from the previous page, or the welcome overlay's scroll lock
  // can release into an old offset. Pin to top until the first paint settles.
  useLayoutEffect(() => {
    scrollDashboardToTop();
    const t = window.setTimeout(scrollDashboardToTop, 400);
    return () => window.clearTimeout(t);
  }, []);

  // When the welcome overlay disappears, the body scroll lock is released —
  // re-pin to the top so we never land mid-page.
  useEffect(() => {
    if (showWelcome) return;
    scrollDashboardToTop();
  }, [showWelcome]);



  useEffect(() => {
    if (!loading && !user) {
      navigate("/frilansare/logga-in");
    }
  }, [user, loading, navigate]);

  // Handle subscription success redirect
  useEffect(() => {
    const fromSuccess = searchParams.get("subscription_success") === "true" || searchParams.get("from_success") === "true";
    if (fromSuccess) {
      refreshSubscription();
      toast({
        title: "Prenumeration aktiverad! 🎉",
        description: "Ditt abonnemang är nu aktivt. Du kan börja ta emot uppdrag.",
      });
      searchParams.delete("subscription_success");
      searchParams.delete("from_success");
      searchParams.delete("plan");
      setSearchParams(searchParams, { replace: true });
      handleTabChange("map");
    }
  }, [searchParams]);

  useEffect(() => {
    if (profile) {
      fetchAssignments({ silent: false });
    }
  }, [profile]);

  const myCategorySet = useMemo(() => new Set(categories.map((c) => c.category)), [categories]);
  const myCategorySetRef = useRef(myCategorySet);
  useEffect(() => { myCategorySetRef.current = myCategorySet; }, [myCategorySet]);

  const fetchAssignments = async (opts: { silent?: boolean; markNewIds?: string[] } = {}) => {
    if (!opts.silent) setLoadingAssignments(true);
    const { data, error } = await supabase
      .from("assignments_public")
      .select("*")
      .neq("status", "expired")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Fetch assignments error:", error);
      setAssignmentsLoadError(true);
      if (!opts.silent) {
        toast({ title: "Kunde inte ladda uppdrag", description: "Kontrollera din internetanslutning och försök igen.", variant: "destructive" });
      }
    } else if (data) {
      setAssignmentsLoadError(false);
      const now = new Date().toISOString();
      const filtered = data.filter((d: any) =>
        d.status !== "pending" || !d.expires_at || d.expires_at > now
      );
      const mapped = filtered.map((d: any) => ({ ...d, expires_at: d.expires_at ?? null }));
      setAssignments(mapped);

      // Track known ids for realtime "new" detection
      const idsInList = new Set(mapped.map((a: any) => a.id));
      if (knownAssignmentIdsRef.current.size === 0) {
        knownAssignmentIdsRef.current = idsInList;
      } else {
        for (const id of idsInList) knownAssignmentIdsRef.current.add(id);
      }

      if (opts.markNewIds && opts.markNewIds.length > 0) {
        setNewAssignmentIds((prev) => {
          const next = new Set(prev);
          for (const id of opts.markNewIds!) next.add(id);
          return next;
        });
      }
    }
    if (!opts.silent) setLoadingAssignments(false);
  };

  // Realtime: new/updated assignments push into the dashboard
  useEffect(() => {
    if (!profile) return;
    const channel = supabase
      .channel(`dashboard-assignments-${profile.id}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "assignments" },
        (payload) => {
          const row: any = payload.new;
          if (!row || row.status !== "pending") return;
          if (knownAssignmentIdsRef.current.has(row.id)) return;
          knownAssignmentIdsRef.current.add(row.id);

          const matchesCategory = myCategorySetRef.current.has(row.required_category);
          const title = row.title || "Nytt uppdrag";
          toast({
            title: matchesCategory ? "Ny förfrågan i din kategori" : "Nytt uppdrag tillgängligt",
            description: title,
          });

          try {
            if (!notificationSoundRef.current) {
              notificationSoundRef.current = new Audio(
                "data:audio/wav;base64,UklGRl4AAABXQVZFZm10IBAAAAABAAEAESsAACJWAAACABAAZGF0YToAAAA="
              );
            }
            notificationSoundRef.current.volume = 0.15;
            void notificationSoundRef.current.play().catch(() => {});
          } catch { /* noop */ }

          fetchAssignments({ silent: true, markNewIds: [row.id] });
        }
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "assignments" },
        (payload) => {
          const row: any = payload.new;
          if (!row) return;
          // Refetch to pick up status changes (accepted by someone else, completed, expired)
          fetchAssignments({ silent: true });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [profile, toast]);

  // Clear "new" badges after a short glance window
  useEffect(() => {
    if (newAssignmentIds.size === 0) return;
    const t = setTimeout(() => setNewAssignmentIds(new Set()), 60_000);
    return () => clearTimeout(t);
  }, [newAssignmentIds]);




  const handleAcceptAssignment = async (assignmentId: string) => {
    if (!profile) return;

    if (!subscribed) {
      toast({
        title: "Abonnemang krävs",
        description: "Du behöver ett aktivt abonnemang för att ta emot uppdrag.",
        variant: "destructive",
      });
      handleTabChange("subscription");
      return;
    }

    if (!canAcceptAssignments) {
      toast({
        title: "Månadsgräns nådd",
        description: "Du har nått maxgränsen för uppdrag denna månad. Uppgradera till Premium för obegränsat.",
        variant: "destructive",
      });
      handleTabChange("subscription");
      return;
    }

    // Server-side double-check before accepting
    const { data: canAccept } = await supabase.rpc("can_accept_assignment", { p_freelancer_id: profile.id });
    if (!canAccept) {
      toast({
        title: "Månadsgräns nådd",
        description: "Servern bekräftar att du har nått din månadsgräns. Uppgradera för fler uppdrag.",
        variant: "destructive",
      });
      handleTabChange("subscription");
      return;
    }

    const { data, error } = await supabase
      .from("assignments")
      .update({
        status: "accepted",
        assigned_freelancer_id: profile.id,
        accepted_at: new Date().toISOString(),
      })
      .eq("id", assignmentId)
      .eq("status", "pending")
      .is("assigned_freelancer_id", null)
      .select()
      .single();

    if (error || !data) {
      const { data: currentAssignment } = await supabase
        .from("assignments")
        .select("status, assigned_freelancer_id, title")
        .eq("id", assignmentId)
        .single();

      // Refresh list either way so the stale card disappears
      fetchAssignments({ silent: true });
      // Also jump to the map so the freelancer sees the updated listing
      if (activeTab !== "map") handleTabChange("map");

      if (currentAssignment?.status === "accepted" && currentAssignment?.assigned_freelancer_id !== profile.id) {
        toast({
          title: "Redan taget av en annan frilansare",
          description: currentAssignment?.title
            ? `"${currentAssignment.title}" hann bli accepterat innan du. Nya uppdrag visas direkt i listan.`
            : "Uppdraget hann bli accepterat innan du. Nya uppdrag visas direkt i listan.",
          variant: "destructive",
        });
      } else if (currentAssignment?.status === "expired") {
        toast({
          title: "Uppdraget har gått ut",
          description: "Uppdragsgivaren har inte förnyat annonsen. Det visas inte längre i listan.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Kunde inte acceptera uppdraget",
          description: "Något gick fel. Försök igen om en stund.",
          variant: "destructive",
        });
      }
    } else {
      // Optimistiskt: flytta uppdraget direkt från "Sök" till "Mina uppdrag"
      setAssignments((prev) =>
        prev.map((a) =>
          a.id === assignmentId
            ? { ...a, status: "accepted", assigned_freelancer_id: profile.id }
            : a
        )
      );
      setNewAssignmentIds((prev) => {
        const next = new Set(prev);
        next.delete(assignmentId);
        return next;
      });

      toast({
        title: "Uppdrag accepterat!",
        description: "Uppdragsgivarens kontaktuppgifter finns under Mina uppdrag.",
      });
      // Only confirm dispatch once the server confirms both party-specific sends.
      void supabase.functions.invoke("notify-assignment-accepted", {
        body: { assignmentId },
      }).then(({ data, error }) => {
        if (error || !data?.customerEmailSent || !data?.freelancerEmailSent) {
          toast({
            title: "Uppdraget är accepterat – mejlutskicket kunde inte bekräftas",
            description: "Du hittar kundens kontaktuppgifter under Mina uppdrag och kan ta kontakt direkt.",
            variant: "destructive",
          });
        } else {
          toast({ title: "Kontaktuppgifter skickade", description: "Du och uppdragsgivaren har fått varandras kontaktuppgifter via mejl." });
        }
      }).catch(() => {
        toast({ title: "Mejlutskicket kunde inte bekräftas", description: "Uppdraget är accepterat. Kontakta kunden via Mina uppdrag.", variant: "destructive" });
      });
      fetchAssignments({ silent: true });
      refreshSubscription();
      // Jump to "Mina uppdrag" so freelancer sees the accepted assignment immediately
      handleTabChange("assignments");
    }
  };


  const handleDeclineAssignment = async (assignmentId: string) => {
    const { error } = await supabase
      .from("assignments")
      .update({
        status: "declined",
        declined_at: new Date().toISOString(),
      })
      .eq("id", assignmentId);

    if (error) {
      toast({
        title: "Fel",
        description: "Kunde inte neka uppdraget",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Uppdrag nekat",
        description: "Du har nekat detta uppdrag.",
      });
      fetchAssignments();
    }
  };

  const handleSignOut = () => {
    navigate("/logga-ut");
  };

  if (loading || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0F0F10]">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const verifiedCategories = categories.filter((c) => c.is_verified);
  const pendingCategories = categories.filter((c) => !c.is_verified);
  const pendingAssignments = assignments.filter(
    (a) => a.status === "pending" && !a.assigned_freelancer_id
  );
  const acceptedAssignments = assignments.filter(
    (a) => a.status === "accepted" && a.assigned_freelancer_id === profile.id
  );
  const completedAssignments = assignments.filter(
    (a) => a.status === "completed" && a.assigned_freelancer_id === profile.id
  );
  const hasIncompleteAssignment = acceptedAssignments.length > 0;

  return (
    // Opacity-only wrapper: a transformed ancestor would break `position: fixed`
    // for the sticky header and the mobile bottom nav (untappable buttons).
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >

      <SEO
        title="Min dashboard"
        description="Hantera ditt frilansarkonto, uppdrag, profil och prenumeration på Frilanshem."
        canonical="/dashboard"
        noindex
      />
      <AnimatePresence>
        {showWelcome && (
          <GreetingOverlay
            title={`Välkommen, ${profile.full_name.split(" ")[0]}!`}
            subtitle="Här kan du hantera dina uppdrag och din profil."
          />
        )}
      </AnimatePresence>

      <div className="min-h-screen bg-[#0F0F10]">
        {/* Premium Header */}
        <header className="sticky top-0 z-40 bg-[#0F0F10]/80 backdrop-blur-xl border-b border-[#2A2A2E]">
          <h1 className="sr-only">Frilansardashboard</h1>
          <div className="container-custom flex items-center justify-between h-[72px] md:h-20">
            <Link to="/" className="flex items-center gap-3 group">
              <img src={logo} alt="Frilanshem" className="h-8 w-8 object-contain transition-transform group-hover:scale-105" />
              <span className="text-lg font-semibold tracking-tight text-[#F5F5F7]">Frilanshem</span>
            </Link>

            <div className="flex items-center gap-3 sm:gap-4">
              {/* Subscription badge */}
              {subscribed && (
                <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium bg-[#1C1C1E] text-[#A1A1A6] border border-[#2A2A2E]">
                  {plan === "premium" && <Sparkles className="w-3 h-3" />}
                  {plan === "premium" ? "Premium" : plan === "pro" ? "Pro" : "Standard"}
                </div>
              )}
              
              <span className="text-sm text-[#A1A1A6] hidden sm:block">
                {profile.full_name}
              </span>

              <motion.button
                onClick={() => setSupportOpen(true)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: "spring", stiffness: 400, damping: 20 }}
                className="inline-flex items-center gap-1.5 h-9 px-4 text-sm font-semibold rounded-full bg-[#F5F5F7] text-[#0F0F10] hover:bg-[#FFFFFF] transition-all duration-200 hover:shadow-[0_4px_20px_rgba(255,255,255,0.16)]"
                aria-label="Kontakta oss"
              >
                <Mail className="w-4 h-4" />
                <span className="hidden sm:inline">Kontakta oss</span>
                <span className="sm:hidden">Support</span>
              </motion.button>

              <button
                onClick={handleSignOut}
                className="text-sm font-medium text-[#A1A1A6] hover:text-[#F5F5F7] transition-colors tracking-tight"
                aria-label="Logga ut"
              >
                Logga ut
              </button>
            </div>
          </div>
        </header>

        <SupportContactForm
          open={supportOpen}
          onOpenChange={setSupportOpen}
          profile={profile}
        />

        <main className="mx-auto w-full max-w-7xl px-5 pt-4 pb-12 sm:px-7 md:px-8 md:pt-12 md:pb-16 lg:px-12">




          {/* Desktop Tabs - moved to top for premium navigation */}
          {(() => {
            const tabs: Array<{ id: TabType; label: string; icon: any; badge?: number }> = [
              { id: "map", label: "Sök uppdrag", icon: Filter },
              { id: "assignments", label: "Mina uppdrag", icon: Briefcase, badge: acceptedAssignments.length },
              { id: "archive", label: "Arkiv", icon: Archive },
              { id: "profile", label: "Profil", icon: User },
              { id: "subscription", label: "Abonnemang", icon: CreditCard },
            ];
            return (
              <div className="hidden md:flex gap-1.5 mb-10 p-1.5 bg-[#161618] rounded-2xl border border-[#2A2A2E] shadow-[0_1px_0_rgba(255,255,255,0.04)_inset,0_8px_24px_-12px_rgba(0,0,0,0.6)]">
                {tabs.map((t) => {
                  const Icon = t.icon;
                  const active = activeTab === t.id;
                  return (
                    <button
                      key={t.id}
                      onClick={() => handleTabChange(t.id)}
                      className={`relative flex items-center gap-2 px-5 py-3 text-[15px] font-semibold rounded-xl transition-all whitespace-nowrap flex-1 justify-center ${
                        active
                          ? "bg-[#F5F5F7] text-[#0F0F10] shadow-[0_2px_8px_-2px_rgba(0,0,0,0.5),0_0_0_1px_rgba(255,255,255,0.08)]"
                          : "text-[#A1A1A6] hover:text-[#F5F5F7] hover:bg-[#1F1F22]"
                      }`}
                    >
                      <Icon className={`w-[18px] h-[18px] ${active ? "text-[#0F0F10]" : ""}`} />
                      {t.label}
                      {t.badge && t.badge > 0 ? (
                        <span
                          className={`ml-1 min-w-5 h-5 px-1.5 text-xs font-bold rounded-full flex items-center justify-center ${
                            active ? "bg-[#0F0F10] text-[#F5F5F7]" : "bg-[#F5F5F7]/10 text-[#F5F5F7]"
                          }`}
                        >
                          {t.badge}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            );
          })()}


          {/* Warnings - only show if subscribed */}
          {subscribed && hasIncompleteAssignment && (
            <div className="premium-card p-4 mb-6 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-[#A1A1A6] flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-[#F5F5F7]">Du har ett pågående uppdrag</p>
                <p className="text-sm text-[#A1A1A6] mt-1">
                  Du kan inte acceptera nya uppdrag förrän ditt pågående uppdrag är slutfört.
                </p>
              </div>
            </div>
          )}

          {/* Tab content with animated transitions */}
          <div className="min-h-[calc(100dvh-12rem)]">
          <AnimatePresence mode="wait" custom={tabDirection}>
            {activeTab === "map" && (
              <motion.div
                key="map"
                custom={tabDirection}
                variants={tabTransitionVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={tabTransition}
              >
                <PremiumMapDashboard
                  assignments={pendingAssignments}
                  loading={loadingAssignments}
                  categoryLabels={CATEGORY_LABELS}
                  myCategories={categories.map((c) => c.category)}
                  freelancerId={profile.id}
                  onAccept={handleAcceptAssignment}
                  canAccept={!hasIncompleteAssignment && subscribed && canAcceptAssignments}
                  hasIncompleteAssignment={hasIncompleteAssignment}
                  isSubscribed={subscribed}
                  newAssignmentIds={newAssignmentIds}
                />
              </motion.div>
            )}

            {activeTab === "assignments" && (
              <motion.div
                key="assignments"
                custom={tabDirection}
                variants={tabTransitionVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={tabTransition}
              >
                <div className="space-y-6 md:space-y-6">
                  {loadingAssignments ? (
                    <div className="flex items-center justify-center py-16">
                      <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                    </div>
                  ) : assignmentsLoadError ? (
                    <div className="premium-card text-center py-16 px-6">
                      <AlertCircle className="w-12 h-12 text-[#A1A1A6] mx-auto mb-4" />
                      <h3 className="text-lg font-medium mb-2 text-[#F5F5F7]">Kunde inte ladda uppdrag</h3>
                      <p className="text-[#A1A1A6] text-sm leading-relaxed max-w-xs mx-auto mb-6">
                        Kontrollera din internetanslutning och försök igen.
                      </p>
                      <button
                        onClick={() => fetchAssignments()}
                        className="h-11 px-6 rounded-full bg-white text-black text-sm font-semibold tracking-tight transition-opacity hover:opacity-90"
                      >
                        Försök igen
                      </button>
                    </div>
                  ) : acceptedAssignments.length === 0 ? (
                    <div className="premium-card text-center py-16 px-6">
                      <Briefcase className="w-12 h-12 text-[#A1A1A6] mx-auto mb-4" />
                      <h3 className="text-lg font-medium mb-2 text-[#F5F5F7]">Inga aktiva uppdrag</h3>
                      <p className="text-[#A1A1A6] text-sm leading-relaxed max-w-xs mx-auto">
                        Sök efter uppdrag och ta dig an ett för att komma igång.
                      </p>
                    </div>
                  ) : (
                    <div className="premium-card p-5 md:p-6">
                      <h2 className="text-lg font-semibold mb-5 flex items-center gap-2 text-[#F5F5F7]">
                        <Briefcase className="w-5 h-5 text-[#A1A1A6]" />
                        Pågående uppdrag
                      </h2>
                      <div className="space-y-4">
                        {acceptedAssignments.map((assignment) => (
                          <AssignmentCard
                            key={assignment.id}
                            assignment={assignment}
                            categoryLabels={CATEGORY_LABELS}
                            isAccepted
                            freelancerId={profile.id}
                            freelancerName={profile.full_name}
                            freelancerAvatar={profile.avatar_url || undefined}
                            freelancerBio={profile.bio || undefined}
                            freelancerEmail={profile.email}
                            freelancerPhone={profile.phone || undefined}
                            onComplete={fetchAssignments}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === "archive" && (
              <motion.div
                key="archive"
                custom={tabDirection}
                variants={tabTransitionVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={tabTransition}
              >
                <div className="space-y-6">
                  {loadingAssignments ? (
                    <div className="flex items-center justify-center py-16">
                      <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                    </div>
                  ) : completedAssignments.length === 0 ? (
                    <div className="premium-card text-center py-16 px-6">
                      <Archive className="w-12 h-12 text-[#A1A1A6] mx-auto mb-4" />
                      <h3 className="text-lg font-medium mb-2 text-[#F5F5F7]">Inga avklarade uppdrag</h3>
                      <p className="text-[#A1A1A6] text-sm leading-relaxed max-w-xs mx-auto">
                        Uppdrag du slutfört hamnar här.
                      </p>
                    </div>
                  ) : (
                    <div className="premium-card p-5 md:p-6">
                      <h2 className="text-lg font-semibold mb-5 flex items-center gap-2 text-[#F5F5F7]">
                        <CheckCircle2 className="w-5 h-5 text-[#A1A1A6]" />
                        Avklarade uppdrag
                      </h2>
                      <div className="space-y-4">
                        {completedAssignments.map((assignment) => (
                          <AssignmentCard
                            key={assignment.id}
                            assignment={assignment}
                            categoryLabels={CATEGORY_LABELS}
                            isAccepted
                            freelancerId={profile.id}
                            freelancerName={profile.full_name}
                            freelancerAvatar={profile.avatar_url || undefined}
                            freelancerBio={profile.bio || undefined}
                            freelancerEmail={profile.email}
                            freelancerPhone={profile.phone || undefined}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === "profile" && (
              <motion.div
                key="profile"
                custom={tabDirection}
                variants={tabTransitionVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={tabTransition}
              >
                {isMobile ? (
                  <div className="space-y-5">
                    <EditableProfileCard
                      profile={profile}
                      verifiedCategories={verifiedCategories}
                      pendingCategories={pendingCategories}
                      categoryLabels={CATEGORY_LABELS}
                      onProfileUpdate={refreshProfile}
                    />
                    {subscribed && (
                      <div className="premium-card p-5">
                        <NotificationPreferences />
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="premium-card">
                      <ProfileCard
                        profile={profile}
                        verifiedCategories={verifiedCategories}
                        pendingCategories={pendingCategories}
                        categoryLabels={CATEGORY_LABELS}
                        onProfileUpdate={refreshProfile}
                      />
                    </div>
                    {subscribed && (
                      <div className="premium-card p-6">
                        <NotificationPreferences />
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === "subscription" && (
              <motion.div
                key="subscription"
                custom={tabDirection}
                variants={tabTransitionVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={tabTransition}
              >
                <div className="md:premium-card md:p-6">
                  <SubscriptionTab />
                </div>
              </motion.div>
            )}

          </AnimatePresence>
          </div>
          {/* Bottom padding for mobile nav */}
          <div className="pb-mobile-nav md:hidden" aria-hidden="true" />
        </main>

        {/* Mobile Bottom Navigation */}
        <MobileBottomNav
          activeTab={activeTab}
          onTabChange={handleTabChange}
          pendingCount={acceptedAssignments.length}
        />
      </div>
    </motion.div>
  );
};

export default Dashboard;
