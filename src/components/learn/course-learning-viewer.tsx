"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  Circle,
  Play,
  FileText,
  Award,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Bookmark,
  Share2,
  ArrowLeft,
  Clock,
  ExternalLink,
  Plus,
  StickyNote,
} from "lucide-react";
import { toast } from "sonner";
import { StudentCourse, StudentLesson, StudyHighlight, HighlightColor } from "@/types/learn";
import { UniversalMediaPlayer } from "./universal-media-player";
import { NeuralAudioPlayer } from "./neural-audio-player";
import { AmbientFocusModal } from "./ambient-focus-modal";
import { CertificateModal } from "./certificate-modal";
import { StudyNotebookDrawer } from "./study-notebook-drawer";

interface CourseLearningViewerProps {
  initialCourse: StudentCourse;
  studentName: string;
}

export function CourseLearningViewer({
  initialCourse,
  studentName,
}: CourseLearningViewerProps) {
  const [course, setCourse] = useState<StudentCourse>(initialCourse);
  const [activeLessonId, setActiveLessonId] = useState<string>(
    initialCourse.lessons[0]?.id || "",
  );
  const [isSavingProgress, setIsSavingProgress] = useState(false);

  // Modals
  const [isFocusModalOpen, setIsFocusModalOpen] = useState(false);
  const [isNotebookOpen, setIsNotebookOpen] = useState(false);
  const [isCertModalOpen, setIsCertModalOpen] = useState(false);

  // Text selection & Highlighting state
  const [highlights, setHighlights] = useState<StudyHighlight[]>([]);
  const [selectedText, setSelectedText] = useState<string>("");
  const [floatingPos, setFloatingPos] = useState<{ x: number; y: number } | null>(null);
  const [isNoteInputOpen, setIsNoteInputOpen] = useState<boolean>(false);
  const [noteInputText, setNoteInputText] = useState<string>("");

  const contentRef = useRef<HTMLDivElement | null>(null);

  // Active Lesson
  const activeLesson =
    course.lessons.find((l) => l.id === activeLessonId) || course.lessons[0];
  const activeIndex = course.lessons.findIndex((l) => l.id === activeLesson?.id);
  const prevLesson = activeIndex > 0 ? course.lessons[activeIndex - 1] : null;
  const nextLesson =
    activeIndex < course.lessons.length - 1 ? course.lessons[activeIndex + 1] : null;

  // Load highlights from localStorage on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = localStorage.getItem(`highlights_${course.id}`);
    if (!saved) return;
    Promise.resolve().then(() => {
      try {
        setHighlights(JSON.parse(saved));
      } catch {
        // ignore parsing error
      }
    });
  }, [course.id]);

  // Save highlights to localStorage
  const saveHighlights = (newHighlights: StudyHighlight[]) => {
    setHighlights(newHighlights);
    if (typeof window !== "undefined") {
      localStorage.setItem(`highlights_${course.id}`, JSON.stringify(newHighlights));
    }
  };

  // Selection Handler
  const handleMouseUp = () => {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed) {
      if (!isNoteInputOpen) {
        setFloatingPos(null);
        setSelectedText("");
      }
      return;
    }

    const text = selection.toString().trim();
    if (text.length > 3) {
      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      setSelectedText(text);
      setFloatingPos({
        x: Math.max(16, rect.left + rect.width / 2),
        y: Math.max(16, rect.top - 12),
      });
    }
  };

  const handleApplyHighlight = (color: HighlightColor) => {
    if (!selectedText || !activeLesson) return;

    const newHighlight: StudyHighlight = {
      id: `hl_${crypto.randomUUID().slice(0, 8)}`,
      courseId: course.id,
      lessonId: activeLesson.id,
      lessonTitle: activeLesson.title,
      selectedText,
      color,
      note: noteInputText.trim() || undefined,
      createdAt: new Date().toISOString(),
    };

    saveHighlights([newHighlight, ...highlights]);
    window.getSelection()?.removeAllRanges();
    setFloatingPos(null);
    setSelectedText("");
    setIsNoteInputOpen(false);
    setNoteInputText("");
    toast.success("Quote saved to Study Notebook");
  };

  const handleDeleteHighlight = (id: string) => {
    saveHighlights(highlights.filter((h) => h.id !== id));
  };

  // Toggle Lesson Completion with real API
  const handleToggleCompletion = async (targetLesson: StudentLesson) => {
    setIsSavingProgress(true);
    const newCompleted = !targetLesson.isCompleted;

    try {
      const res = await fetch(`/api/course-progress/${targetLesson.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          completed: newCompleted,
          lastPositionSeconds: 0,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Unable to update progress");
      }

      // Update local course state
      const updatedLessons = course.lessons.map((l) =>
        l.id === targetLesson.id ? { ...l, isCompleted: newCompleted } : l,
      );
      const completedCount = updatedLessons.filter((l) => l.isCompleted).length;
      const rate = updatedLessons.length
        ? completedCount / updatedLessons.length
        : 0;

      setCourse({
        ...course,
        lessons: updatedLessons,
        completedLessons: completedCount,
        completionRate: rate,
      });

      if (newCompleted) {
        toast.success(`Completed: ${targetLesson.title}`);
        if (rate === 1) {
          toast.success("Congratulations! You completed 100% of the course!", {
            duration: 6000,
          });
          setIsCertModalOpen(true);
        }
      } else {
        toast.info(`Marked as incomplete: ${targetLesson.title}`);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Unable to save progress";
      toast.error(message);
    } finally {
      setIsSavingProgress(false);
    }
  };

  const activeLessonHighlights = highlights.filter(
    (h) => h.lessonId === activeLesson?.id,
  );

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-md border-b border-white/10 px-4 sm:px-6 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Link
            href="/dashboard/courses"
            className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white transition-all flex items-center space-x-1.5 text-xs font-semibold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">My Courses</span>
          </Link>

          <div className="h-4 w-px bg-white/20 hidden sm:block" />

          <div>
            <h1 className="text-sm sm:text-base font-bold text-white truncate max-w-xs sm:max-w-md">
              {course.title}
            </h1>
            <div className="flex items-center space-x-2 text-[11px] text-slate-400">
              <span>
                {course.completedLessons} of {course.lessons.length} lessons (
                {Math.round(course.completionRate * 100)}%)
              </span>
              <span>•</span>
              <span className="capitalize">{course.difficulty}</span>
            </div>
          </div>
        </div>

        {/* Right Tools Bar */}
        <div className="flex items-center space-x-2">
          {/* Ambient Focus Modal Button */}
          <button
            type="button"
            onClick={() => setIsFocusModalOpen(true)}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white text-xs font-medium transition-all cursor-pointer"
            title="Open Ambient Focus Studio"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden md:inline">Focus Mode</span>
          </button>

          {/* Study Notebook Button */}
          <button
            type="button"
            onClick={() => setIsNotebookOpen(true)}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white text-xs font-medium transition-all relative cursor-pointer"
            title="Open Study Notebook"
          >
            <Bookmark className="w-3.5 h-3.5 text-[#7A1F2B]" />
            <span className="hidden md:inline">Notes</span>
            {highlights.length > 0 && (
              <span className="ml-1 px-1.5 py-0.2 bg-[#7A1F2B] text-white text-[10px] font-bold rounded-full">
                {highlights.length}
              </span>
            )}
          </button>

          {/* Certificate Button */}
          <button
            type="button"
            onClick={() => setIsCertModalOpen(true)}
            className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              course.completionRate === 1
                ? "bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 shadow-md shadow-amber-500/20 animate-pulse"
                : "bg-white/5 hover:bg-white/15 text-slate-400"
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Certificate</span>
          </button>
        </div>
      </header>

      {/* Main Learning Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Left Side: Lesson Stage (Video + Reading + Audio) */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6">
          {activeLesson ? (
            <>
              {/* Media Player */}
              <UniversalMediaPlayer
                key={activeLesson.id}
                mediaUrl={activeLesson.videoUrl}
                title={activeLesson.title}
                posterUrl={course.coverUrl}
                durationMinutes={activeLesson.durationMinutes}
                onEnded={() => {
                  if (!activeLesson.isCompleted) {
                    handleToggleCompletion(activeLesson);
                  }
                }}
              />

              {/* Lesson Controls & Completion Bar */}
              <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#7A1F2B]/20 text-rose-300 text-xs font-bold uppercase tracking-wider">
                      Lesson {activeIndex + 1}
                    </span>
                    <span className="text-xs text-slate-400 flex items-center space-x-1">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{activeLesson.durationMinutes} mins</span>
                    </span>
                  </div>
                  <h2 className="text-xl font-bold text-white mt-1">
                    {activeLesson.title}
                  </h2>
                </div>

                <div className="flex items-center space-x-3 w-full sm:w-auto justify-between sm:justify-end">
                  <button
                    type="button"
                    onClick={() => handleToggleCompletion(activeLesson)}
                    disabled={isSavingProgress}
                    className={`inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeLesson.isCompleted
                        ? "bg-emerald-600/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-600/30"
                        : "bg-[#7A1F2B] hover:bg-[#621822] text-white shadow-lg"
                    }`}
                  >
                    <CheckCircle2
                      className={`w-4 h-4 ${
                        activeLesson.isCompleted ? "text-emerald-400" : ""
                      }`}
                    />
                    <span>
                      {activeLesson.isCompleted
                        ? "Completed"
                        : "Mark as Complete"}
                    </span>
                  </button>

                  <div className="flex items-center space-x-1">
                    <button
                      type="button"
                      disabled={!prevLesson}
                      onClick={() => prevLesson && setActiveLessonId(prevLesson.id)}
                      className="p-2 rounded-xl bg-white/5 hover:bg-white/15 disabled:opacity-30 disabled:pointer-events-none text-white transition-colors cursor-pointer"
                      title="Previous Lesson"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={!nextLesson}
                      onClick={() => nextLesson && setActiveLessonId(nextLesson.id)}
                      className="p-2 rounded-xl bg-white/5 hover:bg-white/15 disabled:opacity-30 disabled:pointer-events-none text-white transition-colors cursor-pointer"
                      title="Next Lesson"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Neural Audiobook Player */}
              {activeLesson.content && (
                <NeuralAudioPlayer
                  lessonTitle={activeLesson.title}
                  courseTitle={course.title}
                  content={activeLesson.content}
                />
              )}

              {/* Reading Pane & Inline Highlighter */}
              <div
                ref={contentRef}
                onMouseUp={handleMouseUp}
                className="rounded-2xl border border-white/10 bg-slate-950/40 p-6 sm:p-8 space-y-4 relative"
              >
                {/* Floating Highlight Toolbar */}
                {floatingPos && selectedText && (
                  <div
                    style={{
                      position: "fixed",
                      left: `${floatingPos.x}px`,
                      top: `${floatingPos.y}px`,
                      transform: "translate(-50%, -100%)",
                    }}
                    className="z-50 bg-slate-900 border border-white/20 rounded-2xl shadow-2xl p-2 flex flex-col space-y-2 animate-in fade-in zoom-in-95 duration-150"
                  >
                    <div className="flex items-center space-x-1.5">
                      {(["yellow", "green", "blue", "rose", "purple"] as HighlightColor[]).map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => handleApplyHighlight(c)}
                          className={`w-5 h-5 rounded-full transition-transform hover:scale-125 cursor-pointer ${
                            c === "yellow"
                              ? "bg-amber-400"
                              : c === "green"
                              ? "bg-emerald-400"
                              : c === "blue"
                              ? "bg-sky-400"
                              : c === "rose"
                              ? "bg-rose-400"
                              : "bg-purple-400"
                          }`}
                          title={`Highlight in ${c}`}
                        />
                      ))}
                      <div className="w-px h-4 bg-white/20 mx-1" />
                      <button
                        type="button"
                        onClick={() => setIsNoteInputOpen(!isNoteInputOpen)}
                        className="p-1 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white"
                        title="Add Note"
                      >
                        <StickyNote className="w-4 h-4" />
                      </button>
                    </div>

                    {isNoteInputOpen && (
                      <div className="pt-1 flex items-center space-x-1.5">
                        <input
                          type="text"
                          value={noteInputText}
                          onChange={(e) => setNoteInputText(e.target.value)}
                          placeholder="Add study margin note..."
                          className="px-2.5 py-1 text-xs bg-slate-800 border border-white/10 rounded-lg text-white focus:outline-hidden focus:ring-1 focus:ring-rose-500 w-48"
                        />
                        <button
                          type="button"
                          onClick={() => handleApplyHighlight("yellow")}
                          className="px-2 py-1 bg-[#7A1F2B] text-white text-[10px] font-bold rounded-lg cursor-pointer"
                        >
                          Save
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between pb-3 border-b border-white/10">
                  <div className="flex items-center space-x-2 text-xs font-bold text-slate-300 uppercase tracking-wider">
                    <FileText className="w-4 h-4 text-[#7A1F2B]" />
                    <span>Lesson Syllabus & Reading Notes</span>
                  </div>
                  {activeLessonHighlights.length > 0 && (
                    <span className="text-[11px] text-amber-400">
                      {activeLessonHighlights.length} note
                      {activeLessonHighlights.length === 1 ? "" : "s"} in this lesson
                    </span>
                  )}
                </div>

                <div className="prose prose-invert max-w-none text-slate-300 text-sm leading-relaxed whitespace-pre-wrap font-sans select-text">
                  {activeLesson.content || activeLesson.description}
                </div>
              </div>
            </>
          ) : (
            <div className="h-96 flex items-center justify-center text-slate-400">
              No lesson selected.
            </div>
          )}
        </main>

        {/* Right Side: Curriculum Sidebar */}
        <aside className="w-full lg:w-80 xl:w-96 bg-slate-950/80 border-t lg:border-t-0 lg:border-l border-white/10 flex flex-col shrink-0">
          <div className="p-4 border-b border-white/10">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Course Curriculum
            </h3>
            <p className="text-xs text-white font-semibold mt-0.5">
              {course.lessons.length} Modules & Lectures
            </p>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
            {course.lessons.map((lesson, idx) => {
              const isActive = lesson.id === activeLessonId;
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => setActiveLessonId(lesson.id)}
                  className={`w-full text-left p-3.5 rounded-2xl transition-all flex items-start space-x-3 cursor-pointer ${
                    isActive
                      ? "bg-[#7A1F2B]/30 border border-[#7A1F2B]/50 text-white"
                      : "hover:bg-white/5 border border-transparent text-slate-300"
                  }`}
                >
                  <div className="pt-0.5 shrink-0">
                    {lesson.isCompleted ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Circle className="w-4 h-4 text-slate-500" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span className="font-mono">Lesson {idx + 1}</span>
                      <span>{lesson.durationMinutes}m</span>
                    </div>
                    <h4
                      className={`text-xs font-semibold truncate mt-0.5 ${
                        isActive ? "text-white" : "text-slate-200"
                      }`}
                    >
                      {lesson.title}
                    </h4>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>
      </div>

      {/* Modals & Drawers */}
      <AmbientFocusModal
        isOpen={isFocusModalOpen}
        onClose={() => setIsFocusModalOpen(false)}
        courseTitle={course.title}
      />

      <StudyNotebookDrawer
        isOpen={isNotebookOpen}
        onClose={() => setIsNotebookOpen(false)}
        highlights={highlights}
        onDeleteHighlight={handleDeleteHighlight}
        onSelectLesson={(id) => {
          setActiveLessonId(id);
          setIsNotebookOpen(false);
        }}
        courseTitle={course.title}
      />

      <CertificateModal
        isOpen={isCertModalOpen}
        onClose={() => setIsCertModalOpen(false)}
        courseTitle={course.title}
        studentName={studentName}
      />
    </div>
  );
}
