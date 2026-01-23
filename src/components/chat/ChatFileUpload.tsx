import { useState, useRef } from "react";
import { Paperclip, Image, X, Loader2, FileIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface ChatFileUploadProps {
  onFileUploaded: (fileUrl: string, fileType: string, fileName: string) => void;
  disabled?: boolean;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

export default function ChatFileUpload({ onFileUploaded, disabled }: ChatFileUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewFile, setPreviewFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      toast.error("Filen är för stor. Max 10MB.");
      return;
    }

    // Validate file type
    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error("Filtypen stöds inte. Tillåtna typer: bilder, PDF, Word.");
      return;
    }

    // Create preview for images
    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreviewUrl(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }

    setPreviewFile(file);
  };

  const handleUpload = async () => {
    if (!previewFile) return;

    setIsUploading(true);
    try {
      const fileExt = previewFile.name.split(".").pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError, data } = await supabase.storage
        .from("chat-attachments")
        .upload(filePath, previewFile, {
          cacheControl: "3600",
          upsert: false,
        });

      if (uploadError) {
        console.error("Upload error:", uploadError);
        toast.error("Kunde inte ladda upp filen");
        return;
      }

      const { data: publicUrl } = supabase.storage
        .from("chat-attachments")
        .getPublicUrl(filePath);

      onFileUploaded(publicUrl.publicUrl, previewFile.type, previewFile.name);
      clearPreview();
      toast.success("Fil uppladdad!");
    } catch (err) {
      console.error("Upload error:", err);
      toast.error("Något gick fel vid uppladdning");
    } finally {
      setIsUploading(false);
    }
  };

  const clearPreview = () => {
    setPreviewUrl(null);
    setPreviewFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="relative">
      <input
        ref={fileInputRef}
        type="file"
        accept={ALLOWED_TYPES.join(",")}
        onChange={handleFileSelect}
        className="hidden"
        disabled={disabled || isUploading}
      />

      {/* File Preview */}
      {previewFile && (
        <div className="absolute bottom-full mb-2 left-0 right-0 p-3 bg-muted/80 backdrop-blur-sm rounded-lg border border-gold/20">
          <div className="flex items-center gap-3">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Preview"
                className="w-16 h-16 object-cover rounded-lg"
              />
            ) : (
              <div className="w-16 h-16 bg-gold/10 rounded-lg flex items-center justify-center">
                <FileIcon className="w-8 h-8 text-gold" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{previewFile.name}</p>
              <p className="text-xs text-muted-foreground">
                {(previewFile.size / 1024).toFixed(1)} KB
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="ghost"
                onClick={clearPreview}
                disabled={isUploading}
              >
                <X className="w-4 h-4" />
              </Button>
              <Button
                size="sm"
                onClick={handleUpload}
                disabled={isUploading}
                className="bg-gold text-primary-foreground hover:bg-gold-dark"
              >
                {isUploading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  "Skicka"
                )}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Upload Button */}
      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={() => fileInputRef.current?.click()}
        disabled={disabled || isUploading}
        title="Bifoga fil"
        className="border-gold/30 hover:bg-gold/10"
      >
        {isUploading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Paperclip className="w-4 h-4" />
        )}
      </Button>
    </div>
  );
}
