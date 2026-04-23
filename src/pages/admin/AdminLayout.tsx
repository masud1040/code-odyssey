import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { LayoutDashboard, BookOpen, Calendar, Sparkles, Map, Star, HelpCircle, Settings, Users, LogOut, Code2, Layers, Headphones } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const items = [
  { to: "/admin", end: true, label: "Overview", icon: LayoutDashboard },
  { to: "/admin/courses", label: "Courses", icon: BookOpen },
  { to: "/admin/content", label: "Course Content", icon: Layers },
  { to: "/admin/batches", label: "Batches", icon: Calendar },
  { to: "/admin/enrollments", label: "Enrollments", icon: Users },
  { to: "/admin/support", label: "Support Sessions", icon: Headphones },
  { to: "/admin/features", label: "Features", icon: Sparkles },
  { to: "/admin/roadmap", label: "Roadmap", icon: Map },
  { to: "/admin/testimonials", label: "Testimonials", icon: Star },
  { to: "/admin/faqs", label: "FAQs", icon: HelpCircle },
  { to: "/admin/settings", label: "Site Settings", icon: Settings },
];

export const AdminLayout = () => {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  return (
    <div className="flex min-h-screen w-full bg-muted/30">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 border-r border-border bg-card md:flex md:flex-col">
        <button onClick={() => navigate("/")} className="flex items-center gap-2 border-b border-border px-5 py-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-primary"><Code2 className="h-5 w-5 text-primary-foreground" /></div>
          <div className="text-left"><p className="text-sm font-extrabold">Phitron</p><p className="text-[10px] text-muted-foreground">Admin Panel</p></div>
        </button>
        <nav className="flex-1 space-y-1 p-3">
          {items.map((it) => (
            <NavLink key={it.to} to={it.to} end={it.end as any}
              className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-smooth ${isActive ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground"}`}>
              <it.icon className="h-4 w-4" /> {it.label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-border p-3">
          <button onClick={async () => { await signOut(); navigate("/"); }}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-destructive/10 hover:text-destructive">
            <LogOut className="h-4 w-4" /> Logout
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="flex w-full flex-col">
        <header className="sticky top-0 z-40 flex items-center justify-between border-b border-border bg-card px-4 py-3 md:hidden">
          <button onClick={() => navigate("/")} className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-primary"><Code2 className="h-4 w-4 text-primary-foreground" /></div>
            <span className="text-sm font-extrabold">Admin</span>
          </button>
          <button onClick={async () => { await signOut(); navigate("/"); }} className="text-xs font-medium text-muted-foreground"><LogOut className="inline h-4 w-4" /></button>
        </header>
        <nav className="sticky top-[57px] z-30 flex gap-1 overflow-x-auto border-b border-border bg-card px-2 py-2 md:hidden">
          {items.map((it) => (
            <NavLink key={it.to} to={it.to} end={it.end as any}
              className={({ isActive }) => `whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium ${isActive ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
              {it.label}
            </NavLink>
          ))}
        </nav>
        <main className="flex-1 p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
