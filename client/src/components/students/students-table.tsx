import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MoreVertical, Eye, Award } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import PromoteStudentDialog from "./promote-student-dialog";

interface StudentsTableProps {
  students: any[];
}

export default function StudentsTable({ students }: StudentsTableProps) {
  const [promoteDialogOpen, setPromoteDialogOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<any>(null);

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
                      <DropdownMenuItem data-testid={`button-view-${student.id}`}>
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
                      <DropdownMenuItem data-testid={`button-edit-${student.id}`}>
                        Edit Student
                      </DropdownMenuItem>
                      <DropdownMenuItem data-testid={`button-attendance-${student.id}`}>
                        View Attendance
                      </DropdownMenuItem>
                      <DropdownMenuItem data-testid={`button-membership-${student.id}`}>
                        Manage Membership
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
        <PromoteStudentDialog
          student={selectedStudent}
          open={promoteDialogOpen}
          onOpenChange={setPromoteDialogOpen}
        />
      )}
    </div>
  );
}
