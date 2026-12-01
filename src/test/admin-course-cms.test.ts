import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  auth: {
    requireApiAdminSession: vi.fn(),
  },
  audit: {
    createAuditLog: vi.fn(),
  },
  db: {
    product: {
      findUnique: vi.fn(),
    },
    course: {
      findUnique: vi.fn(),
      create: vi.fn(),
      upsert: vi.fn(),
    },
    lesson: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    $transaction: vi.fn(),
  },
}));

vi.mock("@/lib/auth/api", () => mocks.auth);
vi.mock("@/lib/audit", () => mocks.audit);
vi.mock("@/lib/db", () => ({ db: mocks.db }));

import { PUT as upsertCourse } from "@/app/api/admin/products/[id]/course/route";
import { POST as createLesson } from "@/app/api/admin/products/[id]/lessons/route";
import { POST as reorderLessons } from "@/app/api/admin/products/[id]/lessons/reorder/route";
import {
  PATCH as updateLesson,
  DELETE as deleteLesson,
} from "@/app/api/admin/lessons/[lessonId]/route";

describe("admin course & lesson CMS API routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.auth.requireApiAdminSession.mockResolvedValue({
      id: "admin_1",
      role: "ADMIN",
    });
    mocks.db.$transaction.mockImplementation(async (callback: any) =>
      callback(mocks.db),
    );
  });

  it("blocks non-admin requests when requireApiAdminSession throws 403", async () => {
    mocks.auth.requireApiAdminSession.mockRejectedValue(
      new Response(JSON.stringify({ message: "Forbidden" }), { status: 403 }),
    );

    const request = new NextRequest("http://localhost/api/admin/products/p1/course", {
      method: "PUT",
      body: JSON.stringify({ difficulty: "Advanced", durationMinutes: 90 }),
      headers: { "Content-Type": "application/json" },
    });

    const response = await upsertCourse(request, {
      params: Promise.resolve({ id: "p1" }),
    });
    expect(response.status).toBe(403);
  });

  it("upserts course settings for an existing product", async () => {
    mocks.db.product.findUnique.mockResolvedValue({ id: "prod_1", type: "COURSE" });
    mocks.db.course.upsert.mockResolvedValue({
      id: "course_1",
      productId: "prod_1",
      difficulty: "Executive",
      durationMinutes: 240,
      trailerUrl: "https://youtube.com/watch?v=abc",
      outcomes: ["Scale operations"],
      lessons: [],
    });

    const request = new NextRequest(
      "http://localhost/api/admin/products/prod_1/course",
      {
        method: "PUT",
        body: JSON.stringify({
          difficulty: "Executive",
          durationMinutes: 240,
          trailerUrl: "https://youtube.com/watch?v=abc",
          outcomes: ["Scale operations"],
        }),
        headers: { "Content-Type": "application/json" },
      },
    );

    const response = await upsertCourse(request, {
      params: Promise.resolve({ id: "prod_1" }),
    });
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.data.difficulty).toBe("Executive");
    expect(mocks.audit.createAuditLog).toHaveBeenCalledWith(
      expect.objectContaining({ action: "course.upsert", entityId: "course_1" }),
    );
  });

  it("creates a new lesson and auto-creates course if missing", async () => {
    mocks.db.product.findUnique.mockResolvedValue({ id: "prod_1", type: "COURSE" });
    mocks.db.course.findUnique.mockResolvedValue(null);
    mocks.db.course.create.mockResolvedValue({
      id: "course_new",
      productId: "prod_1",
      lessons: [],
    });
    mocks.db.lesson.create.mockResolvedValue({
      id: "lesson_1",
      courseId: "course_new",
      title: "Module 1: Foundations",
      slug: "module-1-foundations",
      description: "Core principles",
      content: "## Welcome",
      videoUrl: "https://example.com/v1.mp4",
      durationMinutes: 18,
      position: 1,
      isPreview: true,
    });

    const request = new NextRequest(
      "http://localhost/api/admin/products/prod_1/lessons",
      {
        method: "POST",
        body: JSON.stringify({
          title: "Module 1: Foundations",
          description: "Core principles",
          content: "## Welcome",
          videoUrl: "https://example.com/v1.mp4",
          durationMinutes: 18,
          isPreview: true,
        }),
        headers: { "Content-Type": "application/json" },
      },
    );

    const response = await createLesson(request, {
      params: Promise.resolve({ id: "prod_1" }),
    });
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.data.position).toBe(1);
    expect(body.data.slug).toBe("module-1-foundations");
  });

  it("updates an existing lesson", async () => {
    mocks.db.lesson.findUnique.mockResolvedValue({
      id: "lesson_1",
      slug: "old-slug",
    });
    mocks.db.lesson.update.mockResolvedValue({
      id: "lesson_1",
      title: "Updated Title",
      slug: "updated-title",
      description: "Updated desc",
      content: "Updated content",
      videoUrl: "",
      durationMinutes: 25,
      isPreview: false,
    });

    const request = new NextRequest("http://localhost/api/admin/lessons/lesson_1", {
      method: "PATCH",
      body: JSON.stringify({
        title: "Updated Title",
        slug: "updated-title",
        description: "Updated desc",
        content: "Updated content",
        videoUrl: "",
        durationMinutes: 25,
        isPreview: false,
      }),
      headers: { "Content-Type": "application/json" },
    });

    const response = await updateLesson(request, {
      params: Promise.resolve({ lessonId: "lesson_1" }),
    });
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.data.title).toBe("Updated Title");
  });

  it("reorders lessons cleanly via negative-position shift", async () => {
    mocks.db.course.findUnique.mockResolvedValue({
      id: "course_1",
      lessons: [{ id: "l1" }, { id: "l2" }],
    });
    mocks.db.lesson.update
      .mockResolvedValueOnce({ id: "l2", position: -1 })
      .mockResolvedValueOnce({ id: "l1", position: -2 })
      .mockResolvedValueOnce({ id: "l2", position: 1 })
      .mockResolvedValueOnce({ id: "l1", position: 2 });

    const request = new NextRequest(
      "http://localhost/api/admin/products/prod_1/lessons/reorder",
      {
        method: "POST",
        body: JSON.stringify({ lessonIds: ["l2", "l1"] }),
        headers: { "Content-Type": "application/json" },
      },
    );

    const response = await reorderLessons(request, {
      params: Promise.resolve({ id: "prod_1" }),
    });
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.data.map((l: any) => l.id)).toEqual(["l2", "l1"]);
  });

  it("deletes a lesson and re-normalizes remaining positions", async () => {
    mocks.db.lesson.findUnique.mockResolvedValue({
      id: "l1",
      courseId: "course_1",
      title: "Intro",
    });
    mocks.db.lesson.findMany.mockResolvedValue([{ id: "l2", position: 2 }]);

    const request = new NextRequest("http://localhost/api/admin/lessons/l1", {
      method: "DELETE",
    });

    const response = await deleteLesson(request, {
      params: Promise.resolve({ lessonId: "l1" }),
    });
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.data.deleted).toBe(true);
    expect(mocks.db.lesson.update).toHaveBeenCalledWith({
      where: { id: "l2" },
      data: { position: 1 },
    });
  });
});
