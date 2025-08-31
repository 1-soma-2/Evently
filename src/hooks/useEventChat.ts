
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useEffect } from 'react';

export interface ChatMessage {
  id: string;
  event_id: string;
  user_id: string;
  message: string;
  created_at: string;
  user: {
    full_name: string;
  };
}

export const useEventChat = (eventId: string) => {
  const queryClient = useQueryClient();

  const { data: messages = [], ...query } = useQuery({
    queryKey: ['eventChat', eventId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('event_chats')
        .select(`
          *,
          user:profiles(full_name)
        `)
        .eq('event_id', eventId)
        .order('created_at', { ascending: true });

      if (error) throw error;
      return data as ChatMessage[];
    },
    enabled: !!eventId,
  });

  // Set up real-time subscription
  useEffect(() => {
    if (!eventId) return;

    const channel = supabase
      .channel(`event-chat-${eventId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'event_chats',
          filter: `event_id=eq.${eventId}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ['eventChat', eventId] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [eventId, queryClient]);

  return { messages, ...query };
};

export const useSendMessage = () => {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ eventId, message }: { eventId: string; message: string }) => {
      const { data: user } = await supabase.auth.getUser();
      if (!user.user) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('event_chats')
        .insert({
          event_id: eventId,
          user_id: user.user.id,
          message: message.trim(),
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onError: (error) => {
      console.error('Send message error:', error);
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    },
  });
};
