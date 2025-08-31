
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, MapPin, Users, User, CheckCircle, Vote, Bell, Sparkles, TrendingUp } from "lucide-react";
import { Event } from "@/hooks/useEvents";
import { useRSVP } from "@/hooks/useRSVP";
import { usePollVote } from "@/hooks/usePollVote";
import { useAuth } from "@/contexts/AuthContext";
import EventDetailModal from "./EventDetailModal";
import EventReminderModal from "./EventReminderModal";
import PollVisualization from "./PollVisualization";

interface EventCardEnhancedProps {
  event: Event;
}

const EventCardEnhanced = ({ event }: EventCardEnhancedProps) => {
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [hoveredOption, setHoveredOption] = useState<string | null>(null);
  const { user } = useAuth();
  const rsvpMutation = useRSVP();
  const pollVoteMutation = usePollVote();

  const handleRSVP = (status: 'yes' | 'no' | 'maybe') => {
    if (!user) return;
    rsvpMutation.mutate({ eventId: event.id, status });
  };

  const handlePollVote = (pollOptionId: string) => {
    if (!user) return;
    pollVoteMutation.mutate({ pollOptionId });
  };

  const getRSVPBadgeColor = (status: string | undefined) => {
    switch (status) {
      case 'yes': return 'bg-emerald-100 text-emerald-800 border-emerald-300 shadow-sm';
      case 'no': return 'bg-rose-100 text-rose-800 border-rose-300 shadow-sm';
      case 'maybe': return 'bg-amber-100 text-amber-800 border-amber-300 shadow-sm';
      default: return 'bg-slate-100 text-slate-800 border-slate-300 shadow-sm';
    }
  };

  const getStatusColor = (status: string) => {
    return status === 'open' 
      ? 'bg-emerald-100 text-emerald-800 border-emerald-300 shadow-sm' 
      : 'bg-rose-100 text-rose-800 border-rose-300 shadow-sm';
  };

  // Enhanced debugging and poll processing
  console.log(`Event "${event.title}" enhanced display:`, {
    polls: event.polls,
    pollsLength: event.polls?.length,
    pollsData: event.polls?.map(p => ({
      id: p.id,
      question: p.question,
      optionsCount: p.poll_options?.length,
      options: p.poll_options?.map(opt => ({
        id: opt.id,
        text: opt.option_text,
        votes: opt.votes_count,
        userVoted: opt.user_voted
      }))
    }))
  });

  const hasPolls = event.polls && event.polls.length > 0;
  const totalEventPolls = event.polls?.length || 0;

  return (
    <>
      <Card 
        className="group bg-gradient-to-br from-white via-white to-slate-50/30 border border-slate-200/60 hover:border-blue-300/60 hover:shadow-xl transition-all duration-500 cursor-pointer backdrop-blur-sm relative overflow-hidden"
        onClick={() => setShowDetailModal(true)}
      >
        {/* Animated background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50/20 via-transparent to-purple-50/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        
        <CardHeader className="pb-3 relative z-10">
          {/* Event Image with enhanced styling */}
          {event.image_url && (
            <div className="w-full h-48 mb-4 rounded-xl overflow-hidden relative group">
              <img 
                src={event.image_url} 
                alt={event.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </div>
          )}
          
          <div className="flex justify-between items-start">
            <CardTitle className="text-xl font-bold text-slate-900 group-hover:text-blue-900 transition-colors duration-300 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-amber-500 animate-pulse" />
              {event.title}
            </CardTitle>
            <div className="flex flex-col gap-2">
              <Badge className={`${getStatusColor(event.status || 'open')} text-xs font-semibold animate-fade-in`}>
                {(event.status || 'open').toUpperCase()}
              </Badge>
              {event.user_rsvp && (
                <Badge className={`${getRSVPBadgeColor(event.user_rsvp.status)} text-xs font-semibold animate-scale-in`}>
                  <CheckCircle className="h-3 w-3 mr-1" />
                  {event.user_rsvp.status.toUpperCase()}
                </Badge>
              )}
              {hasPolls && (
                <Badge variant="outline" className="text-xs flex items-center gap-1 bg-gradient-to-r from-violet-50 to-purple-50 border-violet-200 text-violet-700 animate-fade-in shadow-sm">
                  <Vote className="h-3 w-3" />
                  {totalEventPolls} poll{totalEventPolls > 1 ? 's' : ''}
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6 relative z-10">
          <p className="text-slate-600 text-sm leading-relaxed">{event.description}</p>
          
          {/* Enhanced event details */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-100 hover:shadow-md transition-all duration-300">
              <Calendar className="h-5 w-5 text-blue-600" />
              <span className="font-medium text-slate-700">{new Date(event.date).toLocaleDateString()}</span>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-100 hover:shadow-md transition-all duration-300">
              <Clock className="h-5 w-5 text-emerald-600" />
              <span className="font-medium text-slate-700">{event.time}</span>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-100 hover:shadow-md transition-all duration-300">
              <MapPin className="h-5 w-5 text-amber-600" />
              <span className="font-medium text-slate-700 truncate">{event.location}</span>
            </div>
          </div>

          {/* Enhanced host and attendee info */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-slate-50 to-gray-50 border border-slate-200">
            <div className="flex items-center gap-3 text-sm">
              <div className="p-2 rounded-full bg-blue-100">
                <User className="h-4 w-4 text-blue-600" />
              </div>
              <div>
                <p className="font-medium text-slate-900">Host</p>
                <p className="text-slate-600">{event.host?.full_name || 'Unknown'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <div className="p-2 rounded-full bg-emerald-100">
                <Users className="h-4 w-4 text-emerald-600" />
              </div>
              <div className="text-right">
                <p className="font-bold text-emerald-700 text-lg">{event.rsvp_count || 0}</p>
                <p className="text-slate-600 text-xs">attending</p>
              </div>
            </div>
          </div>

          {/* Enhanced Reminder Button */}
          {user && event.status === 'open' && (
            <div className="pt-4 border-t border-slate-200" onClick={(e) => e.stopPropagation()}>
              <Button
                size="sm"
                variant="outline"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowReminderModal(true);
                }}
                className="w-full mb-4 flex items-center gap-2 bg-gradient-to-r from-indigo-50 to-purple-50 border-indigo-200 hover:from-indigo-100 hover:to-purple-100 text-indigo-700 hover:text-indigo-800 transition-all duration-300 shadow-sm hover:shadow-md"
              >
                <Bell className="h-4 w-4" />
                Set Reminder
              </Button>
            </div>
          )}

          {/* Enhanced RSVP Buttons */}
          {user && event.status === 'open' && (
            <div className="pt-4 border-t border-slate-200" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp className="h-4 w-4 text-blue-600" />
                <p className="text-sm font-semibold text-slate-700">Quick RSVP</p>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <Button
                  size="sm"
                  variant={event.user_rsvp?.status === 'yes' ? 'default' : 'outline'}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRSVP('yes');
                  }}
                  disabled={rsvpMutation.isPending}
                  className="flex items-center gap-1 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white border-0 shadow-md hover:shadow-lg transition-all duration-300"
                >
                  <CheckCircle className="h-3 w-3" />
                  Yes
                </Button>
                <Button
                  size="sm"
                  variant={event.user_rsvp?.status === 'no' ? 'default' : 'outline'}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRSVP('no');
                  }}
                  disabled={rsvpMutation.isPending}
                  className="bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white border-0 shadow-md hover:shadow-lg transition-all duration-300"
                >
                  No
                </Button>
                <Button
                  size="sm"
                  variant={event.user_rsvp?.status === 'maybe' ? 'default' : 'outline'}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRSVP('maybe');
                  }}
                  disabled={rsvpMutation.isPending}
                  className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white border-0 shadow-md hover:shadow-lg transition-all duration-300"
                >
                  Maybe
                </Button>
              </div>
            </div>
          )}

          {/* Enhanced Poll Section with Proper Display Logic */}
          {hasPolls && (
            <div className="pt-6 border-t border-slate-200" onClick={(e) => e.stopPropagation()}>
              <div className="space-y-8">
                {event.polls.map((poll, pollIndex) => {
                  const totalPollVotes = poll.poll_options?.reduce((sum, option) => sum + option.votes_count, 0) || 0;
                  
                  console.log(`Rendering poll "${poll.question}" with ${totalPollVotes} total votes and ${poll.poll_options?.length} options`);
                  
                  return (
                    <div key={poll.id} className="bg-gradient-to-br from-violet-50/50 via-white to-purple-50/50 rounded-xl p-6 border border-violet-200/60 shadow-sm hover:shadow-lg transition-all duration-300">
                      <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-full bg-gradient-to-r from-violet-100 to-purple-100">
                            <Vote className="h-5 w-5 text-violet-600" />
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900 flex items-center gap-2">
                              {poll.question}
                            </p>
                            <p className="text-xs text-slate-500">Poll #{pollIndex + 1}</p>
                          </div>
                        </div>
                        <Badge variant="secondary" className="bg-gradient-to-r from-violet-100 to-purple-100 text-violet-700 border-violet-200 shadow-sm">
                          {totalPollVotes} votes
                        </Badge>
                      </div>
                      
                      {/* Enhanced Poll voting options */}
                      {poll.poll_options && poll.poll_options.length > 0 && (
                        <div className="space-y-3 mb-6">
                          <p className="text-sm font-medium text-slate-700 flex items-center gap-2">
                            <span>Vote for your choice:</span>
                            {user && event.status === 'open' && <span className="text-xs text-slate-500">(Click to vote)</span>}
                          </p>
                          {poll.poll_options.map((option) => (
                            <div 
                              key={option.id} 
                              className="group relative"
                              onMouseEnter={() => setHoveredOption(option.id)}
                              onMouseLeave={() => setHoveredOption(null)}
                            >
                              <div className="flex items-center justify-between gap-3 p-3 rounded-lg border-2 transition-all duration-300 hover:shadow-md"
                                style={{
                                  backgroundColor: option.user_voted ? '#f0f9ff' : '#fafafa',
                                  borderColor: option.user_voted ? '#0ea5e9' : hoveredOption === option.id ? '#6366f1' : '#e2e8f0'
                                }}
                              >
                                <Button
                                  size="sm"
                                  variant={option.user_voted ? 'default' : 'ghost'}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handlePollVote(option.id);
                                  }}
                                  disabled={pollVoteMutation.isPending || !user || event.status === 'closed'}
                                  className={`flex-1 justify-start text-sm font-medium transition-all duration-300 ${
                                    option.user_voted 
                                      ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-md hover:shadow-lg' 
                                      : 'hover:bg-gradient-to-r hover:from-indigo-50 hover:to-purple-50 hover:text-indigo-700'
                                  }`}
                                >
                                  {option.user_voted && <CheckCircle className="h-4 w-4 mr-2" />}
                                  {option.option_text}
                                </Button>
                                <div className="flex items-center gap-2">
                                  <Badge 
                                    variant={option.user_voted ? "default" : "secondary"} 
                                    className={`text-xs font-bold px-2 py-1 transition-all duration-300 ${
                                      option.user_voted 
                                        ? 'bg-blue-100 text-blue-800 border-blue-200' 
                                        : 'bg-slate-100 text-slate-700'
                                    }`}
                                  >
                                    {option.votes_count} votes
                                  </Badge>
                                  {totalPollVotes > 0 && (
                                    <span className="text-xs font-medium text-slate-600 bg-slate-100 px-2 py-1 rounded-full">
                                      {Math.round((option.votes_count / totalPollVotes) * 100)}%
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Enhanced Poll Visualization - Always show */}
                      <div className="mt-6">
                        <PollVisualization poll={poll} showType="pie" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Enhanced No polls message */}
          {!hasPolls && (
            <div className="pt-6 border-t border-slate-200" onClick={(e) => e.stopPropagation()}>
              <div className="bg-gradient-to-br from-slate-50 to-gray-50 rounded-xl p-8 text-center border-2 border-dashed border-slate-300 hover:border-slate-400 transition-colors duration-300">
                <div className="animate-pulse">
                  <Vote className="h-8 w-8 mx-auto mb-3 text-slate-400" />
                </div>
                <p className="text-base font-medium text-slate-700 mb-1">No polls created yet</p>
                <p className="text-sm text-slate-500">Polls will appear here once the host creates them</p>
              </div>
            </div>
          )}

          {/* Enhanced Closed event message */}
          {event.status === 'closed' && (
            <div className="pt-4 border-t border-slate-200">
              <div className="bg-gradient-to-r from-slate-100 to-gray-100 rounded-lg p-4 text-center border border-slate-300">
                <p className="text-sm font-medium text-slate-600">🔒 This event is closed</p>
                <p className="text-xs text-slate-500 mt-1">No new votes or RSVPs accepted</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <EventDetailModal
        isOpen={showDetailModal}
        onClose={() => setShowDetailModal(false)}
        event={event}
      />

      <EventReminderModal
        isOpen={showReminderModal}
        onClose={() => setShowReminderModal(false)}
        event={event}
      />
    </>
  );
};

export default EventCardEnhanced;
