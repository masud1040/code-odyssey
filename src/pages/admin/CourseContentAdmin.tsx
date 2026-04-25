import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Loader2, Plus, Trash2, Save, BookOpen, Calendar, Layers,
  Video, FileText, HelpCircle, ClipboardList, ChevronRight, ChevronLeft, Menu,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from "@/components/ui/sheet";

type Course = { id: string; title: string };
type Batch = { id: string; name: string; course_id: string; status: string };
type Module = {
  id: string; course_id: string; batch_id: string | null;
  week_number: number; module_number: number;
  title: string; description: string; sort_order: number;
};
type LessonType = "video" | "text" | "quiz" | "assignment";
type Question = { question: string; options: string[]; correctIndex: number };
type Lesson = {
  id: string; module_id: string; lesson_type: LessonType;
  title: string; video_url: string; duration: string; text_content: string;
  quiz_questions: Question[]; sort_order: number;
};

const TYPE_META: Record<LessonType, { label: string; icon: any; color: string }> = {
  video: { label: "Video", icon: Video, color: "text-primary" },
  text: { label: "Text/Notes", icon: FileText, color: "text-success" },
  quiz: { label: "Quiz", icon: HelpCircle, color: "text-warning" },
  assignment: { label: "Assignment", icon: ClipboardList, color: "text-destructive" },
};

