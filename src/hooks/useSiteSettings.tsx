import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type SiteSettings = {
  id: string;
  company_name: string;
  tagline: string;
  phone: string;
  email: string;
  address: string;
  trade_license: string;
  helpline: string;
  hero_badge: string;
  hero_badge_status: string; // open | closed | upcoming
  next_batch_start: string;
  next_batch_end: string;
  stat1_value: string; stat1_label: string;
  stat2_value: string; stat2_label: string;
  stat3_value: string; stat3_label: string;
  counselling_phone: string;
  hero_banner_enabled: boolean;
  hero_video_url: string;
};

const DEFAULTS: SiteSettings = {
  id: "main", company_name: "Hottered", tagline: "", phone: "", email: "", address: "",
  trade_license: "", helpline: "",
  hero_badge: "Enrollment Open · ব্যাচ ৮", hero_badge_status: "open",
  next_batch_start: "September 10, 2026", next_batch_end: "September 24, 2026",
  stat1_value: "৬০০+", stat1_label: "Competitive Programmers",
  stat2_value: "৬৫০০+", stat2_label: "Academic Success",
  stat3_value: "২০০+", stat3_label: "Job Placements",
  counselling_phone: "01894164643",
  hero_banner_enabled: true,
  hero_video_url: "",
};

export function useSiteSettings() {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULTS);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    supabase.from("site_settings").select("*").eq("id", "main").maybeSingle()
      .then(({ data }) => { if (data) setSettings({ ...DEFAULTS, ...(data as any) }); setLoading(false); });
  }, []);
  return { settings, loading };
}
