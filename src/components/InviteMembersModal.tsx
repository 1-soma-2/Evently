
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Search, UserPlus, Check } from "lucide-react";
import { useSearchUsers } from "@/hooks/useSearchUsers";
import { useSendInvite } from "@/hooks/useSendInvite";
import { useAuth } from "@/contexts/AuthContext";

interface InviteMembersModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const InviteMembersModal = ({ isOpen, onClose }: InviteMembersModalProps) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const { user } = useAuth();
  const { data: searchResults, isLoading: searchLoading } = useSearchUsers(searchTerm);
  const sendInviteMutation = useSendInvite();

  const toggleUserSelection = (userId: string) => {
    setSelectedUsers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleSendInvites = () => {
    if (selectedUsers.length === 0) return;

    sendInviteMutation.mutate({
      userIds: selectedUsers,
      message: "You're invited to join our community events!"
    }, {
      onSuccess: () => {
        setSelectedUsers([]);
        setSearchTerm("");
        onClose();
      }
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md mx-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5" />
            Invite Members
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div>
            <Label htmlFor="search">Search Users</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                id="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Type a name to search..."
                className="pl-10"
              />
            </div>
          </div>

          {searchTerm && (
            <div className="max-h-60 overflow-y-auto">
              <Label className="text-sm text-gray-600 mb-2 block">
                Search Results ({searchResults?.length || 0})
              </Label>
              {searchLoading ? (
                <div className="text-center py-4 text-gray-500">Searching...</div>
              ) : searchResults && searchResults.length > 0 ? (
                <div className="space-y-2">
                  {searchResults
                    .filter(profile => profile.id !== user?.id) // Don't show current user
                    .map((profile) => (
                    <div
                      key={profile.id}
                      className="flex items-center justify-between p-2 border rounded-lg hover:bg-gray-50 cursor-pointer"
                      onClick={() => toggleUserSelection(profile.id)}
                    >
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback>
                            {profile.full_name?.charAt(0) || 'U'}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium">
                          {profile.full_name || 'Unknown User'}
                        </span>
                      </div>
                      {selectedUsers.includes(profile.id) && (
                        <Check className="h-4 w-4 text-green-600" />
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4 text-gray-500">
                  No users found matching "{searchTerm}"
                </div>
              )}
            </div>
          )}

          {selectedUsers.length > 0 && (
            <div>
              <Label className="text-sm text-gray-600 mb-2 block">
                Selected Users ({selectedUsers.length})
              </Label>
              <div className="text-sm bg-blue-50 p-2 rounded">
                {selectedUsers.length} user(s) selected for invitation
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button 
              onClick={handleSendInvites}
              disabled={sendInviteMutation.isPending || selectedUsers.length === 0}
              className="flex-1"
            >
              {sendInviteMutation.isPending ? "Sending..." : `Send Invites (${selectedUsers.length})`}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default InviteMembersModal;
