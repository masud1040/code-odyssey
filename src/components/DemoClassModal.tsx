import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PlayCircle, Clock } from "lucide-react";
import type { DemoClass } from "@/data/courses";

interface Props {
  open: boolean;
  onClose: () => void;
  demoClasses: DemoClass[];
  courseTitle: string;
}

export const DemoClassModal = ({ open, onClose, demoClasses, courseTitle }: Props) => {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-h-[80vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-lg">Demo Classes — {courseTitle}</DialogTitle>
        </DialogHeader>
        <div className="mt-2 space-y-3">
          {demoClasses.map((dc, i) => (
            <a
              key={i}
              href={dc.videoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-4 rounded-xl border border-border bg-card p-4 transition-smooth hover:border-primary/30 hover:bg-primary/5"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                <PlayCircle className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-sm">{dc.title}</p>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" /> {dc.duration}
                </p>
              </div>
            </a>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
};
