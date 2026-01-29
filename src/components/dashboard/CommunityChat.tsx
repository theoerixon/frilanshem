import { useState, useEffect, useRef } from "react";
import { Send, Users, Loader2, Lock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useSubscription } from "@/hooks/useSubscription";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface CommunityMessage {
  id: string;
  content: string;
  created_at: string;
  freelancer_id: string;
  freelancer_name?: string;
}

const CommunityChat = () => {
  const { profile } = useAuth();
  const { plan, subscribed } = useSubscription();
  const [messages, setMessages] = useState<CommunityMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const isPremium = subscribed && plan === "premium";

  useEffect(() => {
    if (!isPremium) {
      setLoading(false);
      return;
    }

    fetchMessages();

    // Subscribe to realtime updates
    const channel = supabase
      .channel("community-chat")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "community_messages",
        },
        async (payload) => {
          const newMsg = payload.new as CommunityMessage;
          // Fetch freelancer name
          const { data: freelancer } = await supabase
            .from("freelancer_profiles")
            .select("full_name")
            .eq("id", newMsg.freelancer_id)
            .single();

          setMessages((prev) => [
            ...prev,
            { ...newMsg, freelancer_name: freelancer?.full_name || "Frilansare" },
          ]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [isPremium]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const fetchMessages = async () => {
    setLoading(true);
    try {
      // Fetch messages with freelancer names
      const { data, error } = await supabase
        .from("community_messages")
        .select(`
          id,
          content,
          created_at,
          freelancer_id,
          freelancer_profiles!inner(full_name)
        `)
        .order("created_at", { ascending: true })
        .limit(100);

      if (error) throw error;

      const formattedMessages = (data || []).map((msg: any) => ({
        id: msg.id,
        content: msg.content,
        created_at: msg.created_at,
        freelancer_id: msg.freelancer_id,
        freelancer_name: msg.freelancer_profiles?.full_name || "Frilansare",
      }));

      setMessages(formattedMessages);
    } catch (error) {
      console.error("Error fetching messages:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async () => {
    if (!newMessage.trim() || !profile || !isPremium) return;

    setSending(true);
    try {
      const { error } = await supabase.from("community_messages").insert({
        freelancer_id: profile.id,
        content: newMessage.trim(),
      });

      if (error) throw error;

      setNewMessage("");
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error("Kunde inte skicka meddelandet. Försök igen.");
    } finally {
      setSending(false);
    }
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();

    if (isToday) {
      return date.toLocaleTimeString("sv-SE", { hour: "2-digit", minute: "2-digit" });
    }
    return date.toLocaleDateString("sv-SE", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (!isPremium) {
    return (
      <div className="bg-card rounded-2xl border border-border p-8 text-center">
        <div className="w-16 h-16 rounded-full bg-amber-500/10 flex items-center justify-center mx-auto mb-4">
          <Lock className="w-8 h-8 text-amber-500" />
        </div>
        <h3 className="text-xl font-semibold mb-2">Premium-funktion</h3>
        <p className="text-muted-foreground mb-6 max-w-md mx-auto">
          Gemenskapschatten är tillgänglig för Premium-prenumeranter. Uppgradera för att delta i
          diskussioner med andra frilansare.
        </p>
        <Button
          onClick={() => (window.location.href = "/for-frilansare")}
          className="gap-2 bg-gradient-to-r from-amber-500 to-yellow-400 text-black hover:shadow-lg hover:shadow-amber-500/30"
        >
          Uppgradera till Premium
        </Button>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-2xl border border-border overflow-hidden flex flex-col h-[600px]">
      {/* Header */}
      <div className="bg-gradient-to-r from-amber-500/10 to-yellow-500/10 border-b border-amber-500/20 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center">
            <Users className="w-5 h-5 text-black" />
          </div>
          <div>
            <h3 className="font-semibold text-amber-100">Gemenskapschatt</h3>
            <p className="text-xs text-amber-400/70">Diskutera med andra Premium-frilansare</p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <Users className="w-12 h-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">Inga meddelanden ännu.</p>
            <p className="text-sm text-muted-foreground">Var först att starta en konversation!</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isOwnMessage = msg.freelancer_id === profile?.id;
            return (
              <div
                key={msg.id}
                className={`flex ${isOwnMessage ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[70%] ${
                    isOwnMessage
                      ? "bg-amber-500/20 border border-amber-500/30 rounded-2xl rounded-br-sm"
                      : "bg-muted rounded-2xl rounded-bl-sm"
                  } px-4 py-3`}
                >
                  {!isOwnMessage && (
                    <p className="text-xs font-medium text-amber-400 mb-1">
                      {msg.freelancer_name}
                    </p>
                  )}
                  <p className="text-sm">{msg.content}</p>
                  <p className="text-xs text-muted-foreground mt-1 text-right">
                    {formatTime(msg.created_at)}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-border p-4">
        <div className="flex gap-2">
          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Skriv ett meddelande..."
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
            disabled={sending}
            className="flex-1"
          />
          <Button
            onClick={handleSend}
            disabled={sending || !newMessage.trim()}
            className="bg-gradient-to-r from-amber-500 to-yellow-400 text-black"
          >
            {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CommunityChat;
