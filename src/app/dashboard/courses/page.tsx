import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { getStudentEnrolledCourses } from "@/lib/services/course";
import { MultiCourseDashboard } from "@/components/dashboard/multi-course-dashboard";

export const metadata = {
  title: "My Courses | Dashboard",
  description: "Access your enrolled masterclasses, track lesson progress, and earn verified credentials.",
};

export default async function DashboardCoursesPage() {
  const session = await getSession();

  if (!session) {
    redirect("/login?next=/dashboard/courses");
  }

  const courses = await getStudentEnrolledCourses(session.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-[#1F1F1F]">
          Course Academy
        </h1>
        <p className="text-sm text-[#666666] mt-1">
          Continue your learning journey across all enrolled courses and certifications.
        </p>
      </div>

      <MultiCourseDashboard
        courses={courses}
        studentName={session.name || "Student"}
      />
    </div>
  );
}
