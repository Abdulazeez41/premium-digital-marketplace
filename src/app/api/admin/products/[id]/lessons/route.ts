import { NextRequest } from "next/server";
import slugify from "slugify";

import { requireApiAdminSession } from "@/lib/auth/api";
import { createAuditLog } from "@/lib/audit";
import { db } from "@/lib/db";
import { fail, ok } from "@/lib/http";
import { lessonSchema } from "@/lib/validators/catalog";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;

  try {
    const session = await requireApiAdminSession();
    const product = await db.product.findUnique({ where: { id } });
    if (!product) return fail("Product not found.", 404);

    const body = await request.json();
    const parsed = lessonSchema.safeParse(body);
    if (!parsed.success) {
      return fail(
        parsed.error.issues[0]?.message || "Invalid lesson payload.",
        400,
      );
    }

    const {
      title,
      slug: rawSlug,
      description,
      content,
      videoUrl,
      durationMinutes,
      position: requestedPosition,
      isPreview,
    } = parsed.data;

    const lesson = await db.$transaction(async (tx) => {
      let course = await tx.course.findUnique({
        where: { productId: id },
        include: { lessons: { orderBy: { position: "asc" } } },
      });

      if (!course) {
        course = await tx.course.create({
          data: {
            productId: id,
            difficulty: "Intermediate",
            durationMinutes: 0,
            outcomes: [],
          },
          include: { lessons: true },
        });
      }

      const maxPos = course.lessons.reduce(
        (max, item) => (item.position > max ? item.position : max),
        0,
      );
      const position = requestedPosition ?? maxPos + 1;

      const baseSlug = slugify(rawSlug || title, { lower: true, strict: true }) || `lesson-${position}`;
      const existingSlug = course.lessons.some((l) => l.slug === baseSlug);
      const slug = existingSlug ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

      return tx.lesson.create({
        data: {
          courseId: course.id,
          title,
          slug,
          description,
          content,
          videoUrl,
          durationMinutes,
          position,
          isPreview,
        },
      });
    });

    await createAuditLog({
      userId: session.id,
      action: "lesson.create",
      entityType: "Lesson",
      entityId: lesson.id,
      details: { productId: id, title: lesson.title },
    });

    return ok(lesson, { status: 201 });
  } catch (error) {
    if (error instanceof Response) return error;
    return fail(
      error instanceof Error ? error.message : "Unable to create lesson.",
      400,
    );
  }
}
