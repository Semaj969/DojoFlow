import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Search, UserCheck, Clock } from "lucide-react";

interface AttendanceDialogProps {
  classData: any;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function AttendanceDialog({ classData, open, onOpenChange }: AttendanceDialogProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: enrollments, isLoading: isLoadingEnrollments } = useQuery({
    queryKey: ["/api/classes", classData?.id, "enrollments"],
    enabled: open && !!classData,
  });

  const { data: attendance, isLoading: isLoadingAttendance } = useQuery({
    queryKey: ["/api/classes", classData?.id, "attendance"],
    enabled: open && !!classData,
  });

  const checkInMutation = useMutation({
    mutationFn: async (studentId: string) => {
      const tenantSlug = window.location.hostname.split('.')[0];
      return apiRequest("POST", "/api/attendance/checkin", {
        classId: classData.id,
        studentId,
        tenantSlug,
        method: "manual",
      });
    },
    onSuccess: (_, studentId) => {
      queryClient.invalidateQueries({ queryKey: ["/api/classes", classData.id, "attendance"] });
      toast({
        title: "Success",
        description: "Student checked in successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to check in student",
        variant: "destructive",
      });
    },
  });

  const bulkCheckInMutation = useMutation({
    mutationFn: async (studentIds: string[]) => {
      const tenantSlug = window.location.hostname.split('.')[0];
      const promises = studentIds.map(studentId =>
        apiRequest("POST", "/api/attendance/checkin", {
          classId: classData.id,
          studentId,
          tenantSlug,
          method: "bulk",
        })
      );
      return Promise.all(promises);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/classes", classData.id, "attendance"] });
      toast({
        title: "Success",
        description: "Students checked in successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to check in students",
        variant: "destructive",
      });
    },
  });

  if (!classData) return null;

  const attendanceMap = new Map(attendance?.map((a: any) => [a.studentId, a]) || []);

  const enrolledStudents = enrollments?.map((e: any) => ({
    ...e,
    isCheckedIn: attendanceMap.has(e.studentId),
    checkInTime: attendanceMap.get(e.studentId)?.checkInAt,
  })) || [];

  const filteredStudents = enrolledStudents.filter((student: any) =>
    searchQuery
      ? `${student.student?.firstName} ${student.student?.lastName}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase())
      : true
  );

  const checkedInCount = enrolledStudents.filter((s: any) => s.isCheckedIn).length;
  const totalStudents = enrolledStudents.length;

  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);

  const handleSelectStudent = (studentId: string, checked: boolean) => {
    if (checked) {
      setSelectedStudents([...selectedStudents, studentId]);
    } else {
      setSelectedStudents(selectedStudents.filter(id => id !== studentId));
    }
  };

  const handleBulkCheckIn = () => {
    const uncheckedSelected = selectedStudents.filter(
      id => !attendanceMap.has(id)
    );
    if (uncheckedSelected.length > 0) {
      bulkCheckInMutation.mutate(uncheckedSelected);
      setSelectedStudents([]);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>Take Attendance - {classData.name}</DialogTitle>
          <div className="flex items-center gap-4 text-sm text-muted-foreground mt-2">
            <span className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              {new Date(classData.startTime).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
            <Badge variant="outline">
              {checkedInCount} / {totalStudents} Present
            </Badge>
          </div>
        </DialogHeader>

        <div className="space-y-4 flex-1 overflow-hidden flex flex-col">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search students..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
                data-testid="input-search-students"
              />
            </div>
            {selectedStudents.length > 0 && (
              <Button
                onClick={handleBulkCheckIn}
                disabled={bulkCheckInMutation.isPending}
                data-testid="button-bulk-checkin"
              >
                <UserCheck className="h-4 w-4 mr-2" />
                Check In Selected ({selectedStudents.length})
              </Button>
            )}
          </div>

          {isLoadingEnrollments || isLoadingAttendance ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-16 bg-muted rounded-lg animate-pulse" />
              ))}
            </div>
          ) : filteredStudents.length > 0 ? (
            <div className="flex-1 overflow-y-auto space-y-2 pr-2">
              {filteredStudents.map((enrollment: any) => (
                <div
                  key={enrollment.id}
                  className={`flex items-center justify-between p-3 border rounded-lg ${
                    enrollment.isCheckedIn
                      ? "bg-green-50 border-green-200 dark:bg-green-950 dark:border-green-800"
                      : "bg-background"
                  }`}
                  data-testid={`student-enrollment-${enrollment.studentId}`}
                >
                  <div className="flex items-center gap-3 flex-1">
                    {!enrollment.isCheckedIn && (
                      <Checkbox
                        checked={selectedStudents.includes(enrollment.studentId)}
                        onCheckedChange={(checked) =>
                          handleSelectStudent(enrollment.studentId, checked as boolean)
                        }
                        data-testid={`checkbox-student-${enrollment.studentId}`}
                      />
                    )}
                    <div className="flex-1">
                      <div className="font-medium" data-testid={`name-${enrollment.studentId}`}>
                        {enrollment.student?.firstName} {enrollment.student?.lastName}
                      </div>
                      {enrollment.isCheckedIn && (
                        <div className="text-xs text-muted-foreground">
                          Checked in at{" "}
                          {new Date(enrollment.checkInTime).toLocaleTimeString()}
                        </div>
                      )}
                    </div>
                  </div>

                  {enrollment.isCheckedIn ? (
                    <Badge variant="default" className="bg-green-600">
                      <UserCheck className="h-3 w-3 mr-1" />
                      Present
                    </Badge>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => checkInMutation.mutate(enrollment.studentId)}
                      disabled={checkInMutation.isPending}
                      data-testid={`button-checkin-${enrollment.studentId}`}
                    >
                      Check In
                    </Button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              {searchQuery ? "No students found matching your search" : "No students enrolled in this class"}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
