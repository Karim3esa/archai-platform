export type BuildingType =
  | 'residential'
  | 'villa'
  | 'commercial'
  | 'office'
  | 'mixed'
  | 'cultural'
  | 'educational'
  | 'hospitality';

export type ArchStyle =
  | 'modern'
  | 'minimalist'
  | 'classic'
  | 'luxury'
  | 'contemporary';

export type ProjectStatus = 'draft' | 'analyzing' | 'analyzed' | 'generating' | 'complete';

export interface Project {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  building_type: BuildingType | null;
  style: ArchStyle | null;
  width_m: number | null;
  length_m: number | null;
  height_m: number | null;
  floors: number;
  status: ProjectStatus;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProjectFile {
  id: string;
  project_id: string;
  user_id: string;
  file_name: string;
  file_type: string | null;
  file_size: number | null;
  storage_path: string;
  created_at: string;
}

export interface AnalysisCard {
  category: string;
  title_en: string;
  title_ar: string;
  score: number; // 0-100
  observations_en: string[];
  observations_ar: string[];
  recommendations_en: string[];
  recommendations_ar: string[];
}

export interface Analysis {
  id: string;
  project_id: string;
  user_id: string;
  model: string | null;
  summary: string | null;
  summary_en?: string | null;
  result: { cards: AnalysisCard[]; structuralNotes?: { en: string[]; ar: string[] } } | null;
  created_at: string;
}

export interface Design {
  id: string;
  project_id: string;
  user_id: string;
  title: string;
  style: string | null;
  prompt: string | null;
  image_url: string | null;
  notes: string | null;
  created_at: string;
}

export interface ChatMessage {
  id: string;
  project_id: string | null;
  user_id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
}

export const BUILDING_TYPES: BuildingType[] = [
  'residential',
  'villa',
  'commercial',
  'office',
  'mixed',
  'cultural',
  'educational',
  'hospitality',
];

export const ARCH_STYLES: ArchStyle[] = ['modern', 'minimalist', 'classic', 'luxury', 'contemporary'];
