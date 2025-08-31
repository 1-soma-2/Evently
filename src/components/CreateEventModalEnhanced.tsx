import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Minus, Upload, Calendar, Clock, MapPin, Users, Sparkles, Heart, Star } from "lucide-react";
import { useCreateEvent } from "@/hooks/useEvents";
import { useFileUpload } from "@/hooks/useFileUpload";
import { useToast } from "@/hooks/use-toast";

interface CreateEventModalEnhancedProps {
  isOpen: boolean;
  onClose: () => void;
}

const EVENT_CATEGORIES = [
  { value: 'general', label: 'General', icon: '🎯', color: 'from-blue-500 to-purple-500' },
  { value: 'music', label: 'Music', icon: '🎵', color: 'from-pink-500 to-rose-500' },
  { value: 'tech', label: 'Tech', icon: '💻', color: 'from-cyan-500 to-blue-500' },
  { value: 'workshop', label: 'Workshop', icon: '🛠️', color: 'from-orange-500 to-red-500' },
  { value: 'social', label: 'Social', icon: '🎉', color: 'from-yellow-500 to-orange-500' },
  { value: 'sports', label: 'Sports', icon: '⚽', color: 'from-green-500 to-emerald-500' },
  { value: 'education', label: 'Education', icon: '📚', color: 'from-indigo-500 to-purple-500' },
  { value: 'business', label: 'Business', icon: '💼', color: 'from-gray-600 to-gray-800' },
  { value: 'health', label: 'Health', icon: '🏥', color: 'from-teal-500 to-cyan-500' },
  { value: 'arts', label: 'Arts', icon: '🎨', color: 'from-purple-500 to-pink-500' },
  { value: 'food', label: 'Food', icon: '🍕', color: 'from-amber-500 to-orange-500' },
  { value: 'travel', label: 'Travel', icon: '✈️', color: 'from-sky-500 to-blue-500' }
];

