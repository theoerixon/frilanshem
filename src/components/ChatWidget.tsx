import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, User, FileEdit, ArrowDown } from "lucide-react";
import chatbotAvatarVideo from "@/assets/chatbot-avatar.mp4";
import chatbotAvatarImage from "@/assets/chatbot-avatar.png";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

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

// Animated loading skeleton component for premium feel
const MessageSkeleton = () => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    className="flex gap-3"
  >
    <div className="w-9 h-9 rounded-xl overflow-hidden flex-shrink-0 ring-1 ring-white/10 shadow-lg">
      <video src={chatbotAvatarVideo} autoPlay loop muted playsInline webkit-playsinline="" className="w-full h-full object-cover scale-125" />
    </div>
    <div className="bg-[#141416] border border-white/[0.06] px-4 py-4 rounded-2xl rounded-tl-md shadow-[0_2px_8px_rgba(0,0,0,0.3)] space-y-2.5 min-w-[220px]">
      <Skeleton className="h-4 w-[180px] bg-white/10" />
      <Skeleton className="h-4 w-[140px] bg-white/10" />
      <Skeleton className="h-4 w-[100px] bg-white/10" />
    </div>
  </motion.div>
);

// Premium typing indicator shown during streaming
const TypingIndicator = () => (
  <motion.div
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: 4 }}
    transition={{ duration: 0.2 }}
    className="flex items-center gap-3"
  >
    <div className="w-9 h-9 rounded-xl overflow-hidden flex-shrink-0 ring-1 ring-white/10 shadow-lg">
      <video src={chatbotAvatarVideo} autoPlay loop muted playsInline webkit-playsinline="" className="w-full h-full object-cover scale-125" />
    </div>
    <div className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl rounded-tl-md bg-[#18181b] border border-white/[0.08] shadow-[0_4px_12px_rgba(0,0,0,0.4)]">
      <span className="text-[13px] font-medium text-white/60 tracking-tight">Skriver</span>
      <span className="flex gap-0.5">
        <span className="w-1 h-1 rounded-full bg-white/50 animate-bounce" style={{ animationDelay: "0ms" }} />
        <span className="w-1 h-1 rounded-full bg-white/50 animate-bounce" style={{ animationDelay: "120ms" }} />
        <span className="w-1 h-1 rounded-full bg-white/50 animate-bounce" style={{ animationDelay: "240ms" }} />
      </span>
    </div>
  </motion.div>
);

const DEFAULT_MESSAGE: Message = {
  role: "assistant",
  content: "Hej! Vad kan jag hjälpa dig med?☺️",
};

const loadMessages = (): Message[] => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        // Update the first message to always use the latest default message
        if (parsed[0]?.role === "assistant" && parsed.length === 1) {
          return [DEFAULT_MESSAGE];
        }
        // For longer conversations, keep history but update the first message
        parsed[0] = DEFAULT_MESSAGE;
        return parsed;
      }
    }
  } catch {
    // Ignore parse errors
  }
  return [DEFAULT_MESSAGE];
};

