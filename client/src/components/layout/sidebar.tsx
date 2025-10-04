import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  Users, 
  Calendar, 
  Laptop, 
  CreditCard, 
  FileText, 
  Trophy, 
  Layers, 
  Video, 
  Megaphone, 
  Settings,
  LogOut,
  Sparkles,
  TrendingUp
} from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Students", href: "/students", icon: Users },
  { name: "Student Progress", href: "/student-progress", icon: TrendingUp },
  { name: "Classes", href: "/classes", icon: Calendar },
  { name: "Kiosk Check-In", href: "/kiosk", icon: Laptop },
  { 
    name: "Billing", 
    icon: CreditCard,
    children: [
      { name: "Memberships", href: "/memberships" },
      { name: "Invoices", href: "/billing" },
    ]
  },
  {
    name: "Programs",
    icon: Layers,
    children: [
      { name: "Programs & Ranks", href: "/programs" },
      { name: "Events", href: "/events" },
      { name: "Media Library", href: "/media" },
    ]
  },
  {
    name: "Communication",
    icon: Megaphone,
    children: [
      { name: "Announcements", href: "/announcements" },
    ]
  },
  { name: "AI Suggestions", href: "/ai-suggestions", icon: Sparkles },
  {
    name: "System",
    icon: Settings,
    children: [
      { name: "Settings", href: "/settings" },
    ]
  },
];

export default function Sidebar() {
  const [location] = useLocation();
  
  const { data: settings } = useQuery({
    queryKey: ["/api/settings"],
  });

  const { data: currentUser } = useQuery({
    queryKey: ["/api/auth/user"],
  });

  const gymName = settings?.schoolName || "DōjōFlow";
  const gymLogo = settings?.logoUrl;

  return (
    <aside className="sidebar w-64 bg-sidebar border-r border-sidebar-border flex-shrink-0 flex flex-col">
      {/* Logo & Tenant Info */}
      <div className="p-6 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-sidebar-primary rounded-lg flex items-center justify-center overflow-hidden">
            {gymLogo ? (
              <img 
                src={gymLogo} 
                alt={`${gymName} Logo`} 
                className="w-full h-full object-contain"
                data-testid="img-sidebar-logo"
              />
            ) : (
              <svg className="w-6 h-6 text-sidebar-primary-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z"/>
              </svg>
            )}
          </div>
          <div>
            <h1 className="font-bold text-lg text-sidebar-foreground" data-testid="text-gym-name">{gymName}</h1>
            <p className="text-xs text-muted-foreground">Martial Arts Management</p>
          </div>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 overflow-y-auto py-4 px-3">
        <div className="space-y-1">
          {navigation.map((item) => {
            if (item.children) {
              return (
                <div key={item.name} className="space-y-1">
                  <div className="px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    {item.name}
                  </div>
                  {item.children.map((child) => {
                    const isActive = location === child.href;
                    return (
                      <Link key={child.href} href={child.href}>
                        <div 
                          className={cn(
                            "sidebar-item flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium cursor-pointer",
                            isActive ? "active" : "text-sidebar-foreground hover:text-sidebar-accent-foreground"
                          )}
                          data-testid={`nav-${child.name.toLowerCase().replace(/\s+/g, '-')}`}
                        >
                          <span>{child.name}</span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              );
            }

            const isActive = location === item.href;
            const Icon = item.icon;
            
            return (
              <Link key={item.href} href={item.href}>
                <div 
                  className={cn(
                    "sidebar-item flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium cursor-pointer",
                    isActive ? "active" : "text-sidebar-foreground hover:text-sidebar-accent-foreground"
                  )}
                  data-testid={`nav-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.name}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-sidebar-primary flex items-center justify-center text-sidebar-primary-foreground font-semibold">
            {currentUser?.firstName?.[0]}{currentUser?.lastName?.[0]}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-sidebar-foreground truncate">
              {currentUser?.firstName} {currentUser?.lastName}
            </p>
            <p className="text-xs text-muted-foreground capitalize">{currentUser?.role || 'User'}</p>
          </div>
          <button 
            className="text-muted-foreground hover:text-sidebar-foreground p-2 rounded-md hover:bg-sidebar-accent transition-colors"
            onClick={() => window.location.href = '/api/logout'}
            data-testid="button-logout"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
