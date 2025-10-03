import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Award } from "lucide-react";

type Program = {
  id: string;
  name: string;
  color: string;
};

type Rank = {
  id: string;
  name: string;
  color: string;
  order: number;
  programId: string;
};

type Student = {
  id: string;
  firstName: string;
  lastName: string;
  programId?: string;
  currentRank?: {
    id: string;
    name: string;
    color: string;
  };
};

interface PromoteStudentDialogProps {
  student: Student;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function PromoteStudentDialog({ student, open, onOpenChange }: PromoteStudentDialogProps) {
  const [selectedProgramId, setSelectedProgramId] = useState<string>(student.programId || "");
  const [selectedRankId, setSelectedRankId] = useState<string>("");
  const [notes, setNotes] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: programs } = useQuery<Program[]>({
    queryKey: ["/api/programs"],
    enabled: open,
  });

  const { data: ranks } = useQuery<Rank[]>({
    queryKey: ["/api/ranks", selectedProgramId],
    queryFn: async () => {
      const url = selectedProgramId 
        ? `/api/ranks?programId=${selectedProgramId}`
        : "/api/ranks";
      const response = await fetch(url, { credentials: "include" });
      if (!response.ok) throw new Error("Failed to fetch ranks");
      return response.json();
    },
    enabled: open && !!selectedProgramId,
  });

  const promoteMutation = useMutation({
    mutationFn: async (data: { rankId: string; notes?: string }) => {
      return apiRequest("POST", `/api/students/${student.id}/promote`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      queryClient.invalidateQueries({ queryKey: ["/api/ranks/belt-distribution"] });
      toast({
        title: "Success",
        description: `${student.firstName} ${student.lastName} has been promoted!`,
      });
      onOpenChange(false);
      setSelectedRankId("");
      setNotes("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to promote student",
        variant: "destructive",
      });
    },
  });

  const handlePromote = () => {
    if (!selectedRankId) {
      toast({
        title: "Error",
        description: "Please select a belt/rank",
        variant: "destructive",
      });
      return;
    }
    
    promoteMutation.mutate({ rankId: selectedRankId, notes });
  };

  const selectedRank = ranks?.find(r => r.id === selectedRankId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]" data-testid="dialog-promote-student">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Award className="h-5 w-5" />
            Promote {student.firstName} {student.lastName}
          </DialogTitle>
          <DialogDescription>
            Assign a new belt rank to this student
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {student.currentRank && (
            <div className="p-3 bg-muted rounded-lg">
              <Label className="text-xs text-muted-foreground">Current Rank</Label>
              <div className="flex items-center gap-2 mt-1">
                <div 
                  className="w-5 h-5 rounded-full border-2"
                  style={{ backgroundColor: student.currentRank.color }}
                />
                <span className="font-medium">{student.currentRank.name}</span>
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="program" data-testid="label-select-program">Select Program</Label>
            <Select value={selectedProgramId} onValueChange={setSelectedProgramId}>
              <SelectTrigger id="program" data-testid="select-program">
                <SelectValue placeholder="Choose a program" />
              </SelectTrigger>
              <SelectContent>
                {programs?.map((program) => (
                  <SelectItem key={program.id} value={program.id} data-testid={`option-program-${program.id}`}>
                    {program.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedProgramId && (
            <div className="space-y-2">
              <Label htmlFor="rank" data-testid="label-select-rank">New Belt/Rank</Label>
              <Select value={selectedRankId} onValueChange={setSelectedRankId}>
                <SelectTrigger id="rank" data-testid="select-rank">
                  <SelectValue placeholder="Choose a belt/rank" />
                </SelectTrigger>
                <SelectContent>
                  {ranks?.map((rank) => (
                    <SelectItem key={rank.id} value={rank.id} data-testid={`option-rank-${rank.id}`}>
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-4 h-4 rounded-full border"
                          style={{ backgroundColor: rank.color }}
                        />
                        <span>{rank.name}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {selectedRank && (
            <div className="p-4 bg-primary/10 border-2 border-primary rounded-lg">
              <Label className="text-xs text-muted-foreground">Promoting to</Label>
              <div className="flex items-center gap-3 mt-2">
                <div 
                  className="w-8 h-8 rounded-full border-2 shadow-sm"
                  style={{ backgroundColor: selectedRank.color }}
                />
                <span className="font-bold text-lg">{selectedRank.name}</span>
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="notes" data-testid="label-notes">Notes (Optional)</Label>
            <Textarea
              id="notes"
              placeholder="Add any notes about this promotion..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              data-testid="input-notes"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} data-testid="button-cancel">
            Cancel
          </Button>
          <Button 
            onClick={handlePromote} 
            disabled={!selectedRankId || promoteMutation.isPending}
            data-testid="button-promote"
          >
            {promoteMutation.isPending ? "Promoting..." : "Promote Student"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
