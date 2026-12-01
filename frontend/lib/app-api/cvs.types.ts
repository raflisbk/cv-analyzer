export interface CvSummary {
  jobId: string;
  fileName: string;
  targetRole: string | null;
  score: number | null;
  status: string;
  updatedAt: string;
  pages: number;
  wordCount: number;
}

export interface CvDeleted {
  jobId: string;
  deletedAt: string;
}
