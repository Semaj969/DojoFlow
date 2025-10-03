import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import PinPad from "@/components/kiosk/pin-pad";
import { Clock, MapPin, User, CheckCircle, Scan, Menu, Home } from "lucide-react";

export default function Kiosk() {
  const [selectedClassId, setSelectedClassId] = useState<string>("");
  const [pin, setPin] = useState("");
  const [barcode, setBarcode] = useState("");
  const { toast } = useToast();
  const [, navigate] = useLocation();

  // Get today's classes
  const { data: todayClasses, isLoading: isLoadingClasses } = useQuery({
    queryKey: ['/api/classes'],
    queryFn: async () => {
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      
      const params = new URLSearchParams({
        from: today.toISOString(),
        to: tomorrow.toISOString(),
      });
      
      const res = await fetch(`/api/classes?${params}`, {
        credentials: 'include',
      });
      
      if (!res.ok) {
        throw new Error('Failed to fetch classes');
      }
      
      return res.json();
    },
  });

  // Get recent check-ins for selected class
  const { data: recentCheckIns } = useQuery({
    queryKey: ['/api/classes', selectedClassId, 'attendance'],
    queryFn: async () => {
      if (!selectedClassId) return [];
      
      const res = await fetch(`/api/classes/${selectedClassId}/attendance`, {
        credentials: 'include',
      });
      
      if (!res.ok) {
        throw new Error('Failed to fetch attendance');
      }
      
      return res.json();
    },
    enabled: !!selectedClassId,
  });

  const checkInMutation = useMutation({
    mutationFn: async ({ pin, barcode }: { pin?: string; barcode?: string }) => {
      const tenantSlug = window.location.hostname.split('.')[0];
      
      const res = await fetch('/api/attendance/checkin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          pin,
          barcode,
          classId: selectedClassId,
          tenantSlug,
          method: 'kiosk',
        }),
      });
      
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Check-in failed');
      }
      
      return res.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Check-in Successful!",
        description: `Welcome, ${data.student.firstName} ${data.student.lastName}`,
      });
      setPin("");
      setBarcode("");
      // Refresh attendance data
      // queryClient.invalidateQueries would go here if available
    },
    onError: (error) => {
      toast({
        title: "Check-in Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handlePinSubmit = () => {
    if (pin.length === 4 && selectedClassId) {
      checkInMutation.mutate({ pin });
    }
  };

  const handleBarcodeSubmit = () => {
    if (barcode && selectedClassId) {
      checkInMutation.mutate({ barcode });
      setBarcode("");
    }
  };

  // Filter active classes (current or upcoming)
  const activeClasses = todayClasses?.filter((cls: any) => {
    const now = new Date();
    const classEnd = new Date(cls.endTime);
    return classEnd > now; // Only show classes that haven't ended
  }) || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-accent/5 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Navigation Bar */}
        <div className="flex justify-between items-center">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate("/")}
            data-testid="button-home"
          >
            <Home className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
        </div>

        {/* Header */}
        <div className="text-center">
          <div className="w-20 h-20 bg-primary rounded-2xl flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="h-12 w-12 text-primary-foreground" />
          </div>
          <h1 className="text-4xl font-bold mb-2">Check-In Kiosk</h1>
          <p className="text-lg text-muted-foreground">Enter your PIN or scan your barcode to check in</p>
        </div>

        {/* Class Selection */}
        <Card>
          <CardHeader>
            <CardTitle>Select Active Class</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingClasses ? (
              <div className="animate-pulse h-10 bg-muted rounded-lg"></div>
            ) : activeClasses.length > 0 ? (
              <Select value={selectedClassId} onValueChange={setSelectedClassId}>
                <SelectTrigger data-testid="select-active-class">
                  <SelectValue placeholder="Choose a class to check in to..." />
                </SelectTrigger>
                <SelectContent>
                  {activeClasses.map((cls: any) => {
                    const startTime = new Date(cls.startTime).toLocaleTimeString([], { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    });
                    const status = new Date(cls.startTime) <= new Date() ? 'In Progress' : 'Upcoming';
                    
                    return (
                      <SelectItem key={cls.id} value={cls.id} data-testid={`class-option-${cls.id}`}>
                        <div className="flex items-center justify-between w-full">
                          <span>{cls.name} - {startTime}</span>
                          <Badge variant={status === 'In Progress' ? 'default' : 'secondary'} className="ml-2">
                            {status}
                          </Badge>
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Clock className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No active classes available for check-in</p>
              </div>
            )}
          </CardContent>
        </Card>

        {selectedClassId && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* PIN Entry */}
            <Card>
              <CardHeader>
                <CardTitle>Enter PIN</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex justify-center">
                  <div className="flex gap-2">
                    {[0, 1, 2, 3].map(i => (
                      <div key={i} className="w-12 h-12 border-2 border-input rounded-lg flex items-center justify-center text-2xl font-mono">
                        {pin[i] ? '•' : ''}
                      </div>
                    ))}
                  </div>
                </div>
                
                <PinPad value={pin} onChange={setPin} maxLength={4} />
                
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    className="flex-1"
                    onClick={() => setPin("")}
                    data-testid="button-clear-pin"
                  >
                    Clear
                  </Button>
                  <Button 
                    className="flex-1"
                    onClick={handlePinSubmit}
                    disabled={pin.length !== 4 || checkInMutation.isPending}
                    data-testid="button-check-in-pin"
                  >
                    {checkInMutation.isPending ? 'Checking In...' : 'Check In'}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Barcode Entry */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Scan className="h-5 w-5" />
                  Scan Barcode
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input
                  placeholder="Scan or enter barcode"
                  value={barcode}
                  onChange={(e) => setBarcode(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      handleBarcodeSubmit();
                    }
                  }}
                  className="text-center font-mono"
                  data-testid="input-barcode"
                />
                <Button 
                  className="w-full"
                  onClick={handleBarcodeSubmit}
                  disabled={!barcode || checkInMutation.isPending}
                  data-testid="button-check-in-barcode"
                >
                  {checkInMutation.isPending ? 'Checking In...' : 'Check In'}
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Recent Check-ins */}
        {selectedClassId && recentCheckIns && recentCheckIns.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Recent Check-ins</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentCheckIns.slice(0, 10).map((checkIn: any) => (
                  <div 
                    key={checkIn.id} 
                    className="flex items-center justify-between p-3 bg-accent/10 border border-accent/20 rounded-lg"
                    data-testid={`checkin-${checkIn.id}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center">
                        <User className="h-5 w-5 text-accent" />
                      </div>
                      <div>
                        <div className="font-medium text-sm" data-testid={`student-name-${checkIn.id}`}>
                          {checkIn.student ? `${checkIn.student.firstName} ${checkIn.student.lastName}` : `Student #${checkIn.studentId}`}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {new Date(checkIn.checkInAt).toLocaleTimeString()}
                        </div>
                      </div>
                    </div>
                    <Badge variant="default" className="text-xs">Checked In</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
