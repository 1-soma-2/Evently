
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Bell, Clock } from "lucide-react";
import { useCreateEventReminder, useEventReminders, useDeleteEventReminder } from "@/hooks/useEventReminders";
import { Event } from "@/hooks/useEvents";

interface EventReminderModalProps {
  isOpen: boolean;
  onClose: () => void;
  event: Event;
}

const EventReminderModal = ({ isOpen, onClose, event }: EventReminderModalProps) => {
  const [reminderTime, setReminderTime] = useState("");
  const [notificationType, setNotificationType] = useState<'email' | 'push' | 'both'>('email');
  
  const { data: reminders } = useEventReminders(event.id);
  const createReminderMutation = useCreateEventReminder();
  const deleteReminderMutation = useDeleteEventReminder();

  const handleSetReminder = () => {
    if (!reminderTime) return;

    const eventDateTime = new Date(`${event.date}T${event.time}`);
    const reminderDateTime = new Date(eventDateTime);
    
    // Calculate reminder time based on selection
    switch (reminderTime) {
      case '15m':
        reminderDateTime.setMinutes(reminderDateTime.getMinutes() - 15);
        break;
      case '1h':
        reminderDateTime.setHours(reminderDateTime.getHours() - 1);
        break;
      case '1d':
        reminderDateTime.setDate(reminderDateTime.getDate() - 1);
        break;
      case '1w':
        reminderDateTime.setDate(reminderDateTime.getDate() - 7);
        break;
    }

    createReminderMutation.mutate({
      eventId: event.id,
      reminderTime: reminderDateTime.toISOString(),
      notificationType,
    }, {
      onSuccess: () => {
        onClose();
      }
    });
  };

  const handleRemoveReminder = (reminderId: string) => {
    deleteReminderMutation.mutate(reminderId);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Event Reminder
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="bg-gray-50 p-3 rounded-lg">
            <h4 className="font-medium">{event.title}</h4>
            <p className="text-sm text-gray-600 flex items-center gap-1 mt-1">
              <Clock className="h-4 w-4" />
              {new Date(event.date).toLocaleDateString()} at {event.time}
            </p>
          </div>

          {reminders && reminders.length > 0 ? (
            <div className="space-y-2">
              <Label>Current Reminders</Label>
              {reminders.map((reminder) => (
                <div key={reminder.id} className="flex items-center justify-between p-2 bg-blue-50 rounded">
                  <span className="text-sm">
                    {new Date(reminder.reminder_time).toLocaleString()} ({reminder.notification_type})
                  </span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleRemoveReminder(reminder.id)}
                    disabled={deleteReminderMutation.isPending}
                  >
                    Remove
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <Label htmlFor="reminder-time">Remind me before</Label>
                <Select value={reminderTime} onValueChange={setReminderTime}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select reminder time" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="15m">15 minutes before</SelectItem>
                    <SelectItem value="1h">1 hour before</SelectItem>
                    <SelectItem value="1d">1 day before</SelectItem>
                    <SelectItem value="1w">1 week before</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="notification-type">Notification Type</Label>
                <Select value={notificationType} onValueChange={(value: 'email' | 'push' | 'both') => setNotificationType(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="email">Email</SelectItem>
                    <SelectItem value="push">Browser Notification</SelectItem>
                    <SelectItem value="both">Both</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            {(!reminders || reminders.length === 0) && (
              <Button 
                onClick={handleSetReminder}
                disabled={createReminderMutation.isPending || !reminderTime}
                className="flex-1"
              >
                {createReminderMutation.isPending ? "Setting..." : "Set Reminder"}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EventReminderModal;
