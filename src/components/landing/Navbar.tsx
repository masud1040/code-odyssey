import { useState } from "react";
import { Menu, X, Code2, LayoutDashboard, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useAdmin } from "@/hooks/useAdmin";
import { useSiteSettings } from "@/hooks/useSiteSettings";

const links = [
  { label: "Courses", href: "#courses" },
  { label: "Features", href: "#features" },
  { label: "Roadmap", href: "#roadmap" },
  { label: "Reviews", href: "#testimonials" },
  { label: "FAQ", href: "#faq" },
];

export const Navbar = () => {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, signOut } = useAuth();
  const { isAdmin } = useAdmin();
  const { settings } = useSiteSettings();
  const isHome = location.pathname === "/";

  const handleNavClick = (href: string) => {
    setOpen(false);
    if (isHome) {
      document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
    } else {
      navigate("/" + href);
    }
  };

  const goToCourses = () => {
    setOpen(false);
    if (isHome) document.querySelector("#courses")?.scrollIntoView({ behavior: "smooth" });
    else navigate("/#courses");
  };

  const handleLogout = async () => {
    await signOut();
    setOpen(false);
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/80 backdrop-blur-md">
      <nav className="container mx-auto flex h-16 items-center justify-between px-4">
        <button onClick={() => navigate("/")} className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-primary shadow-soft">
            <Code2 className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="text-xl font-extrabold tracking-tight">{settings.company_name}</span>
        </button>

        <div className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <button key={l.href} onClick={() => handleNavClick(l.href)} className="text-sm font-medium text-muted-foreground transition-smooth hover:text-primary">
              {l.label}
            </button>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              {isAdmin && <Button variant="ghost" size="sm" onClick={() => navigate("/admin")}><Shield className="mr-1 h-4 w-4 text-warning" /> Admin</Button>}
              <Button variant="ghost" size="sm" onClick={() => navigate("/dashboard")}>
                <LayoutDashboard className="mr-1 h-4 w-4" /> Dashboard
              </Button>
              <Button variant="outline" size="sm" onClick={handleLogout}>Logout</Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" onClick={() => navigate("/auth")}>Login</Button>
              <Button size="sm" className="bg-gradient-primary shadow-soft hover:shadow-elegant transition-smooth" onClick={goToCourses}>
                Enroll Now
              </Button>
            </>
          )}
        </div>

        <button className="md:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu">
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {open && (
        <div className="border-t border-border bg-background md:hidden">
          <div className="container mx-auto flex flex-col gap-1 px-4 py-4">
            {links.map((l) => (
              <button key={l.href} onClick={() => handleNavClick(l.href)} className="rounded-lg px-3 py-2 text-left text-sm font-medium text-muted-foreground hover:bg-accent hover:text-primary">
                {l.label}
              </button>
            ))}
            <div className="mt-2 flex gap-2">
              {user ? (
                <>
                  <Button variant="outline" size="sm" className="flex-1" onClick={() => { setOpen(false); navigate("/dashboard"); }}>Dashboard</Button>
                  <Button size="sm" className="flex-1" onClick={handleLogout}>Logout</Button>
                </>
              ) : (
                <>
                  <Button variant="outline" size="sm" className="flex-1" onClick={() => { setOpen(false); navigate("/auth"); }}>Login</Button>
                  <Button size="sm" className="flex-1 bg-gradient-primary" onClick={goToCourses}>Enroll</Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
