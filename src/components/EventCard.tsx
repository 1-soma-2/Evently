
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar, Clock, MapPin, Users, Vote } from "lucide-react";
import RSVPModal from "./RSVPModal";
import { useState } from "react";
import { useRSVP } from "@/hooks/useRSVP";
import { usePollVote } from "@/hooks/usePollVote";
import { useAuth } from "@/contexts/AuthContext";
import type { Event } from "@/hooks/useEvents";

interface EventCardProps {
  event: Event;
}

const EventCard = ({ event }: EventCardProps) => {
  const [showRSVPModal, setShowRSVPModal] = useState(false);
  const { user } = useAuth();
  const rsvpMutation = useRSVP();
  const pollVoteMutation = usePollVote();

  const handleQuickRSVP = (status: 'yes' | 'no' | 'maybe') => {
    if (!user) return;
    rsvpMutation.mutate({
      eventId: event.id,
      status,
      guestCount: 1,
    });
  };

  const handlePollVote = (pollOptionId: string) => {
    if (!user) return;
    pollVoteMutation.mutate({ pollOptionId });
  };

  const getStatusColor = (status: string | null | undefined) => {
    switch (status) {
      case "yes": return "bg-green-100 text-green-800 border-green-200";
      case "no": return "bg-red-100 text-red-800 border-red-200";
      case "maybe": return "bg-yellow-100 text-yellow-800 border-yellow-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getStatusText = (status: string | null | undefined) => {
    switch (status) {
      case "yes": return "Going";
      case "no": return "Not Going";
      case "maybe": return "Maybe";
      default: return "RSVP";
    }
  };

  return (
    <>
      <Card className="hover:shadow-lg transition-all duration-300 border-l-4 border-l-blue-500 bg-gradient-to-r from-white to-blue-50/30">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">{event.title}</h3>
                  <p className="text-sm text-gray-600">Hosted by {event.host?.full_name || 'Unknown'}</p>
                </div>
                <Badge className={`${getStatusColor(event.user_rsvp?.status)} border`}>
                  {getStatusText(event.user_rsvp?.status)}
                </Badge>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
                <div className="flex items-center text-sm text-gray-600">
                  <Calendar className="mr-2 h-4 w-4 text-blue-500" />
                  {new Date(event.date).toLocaleDateString()}
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Clock className="mr-2 h-4 w-4 text-green-500" />
                  {event.time}
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <MapPin className="mr-2 h-4 w-4 text-red-500" />
                  {event.location}
                </div>
              </div>
              
              <p className="text-sm text-gray-700 mb-3">{event.description}</p>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <div className="flex items-center">
                    <Users className="mr-1 h-4 w-4" />
                    {event.rsvp_count || 0} attending
                  </div>
                  {event.polls && event.polls.length > 0 && (
                    <div className="flex items-center">
                      <Vote className="mr-1 h-4 w-4" />
                      Active poll
                    </div>
                  )}
                </div>
              </div>

              {/* Quick RSVP Buttons */}
              {user && (
                <div className="mt-4 pt-3 border-t">
                  <p className="text-sm font-medium text-gray-700 mb-2">Quick RSVP:</p>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant={event.user_rsvp?.status === 'yes' ? 'default' : 'outline'}
                      onClick={() => handleQuickRSVP('yes')}
                      disabled={rsvpMutation.isPending}
                      className="text-xs"
                    >
                      Yes
                    </Button>
                    <Button
                      size="sm"
                      variant={event.user_rsvp?.status === 'no' ? 'default' : 'outline'}
                      onClick={() => handleQuickRSVP('no')}
                      disabled={rsvpMutation.isPending}
                      className="text-xs"
                    >
                      No
                    </Button>
                    <Button
                      size="sm"
                      variant={event.user_rsvp?.status === 'maybe' ? 'default' : 'outline'}
                      onClick={() => handleQuickRSVP('maybe')}
                      disabled={rsvpMutation.isPending}
                      className="text-xs"
                    >
                      Maybe
                    </Button>
                  </div>
                </div>
              )}

              {/* Poll Section */}
              {event.polls && event.polls.length > 0 && (
                <div className="mt-4 pt-3 border-t">
                  {event.polls.map((poll) => (
                    <div key={poll.id}>
                      <p className="text-sm font-medium text-gray-700 mb-2">{poll.question}</p>
                      <div className="space-y-2">
                        {poll.poll_options?.map((option) => (
                          <div key={option.id} className="flex items-center justify-between">
                            <Button
                              size="sm"
                              variant={option.user_voted ? 'default' : 'outline'}
                              onClick={() => handlePollVote(option.id)}
                              disabled={pollVoteMutation.isPending || !user}
                              className="flex-1 justify-start text-xs"
                            >
                              {option.option_text}
                            </Button>
                            <Badge variant="secondary" className="ml-2 text-xs">
                              {option.votes_count} votes
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-2 mt-4 md:mt-0">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setShowRSVPModal(true)}
                className="hover:bg-blue-50 border-blue-200 text-blue-700"
              >
                Detailed RSVP
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <RSVPModal
        isOpen={showRSVPModal}
        onClose={() => setShowRSVPModal(false)}
        event={event}
      />
    </>
  );
};

export default EventCard;
