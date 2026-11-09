import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { Eye, EyeOff, ArrowLeft, Loader2, Check, CheckCircle, Mail, RefreshCw, ExternalLink, ChevronDown, ChevronUp, AlertCircle } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { z } from "zod";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

import PageTransition from "@/components/PageTransition";
import SEO from "@/components/SEO";
import PlanSelectionStep from "@/components/auth/PlanSelectionStep";
import logo from "@/assets/logo.png";
import { hasAuthLinkError } from "@/lib/authLinkError";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useIsMobile } from "@/hooks/use-mobile";

const loginSchema = z.object({
  email: z.string().trim().email("Ogiltig e-postadress"),
  password: z.string().min(6, "Lösenordet måste vara minst 6 tecken"),
});

const signupSchema = z.object({
  fullName: z.string().trim().min(2, "Namn måste vara minst 2 tecken").max(100, "Namnet är för långt"),
  email: z.string().trim().email("Ogiltig e-postadress"),
  password: z.string().min(6, "Lösenordet måste vara minst 6 tecken"),
  confirmPassword: z.string(),
  acceptedTerms: z.boolean().refine((v) => v === true, {
    message: "Du måste godkänna användarvillkoren och integritetspolicyn",
  }),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Lösenorden matchar inte",
  path: ["confirmPassword"],
});

const resetSchema = z.object({
  email: z.string().trim().email("Ogiltig e-postadress"),
});

const resetPasswordSchema = z.object({
  password: z.string().min(6, "Lösenordet måste vara minst 6 tecken"),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Lösenorden matchar inte",
  path: ["confirmPassword"],
});

type ViewMode = "login" | "signup" | "forgot-password" | "reset-code" | "reset-success" | "email-verification" | "plan-selection" | "subscription-success";

