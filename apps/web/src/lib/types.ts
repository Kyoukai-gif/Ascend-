export interface ChapterConcept {
  term: string;
  definition: string;
}

export interface CourseChapter {
  id: string;
  order: number;
  title: string;
  summary: string;
  content: string;
  concepts: ChapterConcept[];
  facts: string[];
  objectives: string[];
  completedAt: string | null;
  exerciseCount: number;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  subject: { name: string } | null;
  analysisMode: string;
  isDemo: boolean;
  chapters: CourseChapter[];
  updatedAt: string;
}

export interface CourseSummary {
  id: string;
  title: string;
  subject: string;
  chapterCount: number;
  completedChapters: number;
  updatedAt: string;
}

export interface Analysis {
  title: string;
  subject: string;
  analysisMode: 'local' | 'ai';
  chapters: Array<{
    title: string;
    summary: string;
    content: string;
    concepts: ChapterConcept[];
    facts: string[];
  }>;
  ambiguities: string[];
}

export interface DashboardData {
  inProgress: Array<{
    id: string;
    title: string;
    subject: string;
    progress: number;
    nextChapter: string | null;
  }>;
  totals: { courses: number; chapters: number; completedChapters: number };
}
