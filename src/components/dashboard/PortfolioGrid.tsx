import { ExternalLink, Trash2, FolderOpen } from "lucide-react";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface PortfolioItem {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  project_url: string | null;
  category: string;
  created_at: string;
}

interface PortfolioGridProps {
  items: PortfolioItem[];
  loading: boolean;
  categoryLabels: Record<string, string>;
  onRefresh: () => void;
}

const PortfolioGrid = ({ items, loading, categoryLabels, onRefresh }: PortfolioGridProps) => {
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const { toast } = useToast();

  const handleDelete = async () => {
    if (!deleteId) return;

    setIsDeleting(true);
    const { error } = await supabase.from("portfolio_items").delete().eq("id", deleteId);

    if (error) {
      toast({
        title: "Fel",
        description: "Kunde inte ta bort arbetet",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Borttaget",
        description: "Arbetet har tagits bort från din portfolio",
      });
      onRefresh();
    }
    setIsDeleting(false);
    setDeleteId(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="text-center py-12">
        <FolderOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-medium mb-2">Ingen portfolio ännu</h3>
        <p className="text-muted-foreground">
          Lägg till dina tidigare arbeten för att visa potentiella uppdragsgivare vad du kan.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((item) => (
          <div
            key={item.id}
            className="bg-card rounded-xl border border-border overflow-hidden group"
          >
            {item.image_url ? (
              <div className="aspect-video bg-secondary overflow-hidden">
                <img
                  src={item.image_url}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="aspect-video bg-secondary flex items-center justify-center">
                <FolderOpen className="w-12 h-12 text-muted-foreground" />
              </div>
            )}

            <div className="p-4">
              <div className="flex items-start justify-between gap-2 mb-2">
                <h3 className="font-semibold line-clamp-1">{item.title}</h3>
                <button
                  onClick={() => setDeleteId(item.id)}
                  className="p-1.5 text-muted-foreground hover:text-destructive transition-colors opacity-0 group-hover:opacity-100"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <span className="inline-block px-2 py-0.5 rounded text-xs font-medium bg-secondary text-secondary-foreground mb-2">
                {categoryLabels[item.category] || item.category}
              </span>

              {item.description && (
                <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                  {item.description}
                </p>
              )}

              {item.project_url && (
                <a
                  href={item.project_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sm font-medium hover:underline"
                >
                  Visa projekt <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Delete confirmation */}
      <Dialog open={deleteId !== null} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ta bort arbete</DialogTitle>
            <DialogDescription>
              Är du säker på att du vill ta bort detta arbete från din portfolio? 
              Detta går inte att ångra.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <button
              onClick={() => setDeleteId(null)}
              className="h-10 px-4 border border-border rounded-full text-sm font-medium hover:bg-secondary transition-colors"
            >
              Avbryt
            </button>
            <button
              onClick={handleDelete}
              disabled={isDeleting}
              className="h-10 px-4 bg-destructive text-destructive-foreground rounded-full text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {isDeleting ? "Tar bort..." : "Ta bort"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default PortfolioGrid;
