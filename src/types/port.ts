export interface Vessel {
  id: string;
  name: string;
  imo: string;
  flag: string;
  length: number;
  draft: number;
  agent?: string;
}

export interface Berth {
  id: string;
  code: string;
  maxLength: number;
  maxDraft: number;
  location: string;
}

export interface Docking {
  id: string;
  vessel: Vessel;
  berth: Berth;
  startTime: Date;
  endTime: Date;
  status: 'scheduled' | 'active' | 'completed' | 'cancelled';
}

export interface User {
  id: string;
  name: string;
  role: 'MaritimeAgent' | 'Controller' | 'Admin';
}

export interface CompatibilityCheck {
  compatible: boolean;
  reasons: string[];
}

export interface ConflictCheck {
  hasConflict: boolean;
  conflictingDockings: Docking[];
}