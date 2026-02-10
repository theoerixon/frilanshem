import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import PageTransition from "@/components/PageTransition";
import {
  User,
  Briefcase,
  LogOut,
  CheckCircle2,
  Clock,
  AlertCircle,
  CreditCard,
  MessageSquare,
  Map,
  Sparkles,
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
import CommunityChat from "@/components/dashboard/CommunityChat";
import PremiumMapDashboard from "@/components/dashboard/PremiumMapDashboard";
import SubscriptionGate from "@/components/dashboard/SubscriptionGate";
import MobileBottomNav from "@/components/dashboard/MobileBottomNav";

interface Assignment {
  id: string;
  title: string;
  description: string;
  company_name: string;
  contact_email: string;
  contact_phone: string | null;
  required_category: string;
  budget_range: string | null;
  deadline: string | null;
  status: string;
  created_at: string;
  county: string | null;
  municipality: string | null;
  city: string | null;
}

const CATEGORY_LABELS: Record<string, string> = {
  grafisk_designer: "Grafisk designer",
  webbutvecklare: "Webbutvecklare",
  filmproducent: "Filmproducent",
  projektledare: "Projektledare",
  marknadsforare: "Marknadsförare",
  copywriter: "Copywriter",
};

type TabType = "map" | "assignments" | "profile" | "subscription" | "community";

const Dashboard = () => {
  const { user, profile, categories, loading, signOut, refreshProfile } = useAuth();
  const { subscribed, plan, canAcceptAssignments, monthlyUsage, monthlyLimit, refresh: refreshSubscription } = useSubscription();
  const navigate = useNavigate();
  const { toast } = useToast();
  const isMobile = useIsMobile();

  const [activeTab, setActiveTab] = useState<TabType>("assignments");
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loadingAssignments, setLoadingAssignments] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/frilansare/logga-in");
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (profile) {
      fetchAssignments();
    }
  }, [profile]);

  const fetchAssignments = async () => {
    setLoadingAssignments(true);
    const { data, error } = await supabase
      .from("assignments_public")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) {
      setAssignments(data);
    }
    setLoadingAssignments(false);
  };


  const handleAcceptAssignment = async (assignmentId: string) => {
    if (!profile) return;

    if (!subscribed) {
      toast({
        title: "Abonnemang krävs",
        description: "Du behöver ett aktivt abonnemang för att ta emot uppdrag.",
        variant: "destructive",
      });
      setActiveTab("subscription");
      return;
    }

    if (!canAcceptAssignments) {
      toast({
        title: "Månadsgräns nådd",
        description: "Du har nått maxgränsen för uppdrag denna månad. Uppgradera till Premium för obegränsat.",
        variant: "destructive",
      });
      setActiveTab("subscription");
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
        .select("status, assigned_freelancer_id")
        .eq("id", assignmentId)
        .single();

      if (currentAssignment?.status === "accepted" && currentAssignment?.assigned_freelancer_id !== profile.id) {
        toast({
          title: "Uppdraget är redan taget",
          description: "En annan frilansare har redan accepterat detta uppdrag.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Fel",
          description: "Kunde inte acceptera uppdraget",
          variant: "destructive",
        });
      }
    } else {
      await supabase.rpc("increment_assignment_usage", { p_freelancer_id: profile.id });
      
      toast({
        title: "Uppdrag accepterat!",
        description: "Ett bindande avtal har skapats mellan dig och uppdragsgivaren.",
      });
      fetchAssignments();
      refreshSubscription();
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

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  if (loading || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50/30 dark:from-background dark:to-background">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const verifiedCategories = categories.filter((c) => c.is_verified);
  const pendingCategories = categories.filter((c) => !c.is_verified);
  const pendingAssignments = assignments.filter((a) => a.status === "pending");
  const acceptedAssignments = assignments.filter((a) => a.status === "accepted");
  const completedAssignments = assignments.filter((a) => a.status === "completed");
  const hasIncompleteAssignment = acceptedAssignments.length > 0;

  return (
    <PageTransition>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/30 dark:from-background dark:via-background dark:to-background">
        {/* Premium Header */}
        <header className="sticky top-0 z-50 bg-white/80 dark:bg-background/80 backdrop-blur-xl border-b border-primary/5">
          <div className="container-custom flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-3 group">
              <img src={logo} alt="Frilanshem" className="h-8 w-8 object-contain transition-transform group-hover:scale-105" />
              <span className="text-lg font-semibold tracking-tight text-foreground">Frilanshem</span>
            </Link>

            <div className="flex items-center gap-4">
              {/* Subscription badge */}
              {subscribed && (
                <div className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium ${
                  plan === "premium" 
                    ? "bg-gradient-to-r from-amber-100 to-yellow-100 dark:from-amber-950/30 dark:to-yellow-950/30 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800"
                    : "bg-primary/5 text-primary border border-primary/10"
                }`}>
                  {plan === "premium" && <Sparkles className="w-3 h-3" />}
                  {plan === "premium" ? "Premium" : "Bas"}
                </div>
              )}
              
              <span className="text-sm text-muted-foreground hidden sm:block">
                {profile.full_name}
              </span>
              <button
                onClick={handleSignOut}
                className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logga ut</span>
              </button>
            </div>
          </div>
        </header>

        <div className="container-custom py-4 md:py-8">
          {/* Welcome section - compact on mobile */}
          <div className="mb-4 md:mb-8">
            <h1 className="text-xl md:text-3xl font-bold mb-1 md:mb-2 text-foreground">
              Välkommen, {profile.full_name.split(" ")[0]}!
            </h1>
            <p className="text-sm md:text-base text-muted-foreground">
              {!subscribed
                ? "Aktivera ditt abonnemang för att börja ta emot uppdrag."
                : profile.is_verified
                ? "Du är verifierad och kan ta emot uppdrag."
                : "Din profil väntar på verifiering."}
            </p>
          </div>

          {/* Quick stats - horizontal scroll on mobile, hidden when not on relevant tabs */}
          {isMobile ? (
            <div className="flex gap-3 mb-4 overflow-x-auto pb-1 -mx-4 px-4 scrollbar-none">
              <div className="flex-shrink-0 bg-white dark:bg-card rounded-xl px-4 py-2.5 border border-primary/5 flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-blue-50 dark:bg-blue-950/30 flex items-center justify-center">
                  <Clock className="w-3.5 h-3.5 text-blue-500" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Nya</p>
                  <p className="font-semibold text-sm">{pendingAssignments.length}</p>
                </div>
              </div>
              <div className="flex-shrink-0 bg-white dark:bg-card rounded-xl px-4 py-2.5 border border-primary/5 flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-amber-50 dark:bg-amber-950/30 flex items-center justify-center">
                  <Briefcase className="w-3.5 h-3.5 text-amber-500" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Pågående</p>
                  <p className="font-semibold text-sm">{acceptedAssignments.length}</p>
                </div>
              </div>
              <div className="flex-shrink-0 bg-white dark:bg-card rounded-xl px-4 py-2.5 border border-primary/5 flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-green-50 dark:bg-green-950/30 flex items-center justify-center">
                  <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Klara</p>
                  <p className="font-semibold text-sm">{completedAssignments.length}</p>
                </div>
              </div>
              <div className="flex-shrink-0 bg-white dark:bg-card rounded-xl px-4 py-2.5 border border-primary/5 flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-violet-50 dark:bg-violet-950/30 flex items-center justify-center">
                  <CreditCard className="w-3.5 h-3.5 text-violet-500" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Månad</p>
                  <p className="font-semibold text-sm">{monthlyUsage}{monthlyLimit > 0 ? `/${monthlyLimit}` : ""}</p>
                </div>
              </div>
            </div>
          ) : (
            /* Desktop: Profile card + stats sidebar */
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
              <div className="lg:col-span-2">
                <EditableProfileCard
                  profile={profile}
                  verifiedCategories={verifiedCategories}
                  pendingCategories={pendingCategories}
                  categoryLabels={CATEGORY_LABELS}
                  onProfileUpdate={refreshProfile}
                />
              </div>
              <div className="space-y-4">
                <div className="bg-white dark:bg-card rounded-2xl p-5 border border-primary/5 shadow-sm">
                  <h3 className="text-sm font-medium text-muted-foreground mb-4">Statistik</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/30 flex items-center justify-center">
                          <Clock className="w-4 h-4 text-blue-500" />
                        </div>
                        <span className="text-sm text-muted-foreground">Nya uppdrag</span>
                      </div>
                      <span className="font-semibold text-foreground">{pendingAssignments.length}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/30 flex items-center justify-center">
                          <Briefcase className="w-4 h-4 text-amber-500" />
                        </div>
                        <span className="text-sm text-muted-foreground">Pågående</span>
                      </div>
                      <span className="font-semibold text-foreground">{acceptedAssignments.length}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-green-50 dark:bg-green-950/30 flex items-center justify-center">
                          <CheckCircle2 className="w-4 h-4 text-green-500" />
                        </div>
                        <span className="text-sm text-muted-foreground">Slutförda</span>
                      </div>
                      <span className="font-semibold text-foreground">{completedAssignments.length}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-violet-50 dark:bg-violet-950/30 flex items-center justify-center">
                          <CreditCard className="w-4 h-4 text-violet-500" />
                        </div>
                        <span className="text-sm text-muted-foreground">Denna månad</span>
                      </div>
                      <span className="font-semibold text-foreground">
                        {monthlyUsage}{monthlyLimit > 0 ? <span className="text-muted-foreground text-sm">/{monthlyLimit}</span> : ""}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Warnings - only show if subscribed */}
          {subscribed && hasIncompleteAssignment && (
            <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-2xl p-4 mb-6 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-amber-800 dark:text-amber-300">Du har ett pågående uppdrag</p>
                <p className="text-sm text-amber-700/80 dark:text-amber-400/70 mt-1">
                  Du kan inte acceptera nya uppdrag förrän ditt pågående uppdrag är slutfört.
                </p>
              </div>
            </div>
          )}

          {/* Verification warning */}
          {subscribed && verifiedCategories.length === 0 && (
            <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-2xl p-4 mb-6 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-blue-800 dark:text-blue-300">Väntar på verifiering</p>
                <p className="text-sm text-blue-700/80 dark:text-blue-400/70 mt-1">
                  Din profil måste verifieras innan du kan ta emot uppdrag.
                </p>
              </div>
            </div>
          )}

          {/* Desktop Tabs - hidden on mobile */}
          <div className="hidden md:flex gap-1 mb-6 p-1 bg-slate-100 dark:bg-slate-900 rounded-xl overflow-x-auto">
            <button
              onClick={() => setActiveTab("map")}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg transition-all whitespace-nowrap ${
                activeTab === "map"
                  ? "bg-white dark:bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-white/50 dark:hover:bg-card/50"
              }`}
            >
              <Map className="w-4 h-4" />
              Karta
            </button>
            <button
              onClick={() => setActiveTab("assignments")}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg transition-all whitespace-nowrap ${
                activeTab === "assignments"
                  ? "bg-white dark:bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-white/50 dark:hover:bg-card/50"
              }`}
            >
              <Briefcase className="w-4 h-4" />
              Uppdrag
            </button>
            <button
              onClick={() => setActiveTab("profile")}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg transition-all whitespace-nowrap ${
                activeTab === "profile"
                  ? "bg-white dark:bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-white/50 dark:hover:bg-card/50"
              }`}
            >
              <User className="w-4 h-4" />
              Profil
            </button>
            <button
              onClick={() => setActiveTab("subscription")}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg transition-all whitespace-nowrap ${
                activeTab === "subscription"
                  ? "bg-white dark:bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-white/50 dark:hover:bg-card/50"
              }`}
            >
              <CreditCard className="w-4 h-4" />
              Abonnemang
            </button>
            {plan === "premium" && (
              <button
                onClick={() => setActiveTab("community")}
                className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg transition-all whitespace-nowrap ${
                  activeTab === "community"
                    ? "bg-gradient-to-r from-amber-100 to-yellow-100 dark:from-amber-950/50 dark:to-yellow-950/50 text-amber-700 dark:text-amber-400 shadow-sm"
                    : "text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/30"
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                Gemenskap
              </button>
            )}
          </div>

          {/* Tab content with subscription gate */}
          {activeTab === "map" && (
            <SubscriptionGate>
              <PremiumMapDashboard
                assignments={pendingAssignments}
                loading={loadingAssignments}
                categoryLabels={CATEGORY_LABELS}
                onAccept={hasIncompleteAssignment ? undefined : handleAcceptAssignment}
                onDecline={handleDeclineAssignment}
                canAccept={!hasIncompleteAssignment && subscribed && canAcceptAssignments}
              />
            </SubscriptionGate>
          )}

          {activeTab === "assignments" && (
            <SubscriptionGate>
              <div className="space-y-6">
                {loadingAssignments ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                  </div>
                ) : pendingAssignments.length === 0 && acceptedAssignments.length === 0 && completedAssignments.length === 0 ? (
                  <div className="text-center py-12 bg-white dark:bg-card rounded-2xl border border-primary/5">
                    <Briefcase className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium mb-2">Inga uppdrag ännu</h3>
                    <p className="text-muted-foreground">
                      {verifiedCategories.length === 0
                        ? "Du behöver vara verifierad för att se uppdrag inom dina kategorier."
                        : "Det finns inga tillgängliga uppdrag inom dina verifierade kategorier just nu."}
                    </p>
                  </div>
                ) : (
                  <>
                    {acceptedAssignments.length > 0 && (
                      <div className="bg-white dark:bg-card rounded-2xl p-6 border border-primary/5">
                        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                          <Briefcase className="w-5 h-5 text-amber-500" />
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

                    {pendingAssignments.length > 0 && (
                      <div className="bg-white dark:bg-card rounded-2xl p-6 border border-primary/5">
                        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                          <Clock className="w-5 h-5 text-blue-500" />
                          Nya uppdrag
                          {hasIncompleteAssignment && (
                            <span className="text-xs font-normal text-muted-foreground ml-2">
                              (Slutför pågående först)
                            </span>
                          )}
                        </h2>
                        <div className="space-y-4">
                          {pendingAssignments.map((assignment) => (
                            <AssignmentCard
                              key={assignment.id}
                              assignment={assignment}
                              categoryLabels={CATEGORY_LABELS}
                              onAccept={hasIncompleteAssignment ? undefined : () => handleAcceptAssignment(assignment.id)}
                              onDecline={() => handleDeclineAssignment(assignment.id)}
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

                    {completedAssignments.length > 0 && (
                      <div className="bg-white dark:bg-card rounded-2xl p-6 border border-primary/5">
                        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                          <CheckCircle2 className="w-5 h-5 text-green-500" />
                          Slutförda uppdrag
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
                  </>
                )}
              </div>
            </SubscriptionGate>
          )}

          {/* Mobile: show EditableProfileCard in profile tab */}
          {activeTab === "profile" && isMobile && (
            <EditableProfileCard
              profile={profile}
              verifiedCategories={verifiedCategories}
              pendingCategories={pendingCategories}
              categoryLabels={CATEGORY_LABELS}
              onProfileUpdate={refreshProfile}
            />
          )}

          {activeTab === "profile" && !isMobile && (
            <div className="bg-white dark:bg-card rounded-2xl border border-primary/5">
              <ProfileCard
                profile={profile}
                verifiedCategories={verifiedCategories}
                pendingCategories={pendingCategories}
                categoryLabels={CATEGORY_LABELS}
                onProfileUpdate={refreshProfile}
              />
            </div>
          )}

          {activeTab === "subscription" && (
            <div className="bg-white dark:bg-card rounded-2xl p-6 border border-primary/5">
              <SubscriptionTab />
            </div>
          )}

          {activeTab === "community" && (
            <div className="bg-white dark:bg-card rounded-2xl p-6 border border-primary/5">
              <CommunityChat />
            </div>
          )}
          {/* Bottom padding for mobile nav */}
          <div className="h-20 md:hidden" />
        </div>

        {/* Mobile Bottom Navigation */}
        <MobileBottomNav
          activeTab={activeTab}
          onTabChange={setActiveTab}
          showCommunity={plan === "premium"}
          pendingCount={pendingAssignments.length}
        />
      </div>
    </PageTransition>
  );
};

export default Dashboard;
