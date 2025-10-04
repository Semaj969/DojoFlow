import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import Sidebar from "@/components/layout/sidebar";
import TopBar from "@/components/layout/topbar";
import { Plus, CreditCard, Users, Check, UserPlus, X } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

export default function Memberships() {
  const [isAddPlanDialogOpen, setIsAddPlanDialogOpen] = useState(false);
  const [membersDialogPlan, setMembersDialogPlan] = useState<any>(null);
  const [assignDialogPlan, setAssignDialogPlan] = useState<any>(null);
  const [selectedStudent, setSelectedStudent] = useState("");
  
  const [planData, setPlanData] = useState({
    name: "",
    description: "",
    priceCents: "",
    interval: "month",
    classLimit: "",
  });
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: plans, isLoading } = useQuery({
    queryKey: ['/api/membership-plans'],
  });

  const { data: students } = useQuery({
    queryKey: ['/api/students'],
    enabled: !!assignDialogPlan,
  });

  const { data: planMembers, isLoading: isLoadingMembers } = useQuery({
    queryKey: ['/api/membership-plans', membersDialogPlan?.id, 'members'],
    enabled: !!membersDialogPlan,
  });

  const addPlanMutation = useMutation({
    mutationFn: async (planData: any) => {
      return apiRequest('POST', '/api/membership-plans', {
        ...planData,
        priceCents: parseInt(planData.priceCents) * 100,
        classLimit: planData.classLimit ? parseInt(planData.classLimit) : null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/membership-plans'] });
      setIsAddPlanDialogOpen(false);
      setPlanData({ name: "", description: "", priceCents: "", interval: "month", classLimit: "" });
      toast({
        title: "Success",
        description: "Membership plan created successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create membership plan",
        variant: "destructive",
      });
    },
  });

  const assignMemberMutation = useMutation({
    mutationFn: async ({ studentId, planId }: { studentId: string, planId: string }) => {
      const response = await fetch('/api/memberships', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ studentId, planId }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to assign student to plan');
      }
      
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/membership-plans'] });
      queryClient.invalidateQueries({ queryKey: ['/api/membership-plans', assignDialogPlan?.id, 'members'] });
      setAssignDialogPlan(null);
      setSelectedStudent("");
      toast({
        title: "Success",
        description: "Student assigned to plan successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleAddPlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!planData.name || !planData.priceCents) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }
    addPlanMutation.mutate(planData);
  };

  const handleAssignStudent = () => {
    if (!selectedStudent) {
      toast({
        title: "Error",
        description: "Please select a student",
        variant: "destructive",
      });
      return;
    }
    assignMemberMutation.mutate({ 
      studentId: selectedStudent, 
      planId: assignDialogPlan.id 
    });
  };

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto">
        <TopBar 
          title="Membership Plans" 
          subtitle="Manage subscription plans and pricing"
          action={
            <Dialog open={isAddPlanDialogOpen} onOpenChange={setIsAddPlanDialogOpen}>
              <DialogTrigger asChild>
                <Button data-testid="button-add-plan">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Plan
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Membership Plan</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleAddPlan} className="space-y-4">
                  <div>
                    <Label htmlFor="name">Plan Name *</Label>
                    <Input
                      id="name"
                      value={planData.name}
                      onChange={(e) => setPlanData({ ...planData, name: e.target.value })}
                      placeholder="e.g., Unlimited Monthly"
                      data-testid="input-plan-name"
                      required
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={planData.description}
                      onChange={(e) => setPlanData({ ...planData, description: e.target.value })}
                      placeholder="Brief description of the plan..."
                      data-testid="input-plan-description"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="price">Price ($) *</Label>
                      <Input
                        id="price"
                        type="number"
                        min="0"
                        step="0.01"
                        value={planData.priceCents}
                        onChange={(e) => setPlanData({ ...planData, priceCents: e.target.value })}
                        placeholder="149.00"
                        data-testid="input-plan-price"
                        required
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="interval">Billing Interval</Label>
                      <Select 
                        value={planData.interval} 
                        onValueChange={(value) => setPlanData({ ...planData, interval: value })}
                      >
                        <SelectTrigger data-testid="select-plan-interval">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="month">Monthly</SelectItem>
                          <SelectItem value="year">Yearly</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="classLimit">Class Limit (leave empty for unlimited)</Label>
                    <Input
                      id="classLimit"
                      type="number"
                      min="1"
                      value={planData.classLimit}
                      onChange={(e) => setPlanData({ ...planData, classLimit: e.target.value })}
                      placeholder="e.g., 8 for 2x per week"
                      data-testid="input-plan-class-limit"
                    />
                  </div>
                  
                  <div className="flex justify-end gap-2 pt-4">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setIsAddPlanDialogOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={addPlanMutation.isPending}
                      data-testid="button-save-plan"
                    >
                      {addPlanMutation.isPending ? 'Creating...' : 'Create Plan'}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          }
        />
        
        <div className="p-6 space-y-6">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                <Card key={i}>
                  <CardContent className="p-6">
                    <div className="animate-pulse space-y-4">
                      <div className="h-6 bg-muted rounded w-2/3"></div>
                      <div className="h-4 bg-muted rounded w-full"></div>
                      <div className="h-8 bg-muted rounded w-1/2"></div>
                      <div className="space-y-2">
                        <div className="h-4 bg-muted rounded w-full"></div>
                        <div className="h-4 bg-muted rounded w-3/4"></div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : plans && plans.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {plans.map((plan: any, index: number) => (
                <Card 
                  key={plan.id} 
                  className={`hover:shadow-lg transition-all ${
                    index === 1 ? 'border-2 border-primary scale-105 relative' : ''
                  }`}
                  data-testid={`plan-card-${plan.id}`}
                >
                  {index === 1 && (
                    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                      <Badge className="bg-primary text-primary-foreground px-3 py-1">
                        Most Popular
                      </Badge>
                    </div>
                  )}
                  
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">{plan.name}</CardTitle>
                        {plan.description && (
                          <p className="text-sm text-muted-foreground mt-1">{plan.description}</p>
                        )}
                      </div>
                      <Badge variant="outline">Active</Badge>
                    </div>
                  </CardHeader>
                  
                  <CardContent>
                    <div className="mb-6">
                      <div className="text-3xl font-bold">
                        ${(plan.priceCents / 100).toFixed(2)}
                        <span className="text-base font-normal text-muted-foreground">
                          /{plan.interval}
                        </span>
                      </div>
                    </div>
                    
                    <div className="space-y-2 mb-6">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Check className="h-4 w-4 text-accent" />
                        <span>
                          {plan.classLimit ? `${plan.classLimit} classes per ${plan.interval}` : 'Unlimited classes'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Check className="h-4 w-4 text-accent" />
                        <span>All programs included</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Check className="h-4 w-4 text-accent" />
                        <span>Cancel anytime</span>
                      </div>
                    </div>
                    
                    <div className="pt-4 border-t border-border">
                      <div className="text-sm text-muted-foreground">
                        <span className="font-semibold text-foreground">0</span> active members
                      </div>
                    </div>
                    
                    <div className="mt-4 flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => setAssignDialogPlan(plan)}
                        data-testid={`button-assign-${plan.id}`}
                      >
                        <UserPlus className="h-4 w-4 mr-1" />
                        Assign
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => setMembersDialogPlan(plan)}
                        data-testid={`button-members-${plan.id}`}
                      >
                        <Users className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                <CreditCard className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-medium mb-2">No membership plans</h3>
              <p className="text-muted-foreground mb-4">
                Create your first membership plan to start accepting subscriptions.
              </p>
              <Button onClick={() => setIsAddPlanDialogOpen(true)} data-testid="button-create-first-plan">
                <Plus className="h-4 w-4 mr-2" />
                Create First Plan
              </Button>
            </div>
          )}
        </div>
      </main>

      {/* Members Dialog */}
      <Dialog open={!!membersDialogPlan} onOpenChange={() => setMembersDialogPlan(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Plan Members - {membersDialogPlan?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {isLoadingMembers ? (
              <div className="space-y-2">
                {[1, 2, 3].map(i => (
                  <div key={i} className="animate-pulse h-16 bg-muted rounded"></div>
                ))}
              </div>
            ) : planMembers && planMembers.length > 0 ? (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {planMembers.map((membership: any) => (
                  <Card key={membership.id} data-testid={`member-${membership.studentId}`}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">
                            {membership.student?.firstName} {membership.student?.lastName}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {membership.student?.email}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Active until {new Date(membership.currentPeriodEnd).toLocaleDateString()}
                          </p>
                        </div>
                        <Badge variant="secondary">{membership.status}</Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Users className="h-12 w-12 mx-auto mb-3 text-muted-foreground" />
                <p className="text-muted-foreground">No members assigned to this plan yet</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Assign Student Dialog */}
      <Dialog open={!!assignDialogPlan} onOpenChange={() => { setAssignDialogPlan(null); setSelectedStudent(""); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Student to {assignDialogPlan?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="student">Select Student</Label>
              <Select value={selectedStudent} onValueChange={setSelectedStudent}>
                <SelectTrigger data-testid="select-student">
                  <SelectValue placeholder="Choose a student" />
                </SelectTrigger>
                <SelectContent>
                  {students?.map((student: any) => (
                    <SelectItem key={student.id} value={student.id}>
                      {student.firstName} {student.lastName} - {student.email}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="bg-muted p-4 rounded-lg space-y-2">
              <h4 className="font-medium">Plan Details</h4>
              <p className="text-sm text-muted-foreground">
                <strong>Price:</strong> ${(assignDialogPlan?.priceCents / 100).toFixed(2)}/{assignDialogPlan?.interval}
              </p>
              <p className="text-sm text-muted-foreground">
                <strong>Classes:</strong> {assignDialogPlan?.classLimit ? `${assignDialogPlan.classLimit} per ${assignDialogPlan.interval}` : 'Unlimited'}
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => { setAssignDialogPlan(null); setSelectedStudent(""); }}
              >
                Cancel
              </Button>
              <Button 
                onClick={handleAssignStudent}
                disabled={assignMemberMutation.isPending || !selectedStudent}
                data-testid="button-confirm-assign"
              >
                {assignMemberMutation.isPending ? 'Assigning...' : 'Assign Student'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
