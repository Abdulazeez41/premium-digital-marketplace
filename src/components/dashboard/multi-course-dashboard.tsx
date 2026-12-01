"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  BookOpen,
  CheckCircle2,
  Circle,
  Play,
  Clock,
  Award,
  ArrowRight,
  Sparkles,
  Layers,
  GraduationCap,
} from "lucide-react";
import { StudentCourse } from "@/types/learn";
import { CertificateModal } from "@/components/learn/certificate-modal";

interface MultiCourseDashboardProps {
  courses: StudentCourse[];
  studentName: string;
}

export function MultiCourseDashboard({
  courses,
  studentName,
}: MultiCourseDashboardProps) {
  const [selectedCourseId, setSelectedCourseId] = useState<string>(
    courses[0]?.id || "",
  );
  const [certCourse, setCertCourse] = useState<StudentCourse | null>(null);

  if (courses.length === 0) {
    return (
      <div className="rounded-3xl border border-[#ECECEC] bg-white p-12 text-center shadow-xs">
        <div className="w-16 h-16 rounded-2xl bg-rose-50 text-[#7A1F2B] flex items-center justify-center mx-auto mb-4">
          <GraduationCap className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-[#1F1F1F]">
          No Enrolled Courses Yet
        </h3>
        <p className="mt-2 text-sm text-[#666666] max-w-md mx-auto">
          You haven&apos;t enrolled in any courses yet. Explore our masterclasses to start learning durable growth, operations, and leadership systems.
        </p>
        <div className="mt-6">
          <Link
            href="/products"
            className="inline-flex items-center space-x-2 px-6 py-3 rounded-2xl bg-[#7A1F2B] hover:bg-[#621822] text-white text-sm font-semibold transition-all shadow-md shadow-rose-950/20"
          >
            <span>Explore Courses</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  const activeCourse =
    courses.find((c) => c.id === selectedCourseId) || courses[0];

  const overallCompleted = courses.reduce(
    (sum, c) => sum + c.completedLessons,
    0,
  );
  const totalLessons = courses.reduce((sum, c) => sum + c.lessons.length, 0);

  return (
    <div className="space-y-8">
      {/* Overview Stats Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-[#ECECEC] shadow-xs">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-[#7A1F2B] flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-[#666666] font-medium">
                Enrolled Courses
              </p>
              <h4 className="text-2xl font-bold text-[#1F1F1F]">
                {courses.length}
              </h4>
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#ECECEC] shadow-xs">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-[#666666] font-medium">
                Completed Lessons
              </p>
              <h4 className="text-2xl font-bold text-[#1F1F1F]">
                {overallCompleted} / {totalLessons}
              </h4>
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#ECECEC] shadow-xs">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-[#666666] font-medium">
                Completed Courses
              </p>
              <h4 className="text-2xl font-bold text-[#1F1F1F]">
                {courses.filter((c) => c.completionRate === 1).length}
              </h4>
            </div>
          </div>
        </div>
      </div>

      {/* Course Switcher Tabs (if 2+ courses) */}
      {courses.length > 1 && (
        <div className="space-y-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-[#666666]">
            Select Course
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {courses.map((course) => {
              const isSelected = course.id === activeCourse.id;
              return (
                <button
                  key={course.id}
                  type="button"
                  onClick={() => setSelectedCourseId(course.id)}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                    isSelected
                      ? "border-[#7A1F2B] bg-[#7A1F2B]/5 ring-2 ring-[#7A1F2B]/20 shadow-sm"
                      : "border-[#ECECEC] bg-white hover:border-[#CCCCCC]"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs text-[#666666]">
                    <span className="capitalize font-medium text-[#7A1F2B]">
                      {course.difficulty}
                    </span>
                    <span>{Math.round(course.completionRate * 100)}%</span>
                  </div>
                  <h4 className="text-sm font-bold text-[#1F1F1F] mt-1 truncate">
                    {course.title}
                  </h4>
                  {/* Mini Progress Bar */}
                  <div className="w-full bg-slate-100 h-1.5 rounded-full mt-3 overflow-hidden">
                    <div
                      className="bg-[#7A1F2B] h-full rounded-full transition-all duration-300"
                      style={{ width: `${course.completionRate * 100}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Active Course Showcase & Curriculum Viewer */}
      <div className="rounded-3xl border border-[#ECECEC] bg-white shadow-xs overflow-hidden">
        {/* Course Banner */}
        <div className="p-6 sm:p-8 bg-gradient-to-br from-slate-900 to-slate-950 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center space-x-2">
              <span className="px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 text-xs font-bold uppercase tracking-wider">
                {activeCourse.difficulty}
              </span>
              <span className="text-xs text-slate-400 flex items-center space-x-1">
                <Clock className="w-3.5 h-3.5" />
                <span>{Math.round(activeCourse.durationMinutes / 60)} hours total</span>
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              {activeCourse.title}
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed line-clamp-2">
              {activeCourse.description}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
            {activeCourse.completionRate === 1 && (
              <button
                type="button"
                onClick={() => setCertCourse(activeCourse)}
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-5 py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-sm font-bold shadow-lg transition-all cursor-pointer"
              >
                <Award className="w-4 h-4" />
                <span>View Certificate</span>
              </button>
            )}

            <Link
              href={`/learn/${activeCourse.slug}`}
              className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-3 rounded-2xl bg-[#7A1F2B] hover:bg-[#621822] text-white text-sm font-bold shadow-lg shadow-rose-950/40 hover:scale-105 active:scale-95 transition-all cursor-pointer"
            >
              <Play className="w-4 h-4 fill-white ml-0.5" />
              <span>Launch Learning Studio</span>
            </Link>
          </div>
        </div>

        {/* Course Progress Bar */}
        <div className="px-6 sm:px-8 py-4 bg-slate-50 border-b border-[#ECECEC] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-2 text-xs font-semibold text-[#1F1F1F]">
            <span>Course Progress:</span>
            <span className="text-[#7A1F2B]">
              {activeCourse.completedLessons} of {activeCourse.lessons.length} lessons completed ({Math.round(activeCourse.completionRate * 100)}%)
            </span>
          </div>
          <div className="w-full sm:w-64 bg-slate-200 h-2 rounded-full overflow-hidden">
            <div
              className="bg-[#7A1F2B] h-full rounded-full transition-all duration-500"
              style={{ width: `${activeCourse.completionRate * 100}%` }}
            />
          </div>
        </div>

        {/* Lesson Syllabus Table */}
        <div className="p-6 sm:p-8 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#1F1F1F]">
              Course Syllabus ({activeCourse.lessons.length} Lessons)
            </h3>
            <span className="text-xs text-[#666666]">
              Click any lesson to start studying
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {activeCourse.lessons.map((lesson, index) => (
              <Link
                key={lesson.id}
                href={`/learn/${activeCourse.slug}?lesson=${lesson.id}`}
                className="p-4 rounded-2xl border border-[#ECECEC] hover:border-[#7A1F2B]/40 hover:bg-slate-50/70 transition-all flex items-start space-x-3.5 group cursor-pointer"
              >
                <div className="pt-0.5 shrink-0">
                  {lesson.isCompleted ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-300 group-hover:text-[#7A1F2B] transition-colors" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between text-xs text-[#666666]">
                    <span className="font-mono uppercase">Lesson {index + 1}</span>
                    <span>{lesson.durationMinutes} mins</span>
                  </div>
                  <h4 className="text-sm font-semibold text-[#1F1F1F] group-hover:text-[#7A1F2B] transition-colors truncate mt-0.5">
                    {lesson.title}
                  </h4>
                  <p className="text-xs text-[#666666] line-clamp-1 mt-0.5">
                    {lesson.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Certificate Modal */}
      {certCourse && (
        <CertificateModal
          isOpen={true}
          onClose={() => setCertCourse(null)}
          courseTitle={certCourse.title}
          studentName={studentName}
        />
      )}
    </div>
  );
}
