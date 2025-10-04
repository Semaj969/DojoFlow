import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import Sidebar from "@/components/layout/sidebar";
import TopBar from "@/components/layout/topbar";
import { 
  Settings as SettingsIcon, 
  Building, 
  Users, 
  Shield, 
  Bell, 
  CreditCard, 
  Database,
  Mail,
  Smartphone,
  Globe,
  Save,
  AlertTriangle,
  Key,
  UserCog,
  Cloud,
  Plug,
  UserPlus,
  UserMinus,
  ExternalLink
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function Settings() {
  const [activeTab, setActiveTab] = useState("general");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: currentUser } = useQuery<any>({
    queryKey: ["/api/auth/user"],
  });

  const { data: backendSettings, isLoading } = useQuery<any>({
    queryKey: ["/api/settings"],
  });

  const { data: allUsers = [], isLoading: usersLoading } = useQuery<any[]>({
    queryKey: ["/api/users"],
  });

  const [settings, setSettings] = useState({
    general: {
      schoolName: "",
      logoUrl: "",
      address: "",
      phone: "",
      email: "",
      website: "",
      timezone: "America/New_York",
    },
    notifications: {
      emailNotifications: true,
      smsNotifications: false,
      reminderNotifications: true,
      promotionNotifications: true,
    },
    billing: {
      currency: "USD",
      taxRate: "",
      invoicePrefix: "INV",
      stripeEnabled: false,
    },
    security: {
      requirePinForCheckIn: true,
      allowBarcodeCheckIn: true,
      sessionTimeout: 24,
      dataRetention: 7,
    }
  });

  useEffect(() => {
    if (backendSettings) {
      setSettings({
        general: {
          schoolName: backendSettings.schoolName || "",
          logoUrl: backendSettings.logoUrl || "",
          address: backendSettings.address || "",
          phone: backendSettings.phone || "",
          email: backendSettings.email || "",
          website: backendSettings.website || "",
          timezone: backendSettings.timezone || "America/New_York",
        },
        notifications: {
          emailNotifications: backendSettings.emailNotifications ?? true,
          smsNotifications: backendSettings.smsNotifications ?? false,
          reminderNotifications: backendSettings.reminderNotifications ?? true,
          promotionNotifications: backendSettings.promotionNotifications ?? true,
        },
        billing: {
          currency: backendSettings.currency || "USD",
          taxRate: backendSettings.taxRate || "",
          invoicePrefix: backendSettings.invoicePrefix || "INV",
          stripeEnabled: backendSettings.stripeEnabled ?? false,
        },
        security: {
          requirePinForCheckIn: backendSettings.requirePinForCheckIn ?? true,
          allowBarcodeCheckIn: backendSettings.allowBarcodeCheckIn ?? true,
          sessionTimeout: backendSettings.sessionTimeout || 24,
          dataRetention: backendSettings.dataRetention || 7,
        }
      });
    }
  }, [backendSettings]);

  const saveSettingsMutation = useMutation({
    mutationFn: async (settingsData: any) => {
      const flatSettings = {
        schoolName: settingsData.general.schoolName,
        logoUrl: settingsData.general.logoUrl,
        address: settingsData.general.address,
        phone: settingsData.general.phone,
        email: settingsData.general.email,
        website: settingsData.general.website,
        timezone: settingsData.general.timezone,
        emailNotifications: settingsData.notifications.emailNotifications,
        smsNotifications: settingsData.notifications.smsNotifications,
        reminderNotifications: settingsData.notifications.reminderNotifications,
        promotionNotifications: settingsData.notifications.promotionNotifications,
        currency: settingsData.billing.currency,
        taxRate: settingsData.billing.taxRate,
        invoicePrefix: settingsData.billing.invoicePrefix,
        requirePinForCheckIn: settingsData.security.requirePinForCheckIn,
        allowBarcodeCheckIn: settingsData.security.allowBarcodeCheckIn,
        sessionTimeout: Number(settingsData.security.sessionTimeout),
        dataRetention: Number(settingsData.security.dataRetention),
      };
      
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(flatSettings),
      });
      
      if (!res.ok) throw new Error('Failed to save settings');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/settings'] });
      toast({
        title: "Success",
        description: "Settings saved successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to save settings",
        variant: "destructive",
      });
    },
  });

  const handleSaveSettings = () => {
    saveSettingsMutation.mutate(settings);
  };

  const updateUserRoleMutation = useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: string }) => {
      const res = await fetch(`/api/users/${userId}/role`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ role }),
      });
      
      if (!res.ok) throw new Error('Failed to update user role');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
      toast({
        title: "Success",
        description: "User role updated successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update user role",
        variant: "destructive",
      });
    },
  });

  const handleRoleChange = (userId: string, newRole: string) => {
    updateUserRoleMutation.mutate({ userId, role: newRole });
  };

  const removeUserMutation = useMutation({
    mutationFn: async (userId: string) => {
      const res = await fetch(`/api/users/${userId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      
      if (!res.ok) throw new Error('Failed to remove user');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
      toast({
        title: "Success",
        description: "User removed successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to remove user",
        variant: "destructive",
      });
    },
  });

  const handleRemoveUser = (userId: string, userName: string) => {
    if (window.confirm(`Are you sure you want to remove ${userName}? This action cannot be undone.`)) {
      removeUserMutation.mutate(userId);
    }
  };

  const updateSetting = (section: string, key: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section as keyof typeof prev],
        [key]: value
      }
    }));
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast({
          title: "Error",
          description: "Logo file must be less than 2MB",
          variant: "destructive",
        });
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        updateSetting("general", "logoUrl", base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveLogo = () => {
    updateSetting("general", "logoUrl", "");
  };

  const generateSampleDataMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/admin/generate-sample-data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to generate sample data");
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      queryClient.invalidateQueries({ queryKey: ["/api/programs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/classes"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      toast({
        title: "Sample Data Generated",
        description: `Created ${data.data.students} students, ${data.data.programs} programs, ${data.data.ranks} ranks, and ${data.data.classes} classes`,
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to generate sample data",
        variant: "destructive",
      });
    },
  });

  const tabs = [
    { id: "general", label: "General", icon: Building },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "billing", label: "Billing", icon: CreditCard },
    { id: "security", label: "Security", icon: Shield },
    { id: "users", label: "Users", icon: Users },
    { id: "integrations", label: "Integrations", icon: Database },
    { id: "testing", label: "Testing", icon: AlertTriangle },
  ];

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto">
        <TopBar 
          title="Settings" 
          subtitle="Manage your school configuration and preferences"
          action={
            <Button 
              onClick={handleSaveSettings}
              disabled={saveSettingsMutation.isPending}
              data-testid="button-save-settings"
            >
              <Save className="h-4 w-4 mr-2" />
              {saveSettingsMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          }
        />
        
        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Settings Navigation */}
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <SettingsIcon className="h-5 w-5" />
                  Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <nav className="space-y-1">
                  {tabs.map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-left transition-colors hover:bg-muted/50 ${
                          activeTab === tab.id 
                            ? 'bg-primary/10 text-primary border-r-2 border-primary' 
                            : 'text-muted-foreground'
                        }`}
                        data-testid={`tab-${tab.id}`}
                      >
                        <Icon className="h-4 w-4" />
                        {tab.label}
                      </button>
                    );
                  })}
                </nav>
              </CardContent>
            </Card>

            {/* Settings Content */}
            <div className="lg:col-span-3 space-y-6">
              {activeTab === "general" && (
                <Card>
                  <CardHeader>
                    <CardTitle>General Settings</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="schoolName">School Name</Label>
                        <Input
                          id="schoolName"
                          value={settings.general.schoolName}
                          onChange={(e) => updateSetting("general", "schoolName", e.target.value)}
                          data-testid="input-school-name"
                        />
                      </div>
                      <div>
                        <Label htmlFor="email">Contact Email</Label>
                        <Input
                          id="email"
                          type="email"
                          value={settings.general.email}
                          onChange={(e) => updateSetting("general", "email", e.target.value)}
                          placeholder="contact@school.com"
                          data-testid="input-contact-email"
                        />
                      </div>
                    </div>

                    <div>
                      <Label>School Logo</Label>
                      <div className="mt-2 flex items-center gap-4">
                        {settings.general.logoUrl ? (
                          <div className="flex items-center gap-4">
                            <div className="w-20 h-20 border-2 border-border rounded-lg flex items-center justify-center bg-muted overflow-hidden">
                              <img 
                                src={settings.general.logoUrl} 
                                alt="School Logo" 
                                className="max-w-full max-h-full object-contain"
                                data-testid="img-school-logo"
                              />
                            </div>
                            <div className="flex gap-2">
                              <Button 
                                type="button" 
                                variant="outline" 
                                size="sm"
                                onClick={() => document.getElementById('logo-upload')?.click()}
                                data-testid="button-change-logo"
                              >
                                Change Logo
                              </Button>
                              <Button 
                                type="button" 
                                variant="outline" 
                                size="sm"
                                onClick={handleRemoveLogo}
                                data-testid="button-remove-logo"
                              >
                                Remove
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <Button 
                            type="button" 
                            variant="outline"
                            onClick={() => document.getElementById('logo-upload')?.click()}
                            data-testid="button-upload-logo"
                          >
                            <Building className="h-4 w-4 mr-2" />
                            Upload Logo
                          </Button>
                        )}
                        <input
                          id="logo-upload"
                          type="file"
                          accept="image/*"
                          onChange={handleLogoUpload}
                          className="hidden"
                          data-testid="input-logo-file"
                        />
                      </div>
                      <p className="text-xs text-muted-foreground mt-2">
                        Recommended: Square image, max 2MB (PNG, JPG, SVG)
                      </p>
                    </div>

                    <div>
                      <Label htmlFor="address">Address</Label>
                      <Textarea
                        id="address"
                        value={settings.general.address}
                        onChange={(e) => updateSetting("general", "address", e.target.value)}
                        placeholder="123 Main St, City, State 12345"
                        data-testid="input-address"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="phone">Phone Number</Label>
                        <Input
                          id="phone"
                          type="tel"
                          value={settings.general.phone}
                          onChange={(e) => updateSetting("general", "phone", e.target.value)}
                          placeholder="(555) 123-4567"
                          data-testid="input-phone"
                        />
                      </div>
                      <div>
                        <Label htmlFor="website">Website</Label>
                        <Input
                          id="website"
                          type="url"
                          value={settings.general.website}
                          onChange={(e) => updateSetting("general", "website", e.target.value)}
                          placeholder="https://school.com"
                          data-testid="input-website"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="timezone">Timezone</Label>
                      <select 
                        id="timezone"
                        className="w-full px-3 py-2 border border-input rounded-md bg-background"
                        value={settings.general.timezone}
                        onChange={(e) => updateSetting("general", "timezone", e.target.value)}
                        data-testid="select-timezone"
                      >
                        <option value="America/New_York">Eastern Time</option>
                        <option value="America/Chicago">Central Time</option>
                        <option value="America/Denver">Mountain Time</option>
                        <option value="America/Los_Angeles">Pacific Time</option>
                      </select>
                    </div>
                  </CardContent>
                </Card>
              )}

              {activeTab === "notifications" && (
                <Card>
                  <CardHeader>
                    <CardTitle>Notification Preferences</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label className="flex items-center gap-2">
                          <Mail className="h-4 w-4" />
                          Email Notifications
                        </Label>
                        <p className="text-sm text-muted-foreground">
                          Receive notifications via email
                        </p>
                      </div>
                      <Switch
                        checked={settings.notifications.emailNotifications}
                        onCheckedChange={(checked) => updateSetting("notifications", "emailNotifications", checked)}
                        data-testid="switch-email-notifications"
                      />
                    </div>

                    <Separator />

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label className="flex items-center gap-2">
                          <Smartphone className="h-4 w-4" />
                          SMS Notifications
                        </Label>
                        <p className="text-sm text-muted-foreground">
                          Receive notifications via SMS
                        </p>
                      </div>
                      <Switch
                        checked={settings.notifications.smsNotifications}
                        onCheckedChange={(checked) => updateSetting("notifications", "smsNotifications", checked)}
                        data-testid="switch-sms-notifications"
                      />
                    </div>

                    <Separator />

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Class Reminders</Label>
                        <p className="text-sm text-muted-foreground">
                          Send automatic class reminders to students
                        </p>
                      </div>
                      <Switch
                        checked={settings.notifications.reminderNotifications}
                        onCheckedChange={(checked) => updateSetting("notifications", "reminderNotifications", checked)}
                        data-testid="switch-reminder-notifications"
                      />
                    </div>

                    <Separator />

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Promotion Notifications</Label>
                        <p className="text-sm text-muted-foreground">
                          Send notifications for rank promotions
                        </p>
                      </div>
                      <Switch
                        checked={settings.notifications.promotionNotifications}
                        onCheckedChange={(checked) => updateSetting("notifications", "promotionNotifications", checked)}
                        data-testid="switch-promotion-notifications"
                      />
                    </div>
                  </CardContent>
                </Card>
              )}

              {activeTab === "billing" && (
                <Card>
                  <CardHeader>
                    <CardTitle>Billing Configuration</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="bg-muted/50 p-4 rounded-lg">
                      <div className="flex items-start gap-3">
                        <Key className="h-5 w-5 text-primary mt-0.5" />
                        <div>
                          <h4 className="font-semibold text-sm">Stripe Integration</h4>
                          <p className="text-sm text-muted-foreground">
                            Configure your Stripe keys to enable payment processing
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Enable Stripe Payments</Label>
                        <p className="text-sm text-muted-foreground">
                          Allow students to pay via credit card
                        </p>
                      </div>
                      <Switch
                        checked={settings.billing.stripeEnabled}
                        onCheckedChange={(checked) => updateSetting("billing", "stripeEnabled", checked)}
                        data-testid="switch-stripe-enabled"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="currency">Currency</Label>
                        <select 
                          id="currency"
                          className="w-full px-3 py-2 border border-input rounded-md bg-background"
                          value={settings.billing.currency}
                          onChange={(e) => updateSetting("billing", "currency", e.target.value)}
                          data-testid="select-currency"
                        >
                          <option value="USD">USD - US Dollar</option>
                          <option value="EUR">EUR - Euro</option>
                          <option value="GBP">GBP - British Pound</option>
                        </select>
                      </div>
                      <div>
                        <Label htmlFor="taxRate">Tax Rate (%)</Label>
                        <Input
                          id="taxRate"
                          type="number"
                          step="0.01"
                          value={settings.billing.taxRate}
                          onChange={(e) => updateSetting("billing", "taxRate", e.target.value)}
                          placeholder="8.25"
                          data-testid="input-tax-rate"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="invoicePrefix">Invoice Number Prefix</Label>
                      <Input
                        id="invoicePrefix"
                        value={settings.billing.invoicePrefix}
                        onChange={(e) => updateSetting("billing", "invoicePrefix", e.target.value)}
                        placeholder="INV"
                        className="max-w-xs"
                        data-testid="input-invoice-prefix"
                      />
                    </div>
                  </CardContent>
                </Card>
              )}

              {activeTab === "security" && (
                <Card>
                  <CardHeader>
                    <CardTitle>Security Settings</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Require PIN for Check-in</Label>
                        <p className="text-sm text-muted-foreground">
                          Students must enter a PIN to check in
                        </p>
                      </div>
                      <Switch
                        checked={settings.security.requirePinForCheckIn}
                        onCheckedChange={(checked) => updateSetting("security", "requirePinForCheckIn", checked)}
                        data-testid="switch-require-pin"
                      />
                    </div>

                    <Separator />

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Allow Barcode Check-in</Label>
                        <p className="text-sm text-muted-foreground">
                          Enable barcode scanning for check-in
                        </p>
                      </div>
                      <Switch
                        checked={settings.security.allowBarcodeCheckIn}
                        onCheckedChange={(checked) => updateSetting("security", "allowBarcodeCheckIn", checked)}
                        data-testid="switch-barcode-checkin"
                      />
                    </div>

                    <Separator />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="sessionTimeout">Session Timeout (hours)</Label>
                        <Input
                          id="sessionTimeout"
                          type="number"
                          value={settings.security.sessionTimeout}
                          onChange={(e) => updateSetting("security", "sessionTimeout", e.target.value)}
                          data-testid="input-session-timeout"
                        />
                      </div>
                      <div>
                        <Label htmlFor="dataRetention">Data Retention (years)</Label>
                        <Input
                          id="dataRetention"
                          type="number"
                          value={settings.security.dataRetention}
                          onChange={(e) => updateSetting("security", "dataRetention", e.target.value)}
                          data-testid="input-data-retention"
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {activeTab === "users" && (
                <Card>
                  <CardHeader>
                    <CardTitle>User Management</CardTitle>
                    <p className="text-sm text-muted-foreground mt-2">
                      Manage team members and their access levels. Users are automatically added when they first log in via Replit Auth.
                    </p>
                  </CardHeader>
                  <CardContent>
                    {usersLoading ? (
                      <div className="text-center py-8 text-muted-foreground">
                        <UserCog className="w-12 h-12 mx-auto mb-4 opacity-50 animate-pulse" />
                        <p>Loading users...</p>
                      </div>
                    ) : allUsers.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p>No users found</p>
                      </div>
                    ) : (
                      <div className="rounded-md border">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>User</TableHead>
                              <TableHead>Email</TableHead>
                              <TableHead>Role</TableHead>
                              <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {allUsers.map((user: any) => (
                              <TableRow key={user.id} data-testid={`row-user-${user.id}`}>
                                <TableCell>
                                  <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-semibold text-sm">
                                      {user.firstName?.[0] || 'U'}{user.lastName?.[0] || ''}
                                    </div>
                                    <div>
                                      <div className="font-medium" data-testid={`text-username-${user.id}`}>
                                        {user.firstName} {user.lastName}
                                      </div>
                                      {user.id === currentUser?.id && (
                                        <Badge variant="outline" className="text-xs">You</Badge>
                                      )}
                                    </div>
                                  </div>
                                </TableCell>
                                <TableCell data-testid={`text-email-${user.id}`}>
                                  {user.email}
                                </TableCell>
                                <TableCell>
                                  <Badge 
                                    variant={user.role === 'owner' ? 'default' : 'secondary'}
                                    data-testid={`badge-role-${user.id}`}
                                  >
                                    {user.role === 'owner' ? 'Owner' : 
                                     user.role === 'admin' ? 'Admin' : 
                                     user.role === 'instructor' ? 'Instructor' : 
                                     'Front Desk'}
                                  </Badge>
                                </TableCell>
                                <TableCell className="text-right">
                                  <div className="flex items-center justify-end gap-2">
                                    {currentUser?.role === 'owner' || currentUser?.role === 'admin' ? (
                                      <>
                                        <Select
                                          value={user.role}
                                          onValueChange={(value) => handleRoleChange(user.id, value)}
                                          disabled={user.id === currentUser?.id}
                                          data-testid={`select-role-${user.id}`}
                                        >
                                          <SelectTrigger className="w-[140px]">
                                            <SelectValue />
                                          </SelectTrigger>
                                          <SelectContent>
                                            <SelectItem value="owner" data-testid={`option-owner-${user.id}`}>Owner</SelectItem>
                                            <SelectItem value="admin" data-testid={`option-admin-${user.id}`}>Admin</SelectItem>
                                            <SelectItem value="instructor" data-testid={`option-instructor-${user.id}`}>Instructor</SelectItem>
                                            <SelectItem value="front_desk" data-testid={`option-front-desk-${user.id}`}>Front Desk</SelectItem>
                                          </SelectContent>
                                        </Select>
                                        <Button
                                          variant="ghost"
                                          size="sm"
                                          onClick={() => handleRemoveUser(user.id, `${user.firstName} ${user.lastName}`)}
                                          disabled={user.id === currentUser?.id || removeUserMutation.isPending}
                                          data-testid={`button-remove-${user.id}`}
                                          className="text-destructive hover:text-destructive"
                                        >
                                          <UserMinus className="h-4 w-4" />
                                        </Button>
                                      </>
                                    ) : (
                                      <span className="text-sm text-muted-foreground">No access</span>
                                    )}
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    )}

                    <div className="mt-6 p-4 bg-muted/50 rounded-lg">
                      <h4 className="font-medium mb-2 flex items-center gap-2">
                        <Shield className="w-4 h-4" />
                        Permission Levels
                      </h4>
                      <div className="space-y-2 text-sm text-muted-foreground">
                        <div><strong>Owner:</strong> Full system access including settings and user management</div>
                        <div><strong>Admin:</strong> All management features except system settings</div>
                        <div><strong>Instructor:</strong> Class management, attendance, student viewing (cannot access billing)</div>
                        <div><strong>Front Desk:</strong> Basic operations like check-in and viewing</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {activeTab === "integrations" && (
                <div className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Plug className="h-5 w-5" />
                        Microsoft Services
                      </CardTitle>
                      <p className="text-sm text-muted-foreground">
                        Connect to Microsoft Office 365 services for email, calendar, and file storage
                      </p>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {/* Outlook */}
                      <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-950 flex items-center justify-center">
                            <Mail className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                          </div>
                          <div>
                            <div className="font-medium">Microsoft Outlook</div>
                            <div className="text-sm text-muted-foreground">
                              Send emails and manage calendar events
                            </div>
                          </div>
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => window.open('/integrations/connector:ccfg_outlook_01K4BBCKRJKP82N3PYQPZQ6DAK', '_blank')}
                          data-testid="button-connect-outlook"
                        >
                          <ExternalLink className="w-4 h-4 mr-2" />
                          Connect
                        </Button>
                      </div>

                      {/* OneDrive */}
                      <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-950 flex items-center justify-center">
                            <Cloud className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                          </div>
                          <div>
                            <div className="font-medium">Microsoft OneDrive</div>
                            <div className="text-sm text-muted-foreground">
                              Cloud file storage and document management
                            </div>
                          </div>
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => window.open('/integrations/connector:ccfg_onedrive_01K4E4CFAKZ9ARQZBWZW4HD05Y', '_blank')}
                          data-testid="button-connect-onedrive"
                        >
                          <ExternalLink className="w-4 h-4 mr-2" />
                          Connect
                        </Button>
                      </div>

                      {/* SharePoint */}
                      <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-950 flex items-center justify-center">
                            <Database className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                          </div>
                          <div>
                            <div className="font-medium">Microsoft SharePoint</div>
                            <div className="text-sm text-muted-foreground">
                              Document management and collaboration
                            </div>
                          </div>
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => window.open('/integrations/connector:ccfg_sharepoint_01K4E4GP3G31BE5PGVY2CNTDDK', '_blank')}
                          data-testid="button-connect-sharepoint"
                        >
                          <ExternalLink className="w-4 h-4 mr-2" />
                          Connect
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Mail className="h-5 w-5" />
                        Email & Communication
                      </CardTitle>
                      <p className="text-sm text-muted-foreground">
                        Configure email and SMS services for notifications and reminders
                      </p>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {/* Gmail */}
                      <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-red-100 dark:bg-red-950 flex items-center justify-center">
                            <Mail className="w-5 h-5 text-red-600 dark:text-red-400" />
                          </div>
                          <div>
                            <div className="font-medium">Gmail</div>
                            <div className="text-sm text-muted-foreground">
                              Send emails through your Gmail account
                            </div>
                          </div>
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => window.open('/integrations/connector:ccfg_google-mail_B959E7249792448ABBA58D46AF', '_blank')}
                          data-testid="button-connect-gmail"
                        >
                          <ExternalLink className="w-4 h-4 mr-2" />
                          Connect
                        </Button>
                      </div>

                      {/* Twilio SMS */}
                      <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-red-100 dark:bg-red-950 flex items-center justify-center">
                            <Smartphone className="w-5 h-5 text-red-600 dark:text-red-400" />
                          </div>
                          <div>
                            <div className="font-medium">Twilio SMS</div>
                            <div className="text-sm text-muted-foreground">
                              Send text messages and notifications
                            </div>
                          </div>
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => window.open('/integrations/connector:ccfg_twilio_01K69QJTED9YTJFE2SJ7E4SY08', '_blank')}
                          data-testid="button-connect-twilio"
                        >
                          <ExternalLink className="w-4 h-4 mr-2" />
                          Connect
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Cloud className="h-5 w-5" />
                        Cloud Storage
                      </CardTitle>
                      <p className="text-sm text-muted-foreground">
                        Connect external storage for media files, documents, and backups
                      </p>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {/* Google Drive */}
                      <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-950 flex items-center justify-center">
                            <Cloud className="w-5 h-5 text-green-600 dark:text-green-400" />
                          </div>
                          <div>
                            <div className="font-medium">Google Drive</div>
                            <div className="text-sm text-muted-foreground">
                              Store and share files in Google Drive
                            </div>
                          </div>
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => window.open('/integrations/connector:ccfg_google-drive_0F6D7EF5E22543468DB221F94F', '_blank')}
                          data-testid="button-connect-google-drive"
                        >
                          <ExternalLink className="w-4 h-4 mr-2" />
                          Connect
                        </Button>
                      </div>

                      {/* Dropbox */}
                      <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-950 flex items-center justify-center">
                            <Cloud className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                          </div>
                          <div>
                            <div className="font-medium">Dropbox</div>
                            <div className="text-sm text-muted-foreground">
                              Access and manage files in Dropbox
                            </div>
                          </div>
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => window.open('/integrations/connector:ccfg_dropbox_01K49RKF1K3H5YEV4A3QXW28XT', '_blank')}
                          data-testid="button-connect-dropbox"
                        >
                          <ExternalLink className="w-4 h-4 mr-2" />
                          Connect
                        </Button>
                      </div>

                      {/* Box */}
                      <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-950 flex items-center justify-center">
                            <Cloud className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                          </div>
                          <div>
                            <div className="font-medium">Box</div>
                            <div className="text-sm text-muted-foreground">
                              Enterprise file sharing and collaboration
                            </div>
                          </div>
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => window.open('/integrations/connector:ccfg_box_84EBA40EEC8147A387E0805587', '_blank')}
                          data-testid="button-connect-box"
                        >
                          <ExternalLink className="w-4 h-4 mr-2" />
                          Connect
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              {activeTab === "testing" && (
                <Card>
                  <CardHeader>
                    <CardTitle>Testing & Development</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      <div className="flex items-center gap-3 p-4 bg-yellow-50 dark:bg-yellow-950 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                        <AlertTriangle className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                        <div className="text-sm text-yellow-800 dark:text-yellow-200">
                          <strong>Warning:</strong> These tools are for testing and development purposes. Use with caution.
                        </div>
                      </div>

                      <div className="border rounded-lg p-6 space-y-4">
                        <div>
                          <h4 className="font-medium mb-2">Generate Sample Data</h4>
                          <p className="text-sm text-muted-foreground mb-4">
                            Populate your application with sample students, programs, ranks, classes, and attendance data for testing purposes. This will create 30 students, 2 martial arts programs (Karate & BJJ), belt ranks, and a week of classes.
                          </p>
                          <Button
                            onClick={() => generateSampleDataMutation.mutate()}
                            disabled={generateSampleDataMutation.isPending}
                            variant="outline"
                            data-testid="button-generate-sample-data"
                          >
                            {generateSampleDataMutation.isPending ? "Generating..." : "Generate Sample Data"}
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
