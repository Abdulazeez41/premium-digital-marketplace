import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  db: {
    user: {
      findUnique: vi.fn(),
    },
    courseProgress: {
      findMany: vi.fn(),
    },
    order: {
      findMany: vi.fn(),
    },
    course: {
      findMany: vi.fn(),
    },
  },
}));

vi.mock("@/lib/db", () => ({ db: mocks.db }));

import {
  getStudentEnrolledCourses,
  getStudentCourseById,
} from "@/lib/services/course";

describe("course service unit tests", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns formatted enrolled courses with calculated completion rates from CourseProgress", async () => {
    mocks.db.user.findUnique.mockResolvedValue({ id: "user_1", role: "CUSTOMER" });

    mocks.db.courseProgress.findMany.mockResolvedValue([
      {
        userId: "user_1",
        courseId: "course_growth",
        completedLessons: 1,
        completionRate: 0.5,
        course: {
          id: "course_growth",
          productId: "prod_growth",
          difficulty: "Intermediate",
          durationMinutes: 120,
          outcomes: ["Build predictable growth engines"],
          product: {
            title: "Growth Systems Masterclass",
            slug: "growth-systems-masterclass",
            description: "Learn growth systems",
            productMedia: [
              {
                role: "COVER",
                media: { url: "https://example.com/growth-cover.jpg" },
              },
            ],
          },
          lessons: [
            {
              id: "lesson_1",
              courseId: "course_growth",
              title: "Positioning",
              slug: "positioning",
              description: "Positioning lesson",
              content: "Positioning content markdown",
              videoUrl: "https://example.com/video1.mp4",
              durationMinutes: 20,
              position: 1,
              isPreview: true,
              lessonProgress: [
                {
                  userId: "user_1",
                  completedAt: new Date("2026-01-01"),
                },
              ],
            },
            {
              id: "lesson_2",
              courseId: "course_growth",
              title: "Acquisition Funnels",
              slug: "acquisition-funnels",
              description: "Funnels lesson",
              content: "Funnel content markdown",
              videoUrl: "https://example.com/video2.mp4",
              durationMinutes: 30,
              position: 2,
              isPreview: false,
              lessonProgress: [],
            },
          ],
        },
      },
    ]);

    mocks.db.order.findMany.mockResolvedValue([]);

    const courses = await getStudentEnrolledCourses("user_1");

    expect(courses).toHaveLength(1);
    expect(courses[0].id).toBe("course_growth");
    expect(courses[0].title).toBe("Growth Systems Masterclass");
    expect(courses[0].coverUrl).toBe("https://example.com/growth-cover.jpg");
    expect(courses[0].completedLessons).toBe(1);
    expect(courses[0].completionRate).toBe(0.5);
    expect(courses[0].lessons).toHaveLength(2);
    expect(courses[0].lessons[0].isCompleted).toBe(true);
    expect(courses[0].lessons[1].isCompleted).toBe(false);
  });

  it("finds course by slug or id using getStudentCourseById", async () => {
    mocks.db.user.findUnique.mockResolvedValue({ id: "user_1", role: "CUSTOMER" });

    mocks.db.courseProgress.findMany.mockResolvedValue([
      {
        userId: "user_1",
        courseId: "course_growth",
        course: {
          id: "course_growth",
          productId: "prod_growth",
          difficulty: "Advanced",
          durationMinutes: 180,
          outcomes: [],
          product: {
            title: "Growth Systems",
            slug: "growth-systems",
            description: "Description",
            productMedia: [],
          },
          lessons: [],
        },
      },
    ]);
    mocks.db.order.findMany.mockResolvedValue([]);

    const byId = await getStudentCourseById("user_1", "course_growth");
    expect(byId).not.toBeNull();
    expect(byId?.id).toBe("course_growth");

    const bySlug = await getStudentCourseById("user_1", "growth-systems");
    expect(bySlug).not.toBeNull();
    expect(bySlug?.slug).toBe("growth-systems");

    const notFound = await getStudentCourseById("user_1", "non-existent");
    expect(notFound).toBeNull();
  });
});