const FreelancerAuth = () => {
  const isMobile = useIsMobile();
  const [searchParams] = useSearchParams();
  const subscriptionSuccess = searchParams.get("subscription_success") === "true";
  const subscriptionPlan = searchParams.get("plan");
  const modeParam = searchParams.get("mode");
  const [linkFailed] = useState(() => hasAuthLinkError(window.location.search, window.location.hash));

  const getInitialViewMode = (): ViewMode => {
    if (hasAuthLinkError(window.location.search, window.location.hash)) return "login";
    if (subscriptionSuccess) return "subscription-success";
    if (modeParam === "plan-selection") return "plan-selection";
    if (modeParam === "signup") return "signup";
    if (modeParam === "recovery" || window.location.hash.includes("type=recovery")) return "reset-code";
    return "login";
  };

  // A Cloud Auth recovery session is required before updating passwords.
  const [recoveryReady, setRecoveryReady] = useState(false);
  const [emailLinkType, setEmailLinkType] = useState<"signup" | "recovery">("signup");
  const [viewMode, setViewMode] = useState<ViewMode>(getInitialViewMode);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isResending, setIsResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  // Password reset through a native authenticated recovery session.
  const [resetOtpError, setResetOtpError] = useState<{ reason: string; message: string } | null>(null);
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [resetNewPassword, setResetNewPassword] = useState("");
  const [resetConfirmPassword, setResetConfirmPassword] = useState("");
  const [showResetPassword, setShowResetPassword] = useState(false);

  const [showTroubleshooting, setShowTroubleshooting] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  useEffect(() => {
    const firstError = Object.keys(errors)[0];
    if (!firstError) return;
    const field = document.getElementById(firstError);
    field?.focus({ preventScroll: true });
    field?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [errors]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [viewMode]);

  const { user, signIn, signUp, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const readFunctionPayload = async (data: unknown, error: unknown) => {
    if (data) return data as any;
    const context = (error as any)?.context;
    if (context && typeof context.json === "function") {
      try {
        return await context.json();
      } catch {
        return null;
      }
    }
    return null;
  };

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" && session) { setRecoveryReady(true); setViewMode("reset-code"); }
    });
    // Recovery links create a session before this page mounts.
    if (modeParam === "recovery") supabase.auth.getSession().then(({ data }) => setRecoveryReady(!!data.session));
    return () => subscription.unsubscribe();
  }, [modeParam]);

  // Resend cooldown timer
  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);




  useEffect(() => {
    // If user is logged in and subscription is successful, redirect to dashboard
    if (!loading && user?.email_confirmed_at && viewMode === "email-verification" && emailLinkType === "signup") {
      navigate("/dashboard", { replace: true });
      return;
    }
    if (!loading && user && subscriptionSuccess) {
      const timer = setTimeout(() => {
        navigate("/dashboard");
      }, 3000);
      return () => clearTimeout(timer);
    }
    
    // If user is logged in (not during subscription/verification flow), redirect to dashboard
    if (!loading && user && viewMode !== "plan-selection" && viewMode !== "subscription-success" && viewMode !== "email-verification" && viewMode !== "reset-code") {
      navigate("/dashboard");
    }
  }, [user, loading, navigate, viewMode, subscriptionSuccess, emailLinkType]);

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

        const { error } = await signIn(result.data.email, formData.password);
        if (!error) {
          sessionStorage.setItem("fh_show_welcome", "1");
        }
        if (error) {
          if (error.message.includes("Email not confirmed")) {
            setEmailLinkType("signup");
            setViewMode("email-verification");
          }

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
        const result = signupSchema.safeParse({ ...formData, acceptedTerms });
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

        const { error, data: signUpData } = await signUp(result.data.email, formData.password, result.data.fullName);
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
        } else if (signUpData?.user) {
          setFormData((current) => ({ ...current, email: result.data.email.toLowerCase(), password: "", confirmPassword: "" }));
          setEmailLinkType("signup");
          setViewMode("email-verification");
          setResendCooldown(60);
          toast({ title: "Kontrollera din inkorg", description: "Klicka på den säkra länken i mejlet för att verifiera kontot." });

        } else {
          toast({ title: "Kunde inte skapa kontot", description: "Försök igen om en stund.", variant: "destructive" });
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

        const { error } = await supabase.auth.resetPasswordForEmail(formData.email.trim().toLowerCase(), {
          redirectTo: `${window.location.origin}/frilansare/logga-in?mode=recovery`,
        });
        if (error) toast({ title: "Kunde inte skicka länken", description: "Försök igen om en stund.", variant: "destructive" });
        else {
          setEmailLinkType("recovery");
          setViewMode("email-verification");
          toast({ title: "Kontrollera din inkorg", description: "Om adressen finns registrerad skickas en säker återställningslänk." });
        }

      }
    } catch {
      toast({ title: "Kunde inte slutföra", description: "Kontrollera din internetanslutning och försök igen.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendCode = async () => {
    if (isResending || resendCooldown > 0) return;
    setIsResending(true);
    try {
      const email = formData.email.trim().toLowerCase();
      const { error } = emailLinkType === "recovery"
        ? await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/frilansare/logga-in?mode=recovery` })
        : await supabase.auth.resend({ type: "signup", email, options: { emailRedirectTo: `${window.location.origin}/frilansare/logga-in` } });
      if (error) toast({ title: "Kunde inte skicka länken", variant: "destructive" });
      else { setResendCooldown(60); toast({ title: emailLinkType === "recovery" ? "Ny återställningslänk skickad" : "Ny verifieringslänk skickad" }); }
    } catch {
      toast({ title: "Kunde inte skicka länken", description: "Kontrollera din internetanslutning och försök igen.", variant: "destructive" });
    } finally { setIsResending(false); }
  };

  const handleResetPassword = async () => {
    setResetOtpError(null);

    const passwordCheck = resetPasswordSchema.safeParse({
      password: resetNewPassword,
      confirmPassword: resetConfirmPassword,
    });
    if (!passwordCheck.success) {
      const first = passwordCheck.error.errors[0]?.message || "Ogiltigt lösenord";
      setResetOtpError({ reason: "weak_password", message: first });
      return;
    }

    setIsResettingPassword(true);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session || !recoveryReady) {
        setResetOtpError({ reason: "link_required", message: "Öppna den giltiga återställningslänken i mejlet först." });
        return;
      }
      const { data, error } = await supabase.auth.updateUser({ password: resetNewPassword });
      const payload: any = await readFunctionPayload(data, error);

      if (payload?.error) {
        setResetOtpError({ reason: payload.error, message: payload.message || "Kunde inte återställa lösenordet." });
        return;
      }

      if (error || !data?.user) {
        setResetOtpError({ reason: "unknown", message: "Kunde inte återställa lösenordet. Försök igen." });
        return;
      }

      await supabase.auth.signOut();
      setRecoveryReady(false);
      toast({ title: "Lösenordet är återställt", description: "Logga in med ditt nya lösenord." });
      setViewMode("login");

    } finally {
      setIsResettingPassword(false);
    }
  };

  const resetForm = () => {
    setErrors({});
    setFormData({ fullName: "", email: "", password: "", confirmPassword: "" });
    setAcceptedTerms(false);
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
      case "reset-code": return "Välj nytt lösenord";
      case "reset-success": return "Lösenordet är återställt";
      case "email-verification": return emailLinkType === "recovery" ? "Kontrollera din inkorg" : "Verifiera din e-post";
      case "plan-selection": return "Välj din plan";
      case "subscription-success": return "Välkommen till Frilanshem!";
    }
  };

  const getDescription = () => {
    switch (viewMode) {
      case "login": return "Välkommen tillbaka! Logga in för att se dina uppdrag.";
      case "signup": return "Registrera dig för att börja ta emot uppdrag.";
      case "forgot-password": return "Ange din e-postadress så skickar vi en säker återställningslänk.";
      case "reset-code": return "Öppna länken i mejlet och välj ett nytt lösenord.";
      case "reset-success": return "Du kan nu logga in med ditt nya lösenord.";
      case "email-verification": return "Klicka på länken i mejlet. Kontrollera även skräpposten.";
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
      <div className="min-h-[100dvh] bg-background flex flex-col">
        {/* Header */}
        <header className="px-5 pt-4 pb-2 md:px-12 md:py-6">
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: "spring", stiffness: 400, damping: 20 }}
            className="inline-block"
          >
            <Link
              to="/"
              className="inline-flex items-center gap-2 h-10 px-4 md:px-5 rounded-full border border-border/60 bg-card/40 text-sm font-medium text-foreground/80 hover:text-foreground hover:border-border hover:bg-secondary/60 hover:shadow-[0_4px_20px_rgba(255,255,255,0.08)] transition-all duration-200"
            >
              <ArrowLeft className="w-4 h-4" />
              Tillbaka
            </Link>
          </motion.div>
        </header>

        {/* Main content */}
        <div className="flex-1 flex items-start justify-center px-5 pt-2 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:items-center md:px-6 md:pt-0 md:pb-12">
          <div className="w-full max-w-md">
            {/* Logo */}
            <div className="flex justify-center mb-3 md:mb-8">
              <img src={logo} alt="Frilanshem – hitta frilansare i Sverige" className="h-12 w-auto md:h-16" />
            </div>

            {/* Title */}
            <div className="text-center mb-5 md:mb-8 md:min-h-[72px]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={viewMode + "-title"}
                  initial={isMobile ? { opacity: 0 } : { opacity: 0, y: 6 }}
                  animate={isMobile ? { opacity: 1 } : { opacity: 1, y: 0 }}
                  exit={isMobile ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: isMobile ? 0.18 : 0.5, ease: [0.22, 1, 0.36, 1] }}
                >
                  <h1 className="text-[1.65rem] font-semibold leading-tight md:heading-md mb-1.5 md:mb-2">{getTitle()}</h1>
                  <p className="text-sm leading-snug text-muted-foreground md:text-base md:leading-relaxed">{getDescription()}</p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Subscription Success View */}
            {linkFailed && (
              <div role="alert" className="mb-5 rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-foreground">
                Länken har gått ut eller har redan använts. Logga in om du redan verifierat kontot. Annars kan du begära en ny verifieringslänk efter ett inloggningsförsök.
              </div>
            )}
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

            {/* Password reset: OTP + new password */}
            {viewMode === "reset-code" && (
              <div className="space-y-6">
                <div className="flex justify-center">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                    <Mail className="w-8 h-8 text-primary" />
                  </div>
                </div>


                <div>
                  <label htmlFor="resetNewPassword" className="block text-sm font-medium mb-2">Nytt lösenord</label>
                  <div className="relative">
                    <input
                      id="resetNewPassword"
                      name="new-password"
                      autoComplete="new-password"
                      type={showResetPassword ? "text" : "password"}
                      value={resetNewPassword}
                      onChange={(e) => setResetNewPassword(e.target.value)}
                      className="w-full h-12 px-4 pr-12 rounded-lg border border-input bg-background text-white focus:outline-none focus:ring-2 focus:ring-ring"
                      placeholder="Minst 6 tecken"
                    />
                    <button
                      type="button"
                      onClick={() => setShowResetPassword(!showResetPassword)}
                      aria-label={showResetPassword ? "Dölj lösenord" : "Visa lösenord"}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showResetPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="resetConfirmPassword" className="block text-sm font-medium mb-2">Bekräfta nytt lösenord</label>
                  <input
                    id="resetConfirmPassword"
                    name="confirm-new-password"
                    autoComplete="new-password"
                    type="password"
                    value={resetConfirmPassword}
                    onChange={(e) => setResetConfirmPassword(e.target.value)}
                    className="w-full h-12 px-4 rounded-lg border border-input bg-background text-white focus:outline-none focus:ring-2 focus:ring-ring"
                    placeholder="Upprepa lösenordet"
                  />
                </div>


                {resetOtpError && (
                  <div
                    role="alert"
                    aria-live="assertive"
                    className="rounded-xl border border-destructive/40 bg-destructive/10 p-3 animate-fade-in"
                  >
                    <p className="flex items-start gap-2 text-sm text-destructive">
                      <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                      <span>{resetOtpError.message}</span>
                    </p>
                  </div>
                )}

                <button
                  onClick={handleResetPassword}
                  disabled={
                    !recoveryReady ||
                    resetNewPassword.length < 6 ||
                    resetConfirmPassword.length < 6 ||
                    isResettingPassword
                  }
                  className="w-full h-12 bg-white text-black rounded-full font-medium hover:bg-white/95 transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-[0_4px_16px_rgba(255,255,255,0.15)]"
                >
                  {isResettingPassword && <Loader2 className="w-4 h-4 animate-spin" />}
                  Återställ lösenord
                </button>

                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setViewMode("login");
                      setResetNewPassword("");
                      setResetConfirmPassword("");
                      setResetOtpError(null);
                    }}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Tillbaka till inloggning
                  </button>
                </div>
              </div>
            )}

            {/* Email Verification View */}
            {viewMode === "email-verification" && (
              <div className="space-y-5 text-center">
                <Mail className="w-12 h-12 mx-auto text-foreground" />
                <p className="break-words text-foreground">{formData.email}</p>
                <Button type="button" onClick={handleResendCode} disabled={isResending || resendCooldown > 0} className="w-full h-12 rounded-full font-semibold">
                  {isResending && <Loader2 className="h-4 w-4 animate-spin" />}
                  {resendCooldown > 0 ? `Ny länk om ${resendCooldown}s` : emailLinkType === "recovery" ? "Skicka ny återställningslänk" : "Skicka ny verifieringslänk"}
                </Button>
                <Button type="button" variant="ghost" onClick={() => setViewMode("login")} className="min-h-11 text-muted-foreground">Tillbaka till inloggning</Button>
              </div>
            )}

            {/* Login/Signup/Forgot Password Forms */}
            {(viewMode === "login" || viewMode === "signup" || viewMode === "forgot-password") && (
              <motion.div layout={!isMobile} transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={viewMode}
                  initial={isMobile ? { opacity: 0 } : { opacity: 0, y: 8 }}
                  animate={isMobile ? { opacity: 1 } : { opacity: 1, y: 0 }}
                  exit={isMobile ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: isMobile ? 0.18 : 0.5, ease: [0.22, 1, 0.36, 1] }}
                >
                {/* Form */}
                <form onSubmit={handleSubmit} noValidate className="space-y-4 md:space-y-5">
                  {viewMode === "signup" && (
                    <div>
                      <label htmlFor="fullName" className="block text-sm font-medium mb-1.5 md:mb-2">
                        Fullständigt namn
                      </label>
                      <input
                        id="fullName"
                        name="name"
                        autoComplete="name"
                        enterKeyHint="next"
                        aria-invalid={!!errors.fullName}
                        aria-describedby={errors.fullName ? "fullName-error" : undefined}
                        type="text"
                        value={formData.fullName}
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                        className="w-full h-12 px-4 text-base rounded-lg border border-border bg-card text-foreground placeholder:text-muted-foreground/60 transition-colors focus:border-foreground/50 focus:outline-none focus:ring-2 focus:ring-ring/20 aria-[invalid=true]:border-destructive"
                        placeholder="Ditt namn"
                      />
                      {errors.fullName && (
                        <p id="fullName-error" role="alert" className="text-sm text-destructive mt-1">{errors.fullName}</p>
                      )}
                    </div>
                  )}

                  <div>
                    <label htmlFor="email" className="block text-sm font-medium mb-1.5 md:mb-2">
                      E-postadress
                    </label>
                    <input
                      id="email"
                      name="email"
                      autoComplete="email"
                      autoCapitalize="none"
                      spellCheck={false}
                      inputMode="email"
                      enterKeyHint={viewMode === "forgot-password" ? "send" : "next"}
                      aria-invalid={!!errors.email}
                      aria-describedby={errors.email ? "email-error" : undefined}
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full h-12 px-4 text-base rounded-lg border border-border bg-card text-foreground placeholder:text-muted-foreground/60 transition-colors focus:border-foreground/50 focus:outline-none focus:ring-2 focus:ring-ring/20 aria-[invalid=true]:border-destructive"
                      placeholder="din@email.se"
                    />
                    {errors.email && (
                      <p id="email-error" role="alert" className="text-sm text-destructive mt-1">{errors.email}</p>
                    )}
                  </div>

                  {(viewMode === "login" || viewMode === "signup") && (
                    <div>
                      <label htmlFor="password" className="block text-sm font-medium mb-1.5 md:mb-2">
                        Lösenord
                      </label>
                      <div className="relative">
                        <input
                           id="password"
                           name="password"
                           autoComplete={viewMode === "signup" ? "new-password" : "current-password"}
                           enterKeyHint={viewMode === "signup" ? "next" : "go"}
                           aria-invalid={!!errors.password}
                           aria-describedby={errors.password ? "password-error" : undefined}
                           type={showPassword ? "text" : "password"}
                           value={formData.password}
                           onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                           className="w-full h-12 px-4 pr-12 text-base rounded-lg border border-border bg-card text-foreground placeholder:text-muted-foreground/60 transition-colors focus:border-foreground/50 focus:outline-none focus:ring-2 focus:ring-ring/20 aria-[invalid=true]:border-destructive"
                           placeholder={viewMode === "signup" ? "Minst 6 tecken" : "Ditt lösenord"}
                         />
                        <Button variant="ghost" size="icon"
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          aria-label={showPassword ? "Dölj lösenord" : "Visa lösenord"}
                          className="absolute right-0 top-0 h-12 w-12 text-muted-foreground hover:text-foreground"
                        >
                          {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </Button>
                      </div>
                      {errors.password && (
                        <p id="password-error" role="alert" className="text-sm text-destructive mt-1">{errors.password}</p>
                      )}
                    </div>
                  )}

                  {viewMode === "signup" && (
                    <div>
                      <label htmlFor="confirmPassword" className="block text-sm font-medium mb-1.5 md:mb-2">
                        Bekräfta lösenord
                      </label>
                      <input
                        id="confirmPassword"
                        name="confirm-password"
                        autoComplete="new-password"
                        enterKeyHint="done"
                        aria-invalid={!!errors.confirmPassword}
                        aria-describedby={errors.confirmPassword ? "confirmPassword-error" : undefined}
                        type={showPassword ? "text" : "password"}
                        value={formData.confirmPassword}
                        onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                        className="w-full h-12 px-4 text-base rounded-lg border border-border bg-card text-foreground placeholder:text-muted-foreground/60 transition-colors focus:border-foreground/50 focus:outline-none focus:ring-2 focus:ring-ring/20 aria-[invalid=true]:border-destructive"
                        placeholder="Upprepa lösenordet"
                      />
                      {errors.confirmPassword && (
                        <p id="confirmPassword-error" role="alert" className="text-sm text-destructive mt-1">{errors.confirmPassword}</p>
                      )}
                    </div>
                  )}

                  {viewMode === "signup" && (
                    <div>
                      <div className={`grid grid-cols-[2.75rem_minmax(0,1fr)] items-center rounded-lg border pl-1 pr-3 py-1 transition-colors ${acceptedTerms ? "border-foreground/40 bg-secondary" : "border-border bg-card"}`}>
                        <label htmlFor="acceptedTerms" className="flex min-h-11 cursor-pointer items-center justify-center">
                          <Checkbox id="acceptedTerms" checked={acceptedTerms} onCheckedChange={(checked) => setAcceptedTerms(checked === true)} className="h-5 w-5 rounded" aria-label="Godkänn användarvillkor och integritetspolicy" />
                        </label>
                        <div className="min-w-0">
                          <label htmlFor="acceptedTerms" className="flex min-h-6 cursor-pointer items-center text-sm font-medium leading-snug text-foreground">
                            Jag godkänner villkoren
                          </label>
                        <div className="flex flex-wrap items-center gap-x-3 text-xs text-muted-foreground">
                          <Link
                            to="/villkor"
                            target="_blank"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex min-h-8 items-center underline underline-offset-4 hover:text-foreground"
                          >
                            användarvillkor
                          </Link>
                          <Link
                            to="/integritetspolicy"
                            target="_blank"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex min-h-8 items-center underline underline-offset-4 hover:text-foreground"
                          >
                            integritetspolicy
                          </Link>
                        </div>
                        </div>
                      </div>
                      {errors.acceptedTerms && (
                        <p className="text-sm text-destructive mt-2">{errors.acceptedTerms}</p>
                      )}
                    </div>
                  )}

                  <Button
                    type="submit"
                    disabled={isSubmitting || (viewMode === "signup" && !acceptedTerms)}
                    className="w-full h-12 rounded-full font-medium disabled:cursor-not-allowed"
                  >
                    {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    {viewMode === "login" && "Logga in"}
                    {viewMode === "signup" && "Skapa konto"}
                    {viewMode === "forgot-password" && "Skicka återställningslänk"}
                  </Button>
                </form>

                {/* Toggle and forgot password */}
                <div className="mt-4 md:mt-6 text-center space-y-2 md:space-y-3">
                  {viewMode === "login" && (
                    <>
                      <Button variant="link"
                        type="button"
                        onClick={() => {
                          setViewMode("forgot-password");
                          resetForm();
                        }}
                        className="text-muted-foreground hover:text-foreground transition-colors text-sm"
                      >
                        Glömt lösenord?
                      </Button>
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
                      <Button variant="link"
                        type="button"
                        onClick={() => {
                          setViewMode("login");
                          resetForm();
                        }}
                        className="ml-1 min-h-11 px-2 text-foreground font-medium"
                      >
                        Logga in
                      </Button>
                    </p>
                  )}
                </div>
                </motion.div>
              </AnimatePresence>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </PageTransition>
  );
};

export default FreelancerAuth;
