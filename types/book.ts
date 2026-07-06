export type ReadingStatus = 'want-to-read' | 'reading' | 'read';

export interface Book {
  id: string;
  isbn: string;
  title: string;
  authors: string[];
  cover: string;
  category: string;
  status: ReadingStatus;
  addedAt: any;
  notes?: string;
  bookcaseId?: string;
  shelf?: number; // 1–6
}
