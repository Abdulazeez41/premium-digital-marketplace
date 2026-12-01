import { db } from "@/lib/db";
import { StudentCourse, StudentLesson } from "@/types/learn";
import { ProductMediaRole } from "@prisma/client";

export async function getStudentEnrolledCourses(
  userId: string,
): Promise<StudentCourse[]> {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { id: true, role: true },
  });

  const isAdmin = user?.role === "ADMIN";

  // 1. Fetch courses via CourseProgress
  const progressRecords = await db.courseProgress.findMany({
    where: { userId },
    include: {
      course: {
        include: {
          product: {
            include: {
              productMedia: {
                where: { role: ProductMediaRole.COVER },
                include: { media: true },
              },
            },
          },
          lessons: {
            orderBy: { position: "asc" },
            include: {
              lessonProgress: {
                where: { userId },
              },
            },
          },
        },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  // 2. Fetch courses via Paid Orders (in case CourseProgress wasn't created)
  const paidOrders = await db.order.findMany({
    where: { userId, status: "PAID" },
    include: {
      items: {
        include: {
          product: {
            include: {
              course: {
                include: {
                  product: {
                    include: {
                      productMedia: {
                        where: { role: ProductMediaRole.COVER },
                        include: { media: true },
                      },
                    },
                  },
                  lessons: {
                    orderBy: { position: "asc" },
                    include: {
                      lessonProgress: {
                        where: { userId },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  });

  // Map courses by courseId to avoid duplicates
  const courseMap = new Map<string, StudentCourse>();

  for (const prog of progressRecords) {
    if (!prog.course) continue;
    const c = prog.course;
    const coverMedia = c.product.productMedia[0]?.media;

    const lessons: StudentLesson[] = c.lessons.map((l) => ({
      id: l.id,
      courseId: l.courseId,
      title: l.title,
      slug: l.slug,
      description: l.description,
      content: l.content,
      videoUrl: l.videoUrl,
      durationMinutes: l.durationMinutes,
      position: l.position,
      isPreview: l.isPreview,
      isCompleted: l.lessonProgress.some((p) => p.completedAt !== null),
    }));

    const completedLessons = lessons.filter((l) => l.isCompleted).length;
    const completionRate = lessons.length
      ? completedLessons / lessons.length
      : 0;

    courseMap.set(c.id, {
      id: c.id,
      productId: c.productId,
      title: c.product.title,
      slug: c.product.slug,
      description: c.product.description,
      difficulty: c.difficulty,
      durationMinutes: c.durationMinutes,
      coverUrl: coverMedia?.url,
      outcomes: Array.isArray(c.outcomes) ? (c.outcomes as string[]) : [],
      lessons,
      completedLessons,
      completionRate,
    });
  }

  for (const order of paidOrders) {
    for (const item of order.items) {
      const c = item.product.course;
      if (!c || courseMap.has(c.id)) continue;

      const coverMedia = c.product.productMedia[0]?.media;
      const lessons: StudentLesson[] = c.lessons.map((l) => ({
        id: l.id,
        courseId: l.courseId,
        title: l.title,
        slug: l.slug,
        description: l.description,
        content: l.content,
        videoUrl: l.videoUrl,
        durationMinutes: l.durationMinutes,
        position: l.position,
        isPreview: l.isPreview,
        isCompleted: l.lessonProgress.some((p) => p.completedAt !== null),
      }));

      const completedLessons = lessons.filter((l) => l.isCompleted).length;
      const completionRate = lessons.length
        ? completedLessons / lessons.length
        : 0;

      courseMap.set(c.id, {
        id: c.id,
        productId: c.productId,
        title: c.product.title,
        slug: c.product.slug,
        description: c.product.description,
        difficulty: c.difficulty,
        durationMinutes: c.durationMinutes,
        coverUrl: coverMedia?.url,
        outcomes: Array.isArray(c.outcomes) ? (c.outcomes as string[]) : [],
        lessons,
        completedLessons,
        completionRate,
      });
    }
  }

  // If user is Admin and has no enrolled courses, load all published courses for testing
  if (isAdmin && courseMap.size === 0) {
    const allCourses = await db.course.findMany({
      include: {
        product: {
          include: {
            productMedia: {
              where: { role: ProductMediaRole.COVER },
              include: { media: true },
            },
          },
        },
        lessons: {
          orderBy: { position: "asc" },
          include: {
            lessonProgress: {
              where: { userId },
            },
          },
        },
      },
    });

    for (const c of allCourses) {
      const coverMedia = c.product.productMedia[0]?.media;
      const lessons: StudentLesson[] = c.lessons.map((l) => ({
        id: l.id,
        courseId: l.courseId,
        title: l.title,
        slug: l.slug,
        description: l.description,
        content: l.content,
        videoUrl: l.videoUrl,
        durationMinutes: l.durationMinutes,
        position: l.position,
        isPreview: l.isPreview,
        isCompleted: l.lessonProgress.some((p) => p.completedAt !== null),
      }));

      const completedLessons = lessons.filter((l) => l.isCompleted).length;
      const completionRate = lessons.length
        ? completedLessons / lessons.length
        : 0;

      courseMap.set(c.id, {
        id: c.id,
        productId: c.productId,
        title: c.product.title,
        slug: c.product.slug,
        description: c.product.description,
        difficulty: c.difficulty,
        durationMinutes: c.durationMinutes,
        coverUrl: coverMedia?.url,
        outcomes: Array.isArray(c.outcomes) ? (c.outcomes as string[]) : [],
        lessons,
        completedLessons,
        completionRate,
      });
    }
  }

  return Array.from(courseMap.values());
}

export async function getStudentCourseById(
  userId: string,
  courseIdOrSlug: string,
): Promise<StudentCourse | null> {
  const courses = await getStudentEnrolledCourses(userId);
  return (
    courses.find(
      (c) => c.id === courseIdOrSlug || c.slug === courseIdOrSlug,
    ) || null
  );
}
