import { Vessel, Berth, Docking, CompatibilityCheck, ConflictCheck } from '@/types/port';

export function checkCompatibility(vessel: Vessel, berth: Berth): CompatibilityCheck {
  const reasons: string[] = [];
  
  if (vessel.length > berth.maxLength) {
    reasons.push(`Vessel length (${vessel.length}m) exceeds berth capacity (${berth.maxLength}m)`);
  }
  
  if (vessel.draft > berth.maxDraft) {
    reasons.push(`Vessel draft (${vessel.draft}m) exceeds berth capacity (${berth.maxDraft}m)`);
  }
  
  return {
    compatible: reasons.length === 0,
    reasons
  };
}

export function checkScheduleConflict(
  berthId: string,
  startTime: Date,
  endTime: Date,
  existingDockings: Docking[],
  excludeId?: string
): ConflictCheck {
  const conflictingDockings = existingDockings.filter(docking => {
    if (excludeId && docking.id === excludeId) return false;
    if (docking.berth.id !== berthId) return false;
    if (docking.status === 'cancelled') return false;
    
    // Check for overlap: existing_start < new_end && existing_end > new_start
    return docking.startTime < endTime && docking.endTime > startTime;
  });
  
  return {
    hasConflict: conflictingDockings.length > 0,
    conflictingDockings
  };
}

export function formatDateTime(date: Date): string {
  return date.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function isToday(date: Date): boolean {
  const today = new Date();
  return date.toDateString() === today.toDateString();
}

export function isCurrentlyDocked(docking: Docking): boolean {
  const now = new Date();
  return docking.startTime <= now && docking.endTime > now && docking.status === 'active';
}