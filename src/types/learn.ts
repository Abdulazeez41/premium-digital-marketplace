export type HighlightColor = "yellow" | "green" | "blue" | "rose" | "purple";

export interface StudentLesson {
  id: string;
  courseId: string;
  title: string;
  slug: string;
  description: string;
  content: string;
  videoUrl: string;
  durationMinutes: number;
  position: number;
  isPreview: boolean;
  isCompleted: boolean;
}

export interface StudentCourse {
  id: string;
  productId: string;
  title: string;
  slug: string;
  description: string;
  difficulty: string;
  durationMinutes: number;
  coverUrl?: string;
  outcomes?: string[];
  lessons: StudentLesson[];
  completedLessons: number;
  completionRate: number;
}

export interface StudyHighlight {
  id: string;
  courseId: string;
  lessonId: string;
  lessonTitle: string;
  selectedText: string;
  color: HighlightColor;
  note?: string;
  createdAt: string;
}
