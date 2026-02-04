import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import PageTransition from "@/components/PageTransition";
import {
  User,
  Briefcase,
  FolderOpen,
  LogOut,
  Plus,
  CheckCircle2,
  Clock,
  AlertCircle,
  Shield,
  CreditCard,
  MessageSquare,
  Map,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useSubscription } from "@/hooks/useSubscription";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import logo from "@/assets/logo-small.png";
import AddPortfolioModal from "@/components/dashboard/AddPortfolioModal";
import AssignmentCard from "@/components/dashboard/AssignmentCard";
import ProfileCard from "@/components/dashboard/ProfileCard";
import PortfolioGrid from "@/components/dashboard/PortfolioGrid";
import SubscriptionTab from "@/components/dashboard/SubscriptionTab";
import CommunityChat from "@/components/dashboard/CommunityChat";
import MapDashboard from "@/components/dashboard/MapDashboard";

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

interface PortfolioItem {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  project_url: string | null;
  category: string;
  created_at: string;
}

const CATEGORY_LABELS: Record<string, string> = {
  grafisk_designer: "Grafisk designer",
  webbutvecklare: "Webbutvecklare",
  filmproducent: "Filmproducent",
  projektledare: "Projektledare",
  marknadsforare: "Marknadsförare",
  copywriter: "Copywriter",
};

type TabType = "map" | "assignments" | "portfolio" | "profile" | "subscription" | "community";

