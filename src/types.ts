export type HobbyCategory = 'English' | 'Reading' | 'Fitness' | 'Art' | 'Music' | 'Other';

export interface Hobby {
  id: string;
  name: string;
  category: HobbyCategory;
  targetMinutes: number; // daily goal in minutes
  streak: number; // current consecutive check-ins
  totalDuration: number; // total accumulated minutes
  createdAt: string;
  color: string; // e.g., 'primary', 'emerald', 'sky', 'rose', 'amber', 'violet'
  history: Record<string, 'Completed' | 'Not Completed' | 'Rest Day'>; // YYYY-MM-DD key
  durations: Record<string, number>; // YYYY-MM-DD key -> minutes recorded
}

export type PlanTimeframe = 
  | 'Today' 
  | 'Tomorrow' 
  | 'Week' 
  | 'Month' 
  | 'Semi-Annual' 
  | 'Annual' 
  | 'Five-Year';

export interface PlanItem {
  id: string;
  title: string;
  details: string;
  timeframe: PlanTimeframe;
  priority: 'High' | 'Medium' | 'Low';
  estimatedMinutes: number;
  isCompleted: boolean;
  createdAt: string;
  category?: HobbyCategory;
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string; // icon name from lucide-react
  condition: string;
  unlockedAt?: string;
}

export interface SmartReminder {
  id: string;
  title: string;
  time: string; // "HH:MM"
  days: number[]; // 0 for Sunday, 1 for Monday, etc.
  isActive: boolean;
  hobbyId?: string; // which hobby it reminds for
}

export interface UserReview {
  id: string;
  type: 'Weekly' | 'Monthly';
  createdAt: string;
  periodLabel: string; // e.g. "Week 21, 2026" or "May 2026"
  highlights: string[];
  growthScore: number; // out of 100
  englishCompletedCount: number;
  hobbiesCompletedCount: number;
  plansCompletedCount: number;
  reflectionText: string;
}
