import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from "recharts";
import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Home } from "lucide-react";

type Program = {
  id: string;
  name: string;
  color: string;
};

type BeltDistribution = {
  rankId: string;
  rankName: string;
  rankColor: string;
  count: number;
};

export default function StudentProgress() {
  const [selectedProgramId, setSelectedProgramId] = useState<string>("all");
  const [, navigate] = useLocation();

  const { data: programs, isLoading: isLoadingPrograms } = useQuery<Program[]>({
    queryKey: ["/api/programs"],
  });

  const { data: beltDistribution, isLoading: isLoadingDistribution } = useQuery<BeltDistribution[]>({
    queryKey: ["/api/ranks/belt-distribution", selectedProgramId !== "all" ? selectedProgramId : null],
    queryFn: async () => {
      const url = selectedProgramId !== "all" 
        ? `/api/ranks/belt-distribution?programId=${selectedProgramId}`
        : "/api/ranks/belt-distribution";
      const response = await fetch(url, { credentials: "include" });
      if (!response.ok) throw new Error("Failed to fetch belt distribution");
      return response.json();
    },
    enabled: true,
  });

  const totalStudents = beltDistribution?.reduce((sum, belt) => sum + belt.count, 0) || 0;

  return (
    <div className="container mx-auto p-6 space-y-6" data-testid="page-student-progress">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-page-title">Student Progress Tracking</h1>
          <p className="text-muted-foreground">Visual charts showing belt distribution and student progress</p>
        </div>
        <Button
          variant="outline"
          onClick={() => navigate("/")}
          data-testid="button-home"
        >
          <Home className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle data-testid="text-filter-title">Program Filter</CardTitle>
              <CardDescription>Select a program to view belt distribution</CardDescription>
            </div>
            <Select value={selectedProgramId} onValueChange={setSelectedProgramId}>
              <SelectTrigger className="w-64" data-testid="select-program-filter">
                <SelectValue placeholder="Select program" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Programs</SelectItem>
                {programs?.map((program) => (
                  <SelectItem key={program.id} value={program.id} data-testid={`option-program-${program.id}`}>
                    {program.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle data-testid="text-chart-title-bar">Belt Distribution - Bar Chart</CardTitle>
            <CardDescription>Number of students per belt rank</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingDistribution ? (
              <Skeleton className="h-[300px] w-full" />
            ) : beltDistribution && beltDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={beltDistribution}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="rankName" 
                    angle={-45}
                    textAnchor="end"
                    height={100}
                  />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                    {beltDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.rankColor} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No data available
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle data-testid="text-chart-title-pie">Belt Distribution - Pie Chart</CardTitle>
            <CardDescription>Percentage breakdown by belt rank</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingDistribution ? (
              <Skeleton className="h-[300px] w-full" />
            ) : beltDistribution && beltDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={beltDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={(entry) => `${entry.rankName}: ${entry.count}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {beltDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.rankColor} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No data available
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle data-testid="text-summary-title">Summary Statistics</CardTitle>
          <CardDescription>Overview of student belt rankings</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoadingDistribution ? (
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex justify-between items-center p-4 bg-muted rounded-lg">
                <span className="font-semibold">Total Students</span>
                <span className="text-2xl font-bold" data-testid="text-total-students">{totalStudents}</span>
              </div>
              
              <div className="space-y-2">
                <h3 className="font-semibold mb-3">Belt Breakdown</h3>
                {beltDistribution?.map((belt) => (
                  <div key={belt.rankId} className="flex items-center justify-between p-3 border rounded-lg" data-testid={`card-belt-${belt.rankId}`}>
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-6 h-6 rounded-full border-2" 
                        style={{ backgroundColor: belt.rankColor }}
                        data-testid={`color-belt-${belt.rankId}`}
                      />
                      <span className="font-medium" data-testid={`text-belt-name-${belt.rankId}`}>{belt.rankName}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-2xl font-bold" data-testid={`text-belt-count-${belt.rankId}`}>{belt.count}</span>
                      <span className="text-sm text-muted-foreground">
                        ({totalStudents > 0 ? Math.round((belt.count / totalStudents) * 100) : 0}%)
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
