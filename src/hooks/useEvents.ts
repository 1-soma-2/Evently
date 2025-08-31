import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  host_id: string;
  status: 'open' | 'closed';
  category?: string;
  image_url?: string;
  latitude?: number;
  longitude?: number;
  location_type?: 'in-person' | 'virtual' | 'hybrid';
  host?: {
    full_name: string;
  };
  rsvp_count?: number;
  user_rsvp?: {
    status: 'yes' | 'no' | 'maybe';
    note?: string;
    guest_count?: number;
  } | null;
  polls?: Array<{
    id: string;
    question: string;
    poll_options: Array<{
      id: string;
      option_text: string;
      votes_count: number;
      user_voted?: boolean;
    }>;
  }>;
  rsvp_notes?: Array<{
    id: string;
    note: string;
    user: {
      full_name: string;
    };
    guest_count: number;
    status: string;
  }>;
}

export const useEvents = () => {
  return useQuery({
    queryKey: ['events'],
    queryFn: async () => {
      // Get current user first
      const { data: userData } = await supabase.auth.getUser();
      const currentUserId = userData.user?.id;

      console.log('Fetching events with comprehensive poll data...');

      const { data: events, error } = await supabase
        .from('events')
        .select(`
          *,
          host:profiles(full_name),
          rsvps(status, user_id, note, guest_count),
          polls(
            id,
            question,
            created_at,
            poll_options(
              id,
              option_text,
              votes_count,
              poll_votes(
                id,
                user_id,
                created_at
              )
            )
          ),
          rsvp_notes:rsvps(
            id,
            note,
            guest_count,
            status,
            user:profiles(full_name)
          )
        `)
        .order('date', { ascending: true });

      if (error) {
        console.error('Error fetching events:', error);
        throw error;
      }

      console.log('Raw events data with comprehensive polls:', events);

      return events?.map(event => {
        // Process polls with enhanced debugging
        const processedPolls = event.polls && Array.isArray(event.polls) ? event.polls.map(poll => {
          console.log(`Processing poll "${poll.question}" for event "${event.title}":`, poll);

          const processedOptions = poll.poll_options?.map(option => {
            const userVoted = option.poll_votes?.some(vote => vote.user_id === currentUserId) || false;
            console.log(`Option "${option.option_text}": ${option.votes_count} votes, user voted: ${userVoted}`);

            return {
              ...option,
              user_voted: userVoted
            };
          }) || [];

          return {
            ...poll,
            poll_options: processedOptions
          };
        }) : [];

        const processedEvent = {
          ...event,
          status: (event.status as 'open' | 'closed') || 'open',
          location_type: (event.location_type as 'in-person' | 'virtual' | 'hybrid') || 'in-person',
          rsvp_count: event.rsvps?.filter(rsvp => rsvp.status === 'yes').length || 0,
          user_rsvp: event.rsvps?.find(rsvp => rsvp.user_id === currentUserId) || null,
          polls: processedPolls,
          rsvp_notes: event.rsvp_notes?.filter(rsvp => rsvp.note && rsvp.note.trim() !== '') || []
        };

        console.log(`Final processed event "${event.title}" has ${processedEvent.polls?.length || 0} polls:`, processedEvent.polls);
        return processedEvent;
      }) || [];
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnWindowFocus: true,
  });
};

export const useUserEvents = () => {
  return useQuery({
    queryKey: ['userEvents'],
    queryFn: async () => {
      const { data: userData } = await supabase.auth.getUser();
      const currentUserId = userData.user?.id;

      if (!currentUserId) throw new Error('User not authenticated');

      const { data: events, error } = await supabase
        .from('events')
        .select(`
          *,
          host:profiles(full_name),
          rsvps(status, user_id, note, guest_count)
        `)
        .eq('host_id', currentUserId)
        .order('date', { ascending: true });

      if (error) throw error;

      return events?.map(event => ({
        ...event,
        status: (event.status as 'open' | 'closed') || 'open',
        location_type: (event.location_type as 'in-person' | 'virtual' | 'hybrid') || 'in-person',
        rsvp_count: event.rsvps?.filter(rsvp => rsvp.status === 'yes').length || 0,
      })) || [];
    },
  });
};

export const useCreateEvent = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (eventData: {
      title: string;
      description: string;
      date: string;
      time: string;
      location: string;
      category?: string;
      image_url?: string;
      latitude?: number;
      longitude?: number;
      location_type?: 'in-person' | 'virtual' | 'hybrid';
      pollQuestion?: string;
      pollOptions?: string[];
    }) => {
      const { data: user } = await supabase.auth.getUser();
      if (!user.user) throw new Error('User not authenticated');

      console.log('Creating event with poll data:', {
        pollQuestion: eventData.pollQuestion,
        pollOptions: eventData.pollOptions,
        eventTitle: eventData.title
      });

      // First create the event
      const { data: event, error: eventError } = await supabase
        .from('events')
        .insert({
          title: eventData.title,
          description: eventData.description,
          date: eventData.date,
          time: eventData.time,
          location: eventData.location,
          category: eventData.category || 'general',
          image_url: eventData.image_url,
          latitude: eventData.latitude,
          longitude: eventData.longitude,
          location_type: eventData.location_type || 'in-person',
          host_id: user.user.id,
          status: 'open'
        })
        .select()
        .single();

      if (eventError) {
        console.error('Event creation error:', eventError);
        throw eventError;
      }

      console.log('Event created successfully:', event);

      // Create poll if provided with enhanced error handling
      if (eventData.pollQuestion && eventData.pollOptions?.length) {
        console.log('Creating poll for event:', event.id);

        try {
          const { data: poll, error: pollError } = await supabase
            .from('polls')
            .insert({
              event_id: event.id,
              question: eventData.pollQuestion,
            })
            .select()
            .single();

          if (pollError) {
            console.error('Poll creation error:', pollError);
            throw pollError;
          }

          console.log('Poll created successfully:', poll);

          // Create poll options with proper error handling
          const pollOptionsData = eventData.pollOptions.map(option => ({
            poll_id: poll.id,
            option_text: option.trim(),
          }));

          console.log('Creating poll options:', pollOptionsData);

          const { data: createdOptions, error: optionsError } = await supabase
            .from('poll_options')
            .insert(pollOptionsData)
            .select();

          if (optionsError) {
            console.error('Poll options creation error:', optionsError);
            throw optionsError;
          }

          console.log('Poll options created successfully:', createdOptions);

          // Wait for database consistency and trigger updates
          await new Promise(resolve => setTimeout(resolve, 1000));

          // Force invalidate queries to ensure fresh data
          queryClient.invalidateQueries({ queryKey: ['events'] });

        } catch (pollCreationError) {
          console.error('Error in poll creation process:', pollCreationError);
          // Don't fail the entire event creation if poll fails
          toast({
            title: "Event Created",
            description: "Event created successfully, but there was an issue with the poll. You can add polls later.",
            variant: "default",
          });
        }
      }

      return event;
    },
    onSuccess: () => {
      // Multiple invalidations to ensure fresh data
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['userEvents'] });

      // Additional refetch after a short delay
      setTimeout(() => {
        queryClient.refetchQueries({ queryKey: ['events'] });
      }, 500);

      toast({
        title: "Success!",
        description: "Event created successfully with polls.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create event. Please try again.",
        variant: "destructive",
      });
      console.error('Create event error:', error);
    },
  });
};

export const useUpdateEvent = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ eventId, updatedData }: { eventId: string; updatedData: Partial<Event> }) => {
      const { data, error } = await supabase
        .from('events')
        .update(updatedData)
        .eq('id', eventId)
        .select()
        .single();

      if (error) {
        console.error('Error updating event:', error);
        throw error;
      }

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['userEvents'] });

      toast({
        title: "Success!",
        description: "Event updated successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update event. Please try again.",
        variant: "destructive",
      });
      console.error('Update event error:', error);
    },
  });
};

export const useDeleteEvent = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (eventId: string) => {
      const { error } = await supabase
        .from('events')
        .delete()
        .eq('id', eventId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['userEvents'] });
      toast({
        title: "Success!",
        description: "Event deleted successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to delete event.",
        variant: "destructive",
      });
      console.error('Delete event error:', error);
    },
  });
};
