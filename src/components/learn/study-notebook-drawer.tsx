"use client";

import React, { useState } from "react";
import {
  Bookmark,
  Search,
  Trash2,
  Download,
  Copy,
  X,
  Sparkles,
  BookOpen,
} from "lucide-react";
import { StudyHighlight, HighlightColor } from "@/types/learn";

interface StudyNotebookDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  highlights: StudyHighlight[];
  onDeleteHighlight: (id: string) => void;
  onSelectLesson?: (lessonId: string) => void;
  courseTitle?: string;
}

const colorBadgeStyles: Record<HighlightColor, string> = {
  yellow: "bg-amber-100 text-amber-800 border-amber-200",
  green: "bg-emerald-100 text-emerald-800 border-emerald-200",
  blue: "bg-sky-100 text-sky-800 border-sky-200",
  rose: "bg-rose-100 text-rose-800 border-rose-200",
  purple: "bg-purple-100 text-purple-800 border-purple-200",
};

export function StudyNotebookDrawer({
  isOpen,
  onClose,
  highlights,
  onDeleteHighlight,
  onSelectLesson,
  courseTitle,
}: StudyNotebookDrawerProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedColor, setSelectedColor] = useState<string>("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!isOpen) return null;

  const filteredHighlights = highlights.filter((h) => {
    const matchesSearch =
      h.selectedText.toLowerCase().includes(searchQuery.toLowerCase()) ||
      h.lessonTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (h.note && h.note.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesColor = selectedColor === "all" || h.color === selectedColor;
    return matchesSearch && matchesColor;
  });

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleExportMarkdown = () => {
    const content = `# Study Notebook: ${courseTitle || "Course Notes"}
Exported on ${new Date().toLocaleDateString()}

${highlights
  .map(
    (h) => `### Lesson: ${h.lessonTitle}
> "${h.selectedText}"
${h.note ? `\n*Note:* ${h.note}\n` : ""}
---`,
  )
  .join("\n\n")}`;

    const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${(courseTitle || "course").toLowerCase().replace(/\s+/g, "-")}-notes.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-250">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center">
              <Bookmark className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Study Notebook</h3>
              <p className="text-[11px] text-slate-500">
                {highlights.length} saved highlight{highlights.length === 1 ? "" : "s"}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-1">
            {highlights.length > 0 && (
              <button
                type="button"
                onClick={handleExportMarkdown}
                className="p-1.5 text-slate-500 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                title="Export as Markdown"
              >
                <Download className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Search & Filter */}
        <div className="p-4 border-b border-slate-100 space-y-3 bg-slate-50/70">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search notes or lessons..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-[#7A1F2B]"
            />
          </div>

          {/* Color Filter Pills */}
          <div className="flex items-center space-x-1.5 overflow-x-auto text-xs py-0.5">
            <button
              type="button"
              onClick={() => setSelectedColor("all")}
              className={`px-2.5 py-1 rounded-lg font-medium text-[11px] transition-all cursor-pointer ${
                selectedColor === "all"
                  ? "bg-[#7A1F2B] text-white"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
              }`}
            >
              All
            </button>
            {(["yellow", "green", "blue", "rose", "purple"] as HighlightColor[]).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setSelectedColor(c)}
                className={`px-2 py-0.5 rounded-lg border text-[11px] capitalize transition-all cursor-pointer ${
                  colorBadgeStyles[c]
                } ${selectedColor === c ? "ring-2 ring-slate-900 font-bold" : "opacity-80"}`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Highlights List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {filteredHighlights.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-center p-6 text-slate-400">
              <Sparkles className="w-10 h-10 mb-2 text-slate-300" />
              <p className="text-xs font-semibold text-slate-600">No highlights yet</p>
              <p className="text-[11px] text-slate-400 mt-1 max-w-xs">
                Select text in any lesson reading pane to highlight key quotes and save margin notes here.
              </p>
            </div>
          ) : (
            filteredHighlights.map((h) => (
              <div
                key={h.id}
                className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-xs hover:border-slate-300 transition-all space-y-2 group"
              >
                <div className="flex items-center justify-between text-[11px]">
                  <button
                    type="button"
                    onClick={() => onSelectLesson?.(h.lessonId)}
                    className="inline-flex items-center space-x-1 text-[#7A1F2B] font-semibold hover:underline truncate max-w-[200px]"
                  >
                    <BookOpen className="w-3 h-3 shrink-0" />
                    <span className="truncate">{h.lessonTitle}</span>
                  </button>

                  <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      type="button"
                      onClick={() => handleCopy(h.id, h.selectedText)}
                      className="p-1 text-slate-400 hover:text-slate-600 rounded-md hover:bg-slate-100"
                      title="Copy quote"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteHighlight(h.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 rounded-md hover:bg-slate-100"
                      title="Delete highlight"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <blockquote
                  className={`p-2.5 rounded-xl border text-xs leading-relaxed italic ${colorBadgeStyles[h.color]}`}
                >
                  &ldquo;{h.selectedText}&rdquo;
                </blockquote>

                {h.note && (
                  <p className="text-xs text-slate-700 pl-1">
                    <span className="font-semibold text-slate-900">Note: </span>
                    {h.note}
                  </p>
                )}

                {copiedId === h.id && (
                  <span className="text-[10px] text-emerald-600 font-semibold block text-right">
                    Copied to clipboard!
                  </span>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
