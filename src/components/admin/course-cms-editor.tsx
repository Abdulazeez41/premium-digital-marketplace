"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Course, Lesson, ProductType } from "@prisma/client";
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  Clock,
  Edit3,
  ExternalLink,
  Eye,
  Film,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MediaPickerModal } from "@/components/admin/media-picker-modal";

type CourseWithLessons = Course & {
  lessons: Lesson[];
};

interface CourseCmsEditorProps {
  productId: string;
  productSlug: string;
  productType: ProductType;
  initialCourse: CourseWithLessons | null;
}

interface LessonDraft {
  id?: string;
  title: string;
  slug: string;
  description: string;
  content: string;
  videoUrl: string;
  durationMinutes: number;
  isPreview: boolean;
}

const emptyDraft: LessonDraft = {
  title: "",
  slug: "",
  description: "",
  content: "",
  videoUrl: "",
  durationMinutes: 15,
  isPreview: false,
};

export function CourseCmsEditor({
  productId,
  productSlug,
  productType,
  initialCourse,
}: CourseCmsEditorProps) {
  const router = useRouter();

  // Course settings state
  const [difficulty, setDifficulty] = useState(
    initialCourse?.difficulty || "Intermediate",
  );
  const [durationMinutes, setDurationMinutes] = useState<number>(
    initialCourse?.durationMinutes || 0,
  );
  const [trailerUrl, setTrailerUrl] = useState(
    initialCourse?.trailerUrl || "",
  );
  const [outcomesText, setOutcomesText] = useState(
    Array.isArray(initialCourse?.outcomes)
      ? (initialCourse.outcomes as string[]).join("\n")
      : "",
  );
  const [isSavingCourse, setIsSavingCourse] = useState(false);

  // Lessons state
  const [lessons, setLessons] = useState<Lesson[]>(
    initialCourse?.lessons || [],
  );
  const [editingLesson, setEditingLesson] = useState<LessonDraft | null>(null);
  const [isSavingLesson, setIsSavingLesson] = useState(false);
  const [isReordering, setIsReordering] = useState(false);
  const [isVideoPickerOpen, setIsVideoPickerOpen] = useState(false);

  if (productType !== "COURSE") {
    return (
      <Card className="border-dashed border-[#D4D4D8] bg-[#FAFAFA]">
        <CardContent className="p-6 text-center text-sm text-[#666666]">
          <BookOpen className="mx-auto mb-2 h-6 w-6 text-[#999999]" />
          <p className="font-medium text-[#1F1F1F]">
            Course & Lesson Curriculum CMS
          </p>
          <p className="mt-1">
            Change the product type to <strong>COURSE</strong> and save above to
            manage course settings, modules, video URLs, and lessons.
          </p>
        </CardContent>
      </Card>
    );
  }

  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingCourse(true);

    try {
      const outcomes = outcomesText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);

      const response = await fetch(`/api/admin/products/${productId}/course`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          difficulty,
          durationMinutes: Number(durationMinutes) || 0,
          trailerUrl: trailerUrl.trim() || null,
          outcomes,
        }),
      });

      const result = await response.json();
      if (!response.ok) {
        toast.error(result.message || "Unable to save course settings.");
        return;
      }

      toast.success("Course settings saved.");
      router.refresh();
    } catch {
      toast.error("Unable to save course settings.");
    } finally {
      setIsSavingCourse(false);
    }
  };

  const handleAutoSumDuration = () => {
    const total = lessons.reduce((sum, l) => sum + (l.durationMinutes || 0), 0);
    setDurationMinutes(total);
    toast.info(`Calculated ${total} minutes from ${lessons.length} lessons.`);
  };

  const handleSaveLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLesson) return;

    setIsSavingLesson(true);
    try {
      const isEdit = Boolean(editingLesson.id);
      const url = isEdit
        ? `/api/admin/lessons/${editingLesson.id}`
        : `/api/admin/products/${productId}/lessons`;

      const response = await fetch(url, {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editingLesson.title,
          slug: editingLesson.slug.trim() || undefined,
          description: editingLesson.description,
          content: editingLesson.content,
          videoUrl: editingLesson.videoUrl.trim(),
          durationMinutes: Number(editingLesson.durationMinutes) || 0,
          isPreview: editingLesson.isPreview,
        }),
      });

      const result = await response.json();
      if (!response.ok) {
        toast.error(result.message || "Unable to save lesson.");
        return;
      }

      if (isEdit) {
        setLessons((prev) =>
          prev.map((l) => (l.id === result.id ? result : l)),
        );
        toast.success("Lesson updated.");
      } else {
        setLessons((prev) => [...prev, result]);
        toast.success("Lesson added to curriculum.");
      }

      setEditingLesson(null);
      router.refresh();
    } catch {
      toast.error("Unable to save lesson.");
    } finally {
      setIsSavingLesson(false);
    }
  };

  const handleDeleteLesson = async (lesson: Lesson) => {
    if (!confirm(`Delete lesson "${lesson.title}"? This cannot be undone.`)) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/lessons/${lesson.id}`, {
        method: "DELETE",
      });
      const result = await response.json();
      if (!response.ok) {
        toast.error(result.message || "Unable to delete lesson.");
        return;
      }

      const remaining = lessons
        .filter((l) => l.id !== lesson.id)
        .map((l, idx) => ({ ...l, position: idx + 1 }));
      setLessons(remaining);
      if (editingLesson?.id === lesson.id) {
        setEditingLesson(null);
      }
      toast.success("Lesson deleted.");
      router.refresh();
    } catch {
      toast.error("Unable to delete lesson.");
    }
  };

  const handleMoveLesson = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= lessons.length || isReordering) {
      return;
    }

    const updated = [...lessons];
    const [moved] = updated.splice(index, 1);
    updated.splice(targetIndex, 0, moved);

    const optimistic = updated.map((l, idx) => ({ ...l, position: idx + 1 }));
    setLessons(optimistic);
    setIsReordering(true);

    try {
      const response = await fetch(
        `/api/admin/products/${productId}/lessons/reorder`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            lessonIds: optimistic.map((l) => l.id),
          }),
        },
      );
      if (!response.ok) {
        const result = await response.json();
        toast.error(result.message || "Unable to reorder lessons.");
        setLessons(lessons);
        return;
      }
      toast.success("Lesson order updated.");
      router.refresh();
    } catch {
      toast.error("Unable to reorder lessons.");
      setLessons(lessons);
    } finally {
      setIsReordering(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Course Metadata Settings */}
      <Card>
        <CardContent className="p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#ECECEC] pb-4">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-[#1F1F1F]">
                Course Settings & Outcomes
              </h2>
              <p className="text-xs text-[#666666] mt-0.5">
                Configure difficulty, total duration, trailer video, and key
                learning outcomes.
              </p>
            </div>

            <Link
              href={`/learn/${productSlug}`}
              target="_blank"
              className="inline-flex items-center space-x-1.5 rounded-xl border border-[#ECECEC] bg-white px-3.5 py-2 text-xs font-semibold text-[#1F1F1F] hover:bg-[#F4F4F5] transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5 text-[#7A1F2B]" />
              <span>Preview in Learning Studio</span>
            </Link>
          </div>

          <form onSubmit={handleSaveCourse} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <Label>Difficulty Level</Label>
                <Input
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  placeholder="e.g. Beginner, Intermediate, Advanced"
                  required
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <Label>Total Duration (mins)</Label>
                  <button
                    type="button"
                    onClick={handleAutoSumDuration}
                    className="text-[11px] font-medium text-[#7A1F2B] hover:underline cursor-pointer"
                  >
                    Auto-sum lessons
                  </button>
                </div>
                <Input
                  type="number"
                  min={0}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                />
              </div>

              <div>
                <Label>Course Trailer URL (optional)</Label>
                <Input
                  value={trailerUrl}
                  onChange={(e) => setTrailerUrl(e.target.value)}
                  placeholder="https://youtube.com/watch?v=..."
                />
              </div>
            </div>

            <div>
              <Label>Learning Outcomes (one per line)</Label>
              <Textarea
                rows={4}
                value={outcomesText}
                onChange={(e) => setOutcomesText(e.target.value)}
                placeholder={
                  "Clarify positioning and offers\nBuild conversion-ready funnels\nInstrument analytics without noise"
                }
              />
            </div>

            <div className="flex justify-end">
              <Button type="submit" disabled={isSavingCourse}>
                <Save className="mr-2 h-4 w-4" />
                {isSavingCourse ? "Saving..." : "Save Course Settings"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* 2. Curriculum & Lessons Manager */}
      <Card>
        <CardContent className="p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#ECECEC] pb-4">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-[#1F1F1F]">
                Curriculum Lessons ({lessons.length})
              </h2>
              <p className="text-xs text-[#666666] mt-0.5">
                Add, edit, reorder, and attach video lectures or markdown
                reading notes.
              </p>
            </div>

            {!editingLesson && (
              <Button
                type="button"
                onClick={() => setEditingLesson({ ...emptyDraft })}
              >
                <Plus className="mr-1.5 h-4 w-4" />
                Add Lesson
              </Button>
            )}
          </div>

          {/* Add / Edit Lesson Form */}
          {editingLesson && (
            <form
              onSubmit={handleSaveLesson}
              className="rounded-2xl border border-[#7A1F2B]/30 bg-[#FFFDFD] p-5 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-[#ECECEC] pb-3">
                <h3 className="text-sm font-bold text-[#1F1F1F]">
                  {editingLesson.id ? "Edit Lesson" : "Add New Lesson"}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingLesson(null)}
                  className="p-1 text-[#666666] hover:text-[#1F1F1F] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <Label>Lesson Title *</Label>
                  <Input
                    required
                    value={editingLesson.title}
                    onChange={(e) =>
                      setEditingLesson({
                        ...editingLesson,
                        title: e.target.value,
                      })
                    }
                    placeholder="e.g. Positioning That Pulls Demand"
                  />
                </div>

                <div>
                  <Label>Slug (auto-generated if blank)</Label>
                  <Input
                    value={editingLesson.slug}
                    onChange={(e) =>
                      setEditingLesson({
                        ...editingLesson,
                        slug: e.target.value,
                      })
                    }
                    placeholder="positioning-that-pulls-demand"
                  />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div className="md:col-span-2">
                  <div className="flex items-center justify-between">
                    <Label>Video URL (YouTube, Vimeo, MP4, or R2/S3)</Label>
                    <button
                      type="button"
                      onClick={() => setIsVideoPickerOpen(true)}
                      className="text-[11px] font-medium text-[#7A1F2B] hover:underline cursor-pointer"
                    >
                      Choose from Cloud Media
                    </button>
                  </div>
                  <Input
                    value={editingLesson.videoUrl}
                    onChange={(e) =>
                      setEditingLesson({
                        ...editingLesson,
                        videoUrl: e.target.value,
                      })
                    }
                    placeholder="https://... or leave blank for text-only lesson"
                  />
                </div>

                <div>
                  <Label>Duration (minutes)</Label>
                  <Input
                    type="number"
                    min={0}
                    value={editingLesson.durationMinutes}
                    onChange={(e) =>
                      setEditingLesson({
                        ...editingLesson,
                        durationMinutes: Number(e.target.value),
                      })
                    }
                  />
                </div>
              </div>

              <div>
                <Label>Short Description *</Label>
                <Input
                  required
                  value={editingLesson.description}
                  onChange={(e) =>
                    setEditingLesson({
                      ...editingLesson,
                      description: e.target.value,
                    })
                  }
                  placeholder="Brief summary shown in the curriculum list"
                />
              </div>

              <div>
                <Label>Lesson Reading Notes / Syllabus Content (Markdown)</Label>
                <Textarea
                  rows={6}
                  value={editingLesson.content}
                  onChange={(e) =>
                    setEditingLesson({
                      ...editingLesson,
                      content: e.target.value,
                    })
                  }
                  placeholder="Full lesson notes, exercises, and key takeaways..."
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <label className="flex items-center space-x-2 text-sm text-[#1F1F1F] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingLesson.isPreview}
                    onChange={(e) =>
                      setEditingLesson({
                        ...editingLesson,
                        isPreview: e.target.checked,
                      })
                    }
                    className="h-4 w-4 accent-[#7A1F2B]"
                  />
                  <span>Free Preview (visible before purchase)</span>
                </label>

                <div className="flex items-center space-x-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setEditingLesson(null)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isSavingLesson}>
                    <Save className="mr-1.5 h-4 w-4" />
                    {isSavingLesson ? "Saving..." : "Save Lesson"}
                  </Button>
                </div>
              </div>
            </form>
          )}

          {/* Lessons List */}
          {lessons.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#E4E4E7] p-8 text-center text-sm text-[#666666]">
              No lessons added yet. Click <strong>Add Lesson</strong> to start
              building your curriculum.
            </div>
          ) : (
            <div className="space-y-2.5">
              {lessons.map((lesson, index) => (
                <div
                  key={lesson.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#ECECEC] bg-white p-4 hover:border-[#D4D4D8] transition-colors"
                >
                  <div className="flex items-start space-x-3.5 min-w-0">
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F4F4F5] text-xs font-bold text-[#1F1F1F]">
                      {index + 1}
                    </span>

                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-sm font-semibold text-[#1F1F1F] truncate">
                          {lesson.title}
                        </h4>
                        {lesson.isPreview && (
                          <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px]">
                            <Eye className="mr-1 h-3 w-3" />
                            Free Preview
                          </Badge>
                        )}
                        {lesson.videoUrl ? (
                          <Badge className="bg-slate-100 text-slate-700 border-slate-200 text-[10px]">
                            <Film className="mr-1 h-3 w-3" />
                            Video
                          </Badge>
                        ) : (
                          <Badge className="bg-amber-50 text-amber-700 border-amber-200 text-[10px]">
                            Text Only
                          </Badge>
                        )}
                      </div>

                      <p className="text-xs text-[#666666] line-clamp-1">
                        {lesson.description}
                      </p>

                      <div className="flex items-center space-x-3 text-[11px] text-[#888888]">
                        <span className="inline-flex items-center">
                          <Clock className="mr-1 h-3 w-3" />
                          {lesson.durationMinutes} mins
                        </span>
                        <span className="font-mono">/{lesson.slug}</span>
                      </div>
                    </div>
                  </div>

                  {/* Action Controls */}
                  <div className="flex items-center space-x-1.5 shrink-0 self-end sm:self-center">
                    <button
                      type="button"
                      disabled={index === 0 || isReordering}
                      onClick={() => handleMoveLesson(index, -1)}
                      className="p-2 rounded-lg border border-[#ECECEC] text-[#666666] hover:text-[#1F1F1F] hover:bg-[#F4F4F5] disabled:opacity-30 cursor-pointer"
                      title="Move Up"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      disabled={index === lessons.length - 1 || isReordering}
                      onClick={() => handleMoveLesson(index, 1)}
                      className="p-2 rounded-lg border border-[#ECECEC] text-[#666666] hover:text-[#1F1F1F] hover:bg-[#F4F4F5] disabled:opacity-30 cursor-pointer"
                      title="Move Down"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setEditingLesson({
                          id: lesson.id,
                          title: lesson.title,
                          slug: lesson.slug,
                          description: lesson.description,
                          content: lesson.content,
                          videoUrl: lesson.videoUrl,
                          durationMinutes: lesson.durationMinutes,
                          isPreview: lesson.isPreview,
                        })
                      }
                      className="inline-flex items-center space-x-1 rounded-lg border border-[#ECECEC] px-2.5 py-1.5 text-xs font-medium text-[#1F1F1F] hover:bg-[#F4F4F5] cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteLesson(lesson)}
                      className="p-2 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                      title="Delete Lesson"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <MediaPickerModal
        isOpen={isVideoPickerOpen}
        onClose={() => setIsVideoPickerOpen(false)}
        multiple={false}
        allowedKinds={["VIDEO", "AUDIO"]}
        title="Select Lesson Video or Audio Stream"
        onSelect={(items) => {
          const media = items[0];
          if (media && editingLesson) {
            setEditingLesson({
              ...editingLesson,
              videoUrl: media.url,
            });
            toast.success(`Attached ${media.fileName}`);
          }
        }}
      />
    </div>
  );
}
