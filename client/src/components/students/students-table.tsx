import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { MoreVertical, Eye, Award, Edit, Calendar } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import PromoteStudentDialog from "./promote-student-dialog";
import StudentForm from "./student-form";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface StudentsTableProps {
  students: any[];
}

export default function StudentsTable({ students }: StudentsTableProps) {
  const [promoteDialogOpen, setPromoteDialogOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<any>(null);
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [attendanceDialogOpen, setAttendanceDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
        return 'default';
      case 'inactive':
        return 'secondary';
      case 'expired':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  const handlePromoteClick = (student: any) => {
    setSelectedStudent(student);
    setPromoteDialogOpen(true);
  };

  const handleViewDetails = (student: any) => {
    setSelectedStudent(student);
    setDetailsDialogOpen(true);
  };

  const handleEditStudent = (student: any) => {
    setSelectedStudent(student);
    setEditDialogOpen(true);
  };

  const handleViewAttendance = (student: any) => {
    setSelectedStudent(student);
    setAttendanceDialogOpen(true);
  };

  const { data: attendanceRecords } = useQuery({
    queryKey: [`/api/students/${selectedStudent?.id}/attendance`],
    enabled: attendanceDialogOpen && !!selectedStudent,
  });

  const updateStudentMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      return apiRequest('PATCH', `/api/students/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/students'] });
      setEditDialogOpen(false);
      toast({
        title: "Success",
        description: "Student updated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update student",
        variant: "destructive",
      });
    },
  });

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-muted/50 border-b border-border">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Student
            </th>
            <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Contact
            </th>
            <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Belt/Rank
            </th>
            <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Age
            </th>
            <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Status
            </th>
            <th className="px-6 py-3 text-right text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-card divide-y divide-border">
          {students.map((student) => {
            const age = student.dateOfBirth ? 
              new Date().getFullYear() - new Date(student.dateOfBirth).getFullYear() : null;
            
            return (
              <tr 
                key={student.id} 
                className="table-row cursor-pointer"
                data-testid={`student-row-${student.id}`}
              >
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold">
                      {student.firstName[0]}{student.lastName[0]}
                    </div>
                    <div>
                      <div className="font-medium text-foreground">
                        {student.firstName} {student.lastName}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Joined {formatDate(student.createdAt)}
                      </div>
                    </div>
                  </div>
                </td>
                
                <td className="px-6 py-4">
                  <div className="text-sm">
                    {student.email && (
                      <div className="text-foreground">{student.email}</div>
                    )}
                    {student.phone && (
                      <div className="text-muted-foreground">{student.phone}</div>
                    )}
                    {!student.email && !student.phone && (
                      <span className="text-muted-foreground">No contact info</span>
                    )}
                  </div>
                </td>
                
                <td className="px-6 py-4">
                  {student.currentRank ? (
                    <div className="flex items-center gap-2" data-testid={`belt-${student.id}`}>
                      <div 
                        className="w-6 h-6 rounded-full border-2 border-border shadow-sm" 
                        style={{ backgroundColor: student.currentRank.color }}
                        data-testid={`belt-color-${student.id}`}
                      />
                      <div>
                        <div className="text-sm font-medium text-foreground">
                          {student.currentRank.name}
                        </div>
                        {student.program && (
                          <div className="text-xs text-muted-foreground">
                            {student.program.name}
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <span className="text-sm text-muted-foreground">Unranked</span>
                  )}
                </td>
                
                <td className="px-6 py-4">
                  <span className="text-sm text-foreground">
                    {age ? `${age} years` : 'N/A'}
                  </span>
                  {age && age < 18 && (
                    <div className="text-xs text-muted-foreground">Minor</div>
                  )}
                </td>
                
                <td className="px-6 py-4">
                  <Badge variant={getStatusColor(student.status || 'active')}>
                    {student.status || 'Active'}
                  </Badge>
                </td>
                
                <td className="px-6 py-4 text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        data-testid={`button-actions-${student.id}`}
                      >
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem 
                        onClick={() => handleViewDetails(student)}
                        data-testid={`button-view-${student.id}`}
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        View Details
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => handlePromoteClick(student)}
                        data-testid={`button-promote-${student.id}`}
                      >
                        <Award className="w-4 h-4 mr-2" />
                        Promote/Assign Belt
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => handleEditStudent(student)}
                        data-testid={`button-edit-${student.id}`}
                      >
                        <Edit className="w-4 h-4 mr-2" />
                        Edit Student
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => handleViewAttendance(student)}
                        data-testid={`button-attendance-${student.id}`}
                      >
                        <Calendar className="w-4 h-4 mr-2" />
                        View Attendance
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      
      {selectedStudent && (
        <>
          <PromoteStudentDialog
            student={selectedStudent}
            open={promoteDialogOpen}
            onOpenChange={setPromoteDialogOpen}
          />

          {/* View Details Dialog */}
          <Dialog open={detailsDialogOpen} onOpenChange={setDetailsDialogOpen}>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Student Details</DialogTitle>
              </DialogHeader>
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-2xl">
                    {selectedStudent.firstName[0]}{selectedStudent.lastName[0]}
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold">{selectedStudent.firstName} {selectedStudent.lastName}</h3>
                    <Badge variant={getStatusColor(selectedStudent.status || 'active')}>
                      {selectedStudent.status || 'Active'}
                    </Badge>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Email</Label>
                    <p className="text-sm">{selectedStudent.email || 'N/A'}</p>
                  </div>
                  <div>
                    <Label>Phone</Label>
                    <p className="text-sm">{selectedStudent.phone || 'N/A'}</p>
                  </div>
                  <div>
                    <Label>Date of Birth</Label>
                    <p className="text-sm">{formatDate(selectedStudent.dateOfBirth)}</p>
                  </div>
                  <div>
                    <Label>PIN</Label>
                    <p className="text-sm">{selectedStudent.pin || 'N/A'}</p>
                  </div>
                  <div>
                    <Label>Emergency Contact</Label>
                    <p className="text-sm">{selectedStudent.emergencyContact || 'N/A'}</p>
                  </div>
                  <div>
                    <Label>Joined Date</Label>
                    <p className="text-sm">{formatDate(selectedStudent.createdAt)}</p>
                  </div>
                </div>

                {selectedStudent.currentRank && (
                  <div>
                    <Label>Current Rank</Label>
                    <div className="flex items-center gap-2 mt-2">
                      <div 
                        className="w-8 h-8 rounded-full border-2 border-border" 
                        style={{ backgroundColor: selectedStudent.currentRank.color }}
                      />
                      <div>
                        <p className="font-medium">{selectedStudent.currentRank.name}</p>
                        {selectedStudent.program && (
                          <p className="text-sm text-muted-foreground">{selectedStudent.program.name}</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {selectedStudent.guardianFirstName && (
                  <div className="border-t pt-4">
                    <Label>Guardian Information</Label>
                    <div className="grid grid-cols-2 gap-4 mt-2">
                      <div>
                        <p className="text-sm font-medium">Name</p>
                        <p className="text-sm">{selectedStudent.guardianFirstName} {selectedStudent.guardianLastName}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium">Email</p>
                        <p className="text-sm">{selectedStudent.guardianEmail || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium">Phone</p>
                        <p className="text-sm">{selectedStudent.guardianPhone || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium">Relation</p>
                        <p className="text-sm">{selectedStudent.guardianRelation || 'N/A'}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>

          {/* Edit Student Dialog */}
          <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Edit Student</DialogTitle>
              </DialogHeader>
              <StudentForm
                initialData={selectedStudent}
                onSubmit={(data) => updateStudentMutation.mutate({ id: selectedStudent.id, data })}
                loading={updateStudentMutation.isPending}
              />
            </DialogContent>
          </Dialog>

          {/* Attendance History Dialog */}
          <Dialog open={attendanceDialogOpen} onOpenChange={setAttendanceDialogOpen}>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Attendance History - {selectedStudent.firstName} {selectedStudent.lastName}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                {attendanceRecords && attendanceRecords.length > 0 ? (
                  <div className="space-y-2">
                    {attendanceRecords.map((record: any) => (
                      <div 
                        key={record.id} 
                        className="flex items-center justify-between p-3 border rounded-lg"
                      >
                        <div>
                          <p className="font-medium">{record.className}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(record.checkInAt).toLocaleDateString()} at {new Date(record.checkInAt).toLocaleTimeString()}
                          </p>
                        </div>
                        <Badge variant="default">Present</Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Calendar className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                    <p>No attendance records found</p>
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>
        </>
      )}
    </div>
  );
}
