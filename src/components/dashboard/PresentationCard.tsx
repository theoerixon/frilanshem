import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  Loader2,
  Check,
  Save,
  Paperclip,
  LinkIcon,
  
  Download,
  RefreshCw,
  Trash2,
  AlertCircle,
  AlertTriangle,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const MAX_LENGTH = 1000;
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const ACCEPTED = ".pdf,.doc,.docx,application/pdf";
const ALLOWED_EXTENSIONS = ["pdf", "doc", "docx"];
const ALLOWED_MIME = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];
const MAX_LINK_LENGTH = 500;

interface PresentationCardProps {
  freelancerId: string;
  initialBio?: string | null;
  onSaved?: () => void;
}

const isExternalLink = (value: string | null) => !!value && /^https?:\/\//i.test(value);

const formatBytes = (bytes: number) =>
  bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;

/** Returns an error message in Swedish, or null when the file is valid. */
const validateFile = (file: File): string | null => {
  const ext = file.name.split(".").pop()?.toLowerCase() || "";
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return `Filtypen .${ext || "okänd"} stöds inte. Ladda upp en PDF-, DOC- eller DOCX-fil.`;
  }
  if (file.type && !ALLOWED_MIME.includes(file.type)) {
    return "Filens innehåll matchar inte en PDF- eller Word-fil. Kontrollera dokumentet och försök igen.";
  }
  if (file.size === 0) {
    return "Filen är tom. Välj ett dokument med innehåll.";
  }
  if (file.size > MAX_FILE_SIZE) {
    return `Filen är ${formatBytes(file.size)} – max 10 MB är tillåtet. Komprimera dokumentet och försök igen.`;
  }
  return null;
};

/** Returns an error message in Swedish, or null when the link is valid. */
const validateLink = (raw: string): string | null => {
  const link = raw.trim();
  if (!link) return null;
  if (link.length > MAX_LINK_LENGTH) {
    return `Länken är för lång (max ${MAX_LINK_LENGTH} tecken).`;
  }
  if (!/^https?:\/\//i.test(link)) {
    return "Länken måste börja med https:// (t.ex. https://mitt-cv.se/cv.pdf).";
  }
  let url: URL;
  try {
    url = new URL(link);
  } catch {
    return "Länken är inte en giltig webbadress.";
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    return "Endast https-länkar är tillåtna.";
  }
  if (!url.hostname.includes(".") || /\s/.test(link)) {
    return "Webbadressen saknar en giltig domän (t.ex. mitt-cv.se).";
  }
  if (/^(localhost|127\.0\.0\.1|0\.0\.0\.0)$/i.test(url.hostname)) {
    return "Länken pekar på en lokal adress som uppdragsgivaren inte kan öppna.";
  }
  return null;
};

/** Best-effort reachability check. Returns false only when we are fairly sure it fails. */
const checkLinkReachable = async (link: string): Promise<boolean> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);
  try {
    await fetch(link, { method: "GET", mode: "no-cors", signal: controller.signal });
    return true;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
};

