
import { useMutation } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export const useSendInvitationEmail = () => {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ 
      eventId, 
      guestEmail, 
      guestName 
    }: { 
      eventId: string; 
      guestEmail: string; 
      guestName: string; 
    }) => {
      const { data, error } = await supabase.functions.invoke('send-invitation-email', {
        body: {
          eventId,
          guestEmail,
          guestName,
        },
      });

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      toast({
        title: "Invitation Sent!",
        description: "A warm invitation email has been sent to the guest.",
      });
    },
    onError: (error) => {
      console.error('Send invitation email error:', error);
      toast({
        title: "Error",
        description: "Failed to send invitation email. Please try again.",
        variant: "destructive",
      });
    },
  });
};
