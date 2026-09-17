import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { Eye, EyeOff, ArrowLeft, Loader2, Check, CheckCircle, Mail, RefreshCw, ExternalLink, ChevronDown, ChevronUp, AlertCircle } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { z } from "zod";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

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
  // Kept in memory only – never persisted to localStorage (plaintext credential).
  const pendingPasswordRef = useRef<string>("");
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
  const [otpError, setOtpError] = useState<{ reason: string; message: string } | null>(null);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resendBlockedUntil, setResendBlockedUntil] = useState(0);
  const [blockedRemaining, setBlockedRemaining] = useState(0);

  // Password reset OTP flow
  const [resetOtp, setResetOtp] = useState("");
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

  // Resend cooldown timer
  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  // Blocked timer (ticks every second while blocked)
  useEffect(() => {
    if (resendBlockedUntil <= 0) {
      setBlockedRemaining(0);
      return;
    }
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((resendBlockedUntil - Date.now()) / 1000));
      setBlockedRemaining(remaining);
      if (remaining === 0) setResendBlockedUntil(0);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [resendBlockedUntil]);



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
        if (!error) {
          sessionStorage.setItem("fh_show_welcome", "1");
        }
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
            const { data, error: verificationError } = await supabase.functions.invoke("send-verification-code", {
              body: { email: formData.email, user_id: userId, full_name: formData.fullName },
            });

            const payload = await readFunctionPayload(data, verificationError);

            if (verificationError || payload?.error) {
              const message =
                payload?.message ||
                (payload?.error === "already_verified"
                  ? "Din e-postadress är redan verifierad. Logga in direkt."
                  : "Kunde inte skicka verifieringskoden. Försök igen.");

              localStorage.removeItem("pending_verification_user_id");
              localStorage.removeItem("pending_verification_email");
              pendingPasswordRef.current = "";

              toast({
                title: payload?.error === "already_verified" || payload?.error === "account_not_available" ? "Kontot finns redan" : "Kunde inte skicka kod",
                description: message,
                variant: payload?.error === "already_verified" ? "default" : "destructive",
              });

              if (payload?.error === "already_verified" || payload?.error === "account_not_available") {
                setViewMode("login");
              }
              return;
            }

            localStorage.setItem("pending_verification_user_id", userId);
            localStorage.setItem("pending_verification_email", formData.email.trim().toLowerCase());
            pendingPasswordRef.current = formData.password;
          } else {
            toast({
              title: "Kontot finns redan",
              description: "Logga in istället eller använd återställ lösenord.",
              variant: "destructive",
            });
            setViewMode("login");
            return;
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

        const { data, error } = await supabase.functions.invoke("send-password-reset-code", {
          body: { email: formData.email.trim().toLowerCase() },
        });

        const payload = await readFunctionPayload(data, error);

        if (payload?.error === "rate_limited") {
          const retryAfter = Number(payload.retry_after) || 30;
          toast({
            title: "Vänta lite",
            description: payload.message || `Försök igen om ${retryAfter}s.`,
            variant: "destructive",
          });
          return;
        }

        if (error && !payload?.success) {
          toast({
            title: "Fel vid återställning",
            description: payload?.message || "Kunde inte skicka verifieringskoden. Försök igen.",
            variant: "destructive",
          });
        } else {
          setResetOtp("");
          setResetOtpError(null);
          setResetNewPassword("");
          setResetConfirmPassword("");
          localStorage.setItem("pending_reset_email", formData.email.trim().toLowerCase());
          setViewMode("reset-code");
          toast({
            title: "Verifieringskod skickad",
            description: `Om ${formData.email} finns registrerad har vi skickat en 4-siffrig kod dit.`,
          });
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (otpCode.length !== 4) return;
    setIsVerifyingOtp(true);
    setOtpError(null);
    try {
      const verificationEmail = (formData.email || localStorage.getItem("pending_verification_email") || "").trim().toLowerCase();
      const verificationUserId = localStorage.getItem("pending_verification_user_id");

      if (!verificationEmail || !verificationUserId) {
        setOtpError({
          reason: "verification_session_missing",
          message: "Verifieringssessionen saknas. Registrera dig på nytt för att få en ny kod.",
        });
        toast({
          title: "Session saknas",
          description: "Registrera dig på nytt för att få en ny kod.",
          variant: "destructive",
        });
        return;
      }

      const { data, error } = await supabase.functions.invoke("verify-custom-code", {
        body: { email: verificationEmail, code: otpCode, user_id: verificationUserId },
      });

      // Parse structured error body from FunctionsHttpError
      const payload: any = await readFunctionPayload(data, error);

      if (payload?.error) {
        const reason: string = payload.error;
        const message: string =
          payload.message ||
          (reason === "invalid_code"
            ? "Koden stämmer inte. Kontrollera siffrorna och försök igen."
            : reason === "code_expired"
            ? "Koden har gått ut. Begär en ny kod för att fortsätta."
            : reason === "code_used"
            ? "Den här koden har redan använts. Begär en ny kod."
            : reason === "already_verified"
            ? "Din e-postadress är redan verifierad. Logga in direkt."
            : reason === "verification_session_missing"
            ? "Verifieringssessionen saknas. Registrera dig på nytt för att få en ny kod."
            : reason === "account_not_available"
            ? "Kontot kunde inte verifieras. Logga in eller återställ lösenordet."
            : "Kunde inte verifiera koden. Försök igen.");

        setOtpError({ reason, message });
        setOtpCode("");

        if (reason === "already_verified") {
          toast({ title: "Redan verifierad", description: message });
          setViewMode("login");
          return;
        }

        toast({
          title:
            reason === "invalid_code"
              ? "Felaktig kod"
              : reason === "code_expired"
              ? "Koden har gått ut"
              : reason === "code_used"
              ? "Koden är redan använd"
              : reason === "verification_session_missing"
              ? "Session saknas"
              : reason === "account_not_available"
              ? "Kontot kunde inte verifieras"
              : "Verifiering misslyckades",
          description: message,
          variant: "destructive",
        });
        return;
      }

      if (error || !data?.success) {
        setOtpError({
          reason: "unknown",
          message: "Kunde inte verifiera koden. Försök igen om en stund.",
        });
        toast({
          title: "Ett fel uppstod",
          description: "Försök igen om en stund.",
          variant: "destructive",
        });
        return;
      }

      // Sign in user with stored password
      const password = pendingPasswordRef.current || formData.password;
      if (password) {
        await supabase.auth.signInWithPassword({ email: verificationEmail, password });
      }
      pendingPasswordRef.current = "";

      localStorage.removeItem("pending_verification_user_id");
      localStorage.removeItem("pending_verification_email");


      // Send welcome email (fire and forget)
      supabase.functions.invoke("send-welcome-email", {
        body: { name: formData.fullName, email: verificationEmail },
      }).catch((err) => console.error("Welcome email error:", err));

      navigate(`/verifierad?name=${encodeURIComponent(formData.fullName)}`);
    } catch (err) {
      setOtpError({ reason: "unknown", message: "Ett oväntat fel uppstod. Försök igen." });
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
    if (resendCooldown > 0) {
      toast({
        title: "Vänta lite",
        description: `Du kan begära en ny kod om ${resendCooldown}s.`,
      });
      return;
    }
    if (blockedRemaining > 0) {
      const mins = Math.ceil(blockedRemaining / 60);
      toast({
        title: "Tillfälligt spärrad",
        description: `För många försök. Försök igen om ca ${mins} min.`,
        variant: "destructive",
      });
      return;
    }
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
      const verificationEmail = (formData.email || localStorage.getItem("pending_verification_email") || "").trim().toLowerCase();
      const { data, error } = await supabase.functions.invoke("send-verification-code", {
        body: { email: verificationEmail, user_id: userId, full_name: formData.fullName },
      });

      // supabase-js wraps non-2xx as FunctionsHttpError; parse the body when available
      const payload: any = await readFunctionPayload(data, error);


      if (payload?.error === "rate_limited") {
        const retryAfter = Number(payload.retry_after) || 30;
        if (payload.reason === "blocked") {
          setResendBlockedUntil(Date.now() + retryAfter * 1000);
          toast({
            title: "Tillfälligt spärrad",
            description: `Du har begärt för många koder. Försök igen om ca ${Math.ceil(retryAfter / 60)} min.`,
            variant: "destructive",
          });
        } else {
          setResendCooldown(retryAfter);
          toast({
            title: "Vänta lite",
            description: `Du kan begära en ny kod om ${retryAfter}s.`,
          });
        }
        return;
      }

      if (error) {
        toast({
          title: "Kunde inte skicka kod",
          description: payload?.message || "Försök igen om en stund.",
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


  const handleResetPassword = async () => {
    setResetOtpError(null);

    if (resetOtp.length !== 4) {
      setResetOtpError({ reason: "invalid_code", message: "Ange den 4-siffriga koden." });
      return;
    }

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
      const email = (formData.email || localStorage.getItem("pending_reset_email") || "").trim().toLowerCase();
      if (!email) {
        setResetOtpError({ reason: "verification_session_missing", message: "Session saknas. Begär en ny kod." });
        return;
      }

      const { data, error } = await supabase.functions.invoke("verify-password-reset-code", {
        body: { email, code: resetOtp, new_password: resetNewPassword },
      });

      const payload: any = await readFunctionPayload(data, error);

      if (payload?.error) {
        setResetOtpError({ reason: payload.error, message: payload.message || "Kunde inte återställa lösenordet." });
        return;
      }

      if (error || !data?.success) {
        setResetOtpError({ reason: "unknown", message: "Kunde inte återställa lösenordet. Försök igen." });
        return;
      }

      // Sign in with the new password
      const { error: signInErr } = await supabase.auth.signInWithPassword({
        email,
        password: resetNewPassword,
      });

      localStorage.removeItem("pending_reset_email");

      if (signInErr) {
        toast({
          title: "Lösenordet är återställt",
          description: "Logga in med ditt nya lösenord.",
        });
        setViewMode("login");
        setFormData((prev) => ({ ...prev, email, password: "" }));
        return;
      }

      toast({ title: "Lösenordet är återställt", description: "Du är nu inloggad." });
      navigate("/dashboard");
    } finally {
      setIsResettingPassword(false);
    }
  };

  const resetForm = () => {
    setErrors({});
    setOtpCode("");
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
      case "reset-code": return "Ange verifieringskod";
      case "reset-success": return "Lösenordet är återställt";
      case "email-verification": return "Verifiera din e-post";
      case "plan-selection": return "Välj din plan";
      case "subscription-success": return "Välkommen till Frilanshem!";
    }
  };

  const getDescription = () => {
    switch (viewMode) {
      case "login": return "Välkommen tillbaka! Logga in för att se dina uppdrag.";
      case "signup": return "Registrera dig för att börja ta emot uppdrag.";
      case "forgot-password": return "Ange din e-postadress så skickar vi en 4-siffrig verifieringskod.";
      case "reset-code": return `Vi har skickat en 4-siffrig kod till ${formData.email}. Ange koden och välj ett nytt lösenord.`;
      case "reset-success": return "Du kan nu logga in med ditt nya lösenord.";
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
        <div className="flex-1 flex items-start justify-center px-5 pt-2 pb-6 md:items-center md:px-6 md:pt-0 md:pb-12">
          <div className="w-full max-w-md">
            {/* Logo */}
            <div className="flex justify-center mb-3 md:mb-8">
              <img src={logo} alt="Frilanshem – hitta kvalitetsgranskade frilansare i Sverige" className="h-12 w-auto md:h-16" />
            </div>

            {/* Title */}
            <div className="text-center mb-5 md:mb-8 md:min-h-[72px]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={viewMode + "-title"}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                >
                  <h1 className="text-[1.65rem] font-semibold leading-tight md:heading-md mb-1.5 md:mb-2">{getTitle()}</h1>
                  <p className="text-sm leading-snug text-muted-foreground md:text-base md:leading-relaxed">{getDescription()}</p>
                </motion.div>
              </AnimatePresence>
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

            {/* Password reset: OTP + new password */}
            {viewMode === "reset-code" && (
              <div className="space-y-6">
                <div className="flex justify-center">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                    <Mail className="w-8 h-8 text-primary" />
                  </div>
                </div>

                <div className="flex justify-center">
                  <InputOTP
                    maxLength={4}
                    value={resetOtp}
                    onChange={(v) => {
                      setResetOtp(v);
                      if (resetOtpError) setResetOtpError(null);
                    }}
                  >
                    <InputOTPGroup>
                      <InputOTPSlot index={0} className={resetOtpError ? "border-destructive" : undefined} />
                      <InputOTPSlot index={1} className={resetOtpError ? "border-destructive" : undefined} />
                      <InputOTPSlot index={2} className={resetOtpError ? "border-destructive" : undefined} />
                      <InputOTPSlot index={3} className={resetOtpError ? "border-destructive" : undefined} />
                    </InputOTPGroup>
                  </InputOTP>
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
                    resetOtp.length !== 4 ||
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
                      setResetOtp("");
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
                    onChange={(v) => {
                      setOtpCode(v);
                      if (otpError) setOtpError(null);
                    }}
                  >
                    <InputOTPGroup>
                      <InputOTPSlot index={0} className={otpError ? "border-destructive" : undefined} />
                      <InputOTPSlot index={1} className={otpError ? "border-destructive" : undefined} />
                      <InputOTPSlot index={2} className={otpError ? "border-destructive" : undefined} />
                      <InputOTPSlot index={3} className={otpError ? "border-destructive" : undefined} />
                    </InputOTPGroup>
                  </InputOTP>
                </div>

                {otpError && (
                  <div
                    role="alert"
                    aria-live="assertive"
                    className="rounded-xl border border-destructive/40 bg-destructive/10 p-3 space-y-2 animate-fade-in"
                  >
                    <p className="flex items-start gap-2 text-sm text-destructive">
                      <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                      <span>{otpError.message}</span>
                    </p>
                    {(otpError.reason === "code_expired" ||
                      otpError.reason === "code_used" ||
                      otpError.reason === "invalid_code") && (
                      <button
                        type="button"
                        onClick={handleResendCode}
                        disabled={isResending || resendCooldown > 0 || blockedRemaining > 0}
                        className="inline-flex items-center gap-2 text-xs font-medium text-foreground hover:underline disabled:opacity-50 disabled:no-underline disabled:cursor-not-allowed"
                      >
                        {isResending ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <RefreshCw className="w-3.5 h-3.5" />
                        )}
                        {isResending
                          ? "Skickar ny kod..."
                          : blockedRemaining > 0
                          ? `Spärrad – ${Math.ceil(blockedRemaining / 60)} min`
                          : resendCooldown > 0
                          ? `Ny kod om ${resendCooldown}s`
                          : "Skicka ny kod nu"}
                      </button>
                    )}
                  </div>
                )}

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
                    disabled={isResending || resendCooldown > 0 || blockedRemaining > 0}
                    aria-live="polite"
                    className="inline-flex items-center gap-2 text-sm font-medium text-foreground hover:underline disabled:opacity-50 disabled:no-underline disabled:cursor-not-allowed"
                  >
                    {isResending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <RefreshCw className="w-4 h-4" />
                    )}
                    {isResending
                      ? "Skickar ny kod..."
                      : blockedRemaining > 0
                      ? `Spärrad – försök igen om ${Math.ceil(blockedRemaining / 60)} min`
                      : resendCooldown > 0
                      ? `Skicka ny kod om ${resendCooldown}s`
                      : "Skicka ny kod nu"}
                  </button>
                  {blockedRemaining > 0 ? (
                    <p className="text-xs text-destructive flex items-center justify-center gap-1.5" role="status">
                      <AlertCircle className="w-3.5 h-3.5" />
                      För många försök – nya koder är tillfälligt spärrade.
                    </p>
                  ) : resendCooldown > 0 ? (
                    <p className="text-xs text-muted-foreground" role="status">
                      Ny kod skickad. Du kan begära igen om {resendCooldown}s.
                    </p>
                  ) : null}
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
              <motion.div layout transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={viewMode}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                >
                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-3 md:space-y-4">
                  {viewMode === "signup" && (
                    <div>
                      <label htmlFor="fullName" className="block text-sm font-medium mb-1.5 md:mb-2">
                        Fullständigt namn
                      </label>
                      <input
                        id="fullName"
                        type="text"
                        value={formData.fullName}
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                        className="w-full h-11 md:h-12 px-4 rounded-lg border border-input bg-background text-white focus:outline-none focus:ring-2 focus:ring-ring"
                        placeholder="Ditt namn"
                      />
                      {errors.fullName && (
                        <p className="text-sm text-destructive mt-1">{errors.fullName}</p>
                      )}
                    </div>
                  )}

                  <div>
                    <label htmlFor="email" className="block text-sm font-medium mb-1.5 md:mb-2">
                      E-postadress
                    </label>
                    <input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full h-11 md:h-12 px-4 rounded-lg border border-input bg-background text-white focus:outline-none focus:ring-2 focus:ring-ring"
                      placeholder="din@email.se"
                    />
                    {errors.email && (
                      <p className="text-sm text-destructive mt-1">{errors.email}</p>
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
                           type={showPassword ? "text" : "password"}
                           value={formData.password}
                           onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                           className="w-full h-11 md:h-12 px-4 pr-12 rounded-lg border border-input bg-background text-white focus:outline-none focus:ring-2 focus:ring-ring"
                           placeholder="••••••••"
                         />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          aria-label={showPassword ? "Dölj lösenord" : "Visa lösenord"}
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
                      <label htmlFor="confirmPassword" className="block text-sm font-medium mb-1.5 md:mb-2">
                        Bekräfta lösenord
                      </label>
                      <input
                        id="confirmPassword"
                        type="password"
                        value={formData.confirmPassword}
                        onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                        className="w-full h-11 md:h-12 px-4 rounded-lg border border-input bg-background text-white focus:outline-none focus:ring-2 focus:ring-ring"
                        placeholder="••••••••"
                      />
                      {errors.confirmPassword && (
                        <p className="text-sm text-destructive mt-1">{errors.confirmPassword}</p>
                      )}
                    </div>
                  )}

                  {viewMode === "signup" && (
                    <div>
                      <button
                        type="button"
                        onClick={() => setAcceptedTerms(!acceptedTerms)}
                        aria-pressed={acceptedTerms}
                        className={`w-full flex items-start gap-2.5 text-left rounded-xl md:rounded-2xl border px-3 py-2.5 md:p-4 transition-all duration-200 ${
                          acceptedTerms
                            ? "border-white/25 bg-white/[0.06] shadow-[0_8px_30px_rgba(0,0,0,0.35)]"
                            : "border-white/10 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]"
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-md border transition-all duration-200 ${
                            acceptedTerms
                              ? "border-white bg-white"
                              : "border-white/30 bg-transparent"
                          }`}
                        >
                          {acceptedTerms && <Check className="h-3.5 w-3.5 text-black" strokeWidth={3} />}
                        </span>
                        <span className="text-xs leading-relaxed text-white/80 md:text-sm">
                          Jag godkänner Frilanshems{" "}
                          <Link
                            to="/villkor"
                            target="_blank"
                            onClick={(e) => e.stopPropagation()}
                            className="text-white underline underline-offset-4 hover:text-white/80"
                          >
                            användarvillkor
                          </Link>{" "}
                          och{" "}
                          <Link
                            to="/integritetspolicy"
                            target="_blank"
                            onClick={(e) => e.stopPropagation()}
                            className="text-white underline underline-offset-4 hover:text-white/80"
                          >
                            integritetspolicy
                          </Link>
                          .
                        </span>
                      </button>
                      {errors.acceptedTerms && (
                        <p className="text-sm text-destructive mt-2">{errors.acceptedTerms}</p>
                      )}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting || (viewMode === "signup" && !acceptedTerms)}
                    className="w-full h-11 md:h-12 bg-white text-black rounded-full font-medium hover:bg-white/95 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-[0_4px_16px_rgba(255,255,255,0.15)]"
                  >
                    {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    {viewMode === "login" && "Logga in"}
                    {viewMode === "signup" && "Skapa konto"}
                    {viewMode === "forgot-password" && "Skicka verifieringskod"}
                  </button>
                </form>

                {/* Toggle and forgot password */}
                <div className="mt-4 md:mt-6 text-center space-y-2 md:space-y-3">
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
