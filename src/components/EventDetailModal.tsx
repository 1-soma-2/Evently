import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, Clock, MapPin, Users, User, Vote, MessageSquare, Plus, Settings, Trash2, Play, Square, Monitor, Tag } from "lucide-react";
import { Event } from "@/hooks/useEvents";
import { useRSVP } from "@/hooks/useRSVP";
import { usePollVote } from "@/hooks/usePollVote";
import { useUpdateEvent, useDeleteEvent } from "@/hooks/useEvents";
import { useAuth } from "@/contexts/AuthContext";
import RSVPModal from "./RSVPModal";
import CreatePollModal from "./CreatePollModal";
import EventChat from "./EventChat";
import PollVisualization from "./PollVisualization";
import EventLocationMap from "./EventLocationMap";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import EditEventModal from "./EditEventModal";
import { supabase } from "@/integrations/supabase/client";

interface EventDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  event: Event;
}

const EventDetailModal = ({ isOpen, onClose, event }: EventDetailModalProps) => {
  const [showRSVPModal, setShowRSVPModal] = useState(false);
  const [showCreatePollModal, setShowCreatePollModal] = useState(false);
  const { user } = useAuth();
  const rsvpMutation = useRSVP();
  const pollVoteMutation = usePollVote();
  const updateEventMutation = useUpdateEvent();
  const deleteEventMutation = useDeleteEvent();
  const [showEditModal, setShowEditModal] = useState(false);

   // ✅ Updated RSVP handler
  const handleRSVP = (status: 'yes' | 'no' | 'maybe') => {
    if (!user) return;
    rsvpMutation.mutate(
      { eventId: event.id, status },
      {
        onSuccess: async () => {
          if (status === "yes") {
            try {
              const { data, error } = await supabase.functions.invoke(
                "send-invitation", // 👈 tumhari edge function ka naam
                {
                  body: {
                    eventId: event.id,
                    guestEmail: user.email,
                    guestName: user.user_metadata?.full_name || "Guest",
                  },
                }
              );

              if (error) {
                console.error("Email send error:", error);
              } else {
                console.log("Invitation email sent:", data);
              }
            } catch (err) {
              console.error("Function call failed:", err);
            }
          }
        },
      }
    );
  };

  const handlePollVote = (pollOptionId: string) => {
    if (!user) return;
    pollVoteMutation.mutate({ pollOptionId });
  };

  const handleStatusToggle = () => {
    const newStatus = event.status === 'open' ? 'closed' : 'open';
    updateEventMutation.mutate({
      eventId: event.id,
      updatedData: {
        status: newStatus
      }
    });
  };

  const handleDeleteEvent = () => {
    deleteEventMutation.mutate(event.id, {
      onSuccess: () => {
        onClose();
      }
    });
  };

  const getRSVPBadgeColor = (status: string | undefined) => {
    switch (status) {
      case 'yes': return 'bg-green-100 text-green-800 border-green-300';
      case 'no': return 'bg-red-100 text-red-800 border-red-300';
      case 'maybe': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getStatusColor = (status: string) => {
    return status === 'open' ? 'bg-green-100 text-green-800 border-green-300' : 'bg-red-100 text-red-800 border-red-300';
  };

  const getLocationTypeIcon = (locationType?: string) => {
    switch (locationType) {
      case 'virtual': return <Monitor className="h-4 w-4" />;
      case 'hybrid': return <Users className="h-4 w-4" />;
      default: return <MapPin className="h-4 w-4 text-red-500" />;
    }
  };

  const isEventHost = user?.id === event.host_id;
  const hasRSVPed = event.user_rsvp?.status === 'yes';

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl mx-auto max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <DialogTitle className="text-2xl font-bold">{event.title}</DialogTitle>
                {event.category && (
                  <div className="flex items-center gap-2 mt-2">
                    <Tag className="h-4 w-4" />
                    <Badge variant="outline" className="text-xs">
                      {event.category.charAt(0).toUpperCase() + event.category.slice(1)}
                    </Badge>
                    {event.location_type && (
                      <Badge variant="outline" className="text-xs flex items-center gap-1">
                        {getLocationTypeIcon(event.location_type)}
                        {event.location_type}
                      </Badge>
                    )}
                  </div>
                )}
              </div>
              <div className="flex flex-col gap-2 items-end">
                <Badge className={`${getStatusColor(event.status || 'open')} text-sm`}>
                  {(event.status || 'open').toUpperCase()}
                </Badge>
                {event.user_rsvp && (
                  <Badge className={`${getRSVPBadgeColor(event.user_rsvp.status)} text-sm`}>
                    {event.user_rsvp.status.toUpperCase()}
                    {event.user_rsvp.guest_count && event.user_rsvp.guest_count > 1 &&
                      ` (${event.user_rsvp.guest_count} guests)`
                    }
                  </Badge>
                )}
              </div>
            </div>
          </DialogHeader>

          <div className="space-y-6">
            {/* Event Image */}
            {event.image_url && (
              <div className="w-full h-48 rounded-lg overflow-hidden">
                <img
                  src={event.image_url}
                  alt={event.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            {/* Event Management - Only for event hosts */}
            {isEventHost && (
              <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Event Management
                </h3>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleStatusToggle}
                    disabled={updateEventMutation.isPending}
                    className="flex items-center gap-1"
                  >
                    {event.status === 'open' ? (
                      <>
                        <Square className="h-4 w-4" />
                        Close Event
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4" />
                        Reopen Event
                      </>
                    )}
                  </Button>

                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="destructive"
                        size="sm"
                        className="flex items-center gap-1"
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete Event
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Event</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to delete this event? This action cannot be undone and will remove all associated data including RSVPs and polls.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={handleDeleteEvent}
                          className="bg-red-600 hover:bg-red-700"
                        >
                          Delete Event
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            )}

            {/* Event Details */}
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-blue-500" />
                  <span>{new Date(event.date).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-green-500" />
                  <span>{event.time}</span>
                </div>
                <div className="flex items-center gap-2">
                  {getLocationTypeIcon(event.location_type)}
                  <span>{event.location}</span>
                </div>
                <div className="flex items-center gap-2">
                  <User className="h-5 w-5 text-purple-500" />
                  <span>Host: {event.host?.full_name || 'Unknown'}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Users className="h-4 w-4" />
                <span>{event.rsvp_count || 0} people attending</span>
              </div>
            </div>

            {/* Location Map */}
            {event.location_type !== 'virtual' && (
              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Event Location
                </h3>
                <EventLocationMap event={event} />
              </div>
            )}

            {/* Description */}
            <div>
              <h3 className="font-semibold mb-2">Description</h3>
              <p className="text-gray-700">{event.description}</p>
            </div>

            {/* RSVP Section */}
            {user && event.status === 'open' && (
              <div className="border-t pt-4">
                <h3 className="font-semibold mb-3">RSVP to this event</h3>
                <div className="flex gap-2 mb-4">
                  <Button
                    variant={event.user_rsvp?.status === 'yes' ? 'default' : 'outline'}
                    onClick={() => handleRSVP('yes')}
                    disabled={rsvpMutation.isPending}
                    className="flex-1"
                  >
                    Yes, I'll attend
                  </Button>
                  <Button
                    variant={event.user_rsvp?.status === 'no' ? 'default' : 'outline'}
                    onClick={() => handleRSVP('no')}
                    disabled={rsvpMutation.isPending}
                    className="flex-1"
                  >
                    Can't make it
                  </Button>
                  <Button
                    variant={event.user_rsvp?.status === 'maybe' ? 'default' : 'outline'}
                    onClick={() => handleRSVP('maybe')}
                    disabled={rsvpMutation.isPending}
                    className="flex-1"
                  >
                    Maybe
                  </Button>
                </div>
                <Button
                  variant="outline"
                  onClick={() => setShowRSVPModal(true)}
                  className="w-full"
                >
                  Detailed RSVP Options
                </Button>
              </div>
            )}

            {/* Tabs for Polls, Chat, and Notes */}
            <Tabs defaultValue="polls" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="polls">Polls & Results</TabsTrigger>
                <TabsTrigger value="chat">Event Chat</TabsTrigger>
                <TabsTrigger value="notes">Attendee Notes</TabsTrigger>
                <TabsTrigger value="location">Location</TabsTrigger>
              </TabsList>

              <TabsContent value="polls" className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Vote className="h-5 w-5" />
                    Event Polls
                  </h3>
                  {isEventHost && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowCreatePollModal(true)}
                      className="flex items-center gap-2"
                    >
                      <Plus className="h-4 w-4" />
                      Create Poll
                    </Button>
                  )}
                </div>

                {event.polls && event.polls.length > 0 ? (
                  <div className="space-y-6">
                    {event.polls.map((poll) => (
                      <div key={poll.id}>
                        <PollVisualization poll={poll} />
                        <div className="mt-4 bg-gray-50 rounded-lg p-4">
                          <h4 className="font-medium mb-3">Vote on this poll:</h4>
                          <div className="space-y-2">
                            {poll.poll_options?.map((option) => (
                              <div key={option.id} className="flex items-center justify-between">
                                <Button
                                  variant={option.user_voted ? 'default' : 'outline'}
                                  onClick={() => handlePollVote(option.id)}
                                  disabled={pollVoteMutation.isPending || !user || event.status === 'closed'}
                                  className="flex-1 justify-start mr-2"
                                >
                                  {option.option_text}
                                </Button>
                                <Badge variant="secondary">
                                  {option.votes_count} votes
                                </Badge>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm">No polls created for this event yet.</p>
                )}
              </TabsContent>

              <TabsContent value="chat">
                {hasRSVPed || isEventHost ? (
                  <EventChat eventId={event.id} />
                ) : (
                  <div className="bg-gray-50 rounded-lg p-6 text-center">
                    <MessageSquare className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                    <p className="text-gray-600">Please RSVP 'Yes' to join the event chat</p>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="notes">
                {event.rsvp_notes && event.rsvp_notes.length > 0 ? (
                  <div className="space-y-3">
                    {event.rsvp_notes.map((rsvpNote) => (
                      <div key={rsvpNote.id} className="bg-gray-50 rounded-lg p-3">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-sm">
                            {rsvpNote.user?.full_name || 'Unknown User'}
                          </span>
                          <div className="flex items-center gap-2">
                            <Badge
                              variant="secondary"
                              className={`text-xs ${getRSVPBadgeColor(rsvpNote.status)}`}
                            >
                              {rsvpNote.status.toUpperCase()}
                            </Badge>
                            {rsvpNote.guest_count > 1 && (
                              <Badge variant="outline" className="text-xs">
                                +{rsvpNote.guest_count - 1} guests
                              </Badge>
                            )}
                          </div>
                        </div>
                        <p className="text-gray-700 text-sm">{rsvpNote.note}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm">No attendee notes yet.</p>
                )}
              </TabsContent>

              <TabsContent value="location">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold flex items-center gap-2">
                      <MapPin className="h-5 w-5" />
                      Event Location
                    </h3>
                    <Badge variant="outline" className="flex items-center gap-1">
                      {getLocationTypeIcon(event.location_type)}
                      {event.location_type}
                    </Badge>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-sm font-medium text-gray-700">Address:</p>
                    <p className="text-sm text-gray-600">{event.location}</p>
                  </div>

                  <EventLocationMap event={event} height="400px" />
                </div>
              </TabsContent>
            </Tabs>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4 border-t">
              <Button variant="outline" onClick={onClose} className="flex-1">
                Close
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {isEventHost && (
        <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
          <h3 className="font-semibold mb-3 flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Event Management
          </h3>
          <div className="flex gap-2 flex-wrap">
            <Button
              variant="secondary"
              size="sm"
              className="flex items-center gap-1"
              onClick={() => setShowEditModal(true)}
            >
              <Settings className="h-4 w-4" />
              Edit Event
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={handleStatusToggle}
              disabled={updateEventMutation.isPending}
              className="flex items-center gap-1"
            >
              {event.status === 'open' ? (
                <>
                  <Square className="h-4 w-4" />
                  Close Event
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  Reopen Event
                </>
              )}
            </Button>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="destructive"
                  size="sm"
                  className="flex items-center gap-1"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete Event
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Event</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete this event? This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleDeleteEvent}
                    className="bg-red-600 hover:bg-red-700"
                  >
                    Delete Event
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      )}

      <EditEventModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        event={event}
      />

      <RSVPModal
        isOpen={showRSVPModal}
        onClose={() => setShowRSVPModal(false)}
        event={event}
      />

      <CreatePollModal
        isOpen={showCreatePollModal}
        onClose={() => setShowCreatePollModal(false)}
        eventId={event.id}
      />
    </>
  );
};

export default EventDetailModal;
