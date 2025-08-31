
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface EventReminder {
  id: string;
  event_id: string;
  user_id: string;
  reminder_time: string;
  notification_type: 'email' | 'push' | 'both';
  is_sent: boolean;
  created_at: string;
}

export const useEventReminders = (eventId?: string) => {
  return useQuery({
    queryKey: ['eventReminders', eventId],
    queryFn: async () => {
      const { data: user } = await supabase.auth.getUser();
      if (!user.user) return [];

      try {
        const query = supabase
          .from('event_reminders' as any)
          .select('*')
          .eq('user_id', user.user.id);

        const finalQuery = eventId ? query.eq('event_id', eventId) : query;

        const { data, error } = await finalQuery;
        if (error) throw error;
        return (data || []) as unknown as EventReminder[];
      } catch (error) {
        console.error('Error fetching reminders:', error);
        return [];
      }
    },
    enabled: !!eventId,
  });
};

export const useCreateEventReminder = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({
      eventId,
      reminderTime,
      notificationType
    }: {
      eventId: string;
      reminderTime: string;
      notificationType: 'email' | 'push' | 'both';
    }) => {
      const { data: user } = await supabase.auth.getUser();
      if (!user.user) throw new Error('User not authenticated');

      try {
        // Check if reminder already exists
        const { data: existing } = await supabase
          .from('event_reminders' as any)
          .select('id')
          .eq('event_id', eventId)
          .eq('user_id', user.user.id)
          .maybeSingle();

        if (existing && 'id' in existing) {
          // Update existing reminder
          const { data, error } = await supabase
            .from('event_reminders' as any)
            .update({
              reminder_time: reminderTime,
              notification_type: notificationType,
              is_sent: false,
            } as any)
            .eq('id', existing.id)
            .select()
            .single();

          if (error) throw error;
          return data as unknown as EventReminder;
        } else {
          // Create new reminder
          const { data, error } = await supabase
            .from('event_reminders' as any)
            .insert({
              event_id: eventId,
              user_id: user.user.id,
              reminder_time: reminderTime,
              notification_type: notificationType,
            } as any)
            .select()
            .single();

          if (error) throw error;
          return data as unknown as EventReminder;
        }
      } catch (error) {
        console.error('Error creating/updating reminder:', error);
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['eventReminders'] });
      toast({
        title: "Reminder Set",
        description: "You'll be notified before the event starts.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to set reminder. Please try again.",
        variant: "destructive",
      });
      console.error('Create reminder error:', error);
    },
  });
};

export const useDeleteEventReminder = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (reminderId: string) => {
      try {
        const { error } = await supabase
          .from('event_reminders' as any)
          .delete()
          .eq('id', reminderId);

        if (error) throw error;
      } catch (error) {
        console.error('Error deleting reminder:', error);
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['eventReminders'] });
      toast({
        title: "Reminder Removed",
        description: "Event reminder has been cancelled.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to remove reminder.",
        variant: "destructive",
      });
      console.error('Delete reminder error:', error);
    },
  });
};
