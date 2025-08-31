
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Calendar, MapPin, Clock, Users } from "lucide-react";
import { useRSVP } from "@/hooks/useRSVP";
import { useAuth } from "@/contexts/AuthContext";
import type { Event } from "@/hooks/useEvents";

interface RSVPModalProps {
  isOpen: boolean;
  onClose: () => void;
  event: Event;
}

const RSVPModal = ({ isOpen, onClose, event }: RSVPModalProps) => {
  const { user } = useAuth();
  const [rsvpStatus, setRsvpStatus] = useState<'yes' | 'no' | 'maybe'>('yes');
  const [guestCount, setGuestCount] = useState(1);
  const [note, setNote] = useState("");
  const rsvpMutation = useRSVP();

  useEffect(() => {
    if (event.user_rsvp) {
      setRsvpStatus(event.user_rsvp.status);
      setGuestCount(event.user_rsvp.guest_count || 1);
      setNote(event.user_rsvp.note || "");
    } else {
      // Reset to defaults if no existing RSVP
      setRsvpStatus('yes');
      setGuestCount(1);
      setNote("");
    }
  }, [event.user_rsvp]);

  const handleSubmit = () => {
    rsvpMutation.mutate({
      eventId: event.id,
      status: rsvpStatus,
      guestCount: guestCount,
      note: note.trim() || undefined,
    }, {
      onSuccess: () => {
        onClose();
      },
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md mx-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">RSVP to Event</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Event Summary */}
          <div className="bg-gray-50 rounded-lg p-4 space-y-2">
            <h3 className="font-medium text-gray-900">{event.title}</h3>
            <div className="grid grid-cols-1 gap-2 text-sm text-gray-600">
              <div className="flex items-center">
                <Calendar className="mr-2 h-4 w-4" />
                {new Date(event.date).toLocaleDateString()}
              </div>
              <div className="flex items-center">
                <Clock className="mr-2 h-4 w-4" />
                {event.time}
              </div>
              <div className="flex items-center">
                <MapPin className="mr-2 h-4 w-4" />
                {event.location}
              </div>
            </div>
          </div>

          {/* RSVP Status */}
          <div className="space-y-3">
            <Label className="text-base font-medium">Will you attend?</Label>
            <RadioGroup value={rsvpStatus} onValueChange={(value) => setRsvpStatus(value as 'yes' | 'no' | 'maybe')}>
              <div className="flex items-center space-x-2 p-3 rounded-lg border hover:bg-green-50 transition-colors">
                <RadioGroupItem value="yes" id="yes" className="border-green-500" />
                <Label htmlFor="yes" className="flex-1 cursor-pointer text-green-700 font-medium">
                  Yes, I'll be there!
                </Label>
              </div>
              <div className="flex items-center space-x-2 p-3 rounded-lg border hover:bg-yellow-50 transition-colors">
                <RadioGroupItem value="maybe" id="maybe" className="border-yellow-500" />
                <Label htmlFor="maybe" className="flex-1 cursor-pointer text-yellow-700 font-medium">
                  Maybe
                </Label>
              </div>
              <div className="flex items-center space-x-2 p-3 rounded-lg border hover:bg-red-50 transition-colors">
                <RadioGroupItem value="no" id="no" className="border-red-500" />
                <Label htmlFor="no" className="flex-1 cursor-pointer text-red-700 font-medium">
                  Can't make it
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Guest Count */}
          <div className="space-y-2">
            <Label htmlFor="guestCount" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              How many people? (including yourself)
            </Label>
            <Input
              id="guestCount"
              type="number"
              min="1"
              max="50"
              value={guestCount}
              onChange={(e) => setGuestCount(parseInt(e.target.value) || 1)}
              className="w-full"
            />
          </div>

          {/* Note */}
          <div className="space-y-2">
            <Label htmlFor="note">Add a note (optional)</Label>
            <Textarea
              id="note"
              placeholder="Any dietary restrictions, questions, or comments..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
            />
          </div>

          {/* Submit Actions */}
          <div className="flex gap-3 pt-4 border-t">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit} 
              disabled={rsvpMutation.isPending}
              className="flex-1 bg-blue-600 hover:bg-blue-700"
            >
              {rsvpMutation.isPending ? "Saving..." : "Save RSVP"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default RSVPModal;
