
export interface RoutineCategory {
  id: string;
  name: string;
  color: string;
  // Dynamic table data per category
  headers: string[];
  rows: string[][];
}

export enum PeriodType {
  DAILY = 'Daily',
  WEEKLY = 'Weekly',
  MONTHLY = 'Monthly'
}

// Added RoutineItem interface as required by App.tsx and Dashboard.tsx
export interface RoutineItem {
  id: string;
  task: string;
  completed: boolean;
  categoryId: string;
  date: string;
}

export interface TodoItem {
  id: string;
  task: string;
  completed: boolean;
  createdAt: string;
}

export interface BusinessManual {
  id: string;
  name: string;
  description: string;
  roadmap: string[];
  date: string;
  collaborators: string[];
  tags: string[];
}

export interface RetroCategory {
  id: string;
  name: string;
  entries: RetroEntry[];
}

export interface RetroEntry {
  id: string;
  date: string;
  liked: string;
  lacked: string;
  learned: string;
  longed: string;
  mood: 'great' | 'good' | 'neutral' | 'bad';
}

// Deprecated old Retro types
export type RetroFramework = '4Ls' | 'KPT' | 'SCS';
export interface Retrospective {
  id: string;
  type: RetroFramework;
  date: string; 
  title: string;
  liked?: string;
  lacked?: string;
  learned?: string;
  longed?: string;
  keep?: string;
  problem?: string;
  try?: string;
  stop?: string;
  continue?: string;
  start?: string;
  mood: 'great' | 'good' | 'neutral' | 'bad';
}
