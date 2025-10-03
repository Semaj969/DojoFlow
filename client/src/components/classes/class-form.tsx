import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";

interface ClassFormProps {
  onSubmit: (data: any) => void;
  loading?: boolean;
  programs?: any[];
  initialData?: any;
}

export default function ClassForm({ onSubmit, loading, programs, initialData }: ClassFormProps) {
  const [formData, setFormData] = useState({
    name: initialData?.name || "",
    description: initialData?.description || "",
    programId: initialData?.programId || "",
    startTime: initialData?.startTime || "",
    endTime: initialData?.endTime || "",
    location: initialData?.location || "",
    capacity: initialData?.capacity || "",
    recurring: initialData?.recurring || false,
    recurringPattern: initialData?.recurringPattern || "weekly",
    recurringDays: initialData?.recurringDays || [],
  });

  const [selectedDays, setSelectedDays] = useState<string[]>(
    initialData?.recurringDays || []
  );

  const weekdays = [
    { value: "monday", label: "Monday" },
    { value: "tuesday", label: "Tuesday" },
    { value: "wednesday", label: "Wednesday" },
    { value: "thursday", label: "Thursday" },
    { value: "friday", label: "Friday" },
    { value: "saturday", label: "Saturday" },
    { value: "sunday", label: "Sunday" },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Convert date and time inputs to proper DateTime
    const startDateTime = new Date(`${formData.startTime}`);
    const endDateTime = new Date(`${formData.endTime}`);
    
    onSubmit({
      ...formData,
      startTime: startDateTime.toISOString(),
      endTime: endDateTime.toISOString(),
      capacity: formData.capacity ? parseInt(formData.capacity) : null,
      recurringDays: formData.recurring ? selectedDays : null,
    });
  };

  const updateFormData = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleDayToggle = (day: string, checked: boolean) => {
    setSelectedDays(prev => {
      if (checked) {
        return [...prev, day];
      } else {
        return prev.filter(d => d !== day);
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Information */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Class Information</h3>
        
        <div>
          <Label htmlFor="name">Class Name *</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => updateFormData("name", e.target.value)}
            placeholder="e.g., BJJ Fundamentals"
            required
            data-testid="input-class-name"
          />
        </div>

        <div>
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            value={formData.description}
            onChange={(e) => updateFormData("description", e.target.value)}
            placeholder="Brief description of the class..."
            data-testid="input-class-description"
          />
        </div>

        <div>
          <Label htmlFor="program">Program *</Label>
          <Select 
            value={formData.programId} 
            onValueChange={(value) => updateFormData("programId", value)}
            required
          >
            <SelectTrigger data-testid="select-class-program">
              <SelectValue placeholder="Select a program" />
            </SelectTrigger>
            <SelectContent>
              {programs?.map(program => (
                <SelectItem key={program.id} value={program.id}>
                  {program.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Schedule */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Schedule</h3>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="startTime">Start Date & Time *</Label>
            <Input
              id="startTime"
              type="datetime-local"
              value={formData.startTime}
              onChange={(e) => updateFormData("startTime", e.target.value)}
              required
              data-testid="input-start-time"
            />
          </div>
          <div>
            <Label htmlFor="endTime">End Date & Time *</Label>
            <Input
              id="endTime"
              type="datetime-local"
              value={formData.endTime}
              onChange={(e) => updateFormData("endTime", e.target.value)}
              required
              data-testid="input-end-time"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              value={formData.location}
              onChange={(e) => updateFormData("location", e.target.value)}
              placeholder="e.g., Main Mat, Room A"
              data-testid="input-class-location"
            />
          </div>
          <div>
            <Label htmlFor="capacity">Capacity (optional)</Label>
            <Input
              id="capacity"
              type="number"
              min="1"
              value={formData.capacity}
              onChange={(e) => updateFormData("capacity", e.target.value)}
              placeholder="e.g., 20"
              data-testid="input-class-capacity"
            />
          </div>
        </div>
      </div>

      {/* Recurring Options */}
      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          <Checkbox
            id="recurring"
            checked={formData.recurring}
            onCheckedChange={(checked) => updateFormData("recurring", checked)}
            data-testid="checkbox-recurring"
          />
          <Label htmlFor="recurring" className="text-sm font-medium">
            Make this a recurring class
          </Label>
        </div>

        {formData.recurring && (
          <div className="space-y-4 border-l-4 border-primary pl-4">
            <div>
              <Label>Recurring Pattern</Label>
              <Select 
                value={formData.recurringPattern} 
                onValueChange={(value) => updateFormData("recurringPattern", value)}
              >
                <SelectTrigger data-testid="select-recurring-pattern">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="daily">Daily</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {formData.recurringPattern === "weekly" && (
              <div>
                <Label>Select Days</Label>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {weekdays.map(day => (
                    <div key={day.value} className="flex items-center space-x-2">
                      <Checkbox
                        id={day.value}
                        checked={selectedDays.includes(day.value)}
                        onCheckedChange={(checked) => handleDayToggle(day.value, checked as boolean)}
                        data-testid={`checkbox-${day.value}`}
                      />
                      <Label htmlFor={day.value} className="text-sm">
                        {day.label}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Form Actions */}
      <div className="flex justify-end gap-3 pt-6 border-t">
        <Button type="button" variant="outline">
          Cancel
        </Button>
        <Button type="submit" disabled={loading} data-testid="button-save-class">
          {loading ? "Creating..." : "Create Class"}
        </Button>
      </div>
    </form>
  );
}
