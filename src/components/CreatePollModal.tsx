
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, X } from "lucide-react";
import { useEvents } from "@/hooks/useEvents";
import { useCreatePoll } from "@/hooks/useCreatePoll";

interface CreatePollModalProps {
  isOpen: boolean;
  onClose: () => void;
  eventId?: string;
}

const CreatePollModal = ({ isOpen, onClose, eventId }: CreatePollModalProps) => {
  const [selectedEventId, setSelectedEventId] = useState(eventId || "");
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const { data: events } = useEvents();
  const createPollMutation = useCreatePoll();

  const addOption = () => {
    setOptions([...options, ""]);
  };

  const removeOption = (index: number) => {
    if (options.length > 2) {
      setOptions(options.filter((_, i) => i !== index));
    }
  };

  const updateOption = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const handleSubmit = () => {
    if (!selectedEventId || !question.trim() || options.some(opt => !opt.trim())) {
      return;
    }

    createPollMutation.mutate({
      eventId: selectedEventId,
      question: question.trim(),
      options: options.filter(opt => opt.trim())
    }, {
      onSuccess: () => {
        setSelectedEventId(eventId || "");
        setQuestion("");
        setOptions(["", ""]);
        onClose();
      }
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md mx-auto">
        <DialogHeader>
          <DialogTitle>Create Poll</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {!eventId && (
            <div>
              <Label htmlFor="event">Select Event</Label>
              <Select value={selectedEventId} onValueChange={setSelectedEventId}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose an event" />
                </SelectTrigger>
                <SelectContent>
                  {events?.map((event) => (
                    <SelectItem key={event.id} value={event.id}>
                      {event.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div>
            <Label htmlFor="question">Poll Question</Label>
            <Input
              id="question"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="What would you like to ask?"
            />
          </div>

          <div>
            <Label>Poll Options</Label>
            {options.map((option, index) => (
              <div key={index} className="flex gap-2 mt-2">
                <Input
                  value={option}
                  onChange={(e) => updateOption(index, e.target.value)}
                  placeholder={`Option ${index + 1}`}
                />
                {options.length > 2 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => removeOption(index)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addOption}
              className="mt-2"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Option
            </Button>
          </div>

          <div className="flex gap-3 pt-4">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit}
              disabled={createPollMutation.isPending || !selectedEventId || !question.trim()}
              className="flex-1"
            >
              {createPollMutation.isPending ? "Creating..." : "Create Poll"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CreatePollModal;
