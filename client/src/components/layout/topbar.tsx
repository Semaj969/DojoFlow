import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Bell, Search, Menu } from "lucide-react";
import { ReactNode } from "react";

interface TopBarProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}

export default function TopBar({ title, subtitle, action }: TopBarProps) {
  return (
    <header className="sticky top-0 z-10 bg-card border-b border-border">
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-4">
          <button className="md:hidden text-foreground p-2 hover:bg-muted rounded-lg transition-colors">
            <Menu className="w-6 h-6" />
          </button>
          <div>
            <h2 className="text-2xl font-bold text-foreground">{title}</h2>
            {subtitle && (
              <p className="text-sm text-muted-foreground">{subtitle}</p>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          {/* Search */}
          <div className="hidden md:flex items-center bg-muted rounded-md px-3 py-2 w-64">
            <Search className="w-5 h-5 text-muted-foreground mr-2" />
            <Input 
              type="text" 
              placeholder="Search..." 
              className="bg-transparent border-none p-0 text-sm placeholder:text-muted-foreground focus-visible:ring-0 focus-visible:ring-offset-0" 
              data-testid="input-global-search"
            />
          </div>
          
          {/* Notifications */}
          <Button variant="ghost" size="icon" className="relative" data-testid="button-notifications">
            <Bell className="w-5 h-5" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-destructive rounded-full"></span>
          </Button>
          
          {/* Quick Actions */}
          {action}
        </div>
      </div>
    </header>
  );
}
