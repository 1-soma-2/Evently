import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useUpdateEvent } from "@/hooks/useEvents";
import { Event } from "@/hooks/useEvents";

interface EditEventModalProps {
    isOpen: boolean;
    onClose: () => void;
    event: Event;
}

const EditEventModal = ({ isOpen, onClose, event }: EditEventModalProps) => {
    const [title, setTitle] = useState(event.title || "");
    const [location, setLocation] = useState(event.location || "");
    const [date, setDate] = useState(event.date || "");
    const [time, setTime] = useState(event.time || "");
    const [description, setDescription] = useState(event.description || "");

    const updateEventMutation = useUpdateEvent();

    const handleSubmit = () => {
        updateEventMutation.mutate({
            eventId: event.id,
            updatedData: {
                title,
                location,
                date,
                time,
                description,
            }
        }, {
            onSuccess: () => {
                onClose();
            }
        });
    };


    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-lg mx-auto">
                <DialogHeader>
                    <DialogTitle>Edit Event</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                    <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Event Title" />
                    <Input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Location" />
                    <Input value={date} onChange={(e) => setDate(e.target.value)} type="date" />
                    <Input value={time} onChange={(e) => setTime(e.target.value)} type="time" />
                    <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description" />
                    <Button onClick={handleSubmit} disabled={updateEventMutation.isPending}>
                        Update Event
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default EditEventModal;
