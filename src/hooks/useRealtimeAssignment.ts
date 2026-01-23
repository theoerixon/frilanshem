import { useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface UseRealtimeAssignmentProps {
  assignmentId?: string | null;
  customerCode?: string;
  onFreelancerAssigned?: (freelancerName: string) => void;
  onStatusChanged?: (newStatus: string) => void;
  enabled?: boolean;
}

export const useRealtimeAssignment = ({
  assignmentId,
  customerCode,
  onFreelancerAssigned,
  onStatusChanged,
  enabled = true,
}: UseRealtimeAssignmentProps) => {
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const hasNotifiedRef = useRef(false);

  useEffect(() => {
    if (!enabled || !assignmentId) return;

    // Clean up previous subscription
    if (channelRef.current) {
      supabase.removeChannel(channelRef.current);
    }

    const channel = supabase
      .channel(`assignment-${assignmentId}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "assignments",
          filter: `id=eq.${assignmentId}`,
        },
        async (payload) => {
          console.log("Assignment updated:", payload);
          
          const newRecord = payload.new as {
            status: string;
            assigned_freelancer_id: string | null;
          };
          
          // Check if a freelancer was assigned
          if (newRecord.assigned_freelancer_id && newRecord.status === "accepted" && !hasNotifiedRef.current) {
            hasNotifiedRef.current = true;
            
            // Fetch freelancer name
            const { data: freelancerData } = await supabase
              .from("freelancer_profiles")
              .select("full_name")
              .eq("id", newRecord.assigned_freelancer_id)
              .single();

            const freelancerName = freelancerData?.full_name || "En frilansare";
            
            // Show toast notification
            toast.success(`${freelancerName} har tagit sig an ditt uppdrag!`, {
              description: "Du kan nu chatta med frilansaren.",
              duration: 10000,
            });
            
            onFreelancerAssigned?.(freelancerName);
          }
          
          onStatusChanged?.(newRecord.status);
        }
      )
      .subscribe((status) => {
        console.log("Realtime subscription status:", status);
      });

    channelRef.current = channel;

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
  }, [assignmentId, enabled, onFreelancerAssigned, onStatusChanged]);

  return {
    isSubscribed: !!channelRef.current,
  };
};

export const useRealtimeConversation = ({
  conversationCode,
  onNewMessage,
  enabled = true,
}: {
  conversationCode?: string | null;
  onNewMessage?: () => void;
  enabled?: boolean;
}) => {
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  useEffect(() => {
    if (!enabled || !conversationCode) return;

    // Clean up previous subscription
    if (channelRef.current) {
      supabase.removeChannel(channelRef.current);
    }

    const channel = supabase
      .channel(`conversation-${conversationCode}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "conversation_messages",
        },
        (payload) => {
          console.log("New message received:", payload);
          onNewMessage?.();
        }
      )
      .subscribe();

    channelRef.current = channel;

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
  }, [conversationCode, enabled, onNewMessage]);
};
