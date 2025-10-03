import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Upload, FileText, AlertCircle, CheckCircle2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface ImportStudentsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface ParsedStudent {
  firstName: string;
  lastName: string;
  pin?: string;
  barcode?: string;
  guardianName?: string;
  guardianPhone?: string;
  guardianEmail?: string;
  dateOfBirth?: string;
}

export default function ImportStudentsDialog({ open, onOpenChange }: ImportStudentsDialogProps) {
  const [file, setFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<ParsedStudent[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const importMutation = useMutation({
    mutationFn: async (students: ParsedStudent[]) => {
      return apiRequest("POST", "/api/students/import", { students });
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      toast({
        title: "Import Successful",
        description: `${data.imported} students imported successfully`,
      });
      onOpenChange(false);
      resetState();
    },
    onError: (error: any) => {
      toast({
        title: "Import Failed",
        description: error.message || "Failed to import students",
        variant: "destructive",
      });
    },
  });

  const resetState = () => {
    setFile(null);
    setParsedData([]);
    setErrors([]);
  };

  const parseCSV = (text: string): ParsedStudent[] => {
    const lines = text.split("\n").filter(line => line.trim());
    if (lines.length < 2) {
      throw new Error("CSV file must contain headers and at least one student");
    }

    const headers = lines[0].split(",").map(h => h.trim().toLowerCase());
    const students: ParsedStudent[] = [];
    const newErrors: string[] = [];

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(",").map(v => v.trim());
      
      if (values.length !== headers.length) {
        newErrors.push(`Row ${i + 1}: Column count mismatch`);
        continue;
      }

      const student: any = {};
      headers.forEach((header, index) => {
        const value = values[index];
        if (value) {
          switch (header) {
            case "firstname":
            case "first name":
            case "first_name":
              student.firstName = value;
              break;
            case "lastname":
            case "last name":
            case "last_name":
              student.lastName = value;
              break;
            case "pin":
              student.pin = value;
              break;
            case "barcode":
              student.barcode = value;
              break;
            case "guardianname":
            case "guardian name":
            case "guardian_name":
              student.guardianName = value;
              break;
            case "guardianphone":
            case "guardian phone":
            case "guardian_phone":
              student.guardianPhone = value;
              break;
            case "guardianemail":
            case "guardian email":
            case "guardian_email":
              student.guardianEmail = value;
              break;
            case "dateofbirth":
            case "date of birth":
            case "dob":
              student.dateOfBirth = value;
              break;
          }
        }
      });

      if (!student.firstName || !student.lastName) {
        newErrors.push(`Row ${i + 1}: First name and last name are required`);
      } else {
        students.push(student);
      }
    }

    setErrors(newErrors);
    return students;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    if (!selectedFile.name.endsWith(".csv")) {
      toast({
        title: "Invalid File",
        description: "Please select a CSV file",
        variant: "destructive",
      });
      return;
    }

    setFile(selectedFile);
    
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = parseCSV(text);
        setParsedData(parsed);
        
        if (parsed.length > 0) {
          toast({
            title: "File Parsed",
            description: `Found ${parsed.length} students ready to import`,
          });
        }
      } catch (error: any) {
        toast({
          title: "Parse Error",
          description: error.message,
          variant: "destructive",
        });
      }
    };
    reader.readAsText(selectedFile);
  };

  const handleImport = () => {
    if (parsedData.length > 0) {
      importMutation.mutate(parsedData);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Import Students from CSV</DialogTitle>
          <DialogDescription>
            Upload a CSV file containing student information. Required columns: First Name, Last Name
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Alert>
            <FileText className="h-4 w-4" />
            <AlertDescription>
              <strong>CSV Format:</strong> First Name, Last Name, PIN, Barcode, Guardian Name, Guardian Phone, Guardian Email, Date of Birth
              <br />
              <strong>Example:</strong> John,Doe,1234,ABC123,Jane Doe,(555) 123-4567,jane@example.com,2010-05-15
            </AlertDescription>
          </Alert>

          <div className="border-2 border-dashed border-muted rounded-lg p-8 text-center">
            <Input
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              className="hidden"
              id="csv-upload"
              data-testid="input-csv-file"
            />
            <label htmlFor="csv-upload" className="cursor-pointer">
              <div className="flex flex-col items-center gap-2">
                <Upload className="h-8 w-8 text-muted-foreground" />
                <div>
                  <span className="text-sm font-medium">Click to upload CSV file</span>
                  <p className="text-xs text-muted-foreground mt-1">
                    {file ? file.name : "No file selected"}
                  </p>
                </div>
              </div>
            </label>
          </div>

          {errors.length > 0 && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <div className="font-semibold mb-1">Found {errors.length} error(s):</div>
                <ul className="list-disc list-inside text-xs">
                  {errors.slice(0, 5).map((error, idx) => (
                    <li key={idx}>{error}</li>
                  ))}
                  {errors.length > 5 && <li>... and {errors.length - 5} more</li>}
                </ul>
              </AlertDescription>
            </Alert>
          )}

          {parsedData.length > 0 && (
            <Alert>
              <CheckCircle2 className="h-4 w-4" />
              <AlertDescription>
                Ready to import {parsedData.length} student(s)
              </AlertDescription>
            </Alert>
          )}

          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => {
                onOpenChange(false);
                resetState();
              }}
              data-testid="button-cancel-import"
            >
              Cancel
            </Button>
            <Button
              onClick={handleImport}
              disabled={parsedData.length === 0 || importMutation.isPending}
              data-testid="button-confirm-import"
            >
              {importMutation.isPending ? "Importing..." : `Import ${parsedData.length} Students`}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
