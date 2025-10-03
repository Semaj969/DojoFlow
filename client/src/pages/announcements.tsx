import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import Sidebar from "@/components/layout/sidebar";
import TopBar from "@/components/layout/topbar";
import { Plus, Megaphone, Mail, Users, Send, Eye, Clock, CheckCircle } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

export default function Announcements() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [announcementData, setAnnouncementData] = useState({
    title: "",
    body: "",
    channels: ["email", "portal"],
    targetAudience: "all",
    targetProgramId: "",
    targetRankId: "",
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: announcements, isLoading } = useQuery({
    queryKey: ['/api/announcements'],
  });

  const { data: programs } = useQuery({
    queryKey: ['/api/programs'],
  });

  const { data: ranks } = useQuery({
    queryKey: ['/api/ranks'],
  });

  const createAnnouncementMutation = useMutation({
    mutationFn: async (announcementData: any) => {
      return apiRequest('POST', '/api/announcements', announcementData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/announcements'] });
      setIsCreateDialogOpen(false);
      setAnnouncementData({
        title: "",
        body: "",
        channels: ["email", "portal"],
        targetAudience: "all",
        targetProgramId: "",
        targetRankId: "",
      });
      toast({
        title: "Success",
        description: "Announcement created and sent successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create announcement",
        variant: "destructive",
      });
    },
  });

  const handleCreateAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!announcementData.title || !announcementData.body) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }
    createAnnouncementMutation.mutate(announcementData);
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getAudienceLabel = (announcement: any) => {
    if (announcement.targetAudience === 'all') return 'All Members';
    if (announcement.targetAudience === 'program' && announcement.targetProgramId) {
      const program = programs?.find((p: any) => p.id === announcement.targetProgramId);
      return program ? `${program.name} Program` : 'Program Members';
    }
    if (announcement.targetAudience === 'rank' && announcement.targetRankId) {
      const rank = ranks?.find((r: any) => r.id === announcement.targetRankId);
      return rank ? `${rank.name} Holders` : 'Rank Members';
    }
    return 'Unknown Audience';
  };

  const getChannelBadges = (channels: string[]) => {
    return channels.map(channel => {
      switch (channel) {
        case 'email':
          return <Badge key={channel} variant="default" className="text-xs"><Mail className="w-3 h-3 mr-1" />Email</Badge>;
        case 'portal':
          return <Badge key={channel} variant="secondary" className="text-xs"><Eye className="w-3 h-3 mr-1" />Portal</Badge>;
        case 'sms':
          return <Badge key={channel} variant="outline" className="text-xs">SMS</Badge>;
        default:
          return <Badge key={channel} variant="outline" className="text-xs">{channel}</Badge>;
      }
    });
  };

  const handleChannelChange = (channel: string, checked: boolean) => {
    setAnnouncementData(prev => ({
      ...prev,
      channels: checked 
        ? [...prev.channels, channel]
        : prev.channels.filter(c => c !== channel)
    }));
  };

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto">
        <TopBar 
          title="Announcements" 
          subtitle="Send bulk communications to students and guardians"
          action={
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button data-testid="button-create-announcement">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Announcement
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Create New Announcement</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreateAnnouncement} className="space-y-6">
                  {/* Basic Information */}
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="title">Title *</Label>
                      <Input
                        id="title"
                        value={announcementData.title}
                        onChange={(e) => setAnnouncementData({ ...announcementData, title: e.target.value })}
                        placeholder="e.g., Schedule Change - Holiday Hours"
                        required
                        data-testid="input-announcement-title"
                      />
                    </div>

                    <div>
                      <Label htmlFor="body">Message *</Label>
                      <Textarea
                        id="body"
                        value={announcementData.body}
                        onChange={(e) => setAnnouncementData({ ...announcementData, body: e.target.value })}
                        placeholder="Write your announcement message here..."
                        rows={6}
                        required
                        data-testid="input-announcement-body"
                      />
                    </div>
                  </div>

                  {/* Delivery Channels */}
                  <div className="space-y-4">
                    <Label>Delivery Channels *</Label>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="email"
                          checked={announcementData.channels.includes("email")}
                          onCheckedChange={(checked) => handleChannelChange("email", checked as boolean)}
                          data-testid="checkbox-email"
                        />
                        <Label htmlFor="email" className="text-sm font-normal flex items-center gap-2">
                          <Mail className="w-4 h-4" />
                          Email
                        </Label>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="portal"
                          checked={announcementData.channels.includes("portal")}
                          onCheckedChange={(checked) => handleChannelChange("portal", checked as boolean)}
                          data-testid="checkbox-portal"
                        />
                        <Label htmlFor="portal" className="text-sm font-normal flex items-center gap-2">
                          <Eye className="w-4 h-4" />
                          Member Portal
                        </Label>
                      </div>
                    </div>
                  </div>

                  {/* Target Audience */}
                  <div className="space-y-4">
                    <Label>Target Audience</Label>
                    <Select 
                      value={announcementData.targetAudience} 
                      onValueChange={(value) => setAnnouncementData({ 
                        ...announcementData, 
                        targetAudience: value,
                        targetProgramId: "",
                        targetRankId: "",
                      })}
                    >
                      <SelectTrigger data-testid="select-target-audience">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Members</SelectItem>
                        <SelectItem value="program">Specific Program</SelectItem>
                        <SelectItem value="rank">Specific Rank</SelectItem>
                      </SelectContent>
                    </Select>

                    {announcementData.targetAudience === "program" && (
                      <Select 
                        value={announcementData.targetProgramId} 
                        onValueChange={(value) => setAnnouncementData({ ...announcementData, targetProgramId: value })}
                      >
                        <SelectTrigger data-testid="select-target-program">
                          <SelectValue placeholder="Select program" />
                        </SelectTrigger>
                        <SelectContent>
                          {programs?.map((program: any) => (
                            <SelectItem key={program.id} value={program.id}>
                              {program.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}

                    {announcementData.targetAudience === "rank" && (
                      <Select 
                        value={announcementData.targetRankId} 
                        onValueChange={(value) => setAnnouncementData({ ...announcementData, targetRankId: value })}
                      >
                        <SelectTrigger data-testid="select-target-rank">
                          <SelectValue placeholder="Select rank" />
                        </SelectTrigger>
                        <SelectContent>
                          {ranks?.map((rank: any) => (
                            <SelectItem key={rank.id} value={rank.id}>
                              {rank.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex justify-end gap-3 pt-6 border-t">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setIsCreateDialogOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={createAnnouncementMutation.isPending || announcementData.channels.length === 0}
                      data-testid="button-send-announcement"
                    >
                      {createAnnouncementMutation.isPending ? (
                        <>
                          <Clock className="h-4 w-4 mr-2 animate-spin" />
                          Sending...
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4 mr-2" />
                          Send Announcement
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          }
        />
        
        <div className="p-6 space-y-6">
          {/* Recent Announcements */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Megaphone className="h-5 w-5" />
                Recent Announcements
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="animate-pulse">
                      <div className="h-20 bg-muted rounded-lg"></div>
                    </div>
                  ))}
                </div>
              ) : announcements && announcements.length > 0 ? (
                <div className="space-y-4">
                  {announcements.map((announcement: any) => (
                    <div 
                      key={announcement.id}
                      className="border rounded-lg p-4 hover:bg-muted/50 transition-colors"
                      data-testid={`announcement-${announcement.id}`}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h3 className="font-semibold text-foreground mb-1">{announcement.title}</h3>
                          <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                            {announcement.body}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 ml-4">
                          {getChannelBadges(announcement.channels || [])}
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <div className="flex items-center gap-4">
                          <span className="flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            {getAudienceLabel(announcement)}
                          </span>
                          
                          {announcement.sentCount > 0 && (
                            <span className="flex items-center gap-1">
                              <CheckCircle className="w-3 h-3 text-accent" />
                              {announcement.sentCount} sent
                            </span>
                          )}
                        </div>
                        
                        <div className="flex items-center gap-4">
                          <span>{formatDateTime(announcement.createdAt)}</span>
                          <Badge 
                            variant={announcement.publishedAt ? "default" : "secondary"}
                            className="text-xs"
                          >
                            {announcement.publishedAt ? "Published" : "Draft"}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Megaphone className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-medium mb-2">No announcements yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Create your first announcement to communicate with your students and guardians.
                  </p>
                  <Button 
                    onClick={() => setIsCreateDialogOpen(true)} 
                    data-testid="button-create-first-announcement"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Create First Announcement
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Announcement Statistics */}
          {announcements && announcements.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-primary">
                    {announcements.length}
                  </div>
                  <div className="text-sm text-muted-foreground">Total Sent</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-accent">
                    {announcements.reduce((sum: number, ann: any) => sum + (ann.sentCount || 0), 0)}
                  </div>
                  <div className="text-sm text-muted-foreground">Recipients</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-chart-3">
                    {announcements.filter((ann: any) => ann.channels?.includes('email')).length}
                  </div>
                  <div className="text-sm text-muted-foreground">Email Campaigns</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-chart-4">
                    {announcements.filter((ann: any) => {
                      const createdDate = new Date(ann.createdAt);
                      const thirtyDaysAgo = new Date();
                      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
                      return createdDate > thirtyDaysAgo;
                    }).length}
                  </div>
                  <div className="text-sm text-muted-foreground">This Month</div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
