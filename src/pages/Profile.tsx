
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, MapPin, Users, Settings, Trash2, Play, Square } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useUserEvents, useUpdateEvent, useDeleteEvent } from "@/hooks/useEvents";
import Navigation from "@/components/Navigation";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

const Profile = () => {
  const { user } = useAuth();
  const { data: userEvents = [], isLoading } = useUserEvents();
  const updateEventMutation = useUpdateEvent();
  const deleteEventMutation = useDeleteEvent();

  const handleStatusToggle = (eventId: string, currentStatus: 'open' | 'closed') => {
    const newStatus = currentStatus === 'open' ? 'closed' : 'open';
    updateEventMutation.mutate({ eventId, status: newStatus });
  };

  const handleDeleteEvent = (eventId: string) => {
    deleteEventMutation.mutate(eventId);
  };

  const getStatusColor = (status: 'open' | 'closed') => {
    return status === 'open' ? 'bg-green-100 text-green-800 border-green-300' : 'bg-red-100 text-red-800 border-red-300';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  const openEvents = userEvents.filter(event => event.status === 'open');
  const closedEvents = userEvents.filter(event => event.status === 'closed');

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <Navigation />
      
      <div className="container mx-auto px-4 pt-20 pb-12">
        <div className="max-w-6xl mx-auto">
          {/* Profile Header */}
          <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl mb-8">
            <CardHeader>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                  {user?.user_metadata?.full_name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <div>
                  <CardTitle className="text-2xl">
                    {user?.user_metadata?.full_name || 'User Profile'}
                  </CardTitle>
                  <CardDescription>
                    {user?.email}
                  </CardDescription>
                </div>
                <Settings className="h-5 w-5 text-gray-400 ml-auto" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-blue-600">{userEvents.length}</div>
                  <div className="text-sm text-gray-600">Total Events</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-green-600">{openEvents.length}</div>
                  <div className="text-sm text-gray-600">Open Events</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-red-600">{closedEvents.length}</div>
                  <div className="text-sm text-gray-600">Closed Events</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* My Events Section */}
          <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-blue-600" />
                My Events
              </CardTitle>
              <CardDescription>
                Events you've created and are managing
              </CardDescription>
            </CardHeader>
            <CardContent>
              {userEvents.length > 0 ? (
                <div className="space-y-4">
                  {userEvents.map((event) => (
                    <Card key={event.id} className="border border-gray-200 hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="font-semibold text-lg">{event.title}</h3>
                              <Badge className={getStatusColor(event.status)}>
                                {event.status.toUpperCase()}
                              </Badge>
                            </div>
                            
                            <p className="text-gray-600 text-sm mb-3">{event.description}</p>
                            
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
                              <div className="flex items-center text-sm text-gray-600">
                                <Calendar className="mr-2 h-4 w-4" />
                                {new Date(event.date).toLocaleDateString()}
                              </div>
                              <div className="flex items-center text-sm text-gray-600">
                                <Clock className="mr-2 h-4 w-4" />
                                {event.time}
                              </div>
                              <div className="flex items-center text-sm text-gray-600">
                                <MapPin className="mr-2 h-4 w-4" />
                                {event.location}
                              </div>
                            </div>
                            
                            <div className="flex items-center text-sm text-gray-600">
                              <Users className="mr-1 h-4 w-4" />
                              {event.rsvp_count || 0} attendees
                            </div>
                          </div>
                          
                          <div className="flex flex-col gap-2 ml-4">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleStatusToggle(event.id, event.status)}
                              disabled={updateEventMutation.isPending}
                              className="flex items-center gap-1"
                            >
                              {event.status === 'open' ? (
                                <>
                                  <Square className="h-3 w-3" />
                                  Close
                                </>
                              ) : (
                                <>
                                  <Play className="h-3 w-3" />
                                  Open
                                </>
                              )}
                            </Button>
                            
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  className="flex items-center gap-1"
                                >
                                  <Trash2 className="h-3 w-3" />
                                  Delete
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete Event</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to delete "{event.title}"? This action cannot be undone and will remove all associated data including RSVPs and polls.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleDeleteEvent(event.id)}
                                    className="bg-red-600 hover:bg-red-700"
                                  >
                                    Delete Event
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Calendar className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p className="text-lg mb-2">No events created yet</p>
                  <p className="text-sm">Create your first event to get started!</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Profile;
