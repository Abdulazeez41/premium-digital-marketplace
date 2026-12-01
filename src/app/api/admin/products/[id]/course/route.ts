import { NextRequest } from "next/server";

import { requireApiAdminSession } from "@/lib/auth/api";
import { createAuditLog } from "@/lib/audit";
import { db } from "@/lib/db";
import { fail, ok } from "@/lib/http";
import { courseSchema } from "@/lib/validators/catalog";

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;

  try {
    const session = await requireApiAdminSession();
    const product = await db.product.findUnique({ where: { id } });
    if (!product) return fail("Product not found.", 404);

    const body = await request.json();
    const parsed = courseSchema.safeParse(body);
    if (!parsed.success) {
      return fail(
        parsed.error.issues[0]?.message || "Invalid course settings payload.",
        400,
      );
    }

    const { difficulty, durationMinutes, trailerUrl, outcomes } = parsed.data;

    const course = await db.course.upsert({
      where: { productId: id },
      update: {
        difficulty,
        durationMinutes,
        trailerUrl: trailerUrl || null,
        outcomes,
      },
      create: {
        productId: id,
        difficulty,
        durationMinutes,
        trailerUrl: trailerUrl || null,
        outcomes,
      },
      include: {
        lessons: {
          orderBy: { position: "asc" },
        },
      },
    });

    await createAuditLog({
      userId: session.id,
      action: "course.upsert",
      entityType: "Course",
      entityId: course.id,
      details: { productId: id, difficulty, durationMinutes },
    });

    return ok(course);
  } catch (error) {
    if (error instanceof Response) return error;
    return fail(
      error instanceof Error ? error.message : "Unable to save course settings.",
      400,
    );
  }
}
