import { useEffect, useState } from "react";
import * as Icons from "lucide-react";
import { Code2, MapPin, Mail, Phone } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { DemoAdminButton } from "@/components/DemoAdminButton";

export const Footer = () => {
  const [settings, setSettings] = useState<any>({ company_name: "Hottered", phone: "", email: "", address: "", trade_license: "", helpline: "", tagline: "" });
  const [socials, setSocials] = useState<{ id: string; platform: string; url: string }[]>([]);

  useEffect(() => {
    (async () => {
      const [s, sl] = await Promise.all([
        supabase.from("site_settings").select("*").eq("id", "main").maybeSingle(),
        supabase.from("social_links").select("id,platform,url").order("sort_order"),
      ]);
      if (s.data) setSettings(s.data);
      setSocials(sl.data || []);
    })();
  }, []);

  return (
    <footer className="bg-gradient-deep text-primary-foreground">
      <div className="container mx-auto px-4 py-14">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-primary shadow-glow">
                <Code2 className="h-5 w-5" />
              </div>
              <span className="text-xl font-extrabold">{settings.company_name}</span>
            </div>
            <p className="mt-4 max-w-sm text-sm text-primary-foreground/70">{settings.tagline}</p>
            <div className="mt-6 space-y-2 text-sm text-primary-foreground/80">
              {settings.address && <p className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0" /> {settings.address}</p>}
              {settings.email && <p className="flex items-center gap-2"><Mail className="h-4 w-4" /> {settings.email}</p>}
              {settings.phone && <p className="flex items-center gap-2"><Phone className="h-4 w-4" /> {settings.phone}</p>}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider">Useful Links</h4>
            <ul className="mt-4 space-y-2 text-sm text-primary-foreground/70">
              <li><Link to="/p/about" className="transition-smooth hover:text-warning">About us</Link></li>
              <li><Link to="/#courses" className="transition-smooth hover:text-warning">Courses</Link></li>
              <li><Link to="/p/refund" className="transition-smooth hover:text-warning">Refund policy</Link></li>
              <li><Link to="/p/terms" className="transition-smooth hover:text-warning">Terms & Conditions</Link></li>
              <li><Link to="/p/privacy" className="transition-smooth hover:text-warning">Privacy Policy</Link></li>
              <li><Link to="/p/success-stories" className="transition-smooth hover:text-warning">Success Stories</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider">Follow Us</h4>
            <div className="mt-4 flex flex-wrap gap-3">
              {socials.map((s) => {
                const Ico = (Icons as any)[s.platform] || Icons.Globe;
                return (
                  <a key={s.id} href={s.url} target="_blank" rel="noreferrer" className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 transition-smooth hover:bg-gradient-primary hover:shadow-glow" aria-label={s.platform}>
                    <Ico className="h-4 w-4" />
                  </a>
                );
              })}
            </div>
            <h4 className="mt-6 text-sm font-bold uppercase tracking-wider">Helpline</h4>
            <p className="mt-2 text-sm text-primary-foreground/70">{settings.helpline}</p>
            <div className="mt-6"><DemoAdminButton /></div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-primary-foreground/60 md:flex-row">
          <p>Trade License: {settings.trade_license}</p>
          <p>© 2026 {settings.company_name}. All rights reserved.</p>
          <p>v 1.0.0</p>
        </div>
      </div>
    </footer>
  );
};
