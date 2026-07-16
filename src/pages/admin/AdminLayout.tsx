import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, BookOpen, Calendar, Sparkles, Map, Star, HelpCircle,
  Settings, Users, LogOut, Code2, Layers, Headphones, ExternalLink, ClipboardList,
  FileText, Inbox, GraduationCap, Menu, X, ChevronLeft, ChevronRight, ShieldCheck, Briefcase,

} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const groups = [
  {
    label: "Overview",
    items: [
      { to: "/admin", end: true, label: "Dashboard", icon: LayoutDashboard },
      { to: "/admin/messages", label: "Messages", icon: Inbox },
    ],
  },
  {
    label: "Courses",
    items: [
      { to: "/admin/courses", label: "Courses", icon: BookOpen },
      { to: "/admin/content", label: "Course Content", icon: Layers },
      { to: "/admin/batches", label: "Batches", icon: Calendar },
      { to: "/admin/enrollments", label: "Enrollments", icon: Users },
      { to: "/admin/assignments", label: "Assignments", icon: ClipboardList },
      { to: "/admin/support", label: "Support Sessions", icon: Headphones },
    ],
  },
  {
    label: "Site Content",
    items: [
      { to: "/admin/features", label: "Features", icon: Sparkles },
      { to: "/admin/roadmap", label: "Roadmap", icon: Map },
      { to: "/admin/testimonials", label: "Testimonials", icon: Star },
      { to: "/admin/faqs", label: "FAQs", icon: HelpCircle },
      { to: "/admin/instructors", label: "Instructors", icon: GraduationCap },
      { to: "/admin/pages", label: "Pages", icon: FileText },
      { to: "/admin/settings", label: "Site Settings", icon: Settings },
      { to: "/admin/careers", label: "Careers", icon: Briefcase },
      { to: "/admin/admins", label: "Admin Users", icon: ShieldCheck },
    ],
  },

];

type SidebarContentProps = {
  collapsed: boolean;
  onNavigate?: () => void;
  onToggleCollapse?: () => void;
};

const SidebarInner = ({ collapsed, onNavigate, onToggleCollapse }: SidebarContentProps) => {
  const navigate = useNavigate();
  const { signOut } = useAuth();

  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-sidebar-border px-3 py-3 shrink-0">
        <button
          onClick={() => { navigate("/"); onNavigate?.(); }}
          className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg p-1 transition-colors hover:bg-sidebar-accent"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-primary shadow-soft">
            <Code2 className="h-5 w-5 text-primary-foreground" />
          </div>
          {!collapsed && (
            <div className="min-w-0 text-left">
              <p className="truncate text-sm font-bold leading-tight">Hottered</p>
              <p className="mt-0.5 truncate text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                Admin Panel
              </p>
            </div>
          )}
        </button>
        {onToggleCollapse && (
          <button
            onClick={onToggleCollapse}
            className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-md text-sidebar-foreground transition-colors hover:bg-sidebar-accent md:flex"
            aria-label="Toggle sidebar"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden px-2 py-3 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-sidebar-border">
        {groups.map((g) => (
          <div key={g.label} className="mb-4 last:mb-0">
            {!collapsed && (
              <p className="mb-1 px-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                {g.label}
              </p>
            )}
            <ul className="space-y-0.5">
              {g.items.map((it) => (
                <li key={it.to}>
                  <NavLink
                    to={it.to}
                    end={(it as any).end}
                    onClick={onNavigate}
                    title={collapsed ? it.label : undefined}
                    className={({ isActive }) =>
                      cn(
                        "flex h-9 items-center gap-3 rounded-md px-2 text-sm transition-colors",
                        collapsed && "justify-center",
                        isActive
                          ? "bg-primary text-primary-foreground font-medium shadow-soft"
                          : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                      )
                    }
                  >
                    <it.icon className="h-[18px] w-[18px] shrink-0" />
                    {!collapsed && <span className="truncate">{it.label}</span>}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-sidebar-border p-2 shrink-0 space-y-0.5">
        <button
          onClick={() => window.open("/", "_blank")}
          title={collapsed ? "View Site" : undefined}
          className={cn(
            "flex h-9 w-full items-center gap-3 rounded-md px-2 text-sm text-sidebar-foreground transition-colors hover:bg-sidebar-accent",
            collapsed && "justify-center",
          )}
        >
          <ExternalLink className="h-[18px] w-[18px] shrink-0" />
          {!collapsed && <span className="truncate">View Site</span>}
        </button>
        <button
          onClick={async () => { await signOut(); navigate("/"); }}
          title={collapsed ? "Logout" : undefined}
          className={cn(
            "flex h-9 w-full items-center gap-3 rounded-md px-2 text-sm text-sidebar-foreground transition-colors hover:bg-destructive/10 hover:text-destructive",
            collapsed && "justify-center",
          )}
        >
          <LogOut className="h-[18px] w-[18px] shrink-0" />
          {!collapsed && <span className="truncate">Logout</span>}
        </button>
      </div>
    </div>
  );
};

export const AdminLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  // Close mobile drawer on route change
  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  const desktopWidth = collapsed ? "md:w-[68px]" : "md:w-[260px]";

  return (
    <div className="min-h-screen w-full bg-muted/30">
      {/* Desktop fixed sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 hidden border-r border-sidebar-border transition-[width] duration-200 md:block",
          desktopWidth,
        )}
      >
        <SidebarInner
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((c) => !c)}
        />
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-black/50 animate-in fade-in"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-[280px] border-r border-sidebar-border shadow-2xl animate-in slide-in-from-left duration-200">
            <SidebarInner collapsed={false} onNavigate={() => setMobileOpen(false)} />
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-md text-sidebar-foreground hover:bg-sidebar-accent"
              aria-label="Close menu"
            >
              <X className="h-4 w-4" />
            </button>
          </aside>
        </div>
      )}

      {/* Main */}
      <div
        className={cn(
          "flex min-h-screen flex-col transition-[padding] duration-200",
          collapsed ? "md:pl-[68px]" : "md:pl-[260px]",
        )}
      >
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-border bg-card/80 px-4 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setMobileOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-md hover:bg-accent md:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="text-sm font-semibold text-muted-foreground">Admin Console</div>
          </div>
          <Button size="sm" variant="outline" onClick={() => window.open("/", "_blank")} className="gap-1.5">
            <ExternalLink className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">View Site</span>
          </Button>
        </header>
        <main className="flex-1 overflow-x-hidden p-4 md:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
