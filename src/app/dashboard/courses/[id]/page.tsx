import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { getStudentCourseById } from "@/lib/services/course";

export default async function DashboardCourseRedirectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getSession();

  if (!session) {
    redirect(`/login?next=/dashboard/courses/${id}`);
  }

  const course = await getStudentCourseById(session.id, id);

  if (course) {
    redirect(`/learn/${course.slug}`);
  }

  redirect("/dashboard/courses");
}
