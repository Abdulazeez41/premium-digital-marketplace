import { NextRequest } from "next/server";

import { requireApiAdminSession } from "@/lib/auth/api";
import { createAuditLog } from "@/lib/audit";
import { db } from "@/lib/db";
import { fail, ok } from "@/lib/http";
import { lessonReorderSchema } from "@/lib/validators/catalog";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;

  try {
    const session = await requireApiAdminSession();
    const course = await db.course.findUnique({
      where: { productId: id },
      include: { lessons: true },
    });
    if (!course) return fail("Course not found.", 404);

    const body = await request.json();
    const parsed = lessonReorderSchema.safeParse(body);
    if (!parsed.success) {
      return fail("Invalid lesson reorder payload.", 400);
    }

    const { lessonIds } = parsed.data;
    const courseLessonIds = new Set(course.lessons.map((l) => l.id));
    if (
      lessonIds.length !== course.lessons.length ||
      lessonIds.some((lid) => !courseLessonIds.has(lid))
    ) {
      return fail("Lesson list does not match course lessons.", 400);
    }

    const reordered = await db.$transaction(async (tx) => {
      // Shift to negative positions first to avoid unique(courseId, position) collisions
      for (let i = 0; i < lessonIds.length; i++) {
        await tx.lesson.update({
          where: { id: lessonIds[i] },
          data: { position: -(i + 1) },
        });
      }

      const updated = [];
      for (let i = 0; i < lessonIds.length; i++) {
        const item = await tx.lesson.update({
          where: { id: lessonIds[i] },
          data: { position: i + 1 },
        });
        updated.push(item);
      }

      return updated;
    });

    await createAuditLog({
      userId: session.id,
      action: "lesson.reorder",
      entityType: "Course",
      entityId: course.id,
      details: { productId: id, lessonIds },
    });

    return ok(reordered);
  } catch (error) {
    if (error instanceof Response) return error;
    return fail(
      error instanceof Error ? error.message : "Unable to reorder lessons.",
      400,
    );
  }
}
