import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FileText, Loader2, Check, Save } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const MAX_LENGTH = 1000;

interface PresentationCardProps {
  freelancerId: string;
  initialBio?: string | null;
  onSaved?: () => void;
}

const PresentationCard = ({ freelancerId, initialBio, onSaved }: PresentationCardProps) => {
  const [value, setValue] = useState(initialBio ?? "");
  const [savedValue, setSavedValue] = useState(initialBio ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  const isDirty = value.trim() !== (savedValue ?? "").trim();

  const handleSave = async () => {
    if (!isDirty || isSaving) return;
    setIsSaving(true);
    try {
      const trimmed = value.trim().slice(0, MAX_LENGTH);
      const { error } = await supabase
        .from("freelancer_profiles")
        .update({ bio: trimmed || null })
        .eq("id", freelancerId);

      if (error) throw error;

      setSavedValue(trimmed);
      setValue(trimmed);
      setJustSaved(true);
      setTimeout(() => setJustSaved(false), 2500);
      toast.success("Din presentation är sparad");
      onSaved?.();
    } catch (err) {
      console.error("Failed to save presentation", err);
      toast.error("Kunde inte spara presentationen");
    } finally {
      setIsSaving(false);
    }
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
            Beskriv dig själv, din erfarenhet och vad du är bäst på. Texten skickas som ditt CV
            till uppdragsgivaren när du godkänner ett uppdrag.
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

      <div className="mt-4 flex justify-end">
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
    </motion.div>
  );
};

export default PresentationCard;
