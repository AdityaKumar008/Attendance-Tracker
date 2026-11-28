import type { AttendanceRecord, AttendanceStatus } from '../types/attendance'

export const DEFAULT_TARGET = 75

export interface AttendanceStats {
  present: number
  absent: number
  proxy: number
  noClass: number
  noAttendance: number
  attended: number
  totalClasses: number
  /** Display value, 1 decimal. Never rounds up across the target (74.96 shows as 74.9, not 75). */
  attendancePercent: number
  target: number
  classesCanLeave: number
  classesNeeded: number
  classesNeededTotal: number
  standing: Standing
}

/**
 * empty  – no counted classes yet
 * danger – below target
 * edge   – at/above target but 0–1 classes of margin
 * safe   – 2+ classes of margin
 */
export type Standing = 'empty' | 'danger' | 'edge' | 'safe'

export function clampTarget(target: number | undefined): number {
  const t = Math.round(Number(target))
  if (!Number.isFinite(t)) return DEFAULT_TARGET
  return Math.min(99, Math.max(1, t))
}

export function percentOf(attended: number, total: number): number {
  return total === 0 ? 0 : (attended / total) * 100
}

/** Rounds to 1 decimal without ever crossing the target upward. */
export function displayPercent(exact: number, target: number): number {
  const rounded = Math.round(exact * 10) / 10
  if (exact < target && rounded >= target) return Math.floor(exact * 10) / 10
  return rounded
}

export function countByStatus(records: Pick<AttendanceRecord, 'status'>[]) {
  const counts: Record<AttendanceStatus, number> = {
    Present: 0,
    Absent: 0,
    Proxy: 0,
    'Class Cancelled': 0,
    'No Attendance': 0,
  }
  for (const r of records) {
    if (r.status in counts) counts[r.status]++
  }
  return counts
}

export function statsFromCounts(
  present: number,
  absent: number,
  proxy: number,
  noClass: number,
  noAttendance: number,
  targetInput: number = DEFAULT_TARGET,
): AttendanceStats {
  const target = clampTarget(targetInput)
  const attended = present + proxy
  const totalClasses = present + proxy + absent
  const exact = percentOf(attended, totalClasses)

  // Classes I Can Leave – kept as defined in v2: counted against the classes held
  // so far, and attendance must stay strictly above the target.
  //   absences / T < (100 - target) / 100  ->  maxAbsences = ceil(T * (100 - target) / 100) - 1
  // (for a 75% target this is exactly the old floor((T - 1) / 4)).
  const maxAllowedAbsences = totalClasses === 0 ? 0 : Math.ceil((totalClasses * (100 - target)) / 100) - 1
  const classesCanLeave = Math.max(0, maxAllowedAbsences - absent)

  // Classes needed: smallest x with (attended + x) / (T + x) >= target%
  //   x >= (target * T - 100 * attended) / (100 - target)
  let classesNeeded = 0
  if (exact < target) {
    classesNeeded = Math.max(0, Math.ceil((target * totalClasses - 100 * attended) / (100 - target)))
  }

  let standing: Standing
  if (totalClasses === 0) standing = 'empty'
  else if (exact < target) standing = 'danger'
  else if (classesCanLeave <= 1) standing = 'edge'
  else standing = 'safe'

  return {
    present,
    absent,
    proxy,
    noClass,
    noAttendance,
    attended,
    totalClasses,
    attendancePercent: displayPercent(exact, target),
    target,
    classesCanLeave,
    classesNeeded,
    classesNeededTotal: totalClasses + classesNeeded,
    standing,
  }
}

export function calculateStats(records: Pick<AttendanceRecord, 'status'>[], target: number = DEFAULT_TARGET): AttendanceStats {
  const c = countByStatus(records)
  return statsFromCounts(c.Present, c.Absent, c.Proxy, c['Class Cancelled'], c['No Attendance'], target)
}

/** Projected percentage after attending / missing the next few classes. */
export function projectPercent(stats: Pick<AttendanceStats, 'attended' | 'totalClasses'>, attendNext: number, missNext: number): number {
  const attended = stats.attended + attendNext
  const total = stats.totalClasses + attendNext + missNext
  return Math.round(percentOf(attended, total) * 10) / 10
}

export function standingCopy(s: AttendanceStats): { title: string; detail: string } {
  switch (s.standing) {
    case 'empty':
      return { title: 'No classes yet', detail: 'Mark your first class to start tracking.' }
    case 'danger':
      return {
        title: `Attend ${s.classesNeeded} in a row`,
        detail: `${s.classesNeeded === 1 ? 'class' : 'classes'} without a miss to get back to ${s.target}%.`,
      }
    case 'edge':
      return s.classesCanLeave === 1
        ? { title: 'You can skip 1', detail: `more class and stay above ${s.target}%.` }
        : { title: "Don't skip the next one", detail: `You're right at the ${s.target}% line.` }
    case 'safe':
      return { title: `You can skip ${s.classesCanLeave}`, detail: `more classes and stay above ${s.target}%.` }
  }
}

export function shortStanding(s: AttendanceStats): string {
  switch (s.standing) {
    case 'empty':
      return 'No classes yet'
    case 'danger':
      return `Attend ${s.classesNeeded} more`
    case 'edge':
      return s.classesCanLeave === 1 ? 'Can skip 1' : 'On the edge'
    case 'safe':
      return `Can skip ${s.classesCanLeave}`
  }
}
