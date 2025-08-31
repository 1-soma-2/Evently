
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export const usePollVote = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ 
      pollOptionId 
    }: { 
      pollOptionId: string; 
    }) => {
      const { data: user } = await supabase.auth.getUser();
      if (!user.user) throw new Error('User not authenticated');

      // First, get the poll_id for this option
      const { data: pollOption } = await supabase
        .from('poll_options')
        .select('poll_id')
        .eq('id', pollOptionId)
        .single();

      if (!pollOption) throw new Error('Poll option not found');

      // Check if user has already voted for this poll
      const { data: existingVotes } = await supabase
        .from('poll_votes')
        .select('id, poll_option_id')
        .eq('user_id', user.user.id)
        .in('poll_option_id', (
          await supabase
            .from('poll_options')
            .select('id')
            .eq('poll_id', pollOption.poll_id)
        ).data?.map(opt => opt.id) || []);

      // If user has already voted for this poll, remove the old vote(s)
      if (existingVotes && existingVotes.length > 0) {
        await supabase
          .from('poll_votes')
          .delete()
          .in('id', existingVotes.map(vote => vote.id));
      }

      // Add new vote
      const { data, error } = await supabase
        .from('poll_votes')
        .insert({
          poll_option_id: pollOptionId,
          user_id: user.user.id,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      toast({
        title: "Vote Recorded",
        description: "Your vote has been saved successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to save vote. Please try again.",
        variant: "destructive",
      });
      console.error('Poll vote error:', error);
    },
  });
};
