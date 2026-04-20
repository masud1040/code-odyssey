import { Code2, Facebook, Instagram, Linkedin, Youtube, MapPin, Mail, Phone } from "lucide-react";

export const Footer = () => {
  return (
    <footer className="bg-gradient-deep text-primary-foreground">
      <div className="container mx-auto px-4 py-14">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-primary shadow-glow">
                <Code2 className="h-5 w-5" />
              </div>
              <span className="text-xl font-extrabold">Phitron</span>
            </div>
            <p className="mt-4 max-w-sm text-sm text-primary-foreground/70">
              Bangladesh-এর leading programming education platform. Build foundation, secure career.
            </p>
            <div className="mt-6 space-y-2 text-sm text-primary-foreground/80">
              <p className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0" /> Level-4, 34, Awal Centre, Banani, Dhaka</p>
              <p className="flex items-center gap-2"><Mail className="h-4 w-4" /> support@phitron.io</p>
              <p className="flex items-center gap-2"><Phone className="h-4 w-4" /> +880 1322-810881</p>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider">Useful Links</h4>
            <ul className="mt-4 space-y-2 text-sm text-primary-foreground/70">
              <li><a href="#" className="transition-smooth hover:text-warning">About us</a></li>
              <li><a href="#courses" className="transition-smooth hover:text-warning">Courses</a></li>
              <li><a href="#" className="transition-smooth hover:text-warning">Refund policy</a></li>
              <li><a href="#" className="transition-smooth hover:text-warning">Terms & Conditions</a></li>
              <li><a href="#" className="transition-smooth hover:text-warning">Privacy Policy</a></li>
              <li><a href="#" className="transition-smooth hover:text-warning">Success Stories</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider">Follow Us</h4>
            <div className="mt-4 flex gap-3">
              {[Facebook, Instagram, Linkedin, Youtube].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 transition-smooth hover:bg-gradient-primary hover:shadow-glow"
                  aria-label="Social link"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
            <h4 className="mt-6 text-sm font-bold uppercase tracking-wider">Helpline</h4>
            <p className="mt-2 text-sm text-primary-foreground/70">10AM - 5PM, Sat-Thu</p>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-primary-foreground/60 md:flex-row">
          <p>Trade License: 177159</p>
          <p>© 2026 Phitron.io. All rights reserved.</p>
          <p>v 1.0.0</p>
        </div>
      </div>
    </footer>
  );
};
