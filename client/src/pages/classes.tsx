import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import Sidebar from "@/components/layout/sidebar";
import TopBar from "@/components/layout/topbar";
import ClassForm from "@/components/classes/class-form";
import AttendanceDialog from "@/components/attendance/attendance-dialog";
import { Plus, Calendar, Clock, MapPin, Users } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

export default function Classes() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedClass, setSelectedClass] = useState<any>(null);
  const [isAttendanceDialogOpen, setIsAttendanceDialogOpen] = useState(false);
  const [isManageDialogOpen, setIsManageDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: classes, isLoading } = useQuery({
    queryKey: ['/api/classes'],
  });

  const { data: programs } = useQuery({
    queryKey: ['/api/programs'],
  });

  const addClassMutation = useMutation({
    mutationFn: async (classData: any) => {
      return apiRequest('POST', '/api/classes', classData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/classes'] });
      setIsAddDialogOpen(false);
      toast({
        title: "Success",
        description: "Class created successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create class",
        variant: "destructive",
      });
    },
  });

  const updateClassMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      return apiRequest('PATCH', `/api/classes/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/classes'] });
      setIsManageDialogOpen(false);
      toast({
        title: "Success",
        description: "Class updated successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update class",
        variant: "destructive",
      });
    },
  });

  const handleAddClass = (classData: any) => {
    addClassMutation.mutate(classData);
  };

  const handleUpdateClass = (classData: any) => {
    if (selectedClass) {
      updateClassMutation.mutate({ id: selectedClass.id, data: classData });
    }
  };

  const handleManageClick = (cls: any) => {
    setSelectedClass(cls);
    setIsManageDialogOpen(true);
  };

  // Group classes by date for better organization
  const groupedClasses = classes?.reduce((acc: any, cls: any) => {
    const date = new Date(cls.startTime).toDateString();
    if (!acc[date]) {
      acc[date] = [];
    }
    acc[date].push(cls);
    return acc;
  }, {}) || {};

  const sortedDates = Object.keys(groupedClasses).sort((a, b) => 
    new Date(a).getTime() - new Date(b).getTime()
  );

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto">
        <TopBar 
          title="Classes" 
          subtitle="Manage class schedules, enrollment, and attendance"
          action={
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button data-testid="button-add-class">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Class
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Create New Class</DialogTitle>
                </DialogHeader>
                <ClassForm 
                  onSubmit={handleAddClass}
                  loading={addClassMutation.isPending}
                  programs={programs}
                />
              </DialogContent>
            </Dialog>
          }
        />
        
        <div className="p-6 space-y-6">
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <Card key={i}>
                  <CardContent className="p-6">
                    <div className="animate-pulse space-y-4">
                      <div className="h-6 bg-muted rounded w-1/3"></div>
                      <div className="space-y-2">
                        <div className="h-16 bg-muted rounded"></div>
                        <div className="h-16 bg-muted rounded"></div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : sortedDates.length > 0 ? (
            <div className="space-y-6">
              {sortedDates.map(date => (
                <Card key={date}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Calendar className="h-5 w-5" />
                      {new Date(date).toLocaleDateString('en-US', { 
                        weekday: 'long', 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {groupedClasses[date]
                        .sort((a: any, b: any) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
                        .map((cls: any) => {
                          const startTime = new Date(cls.startTime);
                          const endTime = new Date(cls.endTime);
                          const now = new Date();
                          
                          let status = 'upcoming';
                          if (startTime <= now && endTime > now) {
                            status = 'in-progress';
                          } else if (endTime <= now) {
                            status = 'completed';
                          }
                          
                          return (
                            <div 
                              key={cls.id} 
                              className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                              data-testid={`class-${cls.id}`}
                            >
                              <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                  <h4 className="font-semibold">{cls.name}</h4>
                                  <Badge 
                                    variant={
                                      status === 'in-progress' ? 'default' : 
                                      status === 'completed' ? 'secondary' : 'outline'
                                    }
                                  >
                                    {status === 'in-progress' ? 'In Progress' :
                                     status === 'completed' ? 'Completed' : 'Upcoming'}
                                  </Badge>
                                </div>
                                
                                {cls.description && (
                                  <p className="text-sm text-muted-foreground mb-2">{cls.description}</p>
                                )}
                                
                                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                  <span className="flex items-center gap-1">
                                    <Clock className="h-4 w-4" />
                                    {startTime.toLocaleTimeString([], { 
                                      hour: '2-digit', 
                                      minute: '2-digit' 
                                    })} - {endTime.toLocaleTimeString([], { 
                                      hour: '2-digit', 
                                      minute: '2-digit' 
                                    })}
                                  </span>
                                  
                                  {cls.location && (
                                    <span className="flex items-center gap-1">
                                      <MapPin className="h-4 w-4" />
                                      {cls.location}
                                    </span>
                                  )}
                                  
                                  {cls.capacity && (
                                    <span className="flex items-center gap-1">
                                      <Users className="h-4 w-4" />
                                      Capacity: {cls.capacity}
                                    </span>
                                  )}
                                </div>
                              </div>
                              
                              <div className="flex items-center gap-2">
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  onClick={() => handleManageClick(cls)}
                                  data-testid={`button-manage-${cls.id}`}
                                >
                                  Manage
                                </Button>
                                
                                {status === 'in-progress' && (
                                  <Button 
                                    size="sm"
                                    onClick={() => {
                                      setSelectedClass(cls);
                                      setIsAttendanceDialogOpen(true);
                                    }}
                                    data-testid={`button-attendance-${cls.id}`}
                                  >
                                    Take Attendance
                                  </Button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                <Calendar className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-medium mb-2">No classes scheduled</h3>
              <p className="text-muted-foreground mb-4">
                Create your first class to get started with scheduling.
              </p>
              <Button onClick={() => setIsAddDialogOpen(true)} data-testid="button-add-first-class">
                <Plus className="h-4 w-4 mr-2" />
                Create First Class
              </Button>
            </div>
          )}
        </div>

        <AttendanceDialog
          classData={selectedClass}
          open={isAttendanceDialogOpen}
          onOpenChange={setIsAttendanceDialogOpen}
        />

        <Dialog open={isManageDialogOpen} onOpenChange={setIsManageDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Manage Class - {selectedClass?.name}</DialogTitle>
            </DialogHeader>
            <ClassForm 
              initialData={selectedClass}
              onSubmit={handleUpdateClass}
              loading={updateClassMutation.isPending}
              programs={programs}
            />
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}
