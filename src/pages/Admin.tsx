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
  Clock,
  PenLine,
  Eye,
  Download,
  Mail,
  Search
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import logo from "@/assets/logo-small.png";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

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

interface Signature {
  id: string;
  user_id: string | null;
  document_reference: string;
  signature_data: string;
  signer_name: string;
  signer_email: string | null;
  ip_address: string | null;
  user_agent: string | null;
  signed_at: string;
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

  const [activeTab, setActiveTab] = useState<"freelancers" | "assignments" | "signatures">("freelancers");
  const [freelancers, setFreelancers] = useState<FreelancerProfile[]>([]);
  const [categories, setCategories] = useState<FreelancerCategory[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [signatures, setSignatures] = useState<Signature[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [selectedSignature, setSelectedSignature] = useState<Signature | null>(null);
  const [signatureSearch, setSignatureSearch] = useState("");

  const filteredSignatures = signatures.filter((sig) => {
    if (!signatureSearch.trim()) return true;
    const searchLower = signatureSearch.toLowerCase();
    return (
      sig.signer_name.toLowerCase().includes(searchLower) ||
      (sig.signer_email?.toLowerCase().includes(searchLower) ?? false) ||
      sig.document_reference.toLowerCase().includes(searchLower)
    );
  });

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
    
    const [freelancersRes, categoriesRes, assignmentsRes, signaturesRes] = await Promise.all([
      supabase.from("freelancer_profiles").select("*").order("created_at", { ascending: false }),
      supabase.from("freelancer_categories").select("*"),
      supabase.from("assignments").select("*").order("created_at", { ascending: false }),
      supabase.from("signatures").select("*").order("signed_at", { ascending: false }),
    ]);

    if (freelancersRes.data) setFreelancers(freelancersRes.data);
    if (categoriesRes.data) setCategories(categoriesRes.data);
    if (assignmentsRes.data) setAssignments(assignmentsRes.data);
    if (signaturesRes.data) setSignatures(signaturesRes.data as Signature[]);
    
    setLoadingData(false);
  };

  const downloadSignature = (signature: Signature) => {
    const link = document.createElement('a');
    link.href = signature.signature_data;
    link.download = `signatur-${signature.signer_name.replace(/\s+/g, '-')}-${new Date(signature.signed_at).toISOString().split('T')[0]}.png`;
    link.click();
  };

  const handleVerifyFreelancer = async (freelancerId: string, verified: boolean, freelancerEmail?: string, freelancerName?: string) => {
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
      // Send approval notification email when verifying
      if (verified && freelancerEmail && freelancerName) {
        try {
          await supabase.functions.invoke("notify-freelancer-approved", {
            body: {
              freelancerName,
              freelancerEmail,
            },
          });
          console.log("Approval notification sent to:", freelancerEmail);
        } catch (notifyError) {
          console.error("Failed to send approval notification:", notifyError);
          // Don't show error to admin, verification was still successful
        }
      }

      toast({
        title: verified ? "Frilansare verifierad" : "Verifiering borttagen",
        description: verified ? `E-postbekräftelse skickad till ${freelancerEmail}` : undefined,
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
            Frilansare
            {freelancers.filter(f => !f.is_verified).length > 0 && (
              <span className="ml-1 px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                {freelancers.filter(f => !f.is_verified).length} nya
              </span>
            )}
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
          <button
            onClick={() => setActiveTab("signatures")}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors ${
              activeTab === "signatures"
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <PenLine className="w-4 h-4" />
            Signaturer ({signatures.length})
          </button>
        </div>

        {/* Freelancers */}
        {activeTab === "freelancers" && (
          <div className="space-y-8">
            {/* Pending verification section */}
            {(() => {
              const pendingFreelancers = freelancers.filter(f => !f.is_verified);
              const verifiedFreelancers = freelancers.filter(f => f.is_verified);
              
              return (
                <>
                  {/* Pending accounts */}
                  {pendingFreelancers.length > 0 && (
                    <div>
                      <div className="flex items-center gap-2 mb-4">
                        <Clock className="w-5 h-5 text-amber-600" />
                        <h2 className="text-lg font-semibold">Nya konton att granska ({pendingFreelancers.length})</h2>
                      </div>
                      <div className="space-y-4">
                        {pendingFreelancers.map((freelancer) => {
                          const freelancerCategories = getFreelancerCategories(freelancer.id);
                          
                          return (
                            <div
                              key={freelancer.id}
                              className="bg-amber-50 rounded-xl p-6 border border-amber-200"
                            >
                              <div className="flex items-start justify-between gap-4 mb-4">
                                <div>
                                  <div className="flex items-center gap-2 mb-1">
                                    <h3 className="text-lg font-semibold">{freelancer.full_name}</h3>
                                    <span className="px-2 py-0.5 rounded text-xs font-medium bg-amber-100 text-amber-800">
                                      Ny
                                    </span>
                                  </div>
                                  <p className="text-sm text-muted-foreground">{freelancer.email}</p>
                                  <p className="text-xs text-muted-foreground mt-1">
                                    Registrerad: {new Date(freelancer.created_at).toLocaleDateString("sv-SE")}
                                  </p>
                                </div>

                                <button
                                  onClick={() => handleVerifyFreelancer(freelancer.id, true, freelancer.email, freelancer.full_name)}
                                  className="h-9 px-4 rounded-full text-sm font-medium bg-green-600 text-white hover:bg-green-700 transition-colors"
                                >
                                  <CheckCircle2 className="w-4 h-4 inline mr-1" />
                                  Godkänn konto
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
                    </div>
                  )}

                  {/* Verified accounts */}
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <CheckCircle2 className="w-5 h-5 text-green-600" />
                      <h2 className="text-lg font-semibold">Verifierade frilansare ({verifiedFreelancers.length})</h2>
                    </div>
                    
                    {verifiedFreelancers.length === 0 ? (
                      <div className="text-center py-8 bg-card rounded-xl border border-border">
                        <Users className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                        <p className="text-muted-foreground">Inga verifierade frilansare ännu</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {verifiedFreelancers.map((freelancer) => {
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
                                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                                  </div>
                                  <p className="text-sm text-muted-foreground">{freelancer.email}</p>
                                  <p className="text-xs text-muted-foreground mt-1">
                                    Registrerad: {new Date(freelancer.created_at).toLocaleDateString("sv-SE")}
                                  </p>
                                </div>

                                <button
                                  onClick={() => handleVerifyFreelancer(freelancer.id, false)}
                                  className="h-9 px-4 rounded-full text-sm font-medium bg-red-100 text-red-700 hover:bg-red-200 transition-colors"
                                >
                                  Ta bort verifiering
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
                  </div>
                </>
              );
            })()}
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

        {/* Signatures */}
        {activeTab === "signatures" && (
          <div className="space-y-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Sök på namn, e-post eller dokumentreferens..."
                value={signatureSearch}
                onChange={(e) => setSignatureSearch(e.target.value)}
                className="pl-10"
              />
            </div>

            {filteredSignatures.length === 0 ? (
              <div className="text-center py-12">
                <PenLine className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">
                  {signatures.length === 0 ? "Inga signaturer" : "Inga träffar"}
                </h3>
                <p className="text-muted-foreground">
                  {signatures.length === 0
                    ? "Det finns inga signaturer i systemet ännu."
                    : "Inga signaturer matchar din sökning."}
                </p>
              </div>
            ) : (
              <>
                <p className="text-sm text-muted-foreground">
                  Visar {filteredSignatures.length} av {signatures.length} signaturer
                </p>
                {filteredSignatures.map((signature) => (
                <div
                  key={signature.id}
                  className="bg-card rounded-xl p-6 border border-border"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold">{signature.signer_name}</h3>
                        <span className="px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                          <CheckCircle2 className="w-3 h-3 inline mr-1" />
                          Signerad
                        </span>
                      </div>
                      
                      {signature.signer_email && (
                        <p className="text-sm text-muted-foreground flex items-center gap-1 mb-1">
                          <Mail className="w-3.5 h-3.5" />
                          {signature.signer_email}
                        </p>
                      )}
                      
                      <p className="text-xs text-muted-foreground mb-2">
                        Dokument: {signature.document_reference}
                      </p>
                      
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span>
                          Signerad: {new Date(signature.signed_at).toLocaleString("sv-SE")}
                        </span>
                        {signature.ip_address && (
                          <span>IP: {signature.ip_address}</span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setSelectedSignature(signature)}
                        className="h-9 px-3 rounded-lg text-sm font-medium bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-colors flex items-center gap-1"
                      >
                        <Eye className="w-4 h-4" />
                        Visa
                      </button>
                      <button
                        onClick={() => downloadSignature(signature)}
                        className="h-9 px-3 rounded-lg text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-colors flex items-center gap-1"
                      >
                        <Download className="w-4 h-4" />
                        Ladda ner
                      </button>
                    </div>
                  </div>
                </div>
                ))
              }
              </>
            )}
          </div>
        )}
      </div>

      {/* Signature Detail Modal */}
      <Dialog open={!!selectedSignature} onOpenChange={() => setSelectedSignature(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Signaturdetaljer</DialogTitle>
          </DialogHeader>
          
          {selectedSignature && (
            <div className="space-y-4 py-4">
              <div className="p-4 bg-muted rounded-lg">
                <h4 className="font-medium text-sm mb-2">Undertecknare</h4>
                <p className="text-sm">{selectedSignature.signer_name}</p>
                {selectedSignature.signer_email && (
                  <p className="text-xs text-muted-foreground">{selectedSignature.signer_email}</p>
                )}
              </div>

              <div className="p-4 bg-muted rounded-lg">
                <h4 className="font-medium text-sm mb-2">Dokument</h4>
                <p className="text-sm text-muted-foreground">{selectedSignature.document_reference}</p>
              </div>

              <div className="p-4 bg-muted rounded-lg">
                <h4 className="font-medium text-sm mb-2">Signatur</h4>
                <img
                  src={selectedSignature.signature_data}
                  alt="Signatur"
                  className="max-h-32 mx-auto border rounded bg-background p-2"
                />
              </div>

              <div className="p-4 bg-muted rounded-lg">
                <h4 className="font-medium text-sm mb-2">Verifieringsdata</h4>
                <div className="space-y-1 text-xs text-muted-foreground">
                  <p><strong>Signerad:</strong> {new Date(selectedSignature.signed_at).toLocaleString("sv-SE")}</p>
                  {selectedSignature.ip_address && (
                    <p><strong>IP-adress:</strong> {selectedSignature.ip_address}</p>
                  )}
                  {selectedSignature.user_agent && (
                    <p className="break-all"><strong>User Agent:</strong> {selectedSignature.user_agent}</p>
                  )}
                  <p><strong>ID:</strong> {selectedSignature.id}</p>
                </div>
              </div>

              <button
                onClick={() => downloadSignature(selectedSignature)}
                className="w-full h-10 rounded-lg text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                Ladda ner signatur
              </button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Admin;