const PresentationCard = ({ freelancerId, initialBio, onSaved }: PresentationCardProps) => {
  const [value, setValue] = useState(initialBio ?? "");
  const [savedValue, setSavedValue] = useState(initialBio ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  // CV: cv_url holds either an external https link or a storage path in the cv-files bucket
  const [cvUrl, setCvUrl] = useState<string | null>(null);
  const [cvFileName, setCvFileName] = useState<string | null>(null);
  const [linkValue, setLinkValue] = useState("");
  const [savedLink, setSavedLink] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [editingLink, setEditingLink] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [linkError, setLinkError] = useState<string | null>(null);
  const [linkWarning, setLinkWarning] = useState<string | null>(null);
  const [isTestingLink, setIsTestingLink] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      const { data } = await supabase
        .from("freelancer_profiles")
        .select("cv_url, cv_file_name")
        .eq("id", freelancerId)
        .maybeSingle();
      if (!active || !data) return;
      setCvUrl(data.cv_url ?? null);
      setCvFileName(data.cv_file_name ?? null);
      const link = isExternalLink(data.cv_url) ? (data.cv_url as string) : "";
      setLinkValue(link);
      setSavedLink(link);
    })();
    return () => {
      active = false;
    };
  }, [freelancerId]);

  const hasFile = !!cvUrl && !isExternalLink(cvUrl);
  const isDirty =
    value.trim() !== (savedValue ?? "").trim() || linkValue.trim() !== savedLink.trim();

  const handleSave = async () => {
    if (!isDirty || isSaving) return;
    const link = linkValue.trim();
    const validationError = validateLink(link);
    if (validationError) {
      setLinkError(validationError);
      setEditingLink(true);
      toast.error(validationError);
      return;
    }
    setLinkError(null);
    setIsSaving(true);
    try {
      const trimmed = value.trim().slice(0, MAX_LENGTH);
      const update: Record<string, string | null> = { bio: trimmed || null };

      // A link replaces a previously uploaded file reference (and vice versa)
      if (link) {
        update.cv_url = link;
        update.cv_file_name = null;
      } else if (!hasFile) {
        update.cv_url = null;
        update.cv_file_name = null;
      }

      const { error } = await supabase
        .from("freelancer_profiles")
        .update(update)
        .eq("id", freelancerId);
      if (error) throw error;

      setSavedValue(trimmed);
      setValue(trimmed);
      setSavedLink(link);
      if (link) {
        setCvUrl(link);
        setCvFileName(null);
      } else if (!hasFile) {
        setCvUrl(null);
        setLinkWarning(null);
      }
      setJustSaved(true);
      setTimeout(() => setJustSaved(false), 2500);
      toast.success("Din presentation är sparad");
      onSaved?.();

      // Best-effort: varna om länken inte verkar gå att nå
      if (link) {
        const reachable = await checkLinkReachable(link);
        setLinkWarning(
          reachable
            ? null
            : "Vi kunde inte nå länken. Kontrollera att den är publik och fungerar – annars kan uppdragsgivaren inte öppna ditt CV.",
        );
      }
    } catch (err) {
      console.error("Failed to save presentation", err);
      toast.error("Kunde inte spara presentationen");
    } finally {
      setIsSaving(false);
    }
  };

  const handleTestLink = async () => {
    const link = linkValue.trim();
    const validationError = validateLink(link);
    if (!link) {
      setLinkError("Ange en länk först.");
      return;
    }
    if (validationError) {
      setLinkError(validationError);
      return;
    }
    setLinkError(null);
    setIsTestingLink(true);
    const reachable = await checkLinkReachable(link);
    setIsTestingLink(false);
    if (reachable) {
      setLinkWarning(null);
      toast.success("Länken svarar – den ser ut att fungera");
    } else {
      setLinkWarning(
        "Vi kunde inte nå länken. Kontrollera att den är publik och inte kräver inloggning.",
      );
      toast.error("Länken verkar inte fungera");
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const fileValidationError = validateFile(file);
    if (fileValidationError) {
      setFileError(fileValidationError);
      toast.error(fileValidationError);
      return;
    }
    setFileError(null);
    setIsUploading(true);
    try {
      const { data: auth } = await supabase.auth.getUser();
      const userId = auth.user?.id;
      if (!userId) throw new Error("Not authenticated");

      const ext = file.name.split(".").pop()?.toLowerCase() || "pdf";
      const path = `${userId}/cv-${Date.now()}.${ext}`;
      const previousPath = cvUrl && !isExternalLink(cvUrl) ? cvUrl : null;

      const { error: upErr } = await supabase.storage
        .from("cv-files")
        .upload(path, file, { upsert: true, contentType: file.type || undefined });
      if (upErr) throw upErr;

      const { error } = await supabase
        .from("freelancer_profiles")
        .update({ cv_url: path, cv_file_name: file.name })
        .eq("id", freelancerId);
      if (error) throw error;

      // Städa bort det gamla dokumentet först när det nya är sparat
      if (previousPath && previousPath !== path) {
        await supabase.storage.from("cv-files").remove([previousPath]);
      }

      setCvUrl(path);
      setCvFileName(file.name);
      setLinkValue("");
      setSavedLink("");
      setEditingLink(false);
      setLinkError(null);
      setLinkWarning(null);
      toast.success(previousPath ? "CV ersatt" : "CV uppladdat");
      onSaved?.();
    } catch (err) {
      console.error("CV upload failed", err);
      const raw = err instanceof Error ? err.message : "";
      const message = /exceeded|too large|payload/i.test(raw)
        ? "Filen är för stor för att laddas upp (max 10 MB)."
        : /network|fetch|timeout/i.test(raw)
          ? "Uppladdningen avbröts – kontrollera din internetanslutning och försök igen."
          : "Kunde inte ladda upp filen. Försök igen om en stund.";
      setFileError(message);
      toast.error(message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemoveFile = async () => {
    if (!cvUrl) return;
    setConfirmRemove(false);
    setIsUploading(true);
    try {
      if (hasFile) {
        await supabase.storage.from("cv-files").remove([cvUrl]);
      }
      const { error } = await supabase
        .from("freelancer_profiles")
        .update({ cv_url: null, cv_file_name: null })
        .eq("id", freelancerId);
      if (error) throw error;
      setCvUrl(null);
      setCvFileName(null);
      setLinkValue("");
      setSavedLink("");
      setEditingLink(false);
      setFileError(null);
      setLinkError(null);
      setLinkWarning(null);
      toast.success("CV borttaget");
      onSaved?.();
    } catch (err) {
      console.error("Failed to remove CV", err);
      toast.error("Kunde inte ta bort filen");
    } finally {
      setIsUploading(false);
    }
  };

  const handleOpenFile = async () => {
    if (!cvUrl) return;
    if (isExternalLink(cvUrl)) {
      window.open(cvUrl, "_blank", "noopener,noreferrer");
      return;
    }
    const { data, error } = await supabase.storage
      .from("cv-files")
      .createSignedUrl(cvUrl, 60 * 10);
    if (error || !data?.signedUrl) {
      toast.error("Kunde inte öppna filen");
      return;
    }
    window.open(data.signedUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="flex items-start gap-3 mb-1">
        <div className="w-9 h-9 rounded-full bg-white/5 border border-[#2A2A2E] flex items-center justify-center shrink-0">
          <FileText className="w-4 h-4 text-[#F5F5F7]" />
        </div>
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-[#F5F5F7]">Min presentation</h3>
          <p className="text-sm text-[#A1A1A6] mt-0.5">
            Beskriv dig själv, din erfarenhet och vad du är bäst på. Texten – och ditt CV –
            skickas till uppdragsgivaren när du godkänner ett uppdrag.
          </p>
        </div>
      </div>

      <div className="mt-4">
        <Textarea
          value={value}
          onChange={(e) => setValue(e.target.value.slice(0, MAX_LENGTH))}
          placeholder="Exempel: Jag har 8 års erfarenhet av badrumsrenovering och plattsättning i Stockholmsområdet. Jag arbetar noggrant, håller tider och lämnar alltid en tydlig offert innan start..."
          className="min-h-[180px] resize-none bg-[#2A2A2E] border-[#3A3A3E] text-[#F5F5F7] text-base leading-relaxed rounded-xl focus-visible:ring-1 focus-visible:ring-white/30"
        />
        <div className="flex items-center justify-between gap-3 mt-2">
          <span className="text-xs text-[#A1A1A6] tabular-nums">
            {value.length}/{MAX_LENGTH} tecken
          </span>
          <AnimatePresence mode="wait">
            {justSaved && !isDirty ? (
              <motion.span
                key="saved"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400"
              >
                <Check className="w-3.5 h-3.5" />
                Sparad
              </motion.span>
            ) : null}
          </AnimatePresence>
        </div>
      </div>

      {/* CV-bilaga */}
      <div className="mt-6 pt-5 border-t border-[#2A2A2E]">
        <p className="text-xs uppercase tracking-widest text-[#A1A1A6] font-medium mb-3">
          CV (valfritt)
        </p>

        <AnimatePresence initial={false} mode="wait">
          {cvUrl ? (
            <motion.div
              key="attached"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-xl bg-[#2A2A2E] border border-[#3A3A3E] overflow-hidden"
            >
              <div className="flex items-center gap-3 px-4 py-3">
                <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center shrink-0">
                  {hasFile ? (
                    <Paperclip className="w-4 h-4 text-[#F5F5F7]" />
                  ) : (
                    <LinkIcon className="w-4 h-4 text-[#F5F5F7]" />
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleOpenFile}
                  className="min-w-0 flex-1 text-left"
                >
                  <p className="text-sm text-[#F5F5F7] truncate">
                    {cvFileName || cvUrl}
                  </p>
                  <span className="text-xs text-[#A1A1A6] inline-flex items-center gap-1 mt-0.5">
                    <Download className="w-3 h-3" />
                    Öppna
                  </span>
                </button>
                {isUploading && (
                  <Loader2 className="w-4 h-4 animate-spin text-[#A1A1A6] shrink-0" />
                )}
              </div>

              <div className="grid grid-cols-2 gap-px bg-[#3A3A3E] border-t border-[#3A3A3E]">
                <button
                  type="button"
                  onClick={() => {
                    if (hasFile) {
                      fileInputRef.current?.click();
                    } else {
                      setEditingLink((v) => !v);
                    }
                  }}
                  disabled={isUploading}
                  className="flex items-center justify-center gap-2 bg-[#2A2A2E] py-3 text-sm font-medium text-[#F5F5F7] hover:bg-[#333338] transition-colors disabled:opacity-40"
                >
                  <RefreshCw className="w-4 h-4" />
                  {hasFile ? "Byt ut" : editingLink ? "Stäng" : "Ändra länk"}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmRemove(true)}
                  disabled={isUploading}
                  className="flex items-center justify-center gap-2 bg-[#2A2A2E] py-3 text-sm font-medium text-red-400 hover:bg-[#333338] transition-colors disabled:opacity-40"
                >
                  <Trash2 className="w-4 h-4" />
                  Ta bort
                </button>
              </div>

              <AnimatePresence initial={false}>
                {!hasFile && editingLink && (
                  <motion.div
                    key="link-edit"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden border-t border-[#3A3A3E]"
                  >
                    <div className="p-4 space-y-3">
                      <div className="relative">
                        <LinkIcon className="w-4 h-4 text-[#A1A1A6] absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <Input
                          value={linkValue}
                          onChange={(e) => {
                            setLinkValue(e.target.value);
                            setLinkError(null);
                            setLinkWarning(null);
                          }}
                          onBlur={() => setLinkError(validateLink(linkValue))}
                          inputMode="url"
                          aria-invalid={!!linkError}
                          placeholder="https://länk-till-mitt-cv.se"
                          className={`h-12 pl-10 rounded-xl bg-[#1C1C1E] text-[#F5F5F7] text-base focus-visible:ring-1 focus-visible:ring-white/30 ${
                            linkError ? "border-red-500/60" : "border-[#3A3A3E]"
                          }`}
                        />
                      </div>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={handleTestLink}
                          disabled={isTestingLink}
                          className="flex-1 justify-center rounded-xl h-11 bg-[#1C1C1E] border-[#3A3A3E] text-[#F5F5F7] hover:bg-[#333338] hover:text-[#F5F5F7]"
                        >
                          {isTestingLink ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              Testar...
                            </>
                          ) : (
                            "Testa länken"
                          )}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={isUploading}
                          className="flex-1 justify-center rounded-xl h-11 bg-[#1C1C1E] border-[#3A3A3E] text-[#F5F5F7] hover:bg-[#333338] hover:text-[#F5F5F7]"
                        >
                          <Paperclip className="w-4 h-4 mr-2" />
                          Använd fil
                        </Button>
                      </div>
                      <p className="text-xs text-[#6E6E73]">
                        Klicka på ”Spara presentation” för att spara den nya länken.
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-3"
            >
              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="w-full justify-center rounded-xl h-12 bg-[#2A2A2E] border-[#3A3A3E] text-[#F5F5F7] hover:bg-[#333338] hover:text-[#F5F5F7]"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Laddar upp...
                  </>
                ) : (
                  <>
                    <Paperclip className="w-4 h-4 mr-2" />
                    Ladda upp CV (PDF, max 10 MB)
                  </>
                )}
              </Button>

              <div className="flex items-center gap-3">
                <div className="h-px flex-1 bg-[#2A2A2E]" />
                <span className="text-xs text-[#6E6E73]">eller</span>
                <div className="h-px flex-1 bg-[#2A2A2E]" />
              </div>

              <div className="relative">
                <LinkIcon className="w-4 h-4 text-[#A1A1A6] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <Input
                  value={linkValue}
                  onChange={(e) => {
                    setLinkValue(e.target.value);
                    setLinkError(null);
                    setLinkWarning(null);
                  }}
                  onBlur={() => setLinkError(validateLink(linkValue))}
                  inputMode="url"
                  aria-invalid={!!linkError}
                  placeholder="https://länk-till-mitt-cv.se"
                  className={`h-12 pl-10 rounded-xl bg-[#2A2A2E] text-[#F5F5F7] text-base focus-visible:ring-1 focus-visible:ring-white/30 ${
                    linkError ? "border-red-500/60" : "border-[#3A3A3E]"
                  }`}
                />
              </div>

              {linkValue.trim() && (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={handleTestLink}
                  disabled={isTestingLink}
                  className="h-9 px-3 rounded-full text-xs text-[#A1A1A6] hover:text-[#F5F5F7] hover:bg-white/5"
                >
                  {isTestingLink ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" />
                      Testar länken...
                    </>
                  ) : (
                    "Testa länken"
                  )}
                </Button>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence initial={false}>
          {(fileError || linkError || linkWarning) && (
            <motion.div
              key="cv-errors"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className="mt-3 space-y-2"
              role="alert"
              aria-live="polite"
            >
              {[fileError, linkError].filter(Boolean).map((msg) => (
                <div
                  key={msg}
                  className="flex items-start gap-2 rounded-xl bg-red-500/10 border border-red-500/30 px-3.5 py-2.5"
                >
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <p className="text-xs leading-relaxed text-red-300">{msg}</p>
                </div>
              ))}
              {linkWarning && !linkError && (
                <div className="flex items-start gap-2 rounded-xl bg-amber-500/10 border border-amber-500/30 px-3.5 py-2.5">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <p className="text-xs leading-relaxed text-amber-200">{linkWarning}</p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <p className="mt-3 text-xs text-[#6E6E73]">
          Tillåtna filformat: PDF, DOC och DOCX. Max 10 MB. Länken måste vara publik och
          börja med https://.
        </p>


        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPTED}
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>

      <div className="mt-5 flex justify-end">
        <Button
          onClick={handleSave}
          disabled={!isDirty || isSaving}
          className="rounded-full px-6 bg-[#F5F5F7] text-[#0F0F10] hover:bg-white disabled:opacity-40"
        >
          {isSaving ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Sparar...
            </>
          ) : (
            <>
              <Save className="w-4 h-4 mr-2" />
              Spara presentation
            </>
          )}
        </Button>
      </div>

      <AlertDialog open={confirmRemove} onOpenChange={setConfirmRemove}>
        <AlertDialogContent className="bg-[#1C1C1E] border-[#2A2A2E] rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-[#F5F5F7]">Ta bort CV?</AlertDialogTitle>
            <AlertDialogDescription className="text-[#A1A1A6]">
              {hasFile
                ? "Dokumentet raderas permanent och skickas inte längre med när du godkänner ett uppdrag."
                : "Länken tas bort och skickas inte längre med när du godkänner ett uppdrag."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full bg-[#2A2A2E] border-[#3A3A3E] text-[#F5F5F7] hover:bg-[#333338] hover:text-[#F5F5F7]">
              Avbryt
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleRemoveFile}
              className="rounded-full bg-red-500 text-white hover:bg-red-600"
            >
              Ta bort
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </motion.div>
  );
};

export default PresentationCard;
