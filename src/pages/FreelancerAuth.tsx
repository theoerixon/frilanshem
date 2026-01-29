import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Eye, EyeOff, ArrowLeft, Loader2, CheckCircle } from "lucide-react";
import { z } from "zod";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import PageTransition from "@/components/PageTransition";
import PlanSelectionStep from "@/components/auth/PlanSelectionStep";
import logo from "@/assets/logo.png";

const loginSchema = z.object({
  email: z.string().trim().email("Ogiltig e-postadress"),
  password: z.string().min(6, "Lösenordet måste vara minst 6 tecken"),
});

const signupSchema = z.object({
  fullName: z.string().trim().min(2, "Namn måste vara minst 2 tecken").max(100, "Namnet är för långt"),
  email: z.string().trim().email("Ogiltig e-postadress"),
  password: z.string().min(6, "Lösenordet måste vara minst 6 tecken"),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Lösenorden matchar inte",
  path: ["confirmPassword"],
});

const resetSchema = z.object({
  email: z.string().trim().email("Ogiltig e-postadress"),
});

type ViewMode = "login" | "signup" | "forgot-password" | "reset-sent" | "plan-selection" | "subscription-success";

const FreelancerAuth = () => {
  const [searchParams] = useSearchParams();
  const subscriptionSuccess = searchParams.get("subscription_success") === "true";
  const subscriptionPlan = searchParams.get("plan");

  const [viewMode, setViewMode] = useState<ViewMode>(subscriptionSuccess ? "subscription-success" : "login");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const { user, signIn, signUp, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    // If user is logged in and subscription is successful, redirect to dashboard
    if (!loading && user && subscriptionSuccess) {
      const timer = setTimeout(() => {
        navigate("/dashboard");
      }, 3000);
      return () => clearTimeout(timer);
    }
    
    // If user is logged in (not during subscription flow), redirect to dashboard
    if (!loading && user && viewMode !== "plan-selection" && viewMode !== "subscription-success") {
      navigate("/dashboard");
    }
  }, [user, loading, navigate, viewMode, subscriptionSuccess]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setIsSubmitting(true);

    try {
      if (viewMode === "login") {
        const result = loginSchema.safeParse(formData);
        if (!result.success) {
          const fieldErrors: Record<string, string> = {};
          result.error.errors.forEach((err) => {
            if (err.path[0]) {
              fieldErrors[err.path[0] as string] = err.message;
            }
          });
          setErrors(fieldErrors);
          setIsSubmitting(false);
          return;
        }

        const { error } = await signIn(formData.email, formData.password);
        if (error) {
          const loginErrorMap: Record<string, string> = {
            "Invalid login credentials": "Felaktig e-post eller lösenord",
            "Email not confirmed": "Bekräfta din e-post först",
            "Too many requests": "För många försök. Försök igen senare",
          };

          let userMessage = "Ett fel uppstod vid inloggning. Försök igen.";
          for (const [pattern, message] of Object.entries(loginErrorMap)) {
            if (error.message.includes(pattern)) {
              userMessage = message;
              break;
            }
          }

          toast({
            title: "Fel vid inloggning",
            description: userMessage,
            variant: "destructive",
          });
        }
      } else if (viewMode === "signup") {
        const result = signupSchema.safeParse(formData);
        if (!result.success) {
          const fieldErrors: Record<string, string> = {};
          result.error.errors.forEach((err) => {
            if (err.path[0]) {
              fieldErrors[err.path[0] as string] = err.message;
            }
          });
          setErrors(fieldErrors);
          setIsSubmitting(false);
          return;
        }

        const { error } = await signUp(formData.email, formData.password, formData.fullName);
        if (error) {
          const signupErrorMap: Record<string, string> = {
            "already registered": "Det finns redan ett konto med denna e-postadress",
            "Password should be at least": "Lösenordet måste vara minst 6 tecken",
            "Invalid email": "Ogiltig e-postadress",
            "Too many requests": "För många försök. Försök igen senare",
          };

          let userMessage = "Ett fel uppstod vid registrering. Försök igen.";
          for (const [pattern, message] of Object.entries(signupErrorMap)) {
            if (error.message.includes(pattern)) {
              userMessage = message;
              break;
            }
          }

          toast({
            title: "Fel vid registrering",
            description: userMessage,
            variant: "destructive",
          });
        } else {
          // Notify admin about new signup
          try {
            await supabase.functions.invoke("notify-admin-new-signup", {
              body: {
                freelancerName: formData.fullName,
                freelancerEmail: formData.email,
                registeredAt: new Date().toISOString(),
              },
            });
            console.log("Admin notification sent");
          } catch (notifyError) {
            console.error("Failed to send admin notification:", notifyError);
          }

          // Move to plan selection
          setViewMode("plan-selection");
          toast({
            title: "Konto skapat!",
            description: "Välj nu din abonnemangsplan.",
          });
        }
      } else if (viewMode === "forgot-password") {
        const result = resetSchema.safeParse({ email: formData.email });
        if (!result.success) {
          const fieldErrors: Record<string, string> = {};
          result.error.errors.forEach((err) => {
            if (err.path[0]) {
              fieldErrors[err.path[0] as string] = err.message;
            }
          });
          setErrors(fieldErrors);
          setIsSubmitting(false);
          return;
        }

        const { error } = await supabase.auth.resetPasswordForEmail(formData.email, {
          redirectTo: `${window.location.origin}/frilansare/logga-in?reset=true`,
        });

        if (error) {
          toast({
            title: "Fel vid återställning",
            description: "Kunde inte skicka återställningslänk. Försök igen.",
            variant: "destructive",
          });
        } else {
          setViewMode("reset-sent");
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setErrors({});
    setFormData({ fullName: "", email: "", password: "", confirmPassword: "" });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const getTitle = () => {
    switch (viewMode) {
      case "login": return "Logga in som frilansare";
      case "signup": return "Skapa frilansarkonto";
      case "forgot-password": return "Återställ lösenord";
      case "reset-sent": return "E-post skickad";
      case "plan-selection": return "Välj din plan";
      case "subscription-success": return "Välkommen till Frilanshem!";
    }
  };

  const getDescription = () => {
    switch (viewMode) {
      case "login": return "Välkommen tillbaka! Logga in för att se dina uppdrag.";
      case "signup": return "Registrera dig för att börja ta emot uppdrag.";
      case "forgot-password": return "Ange din e-postadress så skickar vi en återställningslänk.";
      case "reset-sent": return `Vi har skickat en återställningslänk till ${formData.email}. Kontrollera din inkorg.`;
      case "plan-selection": return "Välj den plan som passar dig bäst för att slutföra din registrering.";
      case "subscription-success": return `Din ${subscriptionPlan === "premium" ? "Premium" : "Bas"}-prenumeration är nu aktiv. Du omdirigeras till din dashboard...`;
    }
  };

  return (
    <PageTransition>
      <div className="min-h-screen bg-background flex flex-col">
        {/* Header */}
        <header className="py-6 px-6 md:px-12">
          <a href="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm font-medium">Tillbaka till startsidan</span>
          </a>
        </header>

        {/* Main content */}
        <div className="flex-1 flex items-center justify-center px-6 pb-12">
          <div className="w-full max-w-md">
            {/* Logo */}
            <div className="flex justify-center mb-8">
              <img src={logo} alt="Frilanshem" className="h-12 w-auto" />
            </div>

            {/* Title */}
            <div className="text-center mb-8">
              <h1 className="heading-md mb-2">{getTitle()}</h1>
              <p className="text-muted-foreground">{getDescription()}</p>
            </div>

            {/* Subscription Success View */}
            {viewMode === "subscription-success" && (
              <div className="text-center space-y-6">
                <div className="flex justify-center">
                  <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center">
                    <CheckCircle className="w-8 h-8 text-green-500" />
                  </div>
                </div>
                <div className="flex items-center justify-center gap-2 text-muted-foreground">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Omdirigerar till dashboard...</span>
                </div>
              </div>
            )}

            {/* Plan Selection View */}
            {viewMode === "plan-selection" && (
              <PlanSelectionStep
                userEmail={formData.email}
                userName={formData.fullName}
              />
            )}

            {/* Reset sent confirmation */}
            {viewMode === "reset-sent" && (
              <div className="text-center">
                <button
                  type="button"
                  onClick={() => {
                    setViewMode("login");
                    resetForm();
                  }}
                  className="text-foreground font-medium hover:underline"
                >
                  Tillbaka till inloggning
                </button>
              </div>
            )}

            {/* Login/Signup/Forgot Password Forms */}
            {(viewMode === "login" || viewMode === "signup" || viewMode === "forgot-password") && (
              <>
                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                  {viewMode === "signup" && (
                    <div>
                      <label htmlFor="fullName" className="block text-sm font-medium mb-2">
                        Fullständigt namn
                      </label>
                      <input
                        id="fullName"
                        type="text"
                        value={formData.fullName}
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                        className="w-full h-12 px-4 rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                        placeholder="Ditt namn"
                      />
                      {errors.fullName && (
                        <p className="text-sm text-destructive mt-1">{errors.fullName}</p>
                      )}
                    </div>
                  )}

                  <div>
                    <label htmlFor="email" className="block text-sm font-medium mb-2">
                      E-postadress
                    </label>
                    <input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full h-12 px-4 rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                      placeholder="din@email.se"
                    />
                    {errors.email && (
                      <p className="text-sm text-destructive mt-1">{errors.email}</p>
                    )}
                  </div>

                  {(viewMode === "login" || viewMode === "signup") && (
                    <div>
                      <label htmlFor="password" className="block text-sm font-medium mb-2">
                        Lösenord
                      </label>
                      <div className="relative">
                        <input
                          id="password"
                          type={showPassword ? "text" : "password"}
                          value={formData.password}
                          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                          className="w-full h-12 px-4 pr-12 rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                          placeholder="••••••••"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        >
                          {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                      {errors.password && (
                        <p className="text-sm text-destructive mt-1">{errors.password}</p>
                      )}
                    </div>
                  )}

                  {viewMode === "signup" && (
                    <div>
                      <label htmlFor="confirmPassword" className="block text-sm font-medium mb-2">
                        Bekräfta lösenord
                      </label>
                      <input
                        id="confirmPassword"
                        type="password"
                        value={formData.confirmPassword}
                        onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                        className="w-full h-12 px-4 rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                        placeholder="••••••••"
                      />
                      {errors.confirmPassword && (
                        <p className="text-sm text-destructive mt-1">{errors.confirmPassword}</p>
                      )}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full h-12 bg-white text-black rounded-full font-medium hover:bg-white/95 transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-[0_4px_16px_rgba(255,255,255,0.15)]"
                  >
                    {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    {viewMode === "login" && "Logga in"}
                    {viewMode === "signup" && "Skapa konto"}
                    {viewMode === "forgot-password" && "Skicka återställningslänk"}
                  </button>
                </form>

                {/* Toggle and forgot password */}
                <div className="mt-6 text-center space-y-3">
                  {viewMode === "login" && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setViewMode("forgot-password");
                          resetForm();
                        }}
                        className="text-muted-foreground hover:text-foreground transition-colors text-sm"
                      >
                        Glömt lösenord?
                      </button>
                      <p className="text-muted-foreground">
                        Inget konto?
                        <button
                          type="button"
                          onClick={() => {
                            setViewMode("signup");
                            resetForm();
                          }}
                          className="ml-2 text-foreground font-medium hover:underline"
                        >
                          Registrera dig
                        </button>
                      </p>
                    </>
                  )}

                  {viewMode === "forgot-password" && (
                    <button
                      type="button"
                      onClick={() => {
                        setViewMode("login");
                        resetForm();
                      }}
                      className="text-foreground font-medium hover:underline"
                    >
                      Tillbaka till inloggning
                    </button>
                  )}

                  {viewMode === "signup" && (
                    <p className="text-muted-foreground">
                      Har du redan ett konto?
                      <button
                        type="button"
                        onClick={() => {
                          setViewMode("login");
                          resetForm();
                        }}
                        className="ml-2 text-foreground font-medium hover:underline"
                      >
                        Logga in
                      </button>
                    </p>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </PageTransition>
  );
};

export default FreelancerAuth;
