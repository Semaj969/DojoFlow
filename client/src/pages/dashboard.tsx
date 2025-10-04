import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Sidebar from "@/components/layout/sidebar";
import TopBar from "@/components/layout/topbar";
import AttendanceDialog from "@/components/attendance/attendance-dialog";
import { Users, Calendar, DollarSign, Trophy, Clock, MapPin, User } from "lucide-react";

export default function Dashboard() {
  const [selectedClass, setSelectedClass] = useState<any>(null);
  const [isAttendanceDialogOpen, setIsAttendanceDialogOpen] = useState(false);

  const { data: stats, isLoading: isLoadingStats } = useQuery({
    queryKey: ['/api/dashboard/stats'],
  });

  const { data: todayClasses, isLoading: isLoadingClasses } = useQuery({
    queryKey: ['/api/classes'],
    queryFn: async () => {
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      
      const params = new URLSearchParams({
        from: today.toISOString(),
        to: tomorrow.toISOString(),
      });
      
      const res = await fetch(`/api/classes?${params}`, {
        credentials: 'include',
      });
      
      if (!res.ok) {
        throw new Error('Failed to fetch classes');
      }
      
      return res.json();
    },
  });

  const { data: upcomingEvents, isLoading: isLoadingEvents } = useQuery({
    queryKey: ['/api/events', { upcoming: true }],
    queryFn: async () => {
      const res = await fetch('/api/events?upcoming=true', {
        credentials: 'include',
      });
      
      if (!res.ok) {
        throw new Error('Failed to fetch events');
      }
      
      return res.json();
    },
  });

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto">
        <TopBar title="Dashboard" subtitle="Welcome back! Here's what's happening today." />
        
        <div className="p-6 space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="hover:shadow-lg transition-shadow" data-testid="card-active-students">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Students</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-active-students">
                  {isLoadingStats ? '...' : stats?.activeStudents || 0}
                </div>
                <p className="text-xs text-muted-foreground">
                  Total enrolled students
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow" data-testid="card-today-classes">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Today's Classes</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-today-classes">
                  {isLoadingStats ? '...' : stats?.todayClasses || 0}
                </div>
                <p className="text-xs text-muted-foreground">
                  Scheduled for today
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow" data-testid="card-monthly-revenue">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-monthly-revenue">
                  ${isLoadingStats ? '...' : (stats?.monthlyRevenue || 0).toLocaleString()}
                </div>
                <p className="text-xs text-muted-foreground">
                  This month's earnings
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow" data-testid="card-upcoming-events">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Upcoming Events</CardTitle>
                <Trophy className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-upcoming-events">
                  {isLoadingStats ? '...' : stats?.upcomingEvents || 0}
                </div>
                <p className="text-xs text-muted-foreground">
                  Events scheduled
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Two Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Today's Classes */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Today's Classes</CardTitle>
                  <Button variant="outline" size="sm" data-testid="button-view-all-classes">
                    View All
                  </Button>
                </CardHeader>
                <CardContent>
                  {isLoadingClasses ? (
                    <div className="space-y-4">
                      {[1, 2, 3].map(i => (
                        <div key={i} className="animate-pulse">
                          <div className="h-16 bg-muted rounded-lg"></div>
                        </div>
                      ))}
                    </div>
                  ) : todayClasses && todayClasses.length > 0 ? (
                    <div className="space-y-4">
                      {todayClasses.map((classItem: any) => (
                        <div 
                          key={classItem.id} 
                          className="flex items-start justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                          data-testid={`class-${classItem.id}`}
                        >
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h4 className="font-semibold">{classItem.name}</h4>
                              <Badge variant="outline">
                                {new Date(classItem.startTime) < new Date() ? 'In Progress' : 'Upcoming'}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Clock className="h-4 w-4" />
                                {new Date(classItem.startTime).toLocaleTimeString([], { 
                                  hour: '2-digit', 
                                  minute: '2-digit' 
                                })}
                              </span>
                              {classItem.location && (
                                <span className="flex items-center gap-1">
                                  <MapPin className="h-4 w-4" />
                                  {classItem.location}
                                </span>
                              )}
                              {classItem.capacity && (
                                <span className="flex items-center gap-1">
                                  <Users className="h-4 w-4" />
                                  Capacity: {classItem.capacity}
                                </span>
                              )}
                            </div>
                          </div>
                          <Button 
                            size="sm" 
                            onClick={() => {
                              setSelectedClass(classItem);
                              setIsAttendanceDialogOpen(true);
                            }}
                            data-testid={`button-take-attendance-${classItem.id}`}
                          >
                            Take Attendance
                          </Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No classes scheduled for today</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Upcoming Events */}
            <div>
              <Card>
                <CardHeader>
                  <CardTitle>Upcoming Events</CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoadingEvents ? (
                    <div className="space-y-4">
                      {[1, 2, 3].map(i => (
                        <div key={i} className="animate-pulse">
                          <div className="h-12 bg-muted rounded-lg"></div>
                        </div>
                      ))}
                    </div>
                  ) : upcomingEvents && upcomingEvents.length > 0 ? (
                    <div className="space-y-4">
                      {upcomingEvents.slice(0, 5).map((event: any) => (
                        <div 
                          key={event.id} 
                          className="p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                          data-testid={`event-${event.id}`}
                        >
                          <h5 className="font-medium mb-1">{event.title}</h5>
                          <div className="text-sm text-muted-foreground">
                            <div className="flex items-center gap-1 mb-1">
                              <Calendar className="h-3 w-3" />
                              {new Date(event.startAt).toLocaleDateString()}
                            </div>
                            <Badge variant="secondary" className="text-xs">
                              {event.type}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <Trophy className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No upcoming events</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        <AttendanceDialog
          classData={selectedClass}
          open={isAttendanceDialogOpen}
          onOpenChange={setIsAttendanceDialogOpen}
        />
      </main>
    </div>
  );
}
