export const PRESET_CATEGORIES = [
  'Fiction',
  'Non-Fiction',
  'Science Fiction',
  'Fantasy',
  'Mystery & Thriller',
  'Biography',
  'History',
  'Science',
  'Self-Help',
  'Technology',
  'Philosophy',
  'Romance',
  'Comics & Manga',
  'Children',
  'Other',
] as const;

export type PresetCategory = typeof PRESET_CATEGORIES[number];
