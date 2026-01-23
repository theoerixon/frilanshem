import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, User, RotateCcw, FileEdit, CheckCircle2, Sparkles } from "lucide-react";
import chatbotAvatar from "@/assets/chatbot-avatar.png";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

type FollowUp = {
  question: string;
  options: string[];
};

type Message = {
  role: "user" | "assistant";
  content: string;
  followUp?: FollowUp;
  showFormButton?: boolean;
};

interface ChatWidgetProps {
  onOpenRequestForm?: () => void;
  onOpenCustomerChat?: (code?: string) => void;
}

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat`;
const STORAGE_KEY = "frilanshem_chat_history";

// Parse follow-up questions, options, and form button from message
const parseFollowUp = (content: string): { cleanContent: string; followUp?: FollowUp; showFormButton?: boolean } => {
  // Check for form button marker
  const hasFormButton = content.includes("---OPEN_FORM---");
  let cleanedContent = content.replace(/---OPEN_FORM---/g, "").trim();
  
  const followUpMatch = cleanedContent.match(/---FOLLOWUP---([\s\S]*?)---END---/);
  if (!followUpMatch) {
    return { cleanContent: cleanedContent, showFormButton: hasFormButton };
  }

  cleanedContent = cleanedContent.replace(/---FOLLOWUP---[\s\S]*?---END---/, "").trim();
  const followUpBlock = followUpMatch[1].trim();
  
  const questionMatch = followUpBlock.match(/Fråga:\s*(.+)/);
  const question = questionMatch ? questionMatch[1].trim() : "";
  
  const options: string[] = [];
  const optionMatches = followUpBlock.matchAll(/^\d+:\s*(.+)$/gm);
  for (const match of optionMatches) {
    if (match[1]?.trim()) {
      options.push(match[1].trim());
    }
  }

  if (question && options.length > 0) {
    return { cleanContent: cleanedContent, followUp: { question, options }, showFormButton: hasFormButton };
  }
  
  return { cleanContent: cleanedContent, showFormButton: hasFormButton };
};

// Check if a message is a valid conversation code (8 characters, A-Z without I/O, 2-9)
const isConversationCode = (message: string): boolean => {
  const trimmed = message.trim().toUpperCase();
  // Must be exactly 8 characters
  if (trimmed.length !== 8) return false;
  // Only allowed characters: A-Z (except I and O) and 2-9
  const validChars = /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]+$/;
  return validChars.test(trimmed);
};

const DEFAULT_MESSAGE: Message = {
  role: "assistant",
  content: "Hej! 👋 Jag är Frilanshem:s assistent. Hur kan jag hjälpa dig idag?",
  followUp: {
    question: "Vad vill du veta mer om?",
    options: ["Hur fungerar det?", "Vilka frilansare finns?", "Vad kostar det?", "Har du en kod?"],
  },
};

const loadMessages = (): Message[] => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Ignore parse errors
  }
  return [DEFAULT_MESSAGE];
};

export default function ChatWidget({ onOpenRequestForm, onOpenCustomerChat }: ChatWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>(loadMessages);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showQuickReplies, setShowQuickReplies] = useState(() => loadMessages().length === 1);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showCodeConfirmation, setShowCodeConfirmation] = useState(false);
  const [detectedCode, setDetectedCode] = useState<string | null>(null);
  const [freelancerInfo, setFreelancerInfo] = useState<{ name: string; avatar: string | null } | null>(null);
  const [codeValidationError, setCodeValidationError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  // Haptic feedback for mobile devices
  const triggerHapticFeedback = useCallback(() => {
    try {
      // Try Vibration API (Android, some iOS browsers)
      if ("vibrate" in navigator) {
        navigator.vibrate([50, 30, 50]); // Short double vibration pattern
      }
    } catch {
      // Silently fail if vibration not supported
    }
  }, []);

  // Play notification sound using Web Audio API
  const playNotificationSound = useCallback(() => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new AudioContext();
      }
      const ctx = audioContextRef.current;
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      oscillator.frequency.setValueAtTime(880, ctx.currentTime); // A5 note
      oscillator.frequency.setValueAtTime(1320, ctx.currentTime + 0.1); // E6 note
      
      gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      
      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + 0.3);
    } catch {
      // Ignore audio errors (e.g., if user hasn't interacted yet)
    }
  }, []);

  // Play success sound for code confirmation (higher pitched, celebratory)
  const playSuccessSound = useCallback(() => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new AudioContext();
      }
      const ctx = audioContextRef.current;
      
      // Play a cheerful ascending arpeggio
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
      notes.forEach((freq, i) => {
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);
        
        oscillator.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.1);
        oscillator.type = "sine";
        
        gainNode.gain.setValueAtTime(0.15, ctx.currentTime + i * 0.1);
        gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + i * 0.1 + 0.2);
        
        oscillator.start(ctx.currentTime + i * 0.1);
        oscillator.stop(ctx.currentTime + i * 0.1 + 0.2);
      });
    } catch {
      // Ignore audio errors
    }
  }, []);

  // Combined notification feedback (sound + haptic)
  const notifyUser = useCallback(() => {
    playNotificationSound();
    triggerHapticFeedback();
  }, [playNotificationSound, triggerHapticFeedback]);

  // Save messages to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // Ignore storage errors
    }
  }, [messages]);

  // Reset unread count when chat opens
  useEffect(() => {
    if (isOpen) {
      setUnreadCount(0);
    }
  }, [isOpen]);

  // Track unread messages when chat is closed
  useEffect(() => {
    if (!isOpen && messages.length > 1) {
      const lastMessage = messages[messages.length - 1];
      if (lastMessage.role === "assistant") {
        setUnreadCount(prev => prev + 1);
      }
    }
  }, [messages.length, isOpen]);

  // Scroll to bottom when messages change with smooth animation
  const scrollToBottom = useCallback((behavior: ScrollBehavior = "smooth") => {
    if (scrollRef.current) {
      requestAnimationFrame(() => {
        scrollRef.current?.scrollTo({
          top: scrollRef.current.scrollHeight,
          behavior,
        });
      });
    }
  }, []);

  useEffect(() => {
    scrollToBottom(messages.length <= 1 ? "instant" : "smooth");
  }, [messages, scrollToBottom]);

  // Also scroll when chat opens
  useEffect(() => {
    if (isOpen) {
      scrollToBottom("instant");
    }
  }, [isOpen, scrollToBottom]);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  const sendMessage = useCallback(async (customMessage?: string) => {
    const messageToSend = customMessage || input.trim();
    if (!messageToSend || isLoading) return;

    // Check if the message is a conversation code
    if (isConversationCode(messageToSend)) {
      const code = messageToSend.trim().toUpperCase();
      // Add user message showing the code was entered
      setMessages(prev => [...prev, { role: "user", content: messageToSend }]);
      setInput("");
      setCodeValidationError(null);
      setFreelancerInfo(null);
      
      // Fetch freelancer info from API
      try {
        const { data, error } = await supabase.functions.invoke("conversation-api", {
          body: { action: "get_conversation", code }
        });
        
        if (error || !data?.conversation) {
          // Code not found - show error message
          setMessages(prev => [...prev, { 
            role: "assistant", 
            content: "Tyvärr kunde jag inte hitta någon konversation med den koden. Kontrollera att du har angett rätt kod och försök igen.",
            followUp: {
              question: "Vad vill du göra?",
              options: ["Försök igen", "Kontakta support", "Ansök om frilansare"]
            }
          }]);
          return;
        }
        
        const conversation = data.conversation;
        setFreelancerInfo({
          name: conversation.freelancer_name,
          avatar: conversation.freelancer_avatar
        });
        
        // Show the confirmation animation
        setDetectedCode(code);
        setShowCodeConfirmation(true);
        
        // Play success sound
        playSuccessSound();
        triggerHapticFeedback();
        
        // Open the customer chat modal with the code after animation
        if (onOpenCustomerChat) {
          setTimeout(() => {
            setShowCodeConfirmation(false);
            setDetectedCode(null);
            setFreelancerInfo(null);
            onOpenCustomerChat(code);
            setIsOpen(false);
          }, 2500);
        }
      } catch (err) {
        console.error("Error validating code:", err);
        setMessages(prev => [...prev, { 
          role: "assistant", 
          content: "Ett fel uppstod vid validering av koden. Försök igen om en stund."
        }]);
      }
      return;
    }

    const userMessage: Message = { role: "user", content: messageToSend };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput("");
    setIsLoading(true);
    setShowQuickReplies(false);

    let assistantContent = "";

    const updateAssistant = (chunk: string) => {
      assistantContent += chunk;
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        if (last?.role === "assistant" && prev.length > newMessages.length) {
          return prev.map((m, i) =>
            i === prev.length - 1 ? { ...m, content: assistantContent } : m
          );
        }
        return [...prev.slice(0, newMessages.length), { role: "assistant", content: assistantContent }];
      });
    };

    try {
      const resp = await fetch(CHAT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({
          messages: newMessages.map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      if (!resp.ok) {
        const errorData = await resp.json().catch(() => ({}));
        throw new Error(errorData.error || "Något gick fel");
      }

      if (!resp.body) throw new Error("No response body");

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        let newlineIndex: number;
        while ((newlineIndex = buffer.indexOf("\n")) !== -1) {
          let line = buffer.slice(0, newlineIndex);
          buffer = buffer.slice(newlineIndex + 1);

          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (line.startsWith(":") || line.trim() === "") continue;
          if (!line.startsWith("data: ")) continue;

          const jsonStr = line.slice(6).trim();
          if (jsonStr === "[DONE]") break;

          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content;
            if (content) updateAssistant(content);
          } catch {
            buffer = line + "\n" + buffer;
            break;
          }
        }
      }

      // Final flush
      if (buffer.trim()) {
        for (let raw of buffer.split("\n")) {
          if (!raw) continue;
          if (raw.endsWith("\r")) raw = raw.slice(0, -1);
          if (raw.startsWith(":") || raw.trim() === "") continue;
          if (!raw.startsWith("data: ")) continue;
          const jsonStr = raw.slice(6).trim();
          if (jsonStr === "[DONE]") continue;
          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content;
            if (content) updateAssistant(content);
          } catch {
            /* ignore */
          }
        }
      }

      // Parse follow-up from final content and update message
      const { cleanContent, followUp, showFormButton } = parseFollowUp(assistantContent);
      setMessages((prev) => {
        const updated = [...prev];
        const lastIndex = updated.length - 1;
        if (updated[lastIndex]?.role === "assistant") {
          updated[lastIndex] = {
            ...updated[lastIndex],
            content: cleanContent,
            followUp,
            showFormButton,
          };
        }
        return updated;
      });

      // Notify user when response is complete (sound + haptic)
      notifyUser();
    } catch (error) {
      console.error("Chat error:", error);
      setMessages((prev) => [
        ...prev.slice(0, newMessages.length),
        {
          role: "assistant",
          content: error instanceof Error ? error.message : "Ett fel uppstod. Försök igen.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading, messages, notifyUser]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <>
      {/* Chat Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsOpen(true)}
            className="fixed bottom-24 right-8 z-50 w-16 h-16 flex items-center justify-center rounded-2xl bg-gradient-to-br from-[#1a1a24] to-[#0a0a0f] border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.5),0_0_0_1px_rgba(255,255,255,0.05)_inset] hover:shadow-[0_12px_48px_rgba(0,0,0,0.6),0_0_20px_rgba(255,255,255,0.05)] hover:border-white/20 transition-all duration-500 overflow-hidden group"
            aria-label="Öppna chatt"
          >
            {/* Avatar - always visible */}
            <img 
              src={chatbotAvatar} 
              alt="Frilanshem Assistent" 
              className="w-full h-full object-cover rounded-xl scale-110 group-hover:scale-125 transition-transform duration-500"
              width={64}
              height={64}
              loading="lazy"
              decoding="async"
            />
            
            {/* Premium glow animation */}
            <motion.span
              className="absolute inset-0 rounded-2xl bg-gradient-to-t from-white/5 to-transparent pointer-events-none"
              animate={{
                opacity: [0.3, 0.6, 0.3],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
            {/* Outer ring pulse */}
            <motion.span
              className="absolute -inset-1 rounded-2xl border border-white/10 pointer-events-none"
              animate={{
                scale: [1, 1.15, 1.15],
                opacity: [0.6, 0, 0],
              }}
              transition={{
                duration: 2.5,
                repeat: Infinity,
                ease: "easeOut",
              }}
            />
            
            {/* Unread notification badge */}
            <AnimatePresence>
              {unreadCount > 0 && (
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  className="absolute -top-1.5 -right-1.5 min-w-6 h-6 px-2 bg-white text-[#0a0a0f] text-xs font-bold rounded-full flex items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.4)] ring-2 ring-[#0a0a0f]"
                >
                  {unreadCount > 9 ? "9+" : unreadCount}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed bottom-24 right-8 z-50 w-[380px] max-w-[calc(100vw-2rem)] h-[560px] max-h-[calc(100vh-8rem)] flex flex-col rounded-3xl bg-gradient-to-b from-[#0d0d14] to-[#080810] border border-white/[0.08] shadow-[0_24px_80px_rgba(0,0,0,0.6),0_0_0_1px_rgba(255,255,255,0.03)_inset] overflow-hidden backdrop-blur-xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 bg-[#12121a]/80 backdrop-blur-xl border-b border-white/[0.06] shadow-[0_4px_24px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.05)]">
              <div className="flex items-center gap-3">
                <div className="relative w-12 h-12 flex-shrink-0">
                  {/* Elegant pulsing glow */}
                  <motion.div
                    className="absolute inset-0 rounded-xl bg-gradient-to-br from-white/20 to-transparent"
                    animate={{
                      scale: [1, 1.15, 1],
                      opacity: [0.3, 0.1, 0.3],
                    }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  />
                  <motion.div
                    className="absolute inset-0 rounded-xl overflow-hidden ring-1 ring-white/20 shadow-[0_4px_20px_rgba(0,0,0,0.4)]"
                    animate={{
                      boxShadow: [
                        "0 4px 20px rgba(0,0,0,0.4), 0 0 0px rgba(255,255,255,0.1)",
                        "0 4px 20px rgba(0,0,0,0.4), 0 0 20px rgba(255,255,255,0.15)",
                        "0 4px 20px rgba(0,0,0,0.4), 0 0 0px rgba(255,255,255,0.1)",
                      ],
                    }}
                    transition={{
                      duration: 2.5,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  >
                    <img src={chatbotAvatar} alt="Frilanshem Assistent" className="w-full h-full object-cover scale-125" width={48} height={48} loading="eager" decoding="async" />
                  </motion.div>
                </div>
                <div>
                  <p className="font-semibold text-[15px] text-white tracking-tight">Frilanshem</p>
                  <p className="text-[11px] text-white/50 flex items-center gap-1.5 font-medium tracking-wide uppercase">
                    <motion.span 
                      className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]"
                      animate={{ opacity: [1, 0.5, 1], scale: [1, 0.9, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    />
                    Online
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-0.5">
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-9 w-9 rounded-xl text-white/60 hover:bg-white/[0.08] hover:text-white transition-all"
                      title="Rensa chatt"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Rensa chatthistorik?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Detta kommer att radera hela din konversationshistorik. Denna åtgärd kan inte ångras.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Avbryt</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => {
                          setMessages([DEFAULT_MESSAGE]);
                          setShowQuickReplies(true);
                          localStorage.removeItem(STORAGE_KEY);
                        }}
                      >
                        Rensa
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsOpen(false)}
                  className="h-9 w-9 rounded-xl text-white/60 hover:bg-white/[0.08] hover:text-white transition-all"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Code Confirmation Overlay */}
            <AnimatePresence>
              {showCodeConfirmation && detectedCode && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 z-10 flex items-center justify-center bg-[#0a0a0f]/95 backdrop-blur-sm"
                >
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.8, opacity: 0 }}
                    transition={{ type: "spring", damping: 15, stiffness: 300 }}
                    className="flex flex-col items-center gap-4 p-6"
                  >
                    {/* Freelancer Preview Card */}
                    {freelancerInfo && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2, type: "spring", damping: 15 }}
                        className="flex flex-col items-center gap-3 mb-2"
                      >
                        {/* Avatar with animated ring */}
                        <div className="relative">
                          {/* Pulsing glow */}
                          <motion.div
                            className="absolute inset-0 rounded-full bg-green-500/30"
                            animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.1, 0.3] }}
                            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                            style={{ width: 72, height: 72, margin: -4 }}
                          />
                          {/* Avatar container */}
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: "spring", damping: 12, stiffness: 200, delay: 0.3 }}
                            className="relative w-16 h-16 rounded-full overflow-hidden ring-3 ring-green-500/50 shadow-lg shadow-green-500/20"
                          >
                            {freelancerInfo.avatar ? (
                              <img 
                                src={freelancerInfo.avatar} 
                                alt={freelancerInfo.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full bg-gradient-to-br from-primary/80 to-primary flex items-center justify-center">
                                <User className="w-8 h-8 text-white" />
                              </div>
                            )}
                          </motion.div>
                          {/* Check badge */}
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: "spring", damping: 10, stiffness: 200, delay: 0.5 }}
                            className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-green-500 flex items-center justify-center shadow-lg"
                          >
                            <CheckCircle2 className="w-4 h-4 text-white" strokeWidth={3} />
                          </motion.div>
                        </div>
                        
                        {/* Freelancer name */}
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.6 }}
                          className="text-center"
                        >
                          <p className="text-xs text-white/50 mb-0.5">Du kopplas till</p>
                          <p className="text-base font-semibold text-white">{freelancerInfo.name}</p>
                        </motion.div>
                      </motion.div>
                    )}
                    
                    {/* Sparkles around avatar */}
                    {freelancerInfo && [...Array(6)].map((_, i) => (
                      <motion.div
                        key={i}
                        className="absolute"
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ 
                          scale: [0, 1, 0],
                          opacity: [0, 1, 0],
                          x: [0, (i % 2 === 0 ? 1 : -1) * (30 + Math.random() * 25)],
                          y: [0, (i < 3 ? -1 : 1) * (25 + Math.random() * 20)]
                        }}
                        transition={{ duration: 1, delay: 0.6 + i * 0.08 }}
                        style={{ 
                          left: '50%', 
                          top: '30%',
                          marginLeft: -6,
                          marginTop: -6
                        }}
                      >
                        <Sparkles className="w-3 h-3 text-yellow-400" />
                      </motion.div>
                    ))}
                    
                    {/* Status text and code */}
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.7 }}
                      className="text-center"
                    >
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.8 }}
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-green-500/10 border border-green-500/30"
                      >
                        <span className="text-xs text-green-400">Kod:</span>
                        <span className="font-mono font-bold text-white tracking-wider text-sm">{detectedCode}</span>
                      </motion.div>
                    </motion.div>
                    
                    {/* Loading indicator */}
                    <motion.div 
                      className="flex items-center gap-2 mt-1"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.9 }}
                    >
                      <span className="text-xs text-white/50">Öppnar chatt</span>
                      <div className="flex gap-1">
                        {[0, 1, 2].map((i) => (
                          <motion.div
                            key={i}
                            className="w-1.5 h-1.5 rounded-full bg-green-400"
                            animate={{ scale: [1, 1.4, 1], opacity: [0.4, 1, 0.4] }}
                            transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.12 }}
                          />
                        ))}
                      </div>
                    </motion.div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Messages */}
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto overscroll-contain scroll-smooth px-5 py-4"
              style={{ scrollbarGutter: "stable" }}
            >
              <div className="space-y-5 min-h-full">
                {messages.map((message, index) => (
                  <motion.div
                    key={`${index}-${message.content.slice(0, 20)}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, delay: index === messages.length - 1 ? 0.05 : 0 }}
                    className={`flex gap-2 ${
                      message.role === "user" ? "flex-row-reverse" : ""
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 overflow-hidden shadow-lg ${
                        message.role === "user"
                          ? "bg-white text-[#0a0a0f]"
                          : "ring-1 ring-white/10"
                      }`}
                    >
                      {message.role === "user" ? (
                        <User className="w-4 h-4" />
                      ) : (
                        <img src={chatbotAvatar} alt="" className="w-full h-full object-cover scale-125" />
                      )}
                    </div>
                    <div
                      className={`max-w-[78%] px-4 py-3 text-[14px] leading-relaxed whitespace-pre-wrap break-words tracking-[-0.01em] ${
                        message.role === "user"
                          ? "bg-white text-[#0a0a0f] rounded-2xl rounded-tr-md shadow-[0_2px_12px_rgba(255,255,255,0.1)]"
                          : "bg-[#16161e] text-white/90 rounded-2xl rounded-tl-md border border-white/[0.06] shadow-[0_2px_8px_rgba(0,0,0,0.3)]"
                      }`}
                    >
                      {message.content}
                    </div>
                  </motion.div>
                ))}
                
                {/* Typing indicator */}
                {isLoading && messages[messages.length - 1]?.role === "user" && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex gap-3"
                  >
                    <div className="w-8 h-8 rounded-xl overflow-hidden flex-shrink-0 ring-1 ring-white/10 shadow-lg">
                      <img src={chatbotAvatar} alt="" className="w-full h-full object-cover scale-125" />
                    </div>
                    <div className="bg-[#16161e] border border-white/[0.06] px-5 py-3 rounded-2xl rounded-tl-md flex items-center gap-1.5 shadow-[0_2px_8px_rgba(0,0,0,0.3)]">
                      <motion.span 
                        className="w-2 h-2 bg-white/40 rounded-full"
                        animate={{ scale: [1, 1.3, 1], opacity: [0.4, 0.8, 0.4] }}
                        transition={{ duration: 0.8, repeat: Infinity, delay: 0 }}
                      />
                      <motion.span 
                        className="w-2 h-2 bg-white/40 rounded-full"
                        animate={{ scale: [1, 1.3, 1], opacity: [0.4, 0.8, 0.4] }}
                        transition={{ duration: 0.8, repeat: Infinity, delay: 0.15 }}
                      />
                      <motion.span 
                        className="w-2 h-2 bg-white/40 rounded-full"
                        animate={{ scale: [1, 1.3, 1], opacity: [0.4, 0.8, 0.4] }}
                        transition={{ duration: 0.8, repeat: Infinity, delay: 0.3 }}
                      />
                    </div>
                  </motion.div>
                )}

                {/* Open Form Button - show when AI suggests it */}
                {!isLoading && messages.length > 0 && messages[messages.length - 1]?.role === "assistant" && messages[messages.length - 1]?.showFormButton && onOpenRequestForm && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                    className="ml-9"
                  >
                    <motion.button
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.25 }}
                      onClick={() => {
                        onOpenRequestForm();
                        setIsOpen(false);
                      }}
                      className="flex items-center gap-2 px-5 py-2.5 text-[13px] font-semibold rounded-xl bg-white text-[#0a0a0f] hover:bg-white/90 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-[0_4px_16px_rgba(255,255,255,0.15)] tracking-tight"
                    >
                      <FileEdit className="w-4 h-4" />
                      Öppna ansökningsformulär
                    </motion.button>
                  </motion.div>
                )}

                {/* Dynamic Follow-up Options - show for last assistant message */}
                {!isLoading && messages.length > 1 && messages[messages.length - 1]?.role === "assistant" && messages[messages.length - 1]?.followUp && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="ml-11 space-y-3"
                  >
                    <p className="text-[11px] text-white/40 font-medium tracking-wide uppercase">
                      {messages[messages.length - 1].followUp?.question}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {messages[messages.length - 1].followUp?.options.map((option, i) => (
                        <motion.button
                          key={option}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.3 + i * 0.08 }}
                          onClick={() => sendMessage(option)}
                          disabled={isLoading}
                          className="px-4 py-2 text-[12px] font-medium rounded-xl border border-white/[0.08] bg-white/[0.03] text-white/80 hover:bg-white/[0.08] hover:border-white/15 hover:text-white hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 shadow-[0_2px_8px_rgba(0,0,0,0.2)]"
                        >
                          {option}
                        </motion.button>
                      ))}
                    </div>
                  </motion.div>
                )}

                {/* Initial Quick Replies - only for first message */}
                {showQuickReplies && messages.length === 1 && messages[0]?.followUp && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="ml-11 space-y-3"
                  >
                    <p className="text-[11px] text-white/40 font-medium tracking-wide uppercase">
                      {messages[0].followUp.question}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {messages[0].followUp.options.map((option, i) => (
                        <motion.button
                          key={option}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.4 + i * 0.1 }}
                          onClick={() => sendMessage(option)}
                          disabled={isLoading}
                          className="px-4 py-2 text-[12px] font-medium rounded-xl border border-white/[0.08] bg-white/[0.03] text-white/80 hover:bg-white/[0.08] hover:border-white/15 hover:text-white hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 shadow-[0_2px_8px_rgba(0,0,0,0.2)]"
                        >
                          {option}
                        </motion.button>
                      ))}
                    </div>
                  </motion.div>
                )}
                
                {/* Scroll anchor */}
                <div className="h-1" />
              </div>
            </div>

            {/* Input */}
            <div className="p-4 border-t border-white/[0.06] bg-gradient-to-r from-[#12121a] via-[#14141e] to-[#12121a]">
              <div className="flex gap-3">
                <Input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Skriv ett meddelande..."
                  disabled={isLoading}
                  className="flex-1 h-12 bg-[#1a1a22] border-white/[0.08] rounded-xl text-[14px] text-white placeholder:text-white/30 focus-visible:ring-1 focus-visible:ring-white/20 focus-visible:border-white/15 transition-all shadow-[inset_0_2px_4px_rgba(0,0,0,0.2)]"
                />
                <Button
                  onClick={() => sendMessage()}
                  disabled={!input.trim() || isLoading}
                  size="icon"
                  className="shrink-0 h-12 w-12 rounded-xl bg-white text-[#0a0a0f] hover:bg-white/90 shadow-[0_4px_16px_rgba(255,255,255,0.15)] transition-all hover:scale-[1.02] active:scale-[0.98]"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
