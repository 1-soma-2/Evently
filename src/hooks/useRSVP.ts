
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useSendInvitationEmail } from './useSendInvitationEmail';

export const useRSVP = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const sendInvitationEmail = useSendInvitationEmail();

  return useMutation({
    mutationFn: async ({ 
      eventId, 
      status, 
      guestCount = 1, 
      note 
    }: { 
      eventId: string; 
      status: 'yes' | 'no' | 'maybe'; 
      guestCount?: number; 
      note?: string; 
    }) => {
      const { data: user } = await supabase.auth.getUser();
      if (!user.user) throw new Error('User not authenticated');

      // Check if this is a new "yes" RSVP or changing to "yes"
      const { data: existingRSVP } = await supabase
        .from('rsvps')
        .select('status')
        .eq('event_id', eventId)
        .eq('user_id', user.user.id)
        .single();

      const wasNotYes = !existingRSVP || existingRSVP.status !== 'yes';
      const isNowYes = status === 'yes';

      const { data, error } = await supabase
        .from('rsvps')
        .upsert({
          event_id: eventId,
          user_id: user.user.id,
          status,
          guest_count: guestCount,
          note,
        }, {
          onConflict: 'event_id,user_id'
        })
        .select()
        .single();

      if (error) throw error;

      // Send invitation email if user just confirmed "yes"
      if (wasNotYes && isNowYes) {
        try {
          // Get user profile for name and email
          const { data: profile } = await supabase
            .from('profiles')
            .select('full_name')
            .eq('id', user.user.id)
            .single();

          await sendInvitationEmail.mutateAsync({
            eventId,
            guestEmail: user.user.email!,
            guestName: profile?.full_name || 'Guest',
          });
        } catch (emailError) {
          console.error('Failed to send invitation email:', emailError);
          // Don't fail the RSVP if email fails
        }
      }

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      toast({
        title: "RSVP Updated",
        description: "Your RSVP has been saved successfully.",
      });
    },
    onError: (error) => {
      console.error('RSVP error:', error);
      toast({
        title: "Error",
        description: "Failed to save RSVP. Please try again.",
        variant: "destructive",
      });
    },
  });
};
