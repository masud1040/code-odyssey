import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, BookOpen, Calendar, Sparkles, Map, Star, HelpCircle,
  Settings, Users, LogOut, Code2, Layers, Headphones, ExternalLink, ClipboardList, FileText, Inbox,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger,
  SidebarHeader, SidebarFooter, useSidebar,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";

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
      { to: "/admin/pages", label: "Pages (About, Privacy…)", icon: FileText },
      { to: "/admin/settings", label: "Site Settings", icon: Settings },
    ],
  },
];

const AppSidebar = () => {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const navigate = useNavigate();
  const { signOut } = useAuth();

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarHeader className="border-b border-border">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 px-2 py-2 transition-smooth hover:opacity-80"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-primary shadow-soft">
            <Code2 className="h-5 w-5 text-primary-foreground" />
          </div>
          {!collapsed && (
            <div className="text-left">
              <p className="text-sm font-extrabold leading-none">Phitron</p>
              <p className="mt-0.5 text-[10px] uppercase tracking-wider text-muted-foreground">Admin Panel</p>
            </div>
          )}
        </button>
      </SidebarHeader>

      <SidebarContent>
        {groups.map((g) => (
          <SidebarGroup key={g.label}>
            {!collapsed && <SidebarGroupLabel>{g.label}</SidebarGroupLabel>}
            <SidebarGroupContent>
              <SidebarMenu>
                {g.items.map((it) => (
                  <SidebarMenuItem key={it.to}>
                    <SidebarMenuButton asChild tooltip={it.label}>
                      <NavLink
                        to={it.to}
                        end={(it as any).end}
                        className={({ isActive }) =>
                          `flex items-center gap-3 rounded-lg ${
                            isActive
                              ? "!bg-primary !text-primary-foreground font-semibold shadow-soft"
                              : "!text-slate-900 dark:!text-slate-100 hover:!bg-slate-100 dark:hover:!bg-slate-800"
                          }`
                        }
                      >
                        <it.icon className="h-4 w-4 shrink-0" />
                        <span>{it.label}</span>
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="View Site">
              <button onClick={() => navigate("/")} className="!text-slate-900 dark:!text-slate-100 hover:!bg-slate-100 dark:hover:!bg-slate-800">
                <ExternalLink className="h-4 w-4" />
                <span>View Site</span>
              </button>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              tooltip="Logout"
            >
              <button
                onClick={async () => { await signOut(); navigate("/"); }}
                className="!text-slate-900 dark:!text-slate-100 hover:!bg-destructive/10 hover:!text-destructive"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
};

export const AdminLayout = () => {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-muted/30">
        <AppSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-border bg-card/80 px-4 backdrop-blur-md">
            <div className="flex items-center gap-2">
              <SidebarTrigger />
              <div className="hidden text-sm font-semibold text-muted-foreground sm:block">Admin Console</div>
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
    </SidebarProvider>
  );
};