export default function ChatWidget({ onOpenRequestForm }: ChatWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([DEFAULT_MESSAGE]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showQuickReplies, setShowQuickReplies] = useState(true);

  // Reset conversation every time the chat is opened
  useEffect(() => {
    if (isOpen) {
      setMessages([DEFAULT_MESSAGE]);
      setInput("");
      setShowQuickReplies(true);
    }
  }, [isOpen]);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const isAtBottomRef = useRef(true);
  const [showScrollBtn, setShowScrollBtn] = useState(false);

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

  // No longer persisting chat history - fresh conversation on every open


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

  // Track whether the user is near the bottom of the transcript.
  // Auto-scroll only fires when they are; if they've scrolled up to read,
  // we leave the viewport alone and surface a "jump to latest" button.
  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const atBottom = distanceFromBottom < 80;
    isAtBottomRef.current = atBottom;
    setShowScrollBtn(!atBottom);
  }, []);

  useEffect(() => {
    if (isAtBottomRef.current) {
      scrollToBottom(messages.length <= 1 ? "instant" : "smooth");
    }
  }, [messages, scrollToBottom]);

  // Also scroll when chat opens
  useEffect(() => {
    if (isOpen) {
      isAtBottomRef.current = true;
      setShowScrollBtn(false);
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

    const userMessage: Message = { role: "user", content: messageToSend };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput("");
    setIsLoading(true);
    setShowQuickReplies(false);
    // User just sent a message — always follow the conversation to the bottom.
    isAtBottomRef.current = true;
    setShowScrollBtn(false);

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
      {/* Chat Button - Simple circular avatar */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsOpen(true)}
            className="fixed bottom-6 right-6 z-50 w-16 h-16 rounded-full bg-primary shadow-[0_8px_32px_rgba(0,0,0,0.4)] hover:shadow-[0_12px_40px_rgba(0,0,0,0.5)] transition-all duration-300"
            aria-label="Öppna chatt"
          >
            {/* Avatar */}
            <div className="w-full h-full rounded-full overflow-hidden">
              <video 
                src={chatbotAvatarVideo} 
                autoPlay 
                loop 
                muted 
                playsInline
                // @ts-ignore webkit-playsinline for iOS Safari
                webkit-playsinline=""
                className="w-full h-full object-cover scale-125"
              />
            </div>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat Window - Cleaner Kokoll-inspired design */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed z-50 flex flex-col bg-[#0a0a0c] border border-white/10 shadow-[0_24px_80px_rgba(0,0,0,0.6)] overflow-hidden
              top-0 left-0 right-0 bottom-0 rounded-none
              md:top-auto md:left-auto md:right-6 md:bottom-6 md:w-[420px] md:max-w-[calc(100vw-2rem)] md:h-[600px] md:max-h-[calc(100vh-6rem)] md:rounded-3xl"
          >
            {/* Header - Premium gradient */}
            <div className="flex items-center justify-between px-5 py-4 bg-[#0c0c0e] border-b border-white/[0.06]">
              <div className="flex items-center gap-4">
                <div className="relative w-12 h-12 flex-shrink-0 rounded-full overflow-hidden ring-2 ring-white/10 shadow-lg">
                  <video 
                    src={chatbotAvatarVideo} 
                    autoPlay 
                    loop 
                    muted 
                    playsInline
                    // @ts-ignore webkit-playsinline for iOS Safari
                    webkit-playsinline=""
                    className="w-full h-full object-cover scale-125" 
                  />
                </div>
                <div className="flex items-center">
                  <p className="font-semibold text-xl tracking-tight text-[#F5F5F7]">
                    Frilanshjälparen
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsOpen(false)}
                className="h-10 w-10 rounded-full text-white/50 hover:bg-white/[0.08] hover:text-white transition-all"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>

            {/* Messages */}
            <div className="relative flex-1 min-h-0">
              <div 
                ref={scrollRef}
                onScroll={handleScroll}
                className="absolute inset-0 overflow-y-auto overscroll-contain px-5 py-5"
                style={{ scrollbarGutter: "stable" }}
              >
              <div className="space-y-5 min-h-full">
                {messages.map((message, index) => (
                  <motion.div
                    key={`${index}-${message.content.slice(0, 20)}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, delay: index === messages.length - 1 ? 0.05 : 0 }}
                    className={`flex ${
                      message.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-[85%] px-5 py-3.5 text-[15px] leading-relaxed whitespace-pre-wrap break-words tracking-[-0.01em] ${
                        message.role === "user"
                          ? "bg-white text-[#0a0a0c] rounded-2xl rounded-tr-sm shadow-[0_2px_12px_rgba(255,255,255,0.08)]"
                          : "bg-[#18181b] text-white/95 rounded-2xl rounded-tl-sm border border-white/[0.08] shadow-[0_4px_12px_rgba(0,0,0,0.4)]"
                      }`}
                    >
                      {message.role === "assistant"
                        ? message.content
                            .replace(/---OPEN_FORM---/g, "")
                            .replace(/---FOLLOWUP---[\s\S]*?(?:---END---|$)/g, "")
                            .trimEnd()
                        : message.content}
                    </div>
                  </motion.div>
                ))}
                
                {/* Premium Loading Skeleton */}
                {isLoading && messages[messages.length - 1]?.role === "user" && (
                  <MessageSkeleton />
                )}

                {/* Streaming Typing Indicator */}
                {isLoading && messages[messages.length - 1]?.role === "assistant" && (
                  <TypingIndicator />
                )}

                {/* Open Form Button - show when AI suggests it */}
                {!isLoading && messages.length > 0 && messages[messages.length - 1]?.role === "assistant" && messages[messages.length - 1]?.showFormButton && onOpenRequestForm && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                    className="ml-12"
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
                    initial="hidden"
                    animate="visible"
                    variants={{
                      hidden: {},
                      visible: {
                        transition: {
                          when: "beforeChildren",
                          staggerChildren: 0.06,
                          delayChildren: 0.12,
                        },
                      },
                    }}
                    className="ml-12 space-y-3 transform-gpu"
                  >
                    <motion.p
                      variants={{
                        hidden: { opacity: 0, y: 6 },
                        visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } },
                      }}
                      className="text-xs text-white/40 font-medium tracking-wide uppercase"
                    >
                      {messages[messages.length - 1].followUp?.question}
                    </motion.p>
                    <div className="flex flex-wrap gap-2">
                      {messages[messages.length - 1].followUp?.options.map((option) => (
                        <motion.button
                          key={option}
                          variants={{
                            hidden: { opacity: 0, y: 8 },
                            visible: {
                              opacity: 1,
                              y: 0,
                              transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
                            },
                          }}
                          onClick={() => sendMessage(option)}
                          disabled={isLoading}
                          whileTap={{ scale: 0.97 }}
                          className="px-4 py-2.5 text-[13px] font-medium rounded-xl border border-white/20 bg-white/5 text-white/80 hover:bg-white/10 hover:border-white/30 hover:text-white transition-colors disabled:opacity-50 shadow-[0_2px_8px_rgba(0,0,0,0.2)] transform-gpu"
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

              {/* Jump-to-latest button — appears when the user scrolls up */}
              <AnimatePresence>
                {showScrollBtn && (
                  <motion.button
                    initial={{ opacity: 0, y: 8, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.9 }}
                    transition={{ duration: 0.18 }}
                    onClick={() => {
                      isAtBottomRef.current = true;
                      setShowScrollBtn(false);
                      scrollToBottom("smooth");
                    }}
                    className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white text-[#0a0a0c] text-[12px] font-semibold shadow-[0_6px_24px_rgba(0,0,0,0.5)] hover:scale-[1.04] active:scale-[0.96] transition-transform"
                    aria-label="Hoppa till senaste meddelandet"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                    Senaste
                  </motion.button>
                )}
              </AnimatePresence>
            </div>

            {/* Input - Clean, spacious design */}
            <div className="p-5 border-t border-white/10 bg-[#0c0c0e]">
              <div className="flex gap-3 items-center">
                <div className="flex-1 relative">
                  <Input
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Skriv ett meddelande..."
                    disabled={isLoading}
                    className="w-full h-14 pl-5 pr-4 bg-[#141416] border-none rounded-full text-base text-white placeholder:text-white/40 focus-visible:ring-0 focus-visible:ring-offset-0 transition-all"
                    style={{ fontSize: "16px" }}
                    inputMode="text"
                    autoComplete="off"
                    autoCorrect="on"
                    autoCapitalize="sentences"
                  />
                </div>
                <Button
                  onClick={() => sendMessage()}
                  disabled={!input.trim() || isLoading}
                  size="icon"
                  className="shrink-0 h-14 w-14 rounded-full bg-white text-black hover:bg-white/90 shadow-[0_4px_20px_rgba(255,255,255,0.15)] transition-all hover:scale-[1.03] active:scale-[0.97] disabled:opacity-40"
                >
                  <Send className="w-5 h-5" />
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
