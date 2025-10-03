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
  Key
} from "lucide-react";

export default function Settings() {
  const [activeTab, setActiveTab] = useState("general");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: currentUser } = useQuery({
    queryKey: ["/api/auth/user"],
  });

  const { data: backendSettings, isLoading } = useQuery({
    queryKey: ["/api/settings"],
  });

  const [settings, setSettings] = useState({
    general: {
      schoolName: "",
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

  const updateSetting = (section: string, key: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section as keyof typeof prev],
        [key]: value
      }
    }));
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
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-semibold">
                            {currentUser?.firstName?.[0] || 'U'}{currentUser?.lastName?.[0] || 'U'}
                          </div>
                          <div>
                            <div className="font-medium">
                              {currentUser?.firstName} {currentUser?.lastName}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {currentUser?.email}
                            </div>
                          </div>
                        </div>
                        <Badge variant="default">Owner</Badge>
                      </div>

                      <div className="text-center py-8 text-muted-foreground">
                        <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p>Additional user management features will be available soon.</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {activeTab === "integrations" && (
                <Card>
                  <CardHeader>
                    <CardTitle>Integrations</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      {/* Azure Blob Storage */}
                      <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-chart-1/10 flex items-center justify-center">
                            <Database className="w-5 h-5 text-chart-1" />
                          </div>
                          <div>
                            <div className="font-medium">Azure Blob Storage</div>
                            <div className="text-sm text-muted-foreground">
                              Media file storage and management
                            </div>
                          </div>
                        </div>
                        <Badge variant="outline">Not Configured</Badge>
                      </div>

                      {/* Email Service */}
                      <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-chart-2/10 flex items-center justify-center">
                            <Mail className="w-5 h-5 text-chart-2" />
                          </div>
                          <div>
                            <div className="font-medium">Email Service</div>
                            <div className="text-sm text-muted-foreground">
                              SendGrid or Azure Communication Services
                            </div>
                          </div>
                        </div>
                        <Badge variant="outline">Not Configured</Badge>
                      </div>

                      {/* SMS Service */}
                      <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-chart-3/10 flex items-center justify-center">
                            <Smartphone className="w-5 h-5 text-chart-3" />
                          </div>
                          <div>
                            <div className="font-medium">SMS Service</div>
                            <div className="text-sm text-muted-foreground">
                              Text message notifications and reminders
                            </div>
                          </div>
                        </div>
                        <Badge variant="outline">Not Configured</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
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
