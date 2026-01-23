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
  XCircle, 
  Clock,
  AlertCircle,
  Shield
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import logo from "@/assets/logo-small.png";
import AddPortfolioModal from "@/components/dashboard/AddPortfolioModal";
import AssignmentCard from "@/components/dashboard/AssignmentCard";
import ProfileCard from "@/components/dashboard/ProfileCard";
import PortfolioGrid from "@/components/dashboard/PortfolioGrid";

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

const Dashboard = () => {
  const { user, profile, categories, isAdmin, loading, signOut, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [activeTab, setActiveTab] = useState<"assignments" | "portfolio" | "profile">("assignments");
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [portfolioItems, setPortfolioItems] = useState<PortfolioItem[]>([]);
  const [loadingAssignments, setLoadingAssignments] = useState(true);
  const [loadingPortfolio, setLoadingPortfolio] = useState(true);
  const [isAddPortfolioOpen, setIsAddPortfolioOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/frilansare/logga-in");
    }
    // Redirect admins to admin dashboard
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
    // Use the secure view that hides contact info until assigned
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

    // Atomic update with conditions to prevent race conditions
    const { data, error } = await supabase
      .from("assignments")
      .update({
        status: "accepted",
        assigned_freelancer_id: profile.id,
        accepted_at: new Date().toISOString(),
      })
      .eq("id", assignmentId)
      .eq("status", "pending") // Only update if still pending
      .is("assigned_freelancer_id", null) // Only if not already assigned
      .select()
      .single();

    if (error || !data) {
      // Check if it was a race condition (assignment already taken)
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
      toast({
        title: "Uppdrag accepterat!",
        description: "Ett bindande avtal har skapats mellan dig och uppdragsgivaren.",
      });
      fetchAssignments();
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

  return (
    <PageTransition>
      <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background border-b border-gold/15">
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
            {profile.is_verified 
              ? "Du är verifierad och kan ta emot uppdrag inom dina kategorier."
              : "Din profil väntar på verifiering. Du kan redan se uppdrag inom dina valda kategorier."}
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-card rounded-xl p-6 border border-border">
            <div className="flex items-center gap-3 mb-2">
              <Clock className="w-5 h-5 text-muted-foreground" />
              <span className="text-sm font-medium text-muted-foreground">Nya uppdrag</span>
            </div>
            <p className="text-3xl font-semibold text-gold">{pendingAssignments.length}</p>
          </div>
          <div className="bg-card rounded-xl p-6 border border-border">
            <div className="flex items-center gap-3 mb-2">
              <CheckCircle2 className="w-5 h-5 text-muted-foreground" />
              <span className="text-sm font-medium text-muted-foreground">Aktiva uppdrag</span>
            </div>
            <p className="text-3xl font-semibold text-gold">{acceptedAssignments.length}</p>
          </div>
          <div className="bg-card rounded-xl p-6 border border-border">
            <div className="flex items-center gap-3 mb-2">
              <FolderOpen className="w-5 h-5 text-muted-foreground" />
              <span className="text-sm font-medium text-muted-foreground">Portfolio-arbeten</span>
            </div>
            <p className="text-3xl font-semibold text-gold">{portfolioItems.length}</p>
          </div>
        </div>

        {/* Verification status */}
        {verifiedCategories.length === 0 && (
          <div className="bg-gold/10 border border-gold/30 rounded-xl p-4 mb-8 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-gold flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-gold">Väntar på verifiering</p>
              <p className="text-sm text-gold/80 mt-1">
                Din profil måste verifieras innan du kan ta emot uppdrag. En administratör kommer att granska din ansökan.
              </p>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-border">
          <button
            onClick={() => setActiveTab("assignments")}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors ${
              activeTab === "assignments"
                ? "border-gold text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <Briefcase className="w-4 h-4" />
            Uppdrag
          </button>
          <button
            onClick={() => setActiveTab("portfolio")}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors ${
              activeTab === "portfolio"
                ? "border-gold text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <FolderOpen className="w-4 h-4" />
            Portfolio
          </button>
          <button
            onClick={() => setActiveTab("profile")}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors ${
              activeTab === "profile"
                ? "border-gold text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <User className="w-4 h-4" />
            Min profil
          </button>
        </div>

        {/* Tab content */}
        {activeTab === "assignments" && (
          <div className="space-y-6">
            {loadingAssignments ? (
              <div className="flex items-center justify-center py-12">
                <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            ) : pendingAssignments.length === 0 && acceptedAssignments.length === 0 ? (
              <div className="text-center py-12">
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
                {pendingAssignments.length > 0 && (
                  <div>
                    <h2 className="text-lg font-semibold mb-4">Nya uppdrag</h2>
                    <div className="space-y-4">
                      {pendingAssignments.map((assignment) => (
                        <AssignmentCard
                          key={assignment.id}
                          assignment={assignment}
                          categoryLabels={CATEGORY_LABELS}
                          onAccept={() => handleAcceptAssignment(assignment.id)}
                          onDecline={() => handleDeclineAssignment(assignment.id)}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {acceptedAssignments.length > 0 && (
                  <div>
                    <h2 className="text-lg font-semibold mb-4">Aktiva uppdrag</h2>
                    <div className="space-y-4">
                      {acceptedAssignments.map((assignment) => (
                        <AssignmentCard
                          key={assignment.id}
                          assignment={assignment}
                          categoryLabels={CATEGORY_LABELS}
                          isAccepted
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
                className="inline-flex items-center gap-2 h-10 px-4 bg-gradient-to-r from-gold to-gold-light text-primary-foreground rounded-full text-sm font-medium hover:opacity-90 transition-all shadow-[0_4px_16px_rgba(212,164,24,0.25)]"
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
