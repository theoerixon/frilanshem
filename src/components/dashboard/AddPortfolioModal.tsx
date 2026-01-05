import { useState } from "react";
import { Loader2 } from "lucide-react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const portfolioSchema = z.object({
  title: z.string().trim().min(2, "Titel måste vara minst 2 tecken").max(100, "Titeln är för lång"),
  description: z.string().trim().max(500, "Beskrivningen är för lång").optional(),
  image_url: z.string().url("Ogiltig URL").optional().or(z.literal("")),
  project_url: z.string().url("Ogiltig URL").optional().or(z.literal("")),
  category: z.enum([
    "grafisk_designer",
    "webbutvecklare",
    "filmproducent",
    "projektledare",
    "marknadsforare",
    "copywriter",
  ], { required_error: "Välj en kategori" }),
});

interface AddPortfolioModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  freelancerId: string;
  categoryLabels: Record<string, string>;
  onSuccess: () => void;
}

const AddPortfolioModal = ({
  open,
  onOpenChange,
  freelancerId,
  categoryLabels,
  onSuccess,
}: AddPortfolioModalProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    image_url: "",
    project_url: "",
    category: "",
  });
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setIsSubmitting(true);

    const result = portfolioSchema.safeParse(formData);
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

    const { error } = await supabase.from("portfolio_items").insert({
      freelancer_id: freelancerId,
      title: formData.title.trim(),
      description: formData.description.trim() || null,
      image_url: formData.image_url.trim() || null,
      project_url: formData.project_url.trim() || null,
      category: formData.category as any,
    });

    if (error) {
      toast({
        title: "Fel",
        description: "Kunde inte lägga till arbetet",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Arbete tillagt!",
        description: "Ditt arbete har lagts till i din portfolio",
      });
      setFormData({
        title: "",
        description: "",
        image_url: "",
        project_url: "",
        category: "",
      });
      onSuccess();
      onOpenChange(false);
    }
    setIsSubmitting(false);
  };

  const categories = Object.entries(categoryLabels);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Lägg till tidigare arbete</DialogTitle>
          <DialogDescription>
            Visa dina bästa arbeten för att stärka din profil
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div>
            <label htmlFor="title" className="block text-sm font-medium mb-2">
              Titel *
            </label>
            <input
              id="title"
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="Namn på projektet"
            />
            {errors.title && (
              <p className="text-sm text-destructive mt-1">{errors.title}</p>
            )}
          </div>

          <div>
            <label htmlFor="category" className="block text-sm font-medium mb-2">
              Kategori *
            </label>
            <select
              id="category"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">Välj kategori</option>
              {categories.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            {errors.category && (
              <p className="text-sm text-destructive mt-1">{errors.category}</p>
            )}
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium mb-2">
              Beskrivning
            </label>
            <textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 rounded-lg border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none"
              placeholder="Beskriv projektet kort"
            />
            {errors.description && (
              <p className="text-sm text-destructive mt-1">{errors.description}</p>
            )}
          </div>

          <div>
            <label htmlFor="image_url" className="block text-sm font-medium mb-2">
              Bild-URL
            </label>
            <input
              id="image_url"
              type="url"
              value={formData.image_url}
              onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="https://exempel.se/bild.jpg"
            />
            {errors.image_url && (
              <p className="text-sm text-destructive mt-1">{errors.image_url}</p>
            )}
          </div>

          <div>
            <label htmlFor="project_url" className="block text-sm font-medium mb-2">
              Projekt-URL
            </label>
            <input
              id="project_url"
              type="url"
              value={formData.project_url}
              onChange={(e) => setFormData({ ...formData, project_url: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="https://exempel.se/projekt"
            />
            {errors.project_url && (
              <p className="text-sm text-destructive mt-1">{errors.project_url}</p>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="h-10 px-4 border border-border rounded-full text-sm font-medium hover:bg-secondary transition-colors"
            >
              Avbryt
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="h-10 px-6 bg-primary text-primary-foreground rounded-full text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center gap-2"
            >
              {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
              Lägg till
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddPortfolioModal;
