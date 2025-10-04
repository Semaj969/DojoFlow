import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import Sidebar from "@/components/layout/sidebar";
import TopBar from "@/components/layout/topbar";
import { Plus, Layers, Trophy, Users } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

export default function Programs() {
  const [isProgramDialogOpen, setIsProgramDialogOpen] = useState(false);
  const [isRankDialogOpen, setIsRankDialogOpen] = useState(false);
  const [isEditProgramDialogOpen, setIsEditProgramDialogOpen] = useState(false);
  const [isEnrollmentDialogOpen, setIsEnrollmentDialogOpen] = useState(false);
  const [selectedProgram, setSelectedProgram] = useState<any>(null);
  const [programData, setProgramData] = useState({
    name: "",
    description: "",
    ageMin: "",
    ageMax: "",
    color: "#8B5CF6",
  });
  const [editProgramData, setEditProgramData] = useState({
    name: "",
    description: "",
    ageMin: "",
    ageMax: "",
    color: "#8B5CF6",
  });
  const [rankData, setRankData] = useState({
    programId: "",
    name: "",
    color: "#FFFFFF",
    order: "",
    timeRequirement: "",
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: programs, isLoading: isLoadingPrograms } = useQuery({
    queryKey: ['/api/programs'],
  });

  const { data: ranks, isLoading: isLoadingRanks } = useQuery({
    queryKey: ['/api/ranks'],
  });

  const addProgramMutation = useMutation({
    mutationFn: async (programData: any) => {
      return apiRequest('POST', '/api/programs', {
        ...programData,
        ageMin: programData.ageMin ? parseInt(programData.ageMin) : null,
        ageMax: programData.ageMax ? parseInt(programData.ageMax) : null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/programs'] });
      setIsProgramDialogOpen(false);
      setProgramData({ name: "", description: "", ageMin: "", ageMax: "", color: "#8B5CF6" });
      toast({
        title: "Success",
        description: "Program created successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create program",
        variant: "destructive",
      });
    },
  });

  const addRankMutation = useMutation({
    mutationFn: async (rankData: any) => {
      return apiRequest('POST', '/api/ranks', {
        ...rankData,
        order: parseInt(rankData.order),
        timeRequirement: rankData.timeRequirement ? parseInt(rankData.timeRequirement) : null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/ranks'] });
      setIsRankDialogOpen(false);
      setRankData({ programId: "", name: "", color: "#FFFFFF", order: "", timeRequirement: "" });
      toast({
        title: "Success",
        description: "Rank created successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create rank",
        variant: "destructive",
      });
    },
  });

  const updateProgramMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      return apiRequest('PATCH', `/api/programs/${id}`, {
        ...data,
        ageMin: data.ageMin ? parseInt(data.ageMin) : null,
        ageMax: data.ageMax ? parseInt(data.ageMax) : null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/programs'] });
      setIsEditProgramDialogOpen(false);
      toast({
        title: "Success",
        description: "Program updated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update program",
        variant: "destructive",
      });
    },
  });

  const handleAddProgram = (e: React.FormEvent) => {
    e.preventDefault();
    if (!programData.name) {
      toast({
        title: "Error",
        description: "Program name is required",
        variant: "destructive",
      });
      return;
    }
    addProgramMutation.mutate(programData);
  };

  const handleAddRank = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rankData.name || !rankData.programId || !rankData.order) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }
    addRankMutation.mutate(rankData);
  };

  const handleEditProgram = (program: any) => {
    setSelectedProgram(program);
    setEditProgramData({
      name: program.name,
      description: program.description || "",
      ageMin: program.ageMin?.toString() || "",
      ageMax: program.ageMax?.toString() || "",
      color: program.color || "#8B5CF6",
    });
    setIsEditProgramDialogOpen(true);
  };

  const handleUpdateProgram = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editProgramData.name) {
      toast({
        title: "Error",
        description: "Program name is required",
        variant: "destructive",
      });
      return;
    }
    updateProgramMutation.mutate({ id: selectedProgram.id, data: editProgramData });
  };

  const handleManageEnrollments = (program: any) => {
    setSelectedProgram(program);
    setIsEnrollmentDialogOpen(true);
  };

  // Group ranks by program
  const ranksByProgram = ranks?.reduce((acc: any, rank: any) => {
    if (!acc[rank.programId]) {
      acc[rank.programId] = [];
    }
    acc[rank.programId].push(rank);
    return acc;
  }, {}) || {};

  // Sort ranks by order within each program
  Object.keys(ranksByProgram).forEach(programId => {
    ranksByProgram[programId].sort((a: any, b: any) => a.order - b.order);
  });

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto">
        <TopBar 
          title="Programs & Ranks" 
          subtitle="Manage martial arts programs and ranking systems"
        />
        
        <div className="p-6 space-y-8">
          {/* Programs Section */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">Programs</h2>
              <Dialog open={isProgramDialogOpen} onOpenChange={setIsProgramDialogOpen}>
                <DialogTrigger asChild>
                  <Button data-testid="button-add-program">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Program
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create New Program</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleAddProgram} className="space-y-4">
                    <div>
                      <Label htmlFor="name">Program Name *</Label>
                      <Input
                        id="name"
                        value={programData.name}
                        onChange={(e) => setProgramData({ ...programData, name: e.target.value })}
                        placeholder="e.g., BJJ Adults"
                        required
                        data-testid="input-program-name"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        value={programData.description}
                        onChange={(e) => setProgramData({ ...programData, description: e.target.value })}
                        placeholder="Program description..."
                        data-testid="input-program-description"
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="ageMin">Minimum Age</Label>
                        <Input
                          id="ageMin"
                          type="number"
                          min="0"
                          value={programData.ageMin}
                          onChange={(e) => setProgramData({ ...programData, ageMin: e.target.value })}
                          placeholder="e.g., 18"
                          data-testid="input-age-min"
                        />
                      </div>
                      <div>
                        <Label htmlFor="ageMax">Maximum Age</Label>
                        <Input
                          id="ageMax"
                          type="number"
                          min="0"
                          value={programData.ageMax}
                          onChange={(e) => setProgramData({ ...programData, ageMax: e.target.value })}
                          placeholder="e.g., 65"
                          data-testid="input-age-max"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <Label htmlFor="color">Program Color</Label>
                      <div className="flex items-center gap-2">
                        <Input
                          id="color"
                          type="color"
                          value={programData.color}
                          onChange={(e) => setProgramData({ ...programData, color: e.target.value })}
                          className="w-20 h-10"
                          data-testid="input-program-color"
                        />
                        <span className="text-sm text-muted-foreground">Used for visual identification</span>
                      </div>
                    </div>
                    
                    <div className="flex justify-end gap-2 pt-4">
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={() => setIsProgramDialogOpen(false)}
                      >
                        Cancel
                      </Button>
                      <Button 
                        type="submit" 
                        disabled={addProgramMutation.isPending}
                        data-testid="button-save-program"
                      >
                        {addProgramMutation.isPending ? 'Creating...' : 'Create Program'}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            {isLoadingPrograms ? (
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
            ) : programs && programs.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {programs.map((program: any) => (
                  <Card 
                    key={program.id} 
                    className="hover:shadow-lg transition-shadow cursor-pointer"
                    onClick={() => setSelectedProgram(program.id)}
                    data-testid={`program-card-${program.id}`}
                  >
                    <CardHeader>
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-12 h-12 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: program.color + '20', color: program.color }}
                        >
                          <Layers className="w-6 h-6" />
                        </div>
                        <div>
                          <CardTitle className="text-lg">{program.name}</CardTitle>
                          <Badge variant="outline">
                            {program.ageMin && program.ageMax 
                              ? `Ages ${program.ageMin}-${program.ageMax}`
                              : program.ageMin 
                                ? `Ages ${program.ageMin}+`
                                : 'All Ages'}
                          </Badge>
                        </div>
                      </div>
                    </CardHeader>
                    
                    <CardContent>
                      {program.description && (
                        <p className="text-sm text-muted-foreground mb-4">{program.description}</p>
                      )}
                      
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Ranks:</span>
                          <span className="font-medium">
                            {ranksByProgram[program.id]?.length || 0}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Students:</span>
                          <span className="font-medium" data-testid={`student-count-${program.id}`}>
                            {program.studentCount || 0}
                          </span>
                        </div>
                      </div>
                      
                      <div className="flex gap-2 mt-4">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="flex-1"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEditProgram(program);
                          }}
                          data-testid={`button-edit-${program.id}`}
                        >
                          Edit
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleManageEnrollments(program);
                          }}
                          data-testid={`button-manage-students-${program.id}`}
                        >
                          <Users className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="p-12 text-center">
                  <Layers className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-medium mb-2">No programs created</h3>
                  <p className="text-muted-foreground mb-4">
                    Create your first martial arts program to get started.
                  </p>
                  <Button onClick={() => setIsProgramDialogOpen(true)} data-testid="button-create-first-program">
                    <Plus className="h-4 w-4 mr-2" />
                    Create First Program
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Ranks Section */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">Ranks</h2>
              <Dialog open={isRankDialogOpen} onOpenChange={setIsRankDialogOpen}>
                <DialogTrigger asChild>
                  <Button 
                    disabled={!programs || programs.length === 0}
                    data-testid="button-add-rank"
                  >
                    <Trophy className="h-4 w-4 mr-2" />
                    Add Rank
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create New Rank</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleAddRank} className="space-y-4">
                    <div>
                      <Label htmlFor="programId">Program *</Label>
                      <select 
                        className="w-full px-3 py-2 border border-input rounded-md bg-background"
                        value={rankData.programId}
                        onChange={(e) => setRankData({ ...rankData, programId: e.target.value })}
                        required
                        data-testid="select-rank-program"
                      >
                        <option value="">Select a program</option>
                        {programs?.map((program: any) => (
                          <option key={program.id} value={program.id}>
                            {program.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    
                    <div>
                      <Label htmlFor="rankName">Rank Name *</Label>
                      <Input
                        id="rankName"
                        value={rankData.name}
                        onChange={(e) => setRankData({ ...rankData, name: e.target.value })}
                        placeholder="e.g., White Belt, Blue Belt"
                        required
                        data-testid="input-rank-name"
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="rankColor">Rank Color *</Label>
                        <Input
                          id="rankColor"
                          type="color"
                          value={rankData.color}
                          onChange={(e) => setRankData({ ...rankData, color: e.target.value })}
                          className="w-full h-10"
                          data-testid="input-rank-color"
                        />
                      </div>
                      <div>
                        <Label htmlFor="order">Order *</Label>
                        <Input
                          id="order"
                          type="number"
                          min="1"
                          value={rankData.order}
                          onChange={(e) => setRankData({ ...rankData, order: e.target.value })}
                          placeholder="e.g., 1 for first rank"
                          required
                          data-testid="input-rank-order"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <Label htmlFor="timeRequirement">Time Requirement (months)</Label>
                      <Input
                        id="timeRequirement"
                        type="number"
                        min="0"
                        value={rankData.timeRequirement}
                        onChange={(e) => setRankData({ ...rankData, timeRequirement: e.target.value })}
                        placeholder="e.g., 6"
                        data-testid="input-time-requirement"
                      />
                    </div>
                    
                    <div className="flex justify-end gap-2 pt-4">
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={() => setIsRankDialogOpen(false)}
                      >
                        Cancel
                      </Button>
                      <Button 
                        type="submit" 
                        disabled={addRankMutation.isPending}
                        data-testid="button-save-rank"
                      >
                        {addRankMutation.isPending ? 'Creating...' : 'Create Rank'}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            {programs && programs.map((program: any) => {
              const programRanks = ranksByProgram[program.id] || [];
              
              return (
                <Card key={program.id} className="mb-6" data-testid={`program-ranks-${program.id}`}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-3">
                      <div 
                        className="w-8 h-8 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: program.color + '20', color: program.color }}
                      >
                        <Layers className="w-4 h-4" />
                      </div>
                      {program.name} Ranks
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {programRanks.length > 0 ? (
                      <div className="flex flex-wrap gap-3">
                        {programRanks.map((rank: any) => (
                          <div 
                            key={rank.id}
                            className="flex items-center gap-2 px-3 py-2 rounded-lg border"
                            data-testid={`rank-${rank.id}`}
                          >
                            <div 
                              className="w-6 h-6 rounded-full border-2 border-gray-300"
                              style={{ backgroundColor: rank.color }}
                            ></div>
                            <span className="font-medium">{rank.name}</span>
                            {rank.timeRequirement && (
                              <span className="text-xs text-muted-foreground">
                                ({rank.timeRequirement}mo)
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted-foreground text-center py-4">
                        No ranks created for this program yet.
                      </p>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Edit Program Dialog */}
        <Dialog open={isEditProgramDialogOpen} onOpenChange={setIsEditProgramDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Program</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleUpdateProgram} className="space-y-4">
              <div>
                <Label htmlFor="editName">Program Name *</Label>
                <Input
                  id="editName"
                  value={editProgramData.name}
                  onChange={(e) => setEditProgramData({ ...editProgramData, name: e.target.value })}
                  placeholder="e.g., BJJ Adults"
                  required
                  data-testid="input-edit-program-name"
                />
              </div>
              
              <div>
                <Label htmlFor="editDescription">Description</Label>
                <Textarea
                  id="editDescription"
                  value={editProgramData.description}
                  onChange={(e) => setEditProgramData({ ...editProgramData, description: e.target.value })}
                  placeholder="Program description..."
                  data-testid="input-edit-program-description"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="editAgeMin">Minimum Age</Label>
                  <Input
                    id="editAgeMin"
                    type="number"
                    min="0"
                    value={editProgramData.ageMin}
                    onChange={(e) => setEditProgramData({ ...editProgramData, ageMin: e.target.value })}
                    placeholder="e.g., 18"
                    data-testid="input-edit-age-min"
                  />
                </div>
                <div>
                  <Label htmlFor="editAgeMax">Maximum Age</Label>
                  <Input
                    id="editAgeMax"
                    type="number"
                    min="0"
                    value={editProgramData.ageMax}
                    onChange={(e) => setEditProgramData({ ...editProgramData, ageMax: e.target.value })}
                    placeholder="e.g., 65"
                    data-testid="input-edit-age-max"
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="editColor">Program Color</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="editColor"
                    type="color"
                    value={editProgramData.color}
                    onChange={(e) => setEditProgramData({ ...editProgramData, color: e.target.value })}
                    className="w-20 h-10"
                    data-testid="input-edit-program-color"
                  />
                  <span className="text-sm text-muted-foreground">Used for visual identification</span>
                </div>
              </div>
              
              <div className="flex justify-end gap-2 pt-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setIsEditProgramDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={updateProgramMutation.isPending}
                  data-testid="button-update-program"
                >
                  {updateProgramMutation.isPending ? 'Updating...' : 'Update Program'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Enrollment Management Dialog */}
        <Dialog open={isEnrollmentDialogOpen} onOpenChange={setIsEnrollmentDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                Manage Students - {selectedProgram?.name}
              </DialogTitle>
            </DialogHeader>
            <div className="text-sm text-muted-foreground mb-4">
              <p>To add students to programs:</p>
              <ol className="list-decimal list-inside mt-2 space-y-1">
                <li>Go to <strong>Students</strong> page</li>
                <li>Click on a student's actions menu (three dots)</li>
                <li>Select <strong>"Promote/Assign Belt"</strong></li>
                <li>Choose a rank from this program to enroll the student</li>
              </ol>
            </div>
            <div className="mt-4">
              <Button onClick={() => setIsEnrollmentDialogOpen(false)}>
                Got it
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}
