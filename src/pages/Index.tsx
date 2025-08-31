
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, MapPin, Users, Vote, Plus, Bell, Sparkles, TrendingUp, Activity } from "lucide-react";
import EventCardEnhanced from "@/components/EventCardEnhanced";
import CreateEventModalEnhanced from "@/components/CreateEventModalEnhanced";
import CreatePollModal from "@/components/CreatePollModal";
import InviteMembersModal from "@/components/InviteMembersModal";
import NotificationsModal from "@/components/NotificationsModal";
import Navigation from "@/components/Navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useEvents } from "@/hooks/useEvents";
import { useNotifications } from "@/hooks/useNotifications";
import { useNavigate } from "react-router-dom";

const Index = () => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showCreatePollModal, setShowCreatePollModal] = useState(false);
  const [showInviteMembersModal, setShowInviteMembersModal] = useState(false);
  const [showNotificationsModal, setShowNotificationsModal] = useState(false);
  const { user, loading } = useAuth();
  const { data: events, isLoading: eventsLoading } = useEvents();
  const { data: notifications = [] } = useNotifications();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  if (loading || eventsLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center relative overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-20 w-72 h-72 bg-blue-200/30 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-purple-200/30 rounded-full blur-3xl animate-pulse delay-700"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-indigo-200/30 rounded-full blur-3xl animate-pulse delay-1000"></div>
        </div>
        
        <div className="text-center relative z-10">
          <div className="relative mb-6">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600 mx-auto shadow-lg"></div>
            <div className="absolute inset-0 rounded-full border-4 border-purple-200/50 animate-ping"></div>
          </div>
          <p className="text-xl font-semibold text-slate-700 animate-pulse">Loading your events...</p>
          <p className="text-sm text-slate-500 mt-2">Please wait while we prepare everything</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const unreadNotifications = notifications.filter(n => !n.read).length;

  const stats = [
    { 
      label: "Upcoming Events", 
      value: events?.length.toString() || "0", 
      icon: Calendar,
      color: "from-blue-500 to-cyan-500",
      bgColor: "from-blue-50 to-cyan-50",
      borderColor: "border-blue-200"
    },
    { 
      label: "Community Members", 
      value: "156", 
      icon: Users,
      color: "from-emerald-500 to-teal-500",
      bgColor: "from-emerald-50 to-teal-50",
      borderColor: "border-emerald-200"
    },
    { 
      label: "Active Polls", 
      value: events?.filter(e => e.polls && e.polls.length > 0).length.toString() || "0", 
      icon: Vote,
      color: "from-violet-500 to-purple-500",
      bgColor: "from-violet-50 to-purple-50",
      borderColor: "border-violet-200"
    },
    { 
      label: "Total RSVPs", 
      value: events?.reduce((sum, e) => sum + (e.rsvp_count || 0), 0).toString() || "0", 
      icon: Bell,
      color: "from-amber-500 to-orange-500",
      bgColor: "from-amber-50 to-orange-50",
      borderColor: "border-amber-200"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 relative overflow-hidden">
      {/* Enhanced animated background */}
      <div className="absolute inset-0">
        <div className="absolute top-10 left-10 w-96 h-96 bg-blue-200/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-10 right-10 w-80 h-80 bg-purple-200/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/3 right-1/4 w-64 h-64 bg-indigo-200/20 rounded-full blur-3xl animate-pulse delay-500"></div>
        <div className="absolute bottom-1/3 left-1/4 w-72 h-72 bg-pink-200/20 rounded-full blur-3xl animate-pulse delay-1500"></div>
      </div>
      
      <Navigation 
        onNotificationClick={() => setShowNotificationsModal(true)}
        notificationCount={unreadNotifications}
      />
      
      {/* Enhanced Hero Section */}
      <div className="container mx-auto px-4 pt-24 pb-12 relative z-10">
        <div className="text-center mb-16">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="relative">
              <Sparkles className="h-8 w-8 text-amber-500 animate-pulse" />
              <div className="absolute inset-0 h-8 w-8 text-amber-300 animate-ping"></div>
            </div>
            <h1 className="text-6xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              Community Event Hub
            </h1>
            <div className="relative">
              <Activity className="h-8 w-8 text-emerald-500 animate-pulse" />
              <div className="absolute inset-0 h-8 w-8 text-emerald-300 animate-ping delay-500"></div>
            </div>
          </div>
          
          <p className="text-2xl text-slate-700 max-w-3xl mx-auto mb-10 leading-relaxed">
            Organize <span className="font-semibold text-blue-600">events</span>, track <span className="font-semibold text-emerald-600">attendance</span>, and engage your community with built-in <span className="font-semibold text-purple-600">polls</span> and <span className="font-semibold text-amber-600">RSVP management</span>
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button 
              onClick={() => setShowCreateModal(true)}
              size="lg" 
              className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 hover:from-blue-700 hover:via-purple-700 hover:to-pink-700 text-white px-10 py-4 rounded-full shadow-xl hover:shadow-2xl transition-all duration-500 transform hover:scale-105 text-lg font-semibold"
            >
              <Plus className="mr-3 h-6 w-6" />
              Create Your Event
              <Sparkles className="ml-3 h-5 w-5 animate-pulse" />
            </Button>
            
            <Button 
              onClick={() => setShowCreatePollModal(true)}
              size="lg"
              variant="outline"
              className="border-2 border-violet-300 text-violet-700 hover:bg-gradient-to-r hover:from-violet-50 hover:to-purple-50 px-8 py-4 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
            >
              <Vote className="mr-2 h-5 w-5" />
              Quick Poll
            </Button>
          </div>
        </div>

        {/* Enhanced Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {stats.map((stat, index) => (
            <Card 
              key={index} 
              className={`group bg-gradient-to-br ${stat.bgColor} backdrop-blur-sm border-2 ${stat.borderColor} shadow-xl hover:shadow-2xl transition-all duration-500 transform hover:scale-105 hover:rotate-1 relative overflow-hidden`}
            >
              {/* Animated background */}
              <div className="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              <CardContent className="p-6 text-center relative z-10">
                <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-r ${stat.color} text-white mb-4 shadow-lg group-hover:shadow-xl transition-all duration-300 transform group-hover:scale-110`}>
                  <stat.icon className="h-8 w-8" />
                </div>
                <div className="text-3xl font-bold text-slate-900 mb-2 group-hover:text-slate-800 transition-colors">
                  {stat.value}
                </div>
                <div className="text-sm font-medium text-slate-600 group-hover:text-slate-700 transition-colors">
                  {stat.label}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Enhanced Dashboard Sections */}
        <div className="grid lg:grid-cols-3 gap-10">
          {/* Enhanced Upcoming Events */}
          <div className="lg:col-span-2">
            <Card className="bg-white/90 backdrop-blur-sm border-2 border-slate-200/60 shadow-2xl hover:shadow-3xl transition-all duration-500 relative overflow-hidden">
              {/* Animated header background */}
              <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-br from-blue-50/50 via-indigo-50/30 to-purple-50/50"></div>
              
              <CardHeader className="relative z-10">
                <CardTitle className="flex items-center gap-3 text-2xl font-bold text-slate-900">
                  <div className="p-2 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-lg">
                    <Calendar className="h-6 w-6" />
                  </div>
                  Upcoming Events
                  {events && events.length > 0 && (
                    <Badge className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-3 py-1 rounded-full">
                      {events.length}
                    </Badge>
                  )}
                </CardTitle>
                <CardDescription className="text-lg text-slate-600">
                  Events you're involved in or might be interested in
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6 relative z-10">
                {events && events.length > 0 ? (
                  events.map((event, index) => (
                    <div 
                      key={event.id}
                      className="animate-fade-in"
                      style={{ animationDelay: `${index * 100}ms` }}
                    >
                      <EventCardEnhanced event={event} />
                    </div>
                  ))
                ) : (
                  <div className="text-center py-16 relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-slate-50 to-gray-50 rounded-xl opacity-50"></div>
                    <div className="relative z-10">
                      <div className="mb-6">
                        <Calendar className="h-20 w-20 mx-auto text-slate-300 animate-pulse" />
                      </div>
                      <p className="text-2xl font-semibold text-slate-700 mb-3">No events yet</p>
                      <p className="text-lg text-slate-500 mb-6">Create your first event to get started!</p>
                      <Button 
                        onClick={() => setShowCreateModal(true)}
                        className="bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white px-6 py-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-300"
                      >
                        <Plus className="mr-2 h-5 w-5" />
                        Create First Event
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Enhanced Quick Actions & Activity */}
          <div className="space-y-8">
            {/* Enhanced Quick Actions */}
            <Card className="bg-white/90 backdrop-blur-sm border-2 border-slate-200/60 shadow-2xl hover:shadow-3xl transition-all duration-500 relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-br from-emerald-50/50 via-teal-50/30 to-cyan-50/50"></div>
              
              <CardHeader className="relative z-10">
                <CardTitle className="text-xl font-bold flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-emerald-600" />
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 relative z-10">
                <Button 
                  onClick={() => setShowCreateModal(true)}
                  className="w-full justify-start bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 hover:from-blue-100 hover:to-indigo-100 border-2 border-blue-200 hover:border-blue-300 transition-all duration-300 transform hover:scale-105 shadow-md hover:shadow-lg"
                  variant="ghost"
                >
                  <Plus className="mr-3 h-5 w-5" />
                  Create Event
                </Button>
                <Button 
                  onClick={() => setShowCreatePollModal(true)}
                  className="w-full justify-start bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-700 hover:from-emerald-100 hover:to-teal-100 border-2 border-emerald-200 hover:border-emerald-300 transition-all duration-300 transform hover:scale-105 shadow-md hover:shadow-lg"
                  variant="ghost"
                >
                  <Vote className="mr-3 h-5 w-5" />
                  Create Poll
                </Button>
                <Button 
                  onClick={() => setShowInviteMembersModal(true)}
                  className="w-full justify-start bg-gradient-to-r from-purple-50 to-violet-50 text-purple-700 hover:from-purple-100 hover:to-violet-100 border-2 border-purple-200 hover:border-purple-300 transition-all duration-300 transform hover:scale-105 shadow-md hover:shadow-lg"
                  variant="ghost"
                >
                  <Users className="mr-3 h-5 w-5" />
                  Invite Members
                </Button>
              </CardContent>
            </Card>

            {/* Enhanced Recent Activity */}
            <Card className="bg-white/90 backdrop-blur-sm border-2 border-slate-200/60 shadow-2xl hover:shadow-3xl transition-all duration-500 relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-br from-amber-50/50 via-orange-50/30 to-red-50/50"></div>
              
              <CardHeader className="relative z-10">
                <CardTitle className="text-xl font-bold flex items-center gap-2">
                  <Activity className="h-5 w-5 text-amber-600" />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent className="relative z-10">
                <div className="space-y-4 text-sm">
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200">
                    <div className="w-3 h-3 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full shadow-sm animate-pulse"></div>
                    <span className="text-slate-700">
                      <strong className="text-emerald-700">You</strong> joined EventHub
                    </span>
                  </div>
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200">
                    <div className="w-3 h-3 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full shadow-sm animate-pulse delay-500"></div>
                    <span className="text-slate-700">
                      Welcome to the <strong className="text-blue-700">community</strong>!
                    </span>
                  </div>
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-gradient-to-r from-purple-50 to-violet-50 border border-purple-200">
                    <div className="w-3 h-3 bg-gradient-to-r from-purple-500 to-violet-500 rounded-full shadow-sm animate-pulse delay-1000"></div>
                    <span className="text-slate-700">
                      Start creating <strong className="text-purple-700">amazing events</strong>
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Enhanced Modals */}
      <CreateEventModalEnhanced 
        isOpen={showCreateModal} 
        onClose={() => setShowCreateModal(false)} 
      />
      
      <CreatePollModal 
        isOpen={showCreatePollModal} 
        onClose={() => setShowCreatePollModal(false)} 
      />
      
      <InviteMembersModal 
        isOpen={showInviteMembersModal} 
        onClose={() => setShowInviteMembersModal(false)} 
      />
      
      <NotificationsModal 
        isOpen={showNotificationsModal} 
        onClose={() => setShowNotificationsModal(false)} 
      />
    </div>
  );
};

export default Index;
