import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import Sidebar from "@/components/layout/sidebar";
import TopBar from "@/components/layout/topbar";
import { Plus, Trophy, Calendar, MapPin, Users, Clock } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

export default function Events() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isManageDialogOpen, setIsManageDialogOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const [eventData, setEventData] = useState({
    type: "",
    title: "",
    description: "",
    startAt: "",
    endAt: "",
    location: "",
    capacity: "",
    priceCents: "",
  });
  const [editEventData, setEditEventData] = useState({
    type: "",
    title: "",
    description: "",
    startAt: "",
    endAt: "",
    location: "",
    capacity: "",
    priceCents: "",
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: events, isLoading } = useQuery({
    queryKey: ['/api/events'],
  });

  const addEventMutation = useMutation({
    mutationFn: async (eventData: any) => {
      return apiRequest('POST', '/api/events', {
        ...eventData,
        startAt: new Date(eventData.startAt),
        endAt: new Date(eventData.endAt),
        capacity: eventData.capacity ? parseInt(eventData.capacity) : null,
        priceCents: eventData.priceCents ? parseInt(eventData.priceCents) * 100 : 0,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/events'] });
      setIsAddDialogOpen(false);
      setEventData({
        type: "",
        title: "",
        description: "",
        startAt: "",
        endAt: "",
        location: "",
        capacity: "",
        priceCents: "",
      });
      toast({
        title: "Success",
        description: "Event created successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create event",
        variant: "destructive",
      });
    },
  });

  const updateEventMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const payload: any = {
        type: data.type,
        title: data.title,
        description: data.description,
        location: data.location,
        startAt: new Date(data.startAt),
        endAt: new Date(data.endAt),
      };
      
      if (data.capacity && data.capacity.trim() !== '') {
        payload.capacity = parseInt(data.capacity);
      } else {
        payload.capacity = null;
      }
      
      if (data.priceCents && data.priceCents.trim() !== '') {
        payload.priceCents = Math.round(parseFloat(data.priceCents) * 100);
      } else {
        payload.priceCents = 0;
      }
      
      return apiRequest('PATCH', `/api/events/${id}`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/events'] });
      setIsEditDialogOpen(false);
      setSelectedEvent(null);
      toast({
        title: "Success",
        description: "Event updated successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update event",
        variant: "destructive",
      });
    },
  });

  const { data: registrations } = useQuery({
    queryKey: ['/api/events', selectedEvent?.id, 'registrations'],
    enabled: !!selectedEvent?.id && isManageDialogOpen,
  });

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventData.type || !eventData.title || !eventData.startAt || !eventData.endAt) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }
    addEventMutation.mutate(eventData);
  };

  const handleEditEvent = (event: any) => {
    setSelectedEvent(event);
    const startAt = new Date(event.startAt);
    const endAt = new Date(event.endAt);
    setEditEventData({
      type: event.type,
      title: event.title,
      description: event.description || "",
      startAt: startAt.toISOString().slice(0, 16),
      endAt: endAt.toISOString().slice(0, 16),
      location: event.location || "",
      capacity: event.capacity?.toString() || "",
      priceCents: event.priceCents ? (event.priceCents / 100).toString() : "",
    });
    setIsEditDialogOpen(true);
  };

  const handleUpdateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editEventData.type || !editEventData.title || !editEventData.startAt || !editEventData.endAt) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }
    updateEventMutation.mutate({ id: selectedEvent.id, data: editEventData });
  };

  const handleManageEvent = (event: any) => {
    setSelectedEvent(event);
    setIsManageDialogOpen(true);
  };

  const getEventTypeIcon = (type: string) => {
    switch (type) {
      case 'belt_test':
        return Trophy;
      case 'seminar':
        return Users;
      case 'tournament':
        return Trophy;
      case 'open_mat':
        return Users;
      default:
        return Calendar;
    }
  };

  const getEventTypeBadge = (type: string) => {
    switch (type) {
      case 'belt_test':
        return <Badge variant="default">Belt Test</Badge>;
      case 'seminar':
        return <Badge className="bg-accent text-accent-foreground">Seminar</Badge>;
      case 'tournament':
        return <Badge className="bg-chart-3 text-chart-3-foreground">Tournament</Badge>;
      case 'open_mat':
        return <Badge className="bg-chart-4 text-chart-4-foreground">Open Mat</Badge>;
      default:
        return <Badge variant="secondary">{type}</Badge>;
    }
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      }),
      time: date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
  };

  // Separate upcoming and past events
  const now = new Date();
  const upcomingEvents = events?.filter((event: any) => new Date(event.startAt) > now) || [];
  const pastEvents = events?.filter((event: any) => new Date(event.startAt) <= now) || [];

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto">
        <TopBar 
          title="Events" 
          subtitle="Manage seminars, belt tests, and tournaments"
          action={
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button data-testid="button-add-event">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Event
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Create New Event</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleAddEvent} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="type">Event Type *</Label>
                      <Select 
                        value={eventData.type} 
                        onValueChange={(value) => setEventData({ ...eventData, type: value })}
                        required
                      >
                        <SelectTrigger data-testid="select-event-type">
                          <SelectValue placeholder="Select event type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="seminar">Seminar</SelectItem>
                          <SelectItem value="belt_test">Belt Test</SelectItem>
                          <SelectItem value="tournament">Tournament</SelectItem>
                          <SelectItem value="open_mat">Open Mat</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="title">Event Title *</Label>
                      <Input
                        id="title"
                        value={eventData.title}
                        onChange={(e) => setEventData({ ...eventData, title: e.target.value })}
                        placeholder="e.g., Monthly Belt Promotion"
                        required
                        data-testid="input-event-title"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={eventData.description}
                      onChange={(e) => setEventData({ ...eventData, description: e.target.value })}
                      placeholder="Event details and requirements..."
                      data-testid="input-event-description"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="startAt">Start Date & Time *</Label>
                      <Input
                        id="startAt"
                        type="datetime-local"
                        value={eventData.startAt}
                        onChange={(e) => setEventData({ ...eventData, startAt: e.target.value })}
                        required
                        data-testid="input-event-start"
                      />
                    </div>
                    <div>
                      <Label htmlFor="endAt">End Date & Time *</Label>
                      <Input
                        id="endAt"
                        type="datetime-local"
                        value={eventData.endAt}
                        onChange={(e) => setEventData({ ...eventData, endAt: e.target.value })}
                        required
                        data-testid="input-event-end"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="location">Location</Label>
                      <Input
                        id="location"
                        value={eventData.location}
                        onChange={(e) => setEventData({ ...eventData, location: e.target.value })}
                        placeholder="e.g., Main Mat, Conference Room"
                        data-testid="input-event-location"
                      />
                    </div>
                    <div>
                      <Label htmlFor="capacity">Capacity (optional)</Label>
                      <Input
                        id="capacity"
                        type="number"
                        min="1"
                        value={eventData.capacity}
                        onChange={(e) => setEventData({ ...eventData, capacity: e.target.value })}
                        placeholder="e.g., 30"
                        data-testid="input-event-capacity"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="price">Price ($) - Leave empty for free events</Label>
                    <Input
                      id="price"
                      type="number"
                      min="0"
                      step="0.01"
                      value={eventData.priceCents}
                      onChange={(e) => setEventData({ ...eventData, priceCents: e.target.value })}
                      placeholder="0.00"
                      data-testid="input-event-price"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-4">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setIsAddDialogOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={addEventMutation.isPending}
                      data-testid="button-save-event"
                    >
                      {addEventMutation.isPending ? 'Creating...' : 'Create Event'}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          }
        />
        
        <div className="p-6 space-y-6">
          {/* Upcoming Events */}
          <div>
            <h3 className="text-xl font-semibold mb-4">Upcoming Events</h3>
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map(i => (
                  <Card key={i}>
                    <CardContent className="p-6">
                      <div className="animate-pulse space-y-4">
                        <div className="h-6 bg-muted rounded w-2/3"></div>
                        <div className="h-4 bg-muted rounded w-full"></div>
                        <div className="h-4 bg-muted rounded w-3/4"></div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : upcomingEvents.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {upcomingEvents.map((event: any) => {
                  const Icon = getEventTypeIcon(event.type);
                  const startDateTime = formatDateTime(event.startAt);
                  const endDateTime = formatDateTime(event.endAt);
                  
                  return (
                    <Card 
                      key={event.id} 
                      className="hover:shadow-lg transition-shadow cursor-pointer"
                      data-testid={`event-card-${event.id}`}
                    >
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                              <Icon className="w-6 h-6 text-primary" />
                            </div>
                            <div>
                              <CardTitle className="text-lg">{event.title}</CardTitle>
                              {getEventTypeBadge(event.type)}
                            </div>
                          </div>
                        </div>
                      </CardHeader>
                      
                      <CardContent>
                        {event.description && (
                          <p className="text-sm text-muted-foreground mb-4">{event.description}</p>
                        )}
                        
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Calendar className="w-4 h-4" />
                            <span>{startDateTime.date}</span>
                          </div>
                          
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Clock className="w-4 h-4" />
                            <span>{startDateTime.time} - {endDateTime.time}</span>
                          </div>
                          
                          {event.location && (
                            <div className="flex items-center gap-2 text-muted-foreground">
                              <MapPin className="w-4 h-4" />
                              <span>{event.location}</span>
                            </div>
                          )}
                          
                          {event.capacity && (
                            <div className="flex items-center gap-2 text-muted-foreground">
                              <Users className="w-4 h-4" />
                              <span>Capacity: {event.capacity}</span>
                            </div>
                          )}
                          
                          {event.priceCents > 0 && (
                            <div className="flex items-center gap-2 text-muted-foreground">
                              <span className="text-lg font-semibold text-foreground">
                                ${(event.priceCents / 100).toFixed(2)}
                              </span>
                            </div>
                          )}
                        </div>
                        
                        <div className="flex gap-2 mt-6">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="flex-1"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditEvent(event);
                            }}
                            data-testid={`button-edit-${event.id}`}
                          >
                            Edit
                          </Button>
                          <Button 
                            size="sm" 
                            className="flex-1"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleManageEvent(event);
                            }}
                            data-testid={`button-manage-${event.id}`}
                          >
                            Manage
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <Card>
                <CardContent className="p-12 text-center">
                  <Trophy className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-medium mb-2">No upcoming events</h3>
                  <p className="text-muted-foreground mb-4">
                    Create your first event to get started.
                  </p>
                  <Button onClick={() => setIsAddDialogOpen(true)} data-testid="button-create-first-event">
                    <Plus className="h-4 w-4 mr-2" />
                    Create First Event
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Past Events */}
          {pastEvents.length > 0 && (
            <div>
              <h3 className="text-xl font-semibold mb-4">Past Events</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {pastEvents.slice(0, 6).map((event: any) => {
                  const Icon = getEventTypeIcon(event.type);
                  const startDateTime = formatDateTime(event.startAt);
                  
                  return (
                    <Card 
                      key={event.id} 
                      className="opacity-75 hover:opacity-100 transition-opacity"
                      data-testid={`past-event-${event.id}`}
                    >
                      <CardHeader>
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center">
                            <Icon className="w-6 h-6 text-muted-foreground" />
                          </div>
                          <div>
                            <CardTitle className="text-lg">{event.title}</CardTitle>
                            <Badge variant="secondary">Completed</Badge>
                          </div>
                        </div>
                      </CardHeader>
                      
                      <CardContent>
                        <div className="space-y-2 text-sm text-muted-foreground">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4" />
                            <span>{startDateTime.date}</span>
                          </div>
                        </div>
                        
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="w-full mt-4"
                          data-testid={`button-view-${event.id}`}
                        >
                          View Details
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Edit Event Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Event</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleUpdateEvent} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-type">Event Type *</Label>
                <Select 
                  value={editEventData.type} 
                  onValueChange={(value) => setEditEventData({ ...editEventData, type: value })}
                  required
                >
                  <SelectTrigger data-testid="select-edit-event-type">
                    <SelectValue placeholder="Select event type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="seminar">Seminar</SelectItem>
                    <SelectItem value="belt_test">Belt Test</SelectItem>
                    <SelectItem value="tournament">Tournament</SelectItem>
                    <SelectItem value="open_mat">Open Mat</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="edit-title">Event Title *</Label>
                <Input
                  id="edit-title"
                  value={editEventData.title}
                  onChange={(e) => setEditEventData({ ...editEventData, title: e.target.value })}
                  placeholder="e.g., Monthly Belt Promotion"
                  required
                  data-testid="input-edit-event-title"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="edit-description">Description</Label>
              <Textarea
                id="edit-description"
                value={editEventData.description}
                onChange={(e) => setEditEventData({ ...editEventData, description: e.target.value })}
                placeholder="Event details and requirements..."
                data-testid="input-edit-event-description"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-startAt">Start Date & Time *</Label>
                <Input
                  id="edit-startAt"
                  type="datetime-local"
                  value={editEventData.startAt}
                  onChange={(e) => setEditEventData({ ...editEventData, startAt: e.target.value })}
                  required
                  data-testid="input-edit-event-start"
                />
              </div>
              <div>
                <Label htmlFor="edit-endAt">End Date & Time *</Label>
                <Input
                  id="edit-endAt"
                  type="datetime-local"
                  value={editEventData.endAt}
                  onChange={(e) => setEditEventData({ ...editEventData, endAt: e.target.value })}
                  required
                  data-testid="input-edit-event-end"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-location">Location</Label>
                <Input
                  id="edit-location"
                  value={editEventData.location}
                  onChange={(e) => setEditEventData({ ...editEventData, location: e.target.value })}
                  placeholder="e.g., Main Mat, Conference Room"
                  data-testid="input-edit-event-location"
                />
              </div>
              <div>
                <Label htmlFor="edit-capacity">Capacity (optional)</Label>
                <Input
                  id="edit-capacity"
                  type="number"
                  min="1"
                  value={editEventData.capacity}
                  onChange={(e) => setEditEventData({ ...editEventData, capacity: e.target.value })}
                  placeholder="e.g., 30"
                  data-testid="input-edit-event-capacity"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="edit-price">Price ($) - Leave empty for free events</Label>
              <Input
                id="edit-price"
                type="number"
                min="0"
                step="0.01"
                value={editEventData.priceCents}
                onChange={(e) => setEditEventData({ ...editEventData, priceCents: e.target.value })}
                placeholder="0.00"
                data-testid="input-edit-event-price"
              />
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setIsEditDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={updateEventMutation.isPending}
                data-testid="button-update-event"
              >
                {updateEventMutation.isPending ? 'Updating...' : 'Update Event'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Manage Event Registrations Dialog */}
      <Dialog open={isManageDialogOpen} onOpenChange={setIsManageDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Manage Event Registrations - {selectedEvent?.title}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">
                  {selectedEvent?.capacity ? `${registrations?.length || 0} / ${selectedEvent.capacity} spots filled` : `${registrations?.length || 0} registrations`}
                </p>
              </div>
            </div>

            {registrations && registrations.length > 0 ? (
              <div className="border rounded-lg divide-y">
                {registrations.map((registration: any) => (
                  <div key={registration.id} className="p-4 flex items-center justify-between" data-testid={`registration-${registration.id}`}>
                    <div>
                      <p className="font-medium">{registration.student?.firstName} {registration.student?.lastName}</p>
                      <p className="text-sm text-muted-foreground">
                        Registered {new Date(registration.registeredAt).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge variant={registration.status === 'confirmed' ? 'default' : 'secondary'}>
                      {registration.status}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Users className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No registrations yet</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