const Dashboard = () => {
  const { user, profile, categories, isAdmin, loading, signOut, refreshProfile } = useAuth();
  const { subscribed, plan, canAcceptAssignments, monthlyUsage, monthlyLimit, refresh: refreshSubscription } = useSubscription();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState<TabType>("map");
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [portfolioItems, setPortfolioItems] = useState<PortfolioItem[]>([]);
  const [loadingAssignments, setLoadingAssignments] = useState(true);
  const [loadingPortfolio, setLoadingPortfolio] = useState(true);
  const [isAddPortfolioOpen, setIsAddPortfolioOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/frilansare/logga-in");
    }
    if (!loading && user && isAdmin) {
      navigate("/admin");
    }
  }, [user, loading, navigate, isAdmin]);

  useEffect(() => {
    if (profile) {
      fetchAssignments();
      fetchPortfolioItems();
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

  const fetchPortfolioItems = async () => {
    if (!profile) return;

    setLoadingPortfolio(true);
    const { data, error } = await supabase
      .from("portfolio_items")
      .select("*")
      .eq("freelancer_id", profile.id)
      .order("created_at", { ascending: false });

    if (!error && data) {
      setPortfolioItems(data);
    }
    setLoadingPortfolio(false);
  };

  const handleAcceptAssignment = async (assignmentId: string) => {
    if (!profile) return;

    // Check subscription and limits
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
      // Increment usage counter via RPC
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
      <div className="min-h-screen flex items-center justify-center bg-background">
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
      <div className="min-h-screen bg-background">
        {/* Header */}
        <header className="sticky top-0 z-50 bg-background border-b border-white/15">
          <div className="container-custom flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-3">
              <img src={logo} alt="Frilanshem" className="h-8 w-8 object-contain" />
              <span className="text-lg font-semibold tracking-tight">Frilanshem</span>
            </Link>

            <div className="flex items-center gap-4">
              {isAdmin && (
                <Link
                  to="/admin"
                  className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Shield className="w-4 h-4" />
                  Admin
                </Link>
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

        <div className="container-custom py-8">
          {/* Welcome section */}
          <div className="mb-8">
            <h1 className="heading-lg mb-2">Välkommen, {profile.full_name.split(" ")[0]}!</h1>
            <p className="text-muted-foreground">
              {!subscribed
                ? "Du behöver ett aktivt abonnemang för att ta emot uppdrag."
                : profile.is_verified
                ? "Du är verifierad och kan ta emot uppdrag inom dina kategorier."
                : "Din profil väntar på verifiering. Du kan redan se uppdrag inom dina valda kategorier."}
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 mb-8">
            <div className="bg-card rounded-xl p-6 border border-border">
              <div className="flex items-center gap-3 mb-2">
                <Clock className="w-5 h-5 text-blue-400" />
                <span className="text-sm font-medium text-muted-foreground">Nya uppdrag</span>
              </div>
              <p className="text-3xl font-semibold text-white">{pendingAssignments.length}</p>
            </div>
            <div className="bg-card rounded-xl p-6 border border-border">
              <div className="flex items-center gap-3 mb-2">
                <Briefcase className="w-5 h-5 text-amber-400" />
                <span className="text-sm font-medium text-muted-foreground">Pågående</span>
              </div>
              <p className="text-3xl font-semibold text-white">{acceptedAssignments.length}</p>
            </div>
            <div className="bg-card rounded-xl p-6 border border-border">
              <div className="flex items-center gap-3 mb-2">
                <CheckCircle2 className="w-5 h-5 text-green-400" />
                <span className="text-sm font-medium text-muted-foreground">Slutförda</span>
              </div>
              <p className="text-3xl font-semibold text-white">{completedAssignments.length}</p>
            </div>
            <div className="bg-card rounded-xl p-6 border border-border">
              <div className="flex items-center gap-3 mb-2">
                <FolderOpen className="w-5 h-5 text-muted-foreground" />
                <span className="text-sm font-medium text-muted-foreground">Portfolio</span>
              </div>
              <p className="text-3xl font-semibold text-white">{portfolioItems.length}</p>
            </div>
            <div className="bg-card rounded-xl p-6 border border-border">
              <div className="flex items-center gap-3 mb-2">
                <CreditCard className="w-5 h-5 text-muted-foreground" />
                <span className="text-sm font-medium text-muted-foreground">Denna månad</span>
              </div>
              <p className="text-3xl font-semibold text-white">
                {monthlyUsage}{monthlyLimit > 0 ? `/${monthlyLimit}` : ""}
              </p>
            </div>
          </div>

          {/* Incomplete assignment warning */}
          {hasIncompleteAssignment && (
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 mb-8 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-amber-500">Du har ett pågående uppdrag</p>
                <p className="text-sm text-amber-500/70 mt-1">
                  Du kan inte acceptera nya uppdrag förrän ditt pågående uppdrag är markerat som slutfört.
                </p>
              </div>
            </div>
          )}

          {/* Subscription warning */}
          {!subscribed && (
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 mb-8 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-amber-500">Inget aktivt abonnemang</p>
                <p className="text-sm text-amber-500/70 mt-1">
                  Du behöver ett aktivt abonnemang för att ta emot uppdrag.{" "}
                  <button
                    onClick={() => setActiveTab("subscription")}
                    className="underline hover:no-underline"
                  >
                    Välj abonnemang
                  </button>
                </p>
              </div>
            </div>
          )}

          {/* Verification status */}
          {subscribed && verifiedCategories.length === 0 && (
            <div className="bg-white/10 border border-white/30 rounded-xl p-4 mb-8 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-white flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-white">Väntar på verifiering</p>
                <p className="text-sm text-white/80 mt-1">
                  Din profil måste verifieras innan du kan ta emot uppdrag.
                </p>
              </div>
            </div>
          )}

          {/* Tabs */}
          <div className="flex gap-1 mb-6 border-b border-border overflow-x-auto">
            <button
              onClick={() => setActiveTab("map")}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors whitespace-nowrap ${
                activeTab === "map"
                  ? "border-white text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <Map className="w-4 h-4" />
              Karta
            </button>
            <button
              onClick={() => setActiveTab("assignments")}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors whitespace-nowrap ${
                activeTab === "assignments"
                  ? "border-white text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <Briefcase className="w-4 h-4" />
              Uppdrag
            </button>
            <button
              onClick={() => setActiveTab("portfolio")}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors whitespace-nowrap ${
                activeTab === "portfolio"
                  ? "border-white text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <FolderOpen className="w-4 h-4" />
              Portfolio
            </button>
            <button
              onClick={() => setActiveTab("profile")}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors whitespace-nowrap ${
                activeTab === "profile"
                  ? "border-white text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <User className="w-4 h-4" />
              Min profil
            </button>
            <button
              onClick={() => setActiveTab("subscription")}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors whitespace-nowrap ${
                activeTab === "subscription"
                  ? "border-white text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <CreditCard className="w-4 h-4" />
              Abonnemang
            </button>
            {plan === "premium" && (
              <button
                onClick={() => setActiveTab("community")}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors whitespace-nowrap ${
                  activeTab === "community"
                    ? "border-amber-400 text-amber-400"
                    : "border-transparent text-amber-400/70 hover:text-amber-400"
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                Gemenskap
              </button>
            )}
          </div>

          {/* Tab content */}
          {/* Map tab - new default */}
          {activeTab === "map" && (
            <MapDashboard
              assignments={pendingAssignments}
              loading={loadingAssignments}
              categoryLabels={CATEGORY_LABELS}
              onAccept={hasIncompleteAssignment ? undefined : handleAcceptAssignment}
              onDecline={handleDeclineAssignment}
              canAccept={!hasIncompleteAssignment && subscribed && canAcceptAssignments}
            />
          )}

          {activeTab === "assignments" && (
            <div className="space-y-6">
              {loadingAssignments ? (
                <div className="flex items-center justify-center py-12">
                  <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                </div>
              ) : pendingAssignments.length === 0 && acceptedAssignments.length === 0 && completedAssignments.length === 0 ? (
                <div className="text-center py-12">
                  <Briefcase className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">Inga uppdrag ännu</h3>
                  <p className="text-muted-foreground">
                    {!subscribed
                      ? "Du behöver ett aktivt abonnemang för att se och ta emot uppdrag."
                      : verifiedCategories.length === 0
                      ? "Du behöver vara verifierad för att se uppdrag inom dina kategorier."
                      : "Det finns inga tillgängliga uppdrag inom dina verifierade kategorier just nu."}
                  </p>
                </div>
              ) : (
                <>
                  {/* Active assignments - show first as priority */}
                  {acceptedAssignments.length > 0 && (
                    <div>
                      <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                        <Briefcase className="w-5 h-5 text-amber-400" />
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
                            onComplete={fetchAssignments}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* New assignments */}
                  {pendingAssignments.length > 0 && (
                    <div>
                      <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                        <Clock className="w-5 h-5 text-blue-400" />
                        Nya uppdrag
                        {hasIncompleteAssignment && (
                          <span className="text-xs font-normal text-muted-foreground ml-2">
                            (Kan inte accepteras förrän pågående uppdrag är slutfört)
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
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Completed assignments */}
                  {completedAssignments.length > 0 && (
                    <div>
                      <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5 text-green-400" />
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
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {activeTab === "portfolio" && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-lg font-semibold">Dina tidigare arbeten</h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    Lägg till projekt för att stärka din profil
                  </p>
                </div>
                <button
                  onClick={() => setIsAddPortfolioOpen(true)}
                  className="inline-flex items-center gap-2 h-10 px-4 bg-white text-black rounded-full text-sm font-medium hover:bg-white/95 transition-all shadow-[0_4px_16px_rgba(255,255,255,0.1)]"
                >
                  <Plus className="w-4 h-4" />
                  Lägg till arbete
                </button>
              </div>

              <PortfolioGrid
                items={portfolioItems}
                loading={loadingPortfolio}
                categoryLabels={CATEGORY_LABELS}
                onRefresh={fetchPortfolioItems}
              />
            </div>
          )}

          {activeTab === "profile" && (
            <ProfileCard
              profile={profile}
              verifiedCategories={verifiedCategories}
              pendingCategories={pendingCategories}
              categoryLabels={CATEGORY_LABELS}
              onProfileUpdate={refreshProfile}
            />
          )}

          {activeTab === "subscription" && <SubscriptionTab />}

          {activeTab === "community" && <CommunityChat />}
        </div>

        <AddPortfolioModal
          open={isAddPortfolioOpen}
          onOpenChange={setIsAddPortfolioOpen}
          freelancerId={profile.id}
          categoryLabels={CATEGORY_LABELS}
          onSuccess={fetchPortfolioItems}
        />
      </div>
    </PageTransition>
  );
};

export default Dashboard;
