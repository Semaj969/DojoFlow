import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useQuery } from "@tanstack/react-query";

interface StudentFormProps {
  onSubmit: (data: any) => void;
  loading?: boolean;
  initialData?: any;
}

export default function StudentForm({ onSubmit, loading, initialData }: StudentFormProps) {
  const [formData, setFormData] = useState({
    firstName: initialData?.firstName || "",
    lastName: initialData?.lastName || "",
    email: initialData?.email || "",
    phone: initialData?.phone || "",
    dateOfBirth: initialData?.dateOfBirth || "",
    pin: initialData?.pin || "",
    emergencyContact: initialData?.emergencyContact || "",
    guardian: {
      firstName: initialData?.guardianFirstName || "",
      lastName: initialData?.guardianLastName || "",
      email: initialData?.guardianEmail || "",
      phone: initialData?.guardianPhone || "",
      relation: initialData?.guardianRelation || "",
    },
  });

  const { data: programs } = useQuery({
    queryKey: ['/api/programs'],
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const updateFormData = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const updateGuardianData = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      guardian: { ...prev.guardian, [field]: value }
    }));
  };

  // Calculate age to determine if guardian is needed
  const age = formData.dateOfBirth ? 
    new Date().getFullYear() - new Date(formData.dateOfBirth).getFullYear() : null;
  const needsGuardian = age !== null && age < 18;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Information */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Basic Information</h3>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="firstName">First Name *</Label>
            <Input
              id="firstName"
              value={formData.firstName}
              onChange={(e) => updateFormData("firstName", e.target.value)}
              placeholder="John"
              required
              data-testid="input-first-name"
            />
          </div>
          <div>
            <Label htmlFor="lastName">Last Name *</Label>
            <Input
              id="lastName"
              value={formData.lastName}
              onChange={(e) => updateFormData("lastName", e.target.value)}
              placeholder="Doe"
              required
              data-testid="input-last-name"
            />
          </div>
        </div>

        <div>
          <Label htmlFor="dateOfBirth">Date of Birth *</Label>
          <Input
            id="dateOfBirth"
            type="date"
            value={formData.dateOfBirth}
            onChange={(e) => updateFormData("dateOfBirth", e.target.value)}
            required
            data-testid="input-date-of-birth"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => updateFormData("email", e.target.value)}
              placeholder="john.doe@email.com"
              data-testid="input-email"
            />
          </div>
          <div>
            <Label htmlFor="phone">Phone</Label>
            <Input
              id="phone"
              type="tel"
              value={formData.phone}
              onChange={(e) => updateFormData("phone", e.target.value)}
              placeholder="(555) 123-4567"
              data-testid="input-phone"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="pin">4-Digit PIN (optional)</Label>
            <Input
              id="pin"
              value={formData.pin}
              onChange={(e) => updateFormData("pin", e.target.value)}
              placeholder="1234"
              maxLength={4}
              pattern="[0-9]{4}"
              data-testid="input-pin"
            />
            <p className="text-xs text-muted-foreground mt-1">For kiosk check-in. Auto-generated if empty.</p>
          </div>
          <div>
            <Label htmlFor="emergencyContact">Emergency Contact</Label>
            <Input
              id="emergencyContact"
              value={formData.emergencyContact}
              onChange={(e) => updateFormData("emergencyContact", e.target.value)}
              placeholder="Emergency contact phone"
              data-testid="input-emergency-contact"
            />
          </div>
        </div>
      </div>

      {/* Guardian Information (if under 18) */}
      {needsGuardian && (
        <div className="space-y-4 border-t pt-4">
          <h3 className="text-lg font-semibold">Guardian Information</h3>
          <p className="text-sm text-muted-foreground">Required for students under 18</p>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="guardianFirstName">Guardian First Name *</Label>
              <Input
                id="guardianFirstName"
                value={formData.guardian.firstName}
                onChange={(e) => updateGuardianData("firstName", e.target.value)}
                placeholder="Jane"
                required={needsGuardian}
                data-testid="input-guardian-first-name"
              />
            </div>
            <div>
              <Label htmlFor="guardianLastName">Guardian Last Name *</Label>
              <Input
                id="guardianLastName"
                value={formData.guardian.lastName}
                onChange={(e) => updateGuardianData("lastName", e.target.value)}
                placeholder="Doe"
                required={needsGuardian}
                data-testid="input-guardian-last-name"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="guardianEmail">Guardian Email</Label>
              <Input
                id="guardianEmail"
                type="email"
                value={formData.guardian.email}
                onChange={(e) => updateGuardianData("email", e.target.value)}
                placeholder="jane.doe@email.com"
                data-testid="input-guardian-email"
              />
            </div>
            <div>
              <Label htmlFor="guardianPhone">Guardian Phone *</Label>
              <Input
                id="guardianPhone"
                type="tel"
                value={formData.guardian.phone}
                onChange={(e) => updateGuardianData("phone", e.target.value)}
                placeholder="(555) 123-4567"
                required={needsGuardian}
                data-testid="input-guardian-phone"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="guardianRelation">Relation *</Label>
            <Select 
              value={formData.guardian.relation} 
              onValueChange={(value) => updateGuardianData("relation", value)}
              required={needsGuardian}
            >
              <SelectTrigger data-testid="select-guardian-relation">
                <SelectValue placeholder="Select relation" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="parent">Parent</SelectItem>
                <SelectItem value="guardian">Legal Guardian</SelectItem>
                <SelectItem value="grandparent">Grandparent</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      )}

      {/* Form Actions */}
      <div className="flex justify-end gap-3 pt-6 border-t">
        <Button type="button" variant="outline">
          Cancel
        </Button>
        <Button type="submit" disabled={loading} data-testid="button-save-student">
          {loading ? "Saving..." : "Save Student"}
        </Button>
      </div>
    </form>
  );
}
