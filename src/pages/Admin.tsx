import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { 
  Users, 
  Briefcase, 
  CheckCircle2, 
  XCircle, 
  ArrowLeft,
  Loader2,
  Shield,
  Clock
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import logo from "@/assets/logo-small.png";

interface FreelancerProfile {
  id: string;
  user_id: string;
  email: string;
  full_name: string;
  is_verified: boolean;
  created_at: string;
}

interface FreelancerCategory {
  id: string;
  freelancer_id: string;
  category: string;
  is_verified: boolean;
}

interface Assignment {
  id: string;
  title: string;
  company_name: string;
  required_category: string;
  status: string;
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

const Admin = () => {
  const { user, isAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState<"freelancers" | "assignments">("freelancers");
  const [freelancers, setFreelancers] = useState<FreelancerProfile[]>([]);
  const [categories, setCategories] = useState<FreelancerCategory[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) {
      navigate("/dashboard");
    }
  }, [user, isAdmin, loading, navigate]);

  useEffect(() => {
    if (isAdmin) {
      fetchData();
    }
  }, [isAdmin]);

  const fetchData = async () => {
    setLoadingData(true);
    
    const [freelancersRes, categoriesRes, assignmentsRes] = await Promise.all([
      supabase.from("freelancer_profiles").select("*").order("created_at", { ascending: false }),
      supabase.from("freelancer_categories").select("*"),
      supabase.from("assignments").select("*").order("created_at", { ascending: false }),
    ]);

    if (freelancersRes.data) setFreelancers(freelancersRes.data);
    if (categoriesRes.data) setCategories(categoriesRes.data);
    if (assignmentsRes.data) setAssignments(assignmentsRes.data);
    
    setLoadingData(false);
  };

  const handleVerifyFreelancer = async (freelancerId: string, verified: boolean) => {
    const { error } = await supabase
      .from("freelancer_profiles")
      .update({ is_verified: verified })
      .eq("id", freelancerId);

    if (error) {
      toast({
        title: "Fel",
        description: "Kunde inte uppdatera frilansaren",
        variant: "destructive",
      });
    } else {
      toast({
        title: verified ? "Frilansare verifierad" : "Verifiering borttagen",
      });
      fetchData();
    }
  };

  const handleVerifyCategory = async (categoryId: string, verified: boolean) => {
    const { error } = await supabase
      .from("freelancer_categories")
      .update({ 
        is_verified: verified,
        verified_at: verified ? new Date().toISOString() : null
      })
      .eq("id", categoryId);

    if (error) {
      toast({
        title: "Fel",
        description: "Kunde inte uppdatera kategorin",
        variant: "destructive",
      });
    } else {
      toast({
        title: verified ? "Kategori verifierad" : "Verifiering borttagen",
      });
      fetchData();
    }
  };

  if (loading || loadingData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  const getFreelancerCategories = (freelancerId: string) => {
    return categories.filter((c) => c.freelancer_id === freelancerId);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background border-b border-border">
        <div className="container-custom flex items-center justify-between h-16">
          <div className="flex items-center gap-4">
            <Link to="/dashboard" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <Link to="/" className="flex items-center gap-3">
              <img src={logo} alt="Frilanshem" className="h-8 w-8 object-contain" />
              <span className="text-lg font-semibold tracking-tight">Frilanshem</span>
            </Link>
          </div>

          <div className="flex items-center gap-2 text-primary">
            <Shield className="w-4 h-4" />
            <span className="text-sm font-medium">Admin</span>
          </div>
        </div>
      </header>

      <div className="container-custom py-8">
        <h1 className="heading-lg mb-8">Administrationspanel</h1>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-border">
          <button
            onClick={() => setActiveTab("freelancers")}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors ${
              activeTab === "freelancers"
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <Users className="w-4 h-4" />
            Frilansare ({freelancers.length})
          </button>
          <button
            onClick={() => setActiveTab("assignments")}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors ${
              activeTab === "assignments"
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <Briefcase className="w-4 h-4" />
            Uppdrag ({assignments.length})
          </button>
        </div>

        {/* Freelancers */}
        {activeTab === "freelancers" && (
          <div className="space-y-4">
            {freelancers.map((freelancer) => {
              const freelancerCategories = getFreelancerCategories(freelancer.id);
              
              return (
                <div
                  key={freelancer.id}
                  className="bg-card rounded-xl p-6 border border-border"
                >
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-lg font-semibold">{freelancer.full_name}</h3>
                        {freelancer.is_verified && (
                          <CheckCircle2 className="w-4 h-4 text-green-600" />
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">{freelancer.email}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Registrerad: {new Date(freelancer.created_at).toLocaleDateString("sv-SE")}
                      </p>
                    </div>

                    <button
                      onClick={() => handleVerifyFreelancer(freelancer.id, !freelancer.is_verified)}
                      className={`h-9 px-4 rounded-full text-sm font-medium transition-colors ${
                        freelancer.is_verified
                          ? "bg-red-100 text-red-700 hover:bg-red-200"
                          : "bg-green-100 text-green-700 hover:bg-green-200"
                      }`}
                    >
                      {freelancer.is_verified ? "Ta bort verifiering" : "Verifiera profil"}
                    </button>
                  </div>

                  {/* Categories */}
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-2">Kategorier:</p>
                    {freelancerCategories.length === 0 ? (
                      <p className="text-sm text-muted-foreground">Inga kategorier</p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {freelancerCategories.map((cat) => (
                          <div
                            key={cat.id}
                            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm ${
                              cat.is_verified
                                ? "bg-green-100 text-green-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {cat.is_verified ? (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            ) : (
                              <Clock className="w-3.5 h-3.5" />
                            )}
                            {CATEGORY_LABELS[cat.category] || cat.category}
                            <button
                              onClick={() => handleVerifyCategory(cat.id, !cat.is_verified)}
                              className="ml-1 hover:opacity-70"
                            >
                              {cat.is_verified ? (
                                <XCircle className="w-4 h-4" />
                              ) : (
                                <CheckCircle2 className="w-4 h-4" />
                              )}
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Assignments */}
        {activeTab === "assignments" && (
          <div className="space-y-4">
            {assignments.length === 0 ? (
              <div className="text-center py-12">
                <Briefcase className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">Inga uppdrag</h3>
                <p className="text-muted-foreground">Det finns inga uppdrag i systemet ännu.</p>
              </div>
            ) : (
              assignments.map((assignment) => (
                <div
                  key={assignment.id}
                  className="bg-card rounded-xl p-6 border border-border"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-semibold mb-1">{assignment.title}</h3>
                      <p className="text-sm text-muted-foreground mb-2">
                        {assignment.company_name}
                      </p>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-xs font-medium bg-secondary text-secondary-foreground">
                          {CATEGORY_LABELS[assignment.required_category] || assignment.required_category}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-xs font-medium ${
                            assignment.status === "pending"
                              ? "bg-amber-100 text-amber-800"
                              : assignment.status === "accepted"
                              ? "bg-green-100 text-green-800"
                              : assignment.status === "declined"
                              ? "bg-red-100 text-red-800"
                              : "bg-blue-100 text-blue-800"
                          }`}
                        >
                          {assignment.status === "pending" && "Väntar"}
                          {assignment.status === "accepted" && "Accepterat"}
                          {assignment.status === "declined" && "Nekat"}
                          {assignment.status === "completed" && "Slutfört"}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {new Date(assignment.created_at).toLocaleDateString("sv-SE")}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Admin;
