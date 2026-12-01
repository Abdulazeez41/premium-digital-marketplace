import { NextRequest } from "next/server";
import slugify from "slugify";

import { requireApiAdminSession } from "@/lib/auth/api";
import { createAuditLog } from "@/lib/audit";
import { db } from "@/lib/db";
import { fail, ok } from "@/lib/http";
import { lessonSchema } from "@/lib/validators/catalog";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ lessonId: string }> },
) {
  const { lessonId } = await context.params;

  try {
    const session = await requireApiAdminSession();
    const existing = await db.lesson.findUnique({ where: { id: lessonId } });
    if (!existing) return fail("Lesson not found.", 404);

    const body = await request.json();
    const parsed = lessonSchema.safeParse(body);
    if (!parsed.success) {
      return fail(
        parsed.error.issues[0]?.message || "Invalid lesson payload.",
        400,
      );
    }

    const { title, slug: rawSlug, description, content, videoUrl, durationMinutes, isPreview } =
      parsed.data;

    const slug = rawSlug
      ? slugify(rawSlug, { lower: true, strict: true }) || existing.slug
      : existing.slug;

    const updated = await db.lesson.update({
      where: { id: lessonId },
      data: {
        title,
        slug,
        description,
        content,
        videoUrl,
        durationMinutes,
        isPreview,
      },
    });

    await createAuditLog({
      userId: session.id,
      action: "lesson.update",
      entityType: "Lesson",
      entityId: lessonId,
      details: { title: updated.title },
    });

    return ok(updated);
  } catch (error) {
    if (error instanceof Response) return error;
    return fail(
      error instanceof Error ? error.message : "Unable to update lesson.",
      400,
    );
  }
}

export async function DELETE(
  _: NextRequest,
  context: { params: Promise<{ lessonId: string }> },
) {
  const { lessonId } = await context.params;

  try {
    const session = await requireApiAdminSession();
    const existing = await db.lesson.findUnique({ where: { id: lessonId } });
    if (!existing) return fail("Lesson not found.", 404);

    await db.$transaction(async (tx) => {
      await tx.lesson.delete({ where: { id: lessonId } });

      // Re-normalize remaining lesson positions cleanly
      const remaining = await tx.lesson.findMany({
        where: { courseId: existing.courseId },
        orderBy: { position: "asc" },
      });

      for (let i = 0; i < remaining.length; i++) {
        await tx.lesson.update({
          where: { id: remaining[i].id },
          data: { position: -(i + 1) },
        });
      }

      for (let i = 0; i < remaining.length; i++) {
        await tx.lesson.update({
          where: { id: remaining[i].id },
          data: { position: i + 1 },
        });
      }
    });

    await createAuditLog({
      userId: session.id,
      action: "lesson.delete",
      entityType: "Lesson",
      entityId: lessonId,
      details: { courseId: existing.courseId, title: existing.title },
    });

    return ok({ deleted: true });
  } catch (error) {
    if (error instanceof Response) return error;
    return fail(
      error instanceof Error ? error.message : "Unable to delete lesson.",
      400,
    );
  }
}
