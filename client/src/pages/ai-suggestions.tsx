import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import Sidebar from "@/components/layout/sidebar";
import TopBar from "@/components/layout/topbar";
import { apiRequest } from "@/lib/queryClient";
import { 
  Sparkles, 
  GraduationCap, 
  TrendingUp, 
  MessageSquare,
  Loader2,
  BookOpen,
  DollarSign,
  Upload,
  FileText
} from "lucide-react";

export default function AISuggestions() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("curriculum");
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  
  const [curriculumForm, setCurriculumForm] = useState({
    programName: "",
    ageGroup: "",
    skillLevel: "beginner",
    weeks: "4"
  });

  const [revenueForm, setRevenueForm] = useState({
    studentCount: "",
    avgMonthlyRevenue: "",
    location: ""
  });

  const [adviceQuery, setAdviceQuery] = useState("");

  const { data: programs } = useQuery({
    queryKey: ["/api/programs"],
  });

  const { data: stats } = useQuery({
    queryKey: ["/api/dashboard/stats"],
  });

  const curriculumMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest('POST', '/api/ai/curriculum', data);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Curriculum suggestions generated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to generate curriculum suggestions",
        variant: "destructive",
      });
    },
  });

  const revenueMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest('POST', '/api/ai/revenue', data);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Revenue suggestions generated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to generate revenue suggestions",
        variant: "destructive",
      });
    },
  });

  const adviceMutation = useMutation({
    mutationFn: async (query: string) => {
      const res = await apiRequest('POST', '/api/ai/advice', { query });
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Advice generated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to generate advice",
        variant: "destructive",
      });
    },
  });

  const uploadCurriculumMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      
      const res = await fetch('/api/ai/curriculum-upload', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });
      
      if (!res.ok) {
        throw new Error('Failed to upload curriculum');
      }
      
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Curriculum uploaded and processed successfully",
      });
      setUploadedFile(null);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to process curriculum file",
        variant: "destructive",
      });
    },
  });

  const handleCurriculumSubmit = () => {
    if (!curriculumForm.programName || !curriculumForm.ageGroup) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    curriculumMutation.mutate({
      programName: curriculumForm.programName,
      ageGroup: curriculumForm.ageGroup,
      skillLevel: curriculumForm.skillLevel,
      weeks: parseInt(curriculumForm.weeks),
    });
  };

  const handleRevenueSubmit = () => {
    revenueMutation.mutate({
      studentCount: parseInt(revenueForm.studentCount) || (stats as any)?.activeStudents || 0,
      programs: Array.isArray(programs) ? programs.map((p: any) => p.name) : [],
      avgMonthlyRevenue: parseFloat(revenueForm.avgMonthlyRevenue) || undefined,
      location: revenueForm.location || undefined,
    });
  };

  const handleAdviceSubmit = () => {
    if (!adviceQuery.trim()) {
      toast({
        title: "Error",
        description: "Please enter a question",
        variant: "destructive",
      });
      return;
    }
    adviceMutation.mutate(adviceQuery);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const validTypes = ['text/plain', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      if (!validTypes.includes(file.type) && !file.name.endsWith('.txt') && !file.name.endsWith('.pdf') && !file.name.endsWith('.doc') && !file.name.endsWith('.docx')) {
        toast({
          title: "Error",
          description: "Please upload a .txt, .pdf, .doc, or .docx file",
          variant: "destructive",
        });
        return;
      }
      setUploadedFile(file);
    }
  };

  const handleUploadSubmit = () => {
    if (!uploadedFile) {
      toast({
        title: "Error",
        description: "Please select a file to upload",
        variant: "destructive",
      });
      return;
    }
    uploadCurriculumMutation.mutate(uploadedFile);
  };

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopBar title="AI Suggestions" />
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold flex items-center gap-2">
                  <Sparkles className="h-8 w-8 text-purple-500" />
                  AI-Powered Suggestions
                </h1>
                <p className="text-muted-foreground mt-1">
                  Get intelligent curriculum and business recommendations powered by AI
                </p>
              </div>
            </div>

            <div className="flex gap-2 border-b">
              <Button
                variant={activeTab === "curriculum" ? "default" : "ghost"}
                onClick={() => setActiveTab("curriculum")}
                data-testid="tab-curriculum"
              >
                <GraduationCap className="h-4 w-4 mr-2" />
                Curriculum
              </Button>
              <Button
                variant={activeTab === "revenue" ? "default" : "ghost"}
                onClick={() => setActiveTab("revenue")}
                data-testid="tab-revenue"
              >
                <TrendingUp className="h-4 w-4 mr-2" />
                Revenue
              </Button>
              <Button
                variant={activeTab === "advice" ? "default" : "ghost"}
                onClick={() => setActiveTab("advice")}
                data-testid="tab-advice"
              >
                <MessageSquare className="h-4 w-4 mr-2" />
                Ask AI
              </Button>
            </div>

            {activeTab === "curriculum" && (
              <div className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <BookOpen className="h-5 w-5" />
                        Generate Curriculum
                      </CardTitle>
                      <CardDescription>
                        Create a structured training curriculum for your programs
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="programName">Program Name</Label>
                        <Input
                          id="programName"
                          placeholder="e.g., Brazilian Jiu-Jitsu, Karate"
                          value={curriculumForm.programName}
                          onChange={(e) => setCurriculumForm({ ...curriculumForm, programName: e.target.value })}
                          data-testid="input-program-name"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="ageGroup">Age Group</Label>
                        <Input
                          id="ageGroup"
                          placeholder="e.g., Kids 6-12, Adults 18+"
                          value={curriculumForm.ageGroup}
                          onChange={(e) => setCurriculumForm({ ...curriculumForm, ageGroup: e.target.value })}
                          data-testid="input-age-group"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="skillLevel">Skill Level</Label>
                        <Select
                          value={curriculumForm.skillLevel}
                          onValueChange={(value) => setCurriculumForm({ ...curriculumForm, skillLevel: value })}
                        >
                          <SelectTrigger data-testid="select-skill-level">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="beginner">Beginner</SelectItem>
                            <SelectItem value="intermediate">Intermediate</SelectItem>
                            <SelectItem value="advanced">Advanced</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="weeks">Number of Weeks</Label>
                        <Select
                          value={curriculumForm.weeks}
                          onValueChange={(value) => setCurriculumForm({ ...curriculumForm, weeks: value })}
                        >
                          <SelectTrigger data-testid="select-weeks">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="4">4 weeks</SelectItem>
                            <SelectItem value="8">8 weeks</SelectItem>
                            <SelectItem value="12">12 weeks</SelectItem>
                            <SelectItem value="16">16 weeks</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <Button
                        onClick={handleCurriculumSubmit}
                        disabled={curriculumMutation.isPending}
                        className="w-full"
                        data-testid="button-generate-curriculum"
                      >
                        {curriculumMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Generate Curriculum
                      </Button>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Upload className="h-5 w-5" />
                        Upload Custom Curriculum
                      </CardTitle>
                      <CardDescription>
                        Upload your existing curriculum for AI-powered cleanup and organization
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="curriculum-file">Curriculum File</Label>
                        <div className="flex items-center gap-2">
                          <Input
                            id="curriculum-file"
                            type="file"
                            accept=".txt,.pdf,.doc,.docx"
                            onChange={handleFileUpload}
                            data-testid="input-curriculum-file"
                            className="cursor-pointer"
                          />
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Supported formats: .txt, .pdf, .doc, .docx
                        </p>
                      </div>

                      {uploadedFile && (
                        <div className="flex items-center gap-2 p-3 border rounded-lg bg-muted/50">
                          <FileText className="h-5 w-5 text-muted-foreground" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{uploadedFile.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {(uploadedFile.size / 1024).toFixed(2)} KB
                            </p>
                          </div>
                        </div>
                      )}

                      <div className="bg-muted/50 p-3 rounded-lg space-y-2">
                        <p className="text-sm font-medium">AI will help you:</p>
                        <ul className="text-sm text-muted-foreground space-y-1">
                          <li>• Format and structure your curriculum</li>
                          <li>• Organize content by skill level</li>
                          <li>• Add detailed technique breakdowns</li>
                          <li>• Suggest improvements and fill gaps</li>
                        </ul>
                      </div>

                      <Button
                        onClick={handleUploadSubmit}
                        disabled={!uploadedFile || uploadCurriculumMutation.isPending}
                        className="w-full"
                        data-testid="button-upload-curriculum"
                      >
                        {uploadCurriculumMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Process with AI
                      </Button>
                    </CardContent>
                  </Card>
                </div>

                {curriculumMutation.data && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Curriculum Suggestions</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4" data-testid="curriculum-results">
                      <div>
                        <h3 className="font-semibold">{curriculumMutation.data.programName}</h3>
                        <p className="text-sm text-muted-foreground">{curriculumMutation.data.ageGroup}</p>
                      </div>
                      
                      <div className="space-y-4">
                        {curriculumMutation.data.curriculum?.map((week: any) => (
                          <div key={week.week} className="border rounded-lg p-3 space-y-2">
                            <h4 className="font-semibold">Week {week.week}: {week.focus}</h4>
                            
                            {week.techniques?.length > 0 && (
                              <div>
                                <p className="text-sm font-medium">Techniques:</p>
                                <ul className="text-sm text-muted-foreground list-disc list-inside">
                                  {week.techniques.map((tech: string, i: number) => (
                                    <li key={i}>{tech}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                            
                            {week.drills?.length > 0 && (
                              <div>
                                <p className="text-sm font-medium">Drills:</p>
                                <ul className="text-sm text-muted-foreground list-disc list-inside">
                                  {week.drills.map((drill: string, i: number) => (
                                    <li key={i}>{drill}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>

                      {curriculumMutation.data.assessmentCriteria?.length > 0 && (
                        <div>
                          <h4 className="font-semibold mb-2">Assessment Criteria:</h4>
                          <ul className="text-sm text-muted-foreground list-disc list-inside">
                            {curriculumMutation.data.assessmentCriteria.map((criteria: string, i: number) => (
                              <li key={i}>{criteria}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}

                {uploadCurriculumMutation.data && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Processed Curriculum</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4" data-testid="upload-curriculum-results">
                      <div className="prose prose-sm max-w-none">
                        <div className="whitespace-pre-wrap">{uploadCurriculumMutation.data.organizedContent}</div>
                      </div>
                      
                      {uploadCurriculumMutation.data.improvements && (
                        <div className="mt-4 p-4 bg-muted/50 rounded-lg">
                          <h4 className="font-semibold mb-2">AI Suggestions:</h4>
                          <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                            {uploadCurriculumMutation.data.improvements}
                          </p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}
              </div>
            )}

            {activeTab === "revenue" && (
              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <DollarSign className="h-5 w-5" />
                      Revenue Optimization
                    </CardTitle>
                    <CardDescription>
                      Get AI-powered strategies to increase your school's revenue
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="studentCount">Current Student Count</Label>
                      <Input
                        id="studentCount"
                        type="number"
                        placeholder={`Current: ${(stats as any)?.activeStudents || 0}`}
                        value={revenueForm.studentCount}
                        onChange={(e) => setRevenueForm({ ...revenueForm, studentCount: e.target.value })}
                        data-testid="input-student-count"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="avgRevenue">Avg Monthly Revenue (Optional)</Label>
                      <Input
                        id="avgRevenue"
                        type="number"
                        placeholder="e.g., 15000"
                        value={revenueForm.avgMonthlyRevenue}
                        onChange={(e) => setRevenueForm({ ...revenueForm, avgMonthlyRevenue: e.target.value })}
                        data-testid="input-avg-revenue"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="location">Location (Optional)</Label>
                      <Input
                        id="location"
                        placeholder="e.g., Los Angeles, CA"
                        value={revenueForm.location}
                        onChange={(e) => setRevenueForm({ ...revenueForm, location: e.target.value })}
                        data-testid="input-location"
                      />
                    </div>

                    <Button
                      onClick={handleRevenueSubmit}
                      disabled={revenueMutation.isPending}
                      className="w-full"
                      data-testid="button-generate-revenue"
                    >
                      {revenueMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Generate Suggestions
                    </Button>
                  </CardContent>
                </Card>

                {revenueMutation.data && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Revenue Strategies</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4" data-testid="revenue-results">
                      {revenueMutation.data.map((suggestion: any, index: number) => (
                        <div key={index} className="border rounded-lg p-4 space-y-2">
                          <h4 className="font-semibold text-lg">{suggestion.strategy}</h4>
                          <p className="text-sm text-muted-foreground">{suggestion.description}</p>
                          
                          <div className="grid grid-cols-2 gap-2 text-sm">
                            <div>
                              <span className="font-medium">Impact:</span> {suggestion.estimatedImpact}
                            </div>
                            <div>
                              <span className="font-medium">Timeframe:</span> {suggestion.timeframe}
                            </div>
                            <div>
                              <span className="font-medium">Difficulty:</span> {suggestion.difficulty}
                            </div>
                          </div>

                          {suggestion.implementation?.length > 0 && (
                            <div>
                              <p className="text-sm font-medium mb-1">Implementation Steps:</p>
                              <ol className="text-sm text-muted-foreground list-decimal list-inside">
                                {suggestion.implementation.map((step: string, i: number) => (
                                  <li key={i}>{step}</li>
                                ))}
                              </ol>
                            </div>
                          )}
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                )}
              </div>
            )}

            {activeTab === "advice" && (
              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MessageSquare className="h-5 w-5" />
                      Ask AI for Advice
                    </CardTitle>
                    <CardDescription>
                      Get personalized recommendations for your martial arts school
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="question">Your Question</Label>
                      <Textarea
                        id="question"
                        placeholder="e.g., How can I improve student retention? What are the best ways to promote belt testing events?"
                        value={adviceQuery}
                        onChange={(e) => setAdviceQuery(e.target.value)}
                        rows={6}
                        data-testid="input-advice-query"
                      />
                    </div>

                    <Button
                      onClick={handleAdviceSubmit}
                      disabled={adviceMutation.isPending}
                      className="w-full"
                      data-testid="button-get-advice"
                    >
                      {adviceMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Get AI Advice
                    </Button>
                  </CardContent>
                </Card>

                {adviceMutation.data && (
                  <Card>
                    <CardHeader>
                      <CardTitle>AI Advice</CardTitle>
                    </CardHeader>
                    <CardContent data-testid="advice-results">
                      <div className="prose prose-sm max-w-none">
                        <p className="whitespace-pre-wrap">{adviceMutation.data.advice}</p>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