const CreateEventModalEnhanced = ({ isOpen, onClose }: CreateEventModalEnhancedProps) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("general");
  const [locationType, setLocationType] = useState<'in-person' | 'virtual' | 'hybrid'>('in-person');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [pollQuestion, setPollQuestion] = useState("");
  const [pollOptions, setPollOptions] = useState<string[]>([""]);

  const createEventMutation = useCreateEvent();
  const { uploadEventImage, uploading } = useFileUpload();
  const { toast } = useToast();

  const selectedCategory = EVENT_CATEGORIES.find(cat => cat.value === category) || EVENT_CATEGORIES[0];

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onload = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim() || !description.trim() || !date || !time || !location.trim()) {
      toast({
        title: "Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    let imageUrl: string | undefined;
    if (imageFile) {
      imageUrl = await uploadEventImage(imageFile) || undefined;
    }

    const eventData = {
      title: title.trim(),
      description: description.trim(),
      date,
      time,
      location: location.trim(),
      category,
      location_type: locationType,
      image_url: imageUrl,
      pollQuestion: pollQuestion.trim() || undefined,
      pollOptions: pollOptions.filter(option => option.trim() !== ''),
    };

    createEventMutation.mutate(eventData, {
      onSuccess: () => {
        resetForm();
        onClose();
      },
    });
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setDate("");
    setTime("");
    setLocation("");
    setCategory("general");
    setLocationType('in-person');
    setImageFile(null);
    setImagePreview("");
    setPollQuestion("");
    setPollOptions([""]);
  };

  const addPollOption = () => {
    setPollOptions([...pollOptions, ""]);
  };

  const removePollOption = (index: number) => {
    setPollOptions(pollOptions.filter((_, i) => i !== index));
  };

  const updatePollOption = (index: number, value: string) => {
    const newOptions = [...pollOptions];
    newOptions[index] = value;
    setPollOptions(newOptions);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent 
    className="max-w-4xl max-h-[95vh] overflow-y-auto 
      bg-gradient-to-br from-white via-blue-50/30 to-purple-50/30 
      shadow-2xl animate-scale-in rounded-xl">
        {/* Floating decorative elements */}
        <div className="absolute top-4 right-4 animate-float">
          <Sparkles className="h-6 w-6 text-purple-400 opacity-60" />
        </div>
        <div className="absolute top-20 right-8 animate-float" style={{ animationDelay: '1s' }}>
          <Star className="h-4 w-4 text-blue-400 opacity-50" />
        </div>
        
        <DialogHeader className="relative pb-6">
          <DialogTitle className="text-3xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent text-center flex items-center justify-center gap-3">
            <Heart className="h-8 w-8 text-pink-500 animate-pulse" />
            Create Your Amazing Event
            <Sparkles className="h-8 w-8 text-purple-500 animate-bounce" />
          </DialogTitle>
          <p className="text-center text-gray-600 mt-2 font-medium">
            Bring people together for unforgettable moments ✨
          </p>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid grid-cols-1 gap-6">
            {/* Event Image Upload - Enhanced */}
            <div className="group">
              <Label htmlFor="image" className="text-lg font-semibold text-gray-700 flex items-center gap-2">
                📸 Event Banner
                <span className="text-sm font-normal text-gray-500">(recommended for better visibility)</span>
              </Label>
              <div className="mt-3">
                {imagePreview ? (
                  <div className="relative overflow-hidden rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 group">
                    <img 
                      src={imagePreview} 
                      alt="Event preview" 
                      className="w-full h-56 object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-all duration-300 transform scale-90 group-hover:scale-100"
                      onClick={() => {
                        setImageFile(null);
                        setImagePreview("");
                      }}
                    >
                      Remove
                    </Button>
                  </div>
                ) : (
                  <div className="border-3 border-dashed border-gradient-to-r from-blue-300 to-purple-300 rounded-2xl p-12 text-center hover:border-solid hover:bg-gradient-to-br hover:from-blue-50 hover:to-purple-50 transition-all duration-500 cursor-pointer transform hover:scale-[1.02] hover:shadow-lg">
                    <div className="animate-bounce mb-4">
                      <Upload className="h-16 w-16 mx-auto text-gradient bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text" />
                    </div>
                    <Label htmlFor="image" className="cursor-pointer text-blue-600 hover:text-purple-600 font-bold text-lg transition-colors duration-300">
                      ✨ Click to upload your event banner ✨
                    </Label>
                    <p className="text-sm text-gray-500 mt-3 font-medium">PNG, JPG, GIF up to 10MB • Make it shine! 🌟</p>
                    <Input
                      id="image"
                      type="file"
                      accept="image/*"
                      onChange={handleImageSelect}
                      className="hidden"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Event Title - Enhanced */}
            <div className="group">
              <Label htmlFor="title" className="text-lg font-semibold text-gray-700 flex items-center gap-2">
                ✨ Event Title *
              </Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Give your event an amazing title..."
                required
                className="mt-2 text-lg py-4 px-6 rounded-xl border-2 border-gray-200 focus:border-blue-400 focus:ring-4 focus:ring-blue-100 transition-all duration-300 hover:border-gray-300 bg-white/80 backdrop-blur-sm"
              />
            </div>

            {/* Category and Location Type Row - Enhanced */}
            <div className="grid grid-cols-2 gap-6">
              <div className="group">
                <Label htmlFor="category" className="text-lg font-semibold text-gray-700 flex items-center gap-2">
                  🎯 Category
                </Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger className={`mt-2 py-4 px-6 rounded-xl border-2 border-gray-200 focus:border-blue-400 transition-all duration-300 hover:border-gray-300 bg-gradient-to-r ${selectedCategory.color} text-white font-semibold`}>
                    <SelectValue className="flex items-center gap-2">
                      <span className="mr-2">{selectedCategory.icon}</span>
                      {selectedCategory.label}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-2 shadow-xl">
                    {EVENT_CATEGORIES.map((cat) => (
                      <SelectItem 
                        key={cat.value} 
                        value={cat.value}
                        className="py-3 px-4 hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 transition-all duration-200 cursor-pointer"
                      >
                        <span className="flex items-center gap-3 font-medium">
                          <span className="text-lg">{cat.icon}</span>
                          {cat.label}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="group">
                <Label htmlFor="location-type" className="text-lg font-semibold text-gray-700 flex items-center gap-2">
                  📍 Location Type
                </Label>
                <Select value={locationType} onValueChange={(value: 'in-person' | 'virtual' | 'hybrid') => setLocationType(value)}>
                  <SelectTrigger className="mt-2 py-4 px-6 rounded-xl border-2 border-gray-200 focus:border-blue-400 transition-all duration-300 hover:border-gray-300 bg-white/80 backdrop-blur-sm">
                    <SelectValue placeholder="Select location type" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-2 shadow-xl">
                    <SelectItem value="in-person" className="py-3 px-4 hover:bg-blue-50">
                      <span className="flex items-center gap-2">🏢 In-Person</span>
                    </SelectItem>
                    <SelectItem value="virtual" className="py-3 px-4 hover:bg-purple-50">
                      <span className="flex items-center gap-2">💻 Virtual</span>
                    </SelectItem>
                    <SelectItem value="hybrid" className="py-3 px-4 hover:bg-green-50">
                      <span className="flex items-center gap-2">🌐 Hybrid</span>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            {/* Description - Enhanced */}
            <div className="group">
              <Label htmlFor="description" className="text-lg font-semibold text-gray-700 flex items-center gap-2">
                📝 Description *
              </Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Tell everyone what makes this event special..."
                rows={4}
                required
                className="mt-2 text-base py-4 px-6 rounded-xl border-2 border-gray-200 focus:border-blue-400 focus:ring-4 focus:ring-blue-100 transition-all duration-300 hover:border-gray-300 bg-white/80 backdrop-blur-sm resize-none"
              />
            </div>

            {/* Date and Time Row - Enhanced */}
            <div className="grid grid-cols-2 gap-6">
              <div className="group">
                <Label htmlFor="date" className="text-lg font-semibold text-gray-700 flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-blue-500" />
                  Date *
                </Label>
                <Input
                  id="date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  className="mt-2 py-4 px-6 rounded-xl border-2 border-gray-200 focus:border-blue-400 focus:ring-4 focus:ring-blue-100 transition-all duration-300 hover:border-gray-300 bg-white/80 backdrop-blur-sm"
                />
              </div>
              
              <div className="group">
                <Label htmlFor="time" className="text-lg font-semibold text-gray-700 flex items-center gap-2">
                  <Clock className="h-5 w-5 text-purple-500" />
                  Time *
                </Label>
                <Input
                  id="time"
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  required
                  className="mt-2 py-4 px-6 rounded-xl border-2 border-gray-200 focus:border-blue-400 focus:ring-4 focus:ring-blue-100 transition-all duration-300 hover:border-gray-300 bg-white/80 backdrop-blur-sm"
                />
              </div>
            </div>

            {/* Location - Enhanced */}
            <div className="group">
              <Label htmlFor="location" className="text-lg font-semibold text-gray-700 flex items-center gap-2">
                <MapPin className="h-5 w-5 text-green-500" />
                {locationType === 'virtual' ? 'Meeting Link *' : 'Location *'}
              </Label>
              <Input
                id="location"
                type={locationType === 'virtual' ? 'url' : 'text'}
                placeholder={locationType === 'virtual' ? 'https://zoom.us/j/...' : 'Where will the magic happen?'}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
                className="mt-2 py-4 px-6 rounded-xl border-2 border-gray-200 focus:border-blue-400 focus:ring-4 focus:ring-blue-100 transition-all duration-300 hover:border-gray-300 bg-white/80 backdrop-blur-sm"
              />
            </div>

            {/* Poll Section - Enhanced */}
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-8 border-2 border-purple-200 hover:border-purple-300 transition-all duration-300 shadow-lg hover:shadow-xl">
              <h3 className="text-2xl font-bold text-purple-700 mb-6 flex items-center gap-3">
                <Users className="h-7 w-7" />
                📊 Optional Poll
                <span className="text-sm font-normal text-purple-500">(Engage your guests!)</span>
              </h3>
              
              <div className="mb-6">
                <Label htmlFor="pollQuestion" className="text-lg font-semibold text-purple-700 flex items-center gap-2">
                  ❓ Poll Question
                </Label>
                <Input
                  id="pollQuestion"
                  value={pollQuestion}
                  onChange={(e) => setPollQuestion(e.target.value)}
                  placeholder="What would you like to ask your amazing guests?"
                  className="mt-2 py-4 px-6 rounded-xl border-2 border-purple-200 focus:border-purple-400 focus:ring-4 focus:ring-purple-100 transition-all duration-300 hover:border-purple-300 bg-white/90"
                />
              </div>

              {pollQuestion && (
                <div className="space-y-4 animate-fade-in">
                  <Label className="text-lg font-semibold text-purple-700 flex items-center gap-2">
                    📝 Poll Options
                  </Label>
                  {pollOptions.map((option, index) => (
                    <div key={index} className="flex gap-3 items-center animate-slide-up" style={{ animationDelay: `${index * 0.1}s` }}>
                      <span className="text-2xl">
                        {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '🏅'}
                      </span>
                      <Input
                        value={option}
                        onChange={(e) => updatePollOption(index, e.target.value)}
                        placeholder={`Option ${index + 1} - Make it exciting!`}
                        className="py-3 px-5 rounded-xl border-2 border-purple-200 focus:border-purple-400 transition-all duration-300 bg-white/90"
                      />
                      {pollOptions.length > 1 && (
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => removePollOption(index)}
                          className="border-2 border-red-200 hover:border-red-400 hover:bg-red-50 transition-all duration-300 transform hover:scale-110"
                        >
                          <Minus className="h-4 w-4 text-red-500" />
                        </Button>
                      )}
                    </div>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    onClick={addPollOption}
                    className="w-full py-4 mt-4 border-2 border-purple-300 hover:border-purple-500 bg-gradient-to-r from-purple-50 to-pink-50 hover:from-purple-100 hover:to-pink-100 transition-all duration-300 transform hover:scale-[1.02] font-semibold text-purple-700"
                  >
                    <Plus className="h-5 w-5 mr-2" />
                    ✨ Add Another Option
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons - Enhanced */}
          <div className="flex justify-end gap-4 pt-8 border-t border-gray-200">
            <Button 
              type="button" 
              variant="outline" 
              onClick={handleClose}
              className="px-8 py-4 rounded-xl border-2 border-gray-300 hover:border-gray-400 hover:bg-gray-50 transition-all duration-300 transform hover:scale-105 font-semibold"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={createEventMutation.isPending || uploading}
              className="px-12 py-4 rounded-xl bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 hover:from-blue-700 hover:via-purple-700 hover:to-pink-700 transition-all duration-300 transform hover:scale-105 font-bold text-lg shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed animate-glow"
            >
              {createEventMutation.isPending || uploading ? (
                <span className="flex items-center gap-3">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Creating Magic...
                </span>
              ) : (
                <span className="flex items-center gap-3">
                  <Sparkles className="h-5 w-5" />
                  🎉 Create Event 🎉
                  <Heart className="h-5 w-5 animate-pulse" />
                </span>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateEventModalEnhanced;
