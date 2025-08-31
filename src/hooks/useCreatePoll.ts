
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export const useCreatePoll = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ 
      eventId, 
      question, 
      options 
    }: { 
      eventId: string; 
      question: string; 
      options: string[]; 
    }) => {
      const { data: user } = await supabase.auth.getUser();
      if (!user.user) throw new Error('User not authenticated');

      // Check if a poll already exists for this event
      const { data: existingPoll, error: checkError } = await supabase
        .from('polls')
        .select('id')
        .eq('event_id', eventId)
        .single();

      if (checkError && checkError.code !== 'PGRST116') {
        // PGRST116 is "not found" error, which is expected if no poll exists
        throw checkError;
      }

      if (existingPoll) {
        throw new Error('A poll already exists for this event. Only one poll per event is allowed.');
      }

      // Create the poll
      const { data: poll, error: pollError } = await supabase
        .from('polls')
        .insert({
          event_id: eventId,
          question,
        })
        .select()
        .single();

      if (pollError) throw pollError;

      // Create poll options
      const pollOptionsData = options.map(option => ({
        poll_id: poll.id,
        option_text: option,
      }));

      const { error: optionsError } = await supabase
        .from('poll_options')
        .insert(pollOptionsData);

      if (optionsError) throw optionsError;

      return poll;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      toast({
        title: "Success!",
        description: "Poll created successfully.",
      });
    },
    onError: (error) => {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create poll. Please try again.';
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
      console.error('Create poll error:', error);
    },
  });
};