export default function CourseContentAdmin() {
  const { toast } = useToast();
  const [courses, setCourses] = useState<Course[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [courseId, setCourseId] = useState<string>("");
  const [batchId, setBatchId] = useState<string>("");
  const [modules, setModules] = useState<Module[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeModuleId, setActiveModuleId] = useState<string | null>(null);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [savingLesson, setSavingLesson] = useState(false);

  // Initial load
  useEffect(() => {
    (async () => {
      const [c, b] = await Promise.all([
        supabase.from("courses").select("id,title").order("sort_order"),
        supabase.from("batches").select("id,name,course_id,status").order("name"),
      ]);
      setCourses((c.data as Course[]) || []);
      setBatches((b.data as Batch[]) || []);
      if (c.data?.[0]) setCourseId((c.data[0] as Course).id);
    })();
  }, []);

  const courseBatches = useMemo(
    () => batches.filter((b) => b.course_id === courseId),
    [batches, courseId]
  );

  // Auto-pick first batch when course changes
  useEffect(() => {
    if (courseBatches.length > 0) setBatchId(courseBatches[0].id);
    else setBatchId("");
  }, [courseId, courseBatches]);

  const loadModules = async () => {
    if (!courseId) return;
    setLoading(true);
    const q = supabase.from("course_modules").select("*").eq("course_id", courseId).order("sort_order");
    const { data } = batchId ? await q.eq("batch_id", batchId) : await q.is("batch_id", null);
    const mods = (data as Module[]) || [];
    setModules(mods);
    if (mods.length > 0) {
      const first = mods[0];
      setActiveModuleId(first.id);
      await loadLessons(first.id);
    } else {
      setActiveModuleId(null);
      setLessons([]);
      setActiveLessonId(null);
    }
    setLoading(false);
  };

  const loadLessons = async (moduleId: string) => {
    const { data } = await supabase.from("module_lessons").select("*").eq("module_id", moduleId).order("sort_order");
    const ls = ((data as any[]) || []).map((l) => ({
      ...l,
      quiz_questions: Array.isArray(l.quiz_questions) ? l.quiz_questions : [],
    })) as Lesson[];
    setLessons(ls);
    setActiveLessonId(ls[0]?.id || null);
  };

  useEffect(() => { loadModules(); /* eslint-disable-next-line */ }, [courseId, batchId]);

  // Group modules by week
  const moduleByWeek = useMemo(() => {
    const map: Record<number, Module[]> = {};
    modules.forEach((m) => {
      if (!map[m.week_number]) map[m.week_number] = [];
      map[m.week_number].push(m);
    });
    Object.values(map).forEach((arr) => arr.sort((a, b) => a.module_number - b.module_number));
    return map;
  }, [modules]);

  const weeks = useMemo(() => Object.keys(moduleByWeek).map(Number).sort((a, b) => a - b), [moduleByWeek]);

  const activeModule = modules.find((m) => m.id === activeModuleId) || null;
  const activeLesson = lessons.find((l) => l.id === activeLessonId) || null;
  const courseTitle = courses.find((c) => c.id === courseId)?.title || "";
  const batchName = courseBatches.find((b) => b.id === batchId)?.name || "All batches";

  // ============ MODULE OPS ============
  const addModule = async (weekNumber?: number) => {
    if (!courseId) return;
    const wk = weekNumber || (weeks[weeks.length - 1] || 0) + 1;
    const wkModules = moduleByWeek[wk] || [];
    const nextModNum = (wkModules[wkModules.length - 1]?.module_number || 0) + 1;
    const sort = modules.length;
    const { data, error } = await supabase.from("course_modules").insert({
      course_id: courseId,
      batch_id: batchId || null,
      week_number: wk,
      module_number: nextModNum,
      title: `Module ${nextModNum}: New Module`,
      description: "",
      sort_order: sort,
    }).select("*").single();
    if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
    setModules((p) => [...p, data as Module]);
    setActiveModuleId((data as Module).id);
    setLessons([]); setActiveLessonId(null);
    toast({ title: "Module added" });
  };

  const updateModule = async (id: string, patch: Partial<Module>) => {
    setModules((p) => p.map((m) => (m.id === id ? { ...m, ...patch } : m)));
    const { error } = await supabase.from("course_modules").update(patch).eq("id", id);
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
  };

  const removeModule = async (id: string) => {
    if (!confirm("Delete this module and all its lessons?")) return;
    await supabase.from("course_modules").delete().eq("id", id);
    setModules((p) => p.filter((m) => m.id !== id));
    if (activeModuleId === id) {
      const next = modules.find((m) => m.id !== id);
      setActiveModuleId(next?.id || null);
      if (next) loadLessons(next.id);
      else { setLessons([]); setActiveLessonId(null); }
    }
  };

  const selectModule = async (id: string) => {
    setActiveModuleId(id);
    await loadLessons(id);
  };

  // ============ LESSON OPS ============
  const addLesson = async (lessonType: LessonType) => {
    if (!activeModuleId) return;
    const sort = lessons.length;
    const titles: Record<LessonType, string> = {
      video: "New Video Lesson",
      text: "New Text/Notes",
      quiz: "New Quiz",
      assignment: "New Assignment",
    };
    const { data, error } = await supabase.from("module_lessons").insert({
      module_id: activeModuleId,
      lesson_type: lessonType,
      title: titles[lessonType],
      sort_order: sort,
      quiz_questions: lessonType === "quiz" ? [{ question: "", options: ["", "", "", ""], correctIndex: 0 }] : [],
    }).select("*").single();
    if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
    const newLesson = { ...(data as any), quiz_questions: Array.isArray((data as any).quiz_questions) ? (data as any).quiz_questions : [] } as Lesson;
    setLessons((p) => [...p, newLesson]);
    setActiveLessonId(newLesson.id);
  };

  const updateLessonLocal = (patch: Partial<Lesson>) => {
    if (!activeLessonId) return;
    setLessons((p) => p.map((l) => (l.id === activeLessonId ? { ...l, ...patch } : l)));
  };

  const saveLesson = async () => {
    if (!activeLesson) return;
    setSavingLesson(true);
    const { error } = await supabase.from("module_lessons").update({
      title: activeLesson.title,
      video_url: activeLesson.video_url,
      duration: activeLesson.duration,
      text_content: activeLesson.text_content,
      quiz_questions: activeLesson.quiz_questions as any,
      sort_order: activeLesson.sort_order,
    }).eq("id", activeLesson.id);
    setSavingLesson(false);
    if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
    toast({ title: "Lesson saved ✅" });
  };

  const removeLesson = async (id: string) => {
    if (!confirm("Delete this lesson?")) return;
    await supabase.from("module_lessons").delete().eq("id", id);
    const remaining = lessons.filter((l) => l.id !== id);
    setLessons(remaining);
    if (activeLessonId === id) setActiveLessonId(remaining[0]?.id || null);
  };

  // Quiz helpers
  const updateQuiz = (idx: number, patch: Partial<Question>) => {
    if (!activeLesson) return;
    const qs = [...activeLesson.quiz_questions];
    qs[idx] = { ...qs[idx], ...patch };
    updateLessonLocal({ quiz_questions: qs });
  };
  const addQuestion = () => {
    if (!activeLesson) return;
    updateLessonLocal({
      quiz_questions: [...activeLesson.quiz_questions, { question: "", options: ["", "", "", ""], correctIndex: 0 }],
    });
  };
  const removeQuestion = (idx: number) => {
    if (!activeLesson) return;
    updateLessonLocal({ quiz_questions: activeLesson.quiz_questions.filter((_, i) => i !== idx) });
  };

  // ============ Module navigation (prev/next) ============
  const moduleIdx = modules.findIndex((m) => m.id === activeModuleId);
  const goPrev = () => { if (moduleIdx > 0) selectModule(modules[moduleIdx - 1].id); };
  const goNext = () => { if (moduleIdx >= 0 && moduleIdx < modules.length - 1) selectModule(modules[moduleIdx + 1].id); };

  // ============ Modules sidebar component ============
  const ModulesSidebar = () => (
    <div className="flex h-full flex-col">
      <div className="border-b border-border p-3">
        <Button onClick={() => addModule()} disabled={!courseId} size="sm" className="w-full bg-gradient-primary">
          <Plus className="mr-1 h-4 w-4" />Add Module
        </Button>
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto p-3">
        {weeks.length === 0 && !loading && (
          <p className="py-8 text-center text-xs text-muted-foreground">No modules yet. Click "Add Module" to start.</p>
        )}
        {weeks.map((wk) => (
          <div key={wk}>
            <div className="mb-1 flex items-center justify-between px-1">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Week {wk}</p>
              <button onClick={() => addModule(wk)} className="text-muted-foreground hover:text-primary" aria-label="Add module to this week">
                <Plus className="h-3 w-3" />
              </button>
            </div>
            <div className="space-y-1">
              {moduleByWeek[wk].map((m) => (
                <button
                  key={m.id}
                  onClick={() => selectModule(m.id)}
                  className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-smooth ${
                    activeModuleId === m.id
                      ? "bg-primary text-primary-foreground font-semibold shadow-soft"
                      : "hover:bg-accent text-foreground"
                  }`}
                >
                  <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded text-[10px] font-bold ${
                    activeModuleId === m.id ? "bg-primary-foreground/20" : "bg-muted"
                  }`}>{m.module_number}</span>
                  <span className="flex-1 truncate">{m.title}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Header + Course/Batch picker */}
      <div>
        <h1 className="text-2xl font-extrabold md:text-3xl">Course Content</h1>
        <p className="text-sm text-muted-foreground">প্রতি batch এর জন্য Week → Module → Lessons (Video/Text/Quiz/Assignment) সাজাও</p>
      </div>

      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-2">
          <div>
            <Label className="text-xs">Course</Label>
            <Select value={courseId} onValueChange={setCourseId}>
              <SelectTrigger><SelectValue placeholder="Select course" /></SelectTrigger>
              <SelectContent>
                {courses.map((c) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs">Batch</Label>
            <Select value={batchId} onValueChange={setBatchId} disabled={courseBatches.length === 0}>
              <SelectTrigger><SelectValue placeholder={courseBatches.length === 0 ? "No batches — create one first" : "Select batch"} /></SelectTrigger>
              <SelectContent>
                {courseBatches.map((b) => (
                  <SelectItem key={b.id} value={b.id}>
                    {b.name} <span className="ml-1 text-xs text-muted-foreground">({b.status})</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg bg-muted/40 p-2 text-xs">
          <Badge variant="outline" className="gap-1"><BookOpen className="h-3 w-3" />{courseTitle || "—"}</Badge>
          <ChevronRight className="h-3 w-3 text-muted-foreground" />
          <Badge variant="outline" className="gap-1"><Calendar className="h-3 w-3" />{batchName}</Badge>
          <ChevronRight className="h-3 w-3 text-muted-foreground" />
          <Badge variant="outline" className="gap-1"><Layers className="h-3 w-3" />{modules.length} modules across {weeks.length} weeks</Badge>
        </div>
      </Card>

      {/* Mobile: modules sidebar in sheet */}
      <div className="lg:hidden">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" className="w-full justify-start gap-2">
              <Menu className="h-4 w-4" /> Browse Modules ({modules.length})
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-80 p-0">
            <SheetHeader className="border-b border-border p-4">
              <SheetTitle>All Modules</SheetTitle>
            </SheetHeader>
            <div className="h-[calc(100vh-65px)]"><ModulesSidebar /></div>
          </SheetContent>
        </Sheet>
      </div>

      {/* Main grid */}
      <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
        {/* Desktop sidebar */}
        <Card className="hidden h-[calc(100vh-280px)] min-h-[500px] overflow-hidden lg:block">
          <ModulesSidebar />
        </Card>

        {/* Editor */}
        <div className="min-w-0">
          {loading ? (
            <Card className="flex h-64 items-center justify-center"><Loader2 className="h-6 w-6 animate-spin" /></Card>
          ) : !activeModule ? (
            <Card className="flex h-64 flex-col items-center justify-center gap-3 text-center">
              <Layers className="h-10 w-10 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Select or create a module to start editing</p>
              <Button onClick={() => addModule()} disabled={!courseId} className="bg-gradient-primary">
                <Plus className="mr-1 h-4 w-4" />Add First Module
              </Button>
            </Card>
          ) : (
            <div className="space-y-4">
              {/* Module breadcrumb + nav */}
              <Card className="p-4">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <Badge variant="secondary">Week {activeModule.week_number}</Badge>
                    <ChevronRight className="h-3 w-3 text-muted-foreground" />
                    <Badge>Module {activeModule.module_number}</Badge>
                    <span className="text-muted-foreground">of {modules.length}</span>
                  </div>
                  <div className="flex gap-1">
                    <Button size="sm" variant="outline" onClick={goPrev} disabled={moduleIdx <= 0}><ChevronLeft className="h-4 w-4" /></Button>
                    <Button size="sm" variant="outline" onClick={goNext} disabled={moduleIdx >= modules.length - 1}><ChevronRight className="h-4 w-4" /></Button>
                    <Button size="sm" variant="outline" className="text-destructive" onClick={() => removeModule(activeModule.id)}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </div>
                <div className="grid gap-2 sm:grid-cols-[100px_100px_1fr]">
                  <div>
                    <Label className="text-xs">Week #</Label>
                    <Input type="number" value={activeModule.week_number}
                      onChange={(e) => updateModule(activeModule.id, { week_number: Number(e.target.value) })} />
                  </div>
                  <div>
                    <Label className="text-xs">Module #</Label>
                    <Input type="number" value={activeModule.module_number}
                      onChange={(e) => updateModule(activeModule.id, { module_number: Number(e.target.value) })} />
                  </div>
                  <div>
                    <Label className="text-xs">Module Title</Label>
                    <Input value={activeModule.title} onChange={(e) => updateModule(activeModule.id, { title: e.target.value })} />
                  </div>
                </div>
                <div className="mt-2">
                  <Label className="text-xs">Description</Label>
                  <Textarea rows={2} value={activeModule.description}
                    onChange={(e) => updateModule(activeModule.id, { description: e.target.value })} placeholder="Short overview of this module..." />
                </div>
              </Card>

              {/* Lessons row: tabs + add buttons */}
              <Card className="p-4">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold">Lessons in this Module</h3>
                  <Badge variant="secondary">{lessons.length} items</Badge>
                </div>
                <div className="mb-3 flex flex-wrap gap-2">
                  {(["video", "text", "quiz", "assignment"] as LessonType[]).map((t) => {
                    const meta = TYPE_META[t];
                    const Icon = meta.icon;
                    return (
                      <Button key={t} size="sm" variant="outline" onClick={() => addLesson(t)} className="gap-1.5">
                        <Icon className={`h-3.5 w-3.5 ${meta.color}`} /> Add {meta.label}
                      </Button>
                    );
                  })}
                </div>
                {lessons.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 border-t border-border pt-3">
                    {lessons.map((l) => {
                      const meta = TYPE_META[l.lesson_type];
                      const Icon = meta.icon;
                      return (
                        <button key={l.id} onClick={() => setActiveLessonId(l.id)}
                          className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition-smooth ${
                            activeLessonId === l.id
                              ? "border-primary bg-primary/10 font-bold text-primary"
                              : "border-border hover:bg-accent"
                          }`}>
                          <Icon className={`h-3 w-3 ${meta.color}`} />
                          <span className="max-w-[150px] truncate">{l.title}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </Card>

              {/* Active lesson editor */}
              {activeLesson && (
                <Card className="p-4">
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {(() => {
                        const meta = TYPE_META[activeLesson.lesson_type];
                        const Icon = meta.icon;
                        return (
                          <>
                            <div className={`flex h-9 w-9 items-center justify-center rounded-lg bg-muted ${meta.color}`}>
                              <Icon className="h-5 w-5" />
                            </div>
                            <div>
                              <p className="text-xs uppercase tracking-wider text-muted-foreground">{meta.label}</p>
                              <p className="font-bold">{activeLesson.title || "Untitled"}</p>
                            </div>
                          </>
                        );
                      })()}
                    </div>
                    <div className="flex gap-1">
                      <Button size="sm" onClick={saveLesson} disabled={savingLesson} className="bg-gradient-primary">
                        {savingLesson ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Save className="mr-1 h-4 w-4" />Save</>}
                      </Button>
                      <Button size="sm" variant="outline" className="text-destructive" onClick={() => removeLesson(activeLesson.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <Label className="text-xs">Lesson Title</Label>
                      <Input value={activeLesson.title} onChange={(e) => updateLessonLocal({ title: e.target.value })} />
                    </div>

                    {activeLesson.lesson_type === "video" && (
                      <>
                        <div className="grid gap-3 sm:grid-cols-[1fr_120px]">
                          <div>
                            <Label className="text-xs">Video URL (YouTube / mp4 / Vimeo)</Label>
                            <Input value={activeLesson.video_url} onChange={(e) => updateLessonLocal({ video_url: e.target.value })} placeholder="https://..." />
                          </div>
                          <div>
                            <Label className="text-xs">Duration</Label>
                            <Input value={activeLesson.duration} onChange={(e) => updateLessonLocal({ duration: e.target.value })} placeholder="11 min" />
                          </div>
                        </div>
                        <div>
                          <Label className="text-xs">Side Notes / Text (shown beside video)</Label>
                          <Textarea rows={6} value={activeLesson.text_content}
                            onChange={(e) => updateLessonLocal({ text_content: e.target.value })}
                            placeholder="Markdown-style notes, references, code snippets..." />
                        </div>
                      </>
                    )}

                    {activeLesson.lesson_type === "text" && (
                      <div>
                        <Label className="text-xs">Text Content</Label>
                        <Textarea rows={12} value={activeLesson.text_content}
                          onChange={(e) => updateLessonLocal({ text_content: e.target.value })}
                          placeholder="Article, notes, reading material..." />
                      </div>
                    )}

                    {activeLesson.lesson_type === "quiz" && (
                      <div className="space-y-3">
                        {activeLesson.quiz_questions.map((q, qi) => (
                          <Card key={qi} className="space-y-2 bg-muted/30 p-3">
                            <div className="flex items-center justify-between">
                              <p className="text-xs font-bold">Question {qi + 1}</p>
                              <Button size="sm" variant="ghost" className="text-destructive" onClick={() => removeQuestion(qi)}>
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                            <Textarea rows={2} placeholder="Question text..." value={q.question}
                              onChange={(e) => updateQuiz(qi, { question: e.target.value })} />
                            <div className="space-y-1">
                              {q.options.map((opt, oi) => (
                                <div key={oi} className="flex items-center gap-2">
                                  <button onClick={() => updateQuiz(qi, { correctIndex: oi })}
                                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                                      q.correctIndex === oi ? "bg-success text-success-foreground" : "border border-border bg-card"
                                    }`}
                                    title="Mark as correct">
                                    {String.fromCharCode(65 + oi)}
                                  </button>
                                  <Input placeholder={`Option ${String.fromCharCode(65 + oi)}`} value={opt}
                                    onChange={(e) => {
                                      const opts = [...q.options]; opts[oi] = e.target.value;
                                      updateQuiz(qi, { options: opts });
                                    }} />
                                </div>
                              ))}
                            </div>
                            <p className="text-[10px] text-muted-foreground">Click letter circle to mark correct answer</p>
                          </Card>
                        ))}
                        <Button size="sm" variant="outline" onClick={addQuestion}>
                          <Plus className="mr-1 h-4 w-4" />Add Question
                        </Button>
                      </div>
                    )}

                    {activeLesson.lesson_type === "assignment" && (
                      <div>
                        <Label className="text-xs">Assignment Instructions</Label>
                        <Textarea rows={6} value={activeLesson.text_content}
                          onChange={(e) => updateLessonLocal({ text_content: e.target.value })}
                          placeholder="Describe what students need to submit..." />
                        <p className="mt-2 rounded-md bg-muted/50 p-2 text-xs text-muted-foreground">
                          📝 Students will see a single text input field & submit button below the instructions.
                        </p>
                      </div>
                    )}
                  </div>
                </Card>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
