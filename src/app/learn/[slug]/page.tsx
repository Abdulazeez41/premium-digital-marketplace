import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { Lock, ArrowLeft, ArrowRight, BookOpen } from "lucide-react";
import { getSession } from "@/lib/auth/session";
import { getStudentCourseById } from "@/lib/services/course";
import { getProductBySlug } from "@/lib/services/catalog";
import { CourseLearningViewer } from "@/components/learn/course-learning-viewer";
import { formatPrice } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  return {
    title: product ? `${product.title} | Learning Studio` : "Learning Studio",
    description: product?.excerpt || "Interactive learning studio and coursework.",
  };
}

export default async function LearnPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const session = await getSession();

  if (!session) {
    redirect(`/login?next=/learn/${slug}`);
  }

  const course = await getStudentCourseById(session.id, slug);

  // If student is enrolled, render the full immersive CourseLearningViewer
  if (course) {
    return (
      <CourseLearningViewer
        initialCourse={course}
        studentName={session.name || "Student"}
      />
    );
  }

  // If not enrolled, check if product exists in catalog to guide student
  const product = await getProductBySlug(slug);
  if (!product) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-slate-900 border border-white/10 rounded-3xl p-8 text-center shadow-2xl space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mx-auto">
          <Lock className="w-8 h-8" />
        </div>

        <div>
          <span className="px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 text-xs font-bold uppercase tracking-wider">
            Enrollment Required
          </span>
          <h2 className="text-2xl font-bold mt-3 text-white tracking-tight">
            {product.title}
          </h2>
          <p className="mt-2 text-xs text-slate-400 leading-relaxed">
            You do not currently have access to this course studio. Purchase the masterclass on the marketplace to unlock the universal media player, interactive notes, and verified certification.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between text-xs">
          <span className="text-slate-400">Masterclass Investment:</span>
          <span className="text-base font-bold text-white">
            {formatPrice(product.priceCents, product.currency)}
          </span>
        </div>

        <div className="flex flex-col space-y-3">
          <Link
            href={`/product/${product.slug}`}
            className="w-full inline-flex items-center justify-center space-x-2 px-6 py-3.5 rounded-2xl bg-[#7A1F2B] hover:bg-[#621822] text-white text-sm font-bold shadow-lg shadow-rose-950/50 transition-all cursor-pointer"
          >
            <span>Unlock Masterclass</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <Link
            href="/dashboard/courses"
            className="w-full inline-flex items-center justify-center space-x-2 px-6 py-3 rounded-2xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white text-xs font-semibold transition-all cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to My Courses</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
