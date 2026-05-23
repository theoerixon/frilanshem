import { useState, useEffect, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Eye, EyeOff, ArrowLeft, Loader2, CheckCircle, Mail, RefreshCw, ExternalLink, ChevronDown, ChevronUp, AlertCircle } from "lucide-react";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { z } from "zod";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import PageTransition from "@/components/PageTransition";
import SEO from "@/components/SEO";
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

type ViewMode = "login" | "signup" | "forgot-password" | "reset-sent" | "email-verification" | "plan-selection" | "subscription-success";

const FreelancerAuth = () => {
  const [searchParams] = useSearchParams();
  const subscriptionSuccess = searchParams.get("subscription_success") === "true";
  const subscriptionPlan = searchParams.get("plan");
  const modeParam = searchParams.get("mode");

  const getInitialViewMode = (): ViewMode => {
    if (subscriptionSuccess) return "subscription-success";
    if (modeParam === "plan-selection") return "plan-selection";
    if (modeParam === "signup") return "signup";
    return "login";
  };

  const [viewMode, setViewMode] = useState<ViewMode>(getInitialViewMode);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [otpCode, setOtpCode] = useState("");
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  
  const [showTroubleshooting, setShowTroubleshooting] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const { user, signIn, signUp, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isSocialLoading, setIsSocialLoading] = useState<"google" | "apple" | null>(null);

  const handleSocialLogin = async (provider: "google" | "apple") => {
    setIsSocialLoading(provider);
    try {
      const { error } = await lovable.auth.signInWithOAuth(provider, {
        redirect_uri: window.location.origin,
      });
      
      if (error) {
        toast({
          title: "Fel vid inloggning",
          description: `Kunde inte logga in med ${provider === "google" ? "Google" : "Apple"}. Försök igen.`,
          variant: "destructive",
        });
      }
    } catch (err) {
      console.error("Social login error:", err);
      toast({
        title: "Fel vid inloggning",
        description: "Ett oväntat fel uppstod. Försök igen.",
        variant: "destructive",
      });
    } finally {
      setIsSocialLoading(null);
    }
  };

  // Resend cooldown timer
  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  useEffect(() => {
    // If user is logged in and subscription is successful, redirect to dashboard
    if (!loading && user && subscriptionSuccess) {
      const timer = setTimeout(() => {
        navigate("/dashboard");
      }, 3000);
      return () => clearTimeout(timer);
    }
    
    // If user is logged in (not during subscription/verification flow), redirect to dashboard
    if (!loading && user && viewMode !== "plan-selection" && viewMode !== "subscription-success" && viewMode !== "email-verification") {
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

        const { error, data: signUpData } = await signUp(formData.email, formData.password, formData.fullName);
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
          // Send custom 4-digit verification code
          const userId = signUpData?.user?.id;
          if (userId) {
            localStorage.setItem("pending_verification_user_id", userId);
            localStorage.setItem("pending_verification_email", formData.email);
            localStorage.setItem("pending_verification_password", formData.password);
            await supabase.functions.invoke("send-verification-code", {
              body: { email: formData.email, user_id: userId, full_name: formData.fullName },
            });
          }
          setViewMode("email-verification");
          setResendCooldown(60);
          toast({
            title: "Verifieringskod skickad!",
            description: `Vi har skickat en 4-siffrig verifieringskod till ${formData.email}.`,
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

  const handleVerifyOtp = async () => {
    if (otpCode.length !== 4) return;
    setIsVerifyingOtp(true);
    try {
      const { data, error } = await supabase.functions.invoke("verify-custom-code", {
        body: { email: formData.email, code: otpCode },
      });
      if (error || !data?.success) {
        toast({
          title: "Felaktig kod",
          description: "Koden är ogiltig eller har gått ut. Försök igen eller begär en ny kod.",
          variant: "destructive",
        });
      } else {
        // Sign in user with stored password
        const password = localStorage.getItem("pending_verification_password") || formData.password;
        await supabase.auth.signInWithPassword({ email: formData.email, password });

        localStorage.removeItem("pending_verification_user_id");
        localStorage.removeItem("pending_verification_email");
        localStorage.removeItem("pending_verification_password");

        // Send welcome email (fire and forget)
        supabase.functions.invoke("send-welcome-email", {
          body: { name: formData.fullName, email: formData.email },
        }).catch((err) => console.error("Welcome email error:", err));
        
        navigate(`/verifierad?name=${encodeURIComponent(formData.fullName)}`);
      }
    } catch (err) {
      toast({
        title: "Ett fel uppstod",
        description: "Försök igen.",
        variant: "destructive",
      });
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const handleResendCode = async () => {
    if (!formData.email || isResending) return;
    setIsResending(true);
    try {
      const userId = localStorage.getItem("pending_verification_user_id");
      if (!userId) {
        toast({
          title: "Kunde inte skicka kod",
          description: "Sessionsdata saknas. Vänligen registrera dig på nytt.",
          variant: "destructive",
        });
        return;
      }
      const { error } = await supabase.functions.invoke("send-verification-code", {
        body: { email: formData.email, user_id: userId, full_name: formData.fullName },
      });
      if (error) {
        toast({
          title: "Kunde inte skicka kod",
          description: "Försök igen om en stund.",
          variant: "destructive",
        });
      } else {
        setResendCooldown(60);
        setOtpCode("");
        toast({
          title: "Ny kod skickad!",
          description: `Vi har skickat en ny verifieringskod till ${formData.email}. Kontrollera gärna även skräpposten.`,
        });
      }
    } finally {
      setIsResending(false);
    }
  };

  const resetForm = () => {
    setErrors({});
    setOtpCode("");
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
      case "email-verification": return "Verifiera din e-post";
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
      case "email-verification": return `Vi har skickat en 4-siffrig verifieringskod till ${formData.email}. Ange koden nedan.`;
      case "plan-selection": return "Välj den plan som passar dig bäst för att slutföra din registrering.";
      case "subscription-success": return `Din ${subscriptionPlan === "premium" ? "Premium" : "Standard"}-prenumeration är nu aktiv. Du omdirigeras till din dashboard...`;
    }
  };

  return (
    <PageTransition>
      <SEO
        title="Logga in för frilansare"
        description="Logga in eller registrera ditt frilansarkonto på Frilanshem. Få uppdrag, hantera profil och prenumeration på ett ställe."
        canonical="/frilansare/logga-in"
      />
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

            {/* Email Verification View */}
            {viewMode === "email-verification" && (
              <div className="space-y-6">
                <div className="flex justify-center">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                    <Mail className="w-8 h-8 text-primary" />
                  </div>
                </div>

                <div className="flex justify-center">
                  <InputOTP
                    maxLength={4}
                    value={otpCode}
                    onChange={setOtpCode}
                  >
                    <InputOTPGroup>
                      <InputOTPSlot index={0} />
                      <InputOTPSlot index={1} />
                      <InputOTPSlot index={2} />
                      <InputOTPSlot index={3} />
                    </InputOTPGroup>
                  </InputOTP>
                </div>

                <button
                  onClick={handleVerifyOtp}
                  disabled={otpCode.length !== 4 || isVerifyingOtp}
                  className="w-full h-12 bg-white text-black rounded-full font-medium hover:bg-white/95 transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-[0_4px_16px_rgba(255,255,255,0.15)]"
                >
                  {isVerifyingOtp && <Loader2 className="w-4 h-4 animate-spin" />}
                  Verifiera e-post
                </button>

                <div className="text-center space-y-2">
                  {/* Open mail app button */}
                  <a
                    href={`mailto:${formData.email}`}
                    onClick={(e) => {
                      e.preventDefault();
                      const domain = formData.email.split("@")[1]?.toLowerCase();
                      const mailUrls: Record<string, string> = {
                        "gmail.com": "https://mail.google.com",
                        "googlemail.com": "https://mail.google.com",
                        "outlook.com": "https://outlook.live.com",
                        "hotmail.com": "https://outlook.live.com",
                        "live.com": "https://outlook.live.com",
                        "yahoo.com": "https://mail.yahoo.com",
                        "icloud.com": "https://www.icloud.com/mail",
                      };
                      const url = mailUrls[domain] || `https://mail.${domain}`;
                      window.open(url, "_blank");
                    }}
                    className="inline-flex items-center justify-center gap-2 w-full h-11 rounded-full border border-border text-sm font-medium text-foreground hover:bg-accent/50 transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Öppna mailappen
                  </a>

                  <button
                    type="button"
                    onClick={handleResendCode}
                    disabled={isResending}
                    className="inline-flex items-center gap-2 text-sm font-medium text-foreground hover:underline disabled:opacity-50 disabled:no-underline"
                  >
                    {isResending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <RefreshCw className="w-4 h-4" />
                    )}
                    {isResending ? "Skickar ny kod..." : "Skicka ny kod nu"}
                  </button>
                  {resendCooldown > 0 && (
                    <p className="text-xs text-muted-foreground">
                      Senaste kod skickades för {60 - resendCooldown}s sedan.
                    </p>
                  )}
                </div>

                {/* Troubleshooting accordion */}
                <div className="border border-border rounded-xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setShowTroubleshooting(!showTroubleshooting)}
                    className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <AlertCircle className="w-4 h-4" />
                      Fick du inget mejl?
                    </span>
                    {showTroubleshooting ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                  {showTroubleshooting && (
                    <div className="px-4 pb-4 space-y-3 text-xs text-muted-foreground">
                      <div className="flex items-start gap-2">
                        <span className="text-foreground font-bold mt-0.5">1.</span>
                        <p>Kolla <strong className="text-foreground">skräppost/spam</strong>-mappen – ibland hamnar koden där.</p>
                      </div>
                      <div className="flex items-start gap-2">
                        <span className="text-foreground font-bold mt-0.5">2.</span>
                        <p>Dubbelkolla att <strong className="text-foreground">{formData.email}</strong> är rätt stavat.</p>
                      </div>
                      <div className="flex items-start gap-2">
                        <span className="text-foreground font-bold mt-0.5">3.</span>
                        <p>Vänta några minuter – ibland kan mejlet dröja lite.</p>
                      </div>
                      <div className="flex items-start gap-2">
                        <span className="text-foreground font-bold mt-0.5">4.</span>
                        <p>Tryck <strong className="text-foreground">"Skicka ny kod nu"</strong> ovan för att få en helt ny kod.</p>
                      </div>
                      <div className="pt-2 border-t border-border">
                        <p>Fungerar det fortfarande inte? Kontakta oss på <a href="mailto:support@frilanshem.se" className="text-foreground underline">support@frilanshem.se</a></p>
                      </div>
                    </div>
                  )}
                </div>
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
                        className="w-full h-12 px-4 rounded-lg border border-input bg-background text-white focus:outline-none focus:ring-2 focus:ring-ring"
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
                      className="w-full h-12 px-4 rounded-lg border border-input bg-background text-white focus:outline-none focus:ring-2 focus:ring-ring"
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
                           className="w-full h-12 px-4 pr-12 rounded-lg border border-input bg-background text-white focus:outline-none focus:ring-2 focus:ring-ring"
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
                        className="w-full h-12 px-4 rounded-lg border border-input bg-background text-white focus:outline-none focus:ring-2 focus:ring-ring"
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

                {/* Social login divider */}
                {(viewMode === "login" || viewMode === "signup") && (
                  <div className="mt-6">
                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-border"></div>
                      </div>
                      <div className="relative flex justify-center text-sm">
                        <span className="px-4 bg-background text-muted-foreground">eller fortsätt med</span>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-col gap-3">
                      {/* Google button */}
                      <button
                        type="button"
                        onClick={() => handleSocialLogin("google")}
                        disabled={isSocialLoading !== null}
                        className="w-full h-12 flex items-center justify-center gap-3 rounded-full border border-input bg-background hover:bg-muted transition-colors disabled:opacity-50"
                      >
                        {isSocialLoading === "google" ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                          <svg className="w-5 h-5" viewBox="0 0 24 24">
                            <path
                              fill="#4285F4"
                              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                            />
                            <path
                              fill="#34A853"
                              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                            />
                            <path
                              fill="#FBBC05"
                              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                            />
                            <path
                              fill="#EA4335"
                              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                            />
                          </svg>
                        )}
                        <span className="font-medium">Fortsätt med Google</span>
                      </button>

                      {/* Apple button */}
                      <button
                        type="button"
                        onClick={() => handleSocialLogin("apple")}
                        disabled={isSocialLoading !== null}
                        className="w-full h-12 flex items-center justify-center gap-3 rounded-full border border-input bg-background hover:bg-muted transition-colors disabled:opacity-50"
                      >
                        {isSocialLoading === "apple" ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
                          </svg>
                        )}
                        <span className="font-medium">Fortsätt med Apple</span>
                      </button>
                    </div>
                  </div>
                )}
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
