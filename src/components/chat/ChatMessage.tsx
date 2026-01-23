import { FileIcon, Download, ExternalLink } from "lucide-react";

interface Message {
  id: string;
  sender_type: string;
  sender_name: string;
  content: string;
  created_at: string;
  attachment_url?: string | null;
  attachment_type?: string | null;
  attachment_name?: string | null;
}

interface ChatMessageProps {
  message: Message;
  isOwnMessage: boolean;
}

export default function ChatMessage({ message, isOwnMessage }: ChatMessageProps) {
  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleTimeString("sv-SE", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const isImage = message.attachment_type?.startsWith("image/");

  return (
    <div
      className={`flex ${isOwnMessage ? "justify-end" : "justify-start"}`}
    >
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-2 ${
          isOwnMessage
            ? "bg-gold text-primary-foreground rounded-br-sm"
            : "bg-muted rounded-bl-sm"
        }`}
      >
        {/* Attachment */}
        {message.attachment_url && (
          <div className="mb-2">
            {isImage ? (
              <a
                href={message.attachment_url}
                target="_blank"
                rel="noopener noreferrer"
                className="block"
              >
                <img
                  src={message.attachment_url}
                  alt={message.attachment_name || "Bild"}
                  className="max-w-full rounded-lg max-h-64 object-cover cursor-pointer hover:opacity-90 transition-opacity"
                />
              </a>
            ) : (
              <a
                href={message.attachment_url}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center gap-2 p-2 rounded-lg transition-colors ${
                  isOwnMessage
                    ? "bg-primary-foreground/10 hover:bg-primary-foreground/20"
                    : "bg-background/50 hover:bg-background"
                }`}
              >
                <FileIcon className="w-8 h-8 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate">
                    {message.attachment_name || "Fil"}
                  </p>
                  <p className="text-xs opacity-70">Klicka för att öppna</p>
                </div>
                <ExternalLink className="w-4 h-4 shrink-0" />
              </a>
            )}
          </div>
        )}

        {/* Message content */}
        {message.content && (
          <p className="text-sm whitespace-pre-wrap">{message.content}</p>
        )}

        {/* Timestamp */}
        <p
          className={`text-xs mt-1 ${
            isOwnMessage ? "text-primary-foreground/70" : "text-muted-foreground"
          }`}
        >
          {formatDate(message.created_at)}
        </p>
      </div>
    </div>
  );
}
