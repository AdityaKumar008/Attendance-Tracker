import type { AttendanceStatus } from '../types/attendance'
import type { Standing } from './attendanceCalc'

export const STATUSES: AttendanceStatus[] = ['Present', 'Absent', 'Proxy', 'Class Cancelled', 'No Attendance']

interface StatusMeta {
  label: string
  letter: string
  hint: string
  /** coloured text */
  text: string
  /** solid fill */
  fill: string
  /** tinted background + border */
  soft: string
  /** raw CSS colour (for SVG / inline styles) */
  color: string
  counted: boolean
}

export const STATUS_META: Record<AttendanceStatus, StatusMeta> = {
  Present: {
    label: 'Present',
    letter: 'P',
    hint: 'You attended',
    text: 'text-st-present',
    fill: 'bg-st-present',
    soft: 'bg-st-present/12 border-st-present/30',
    color: 'var(--c-st-present)',
    counted: true,
  },
  Absent: {
    label: 'Absent',
    letter: 'A',
    hint: 'You missed it',
    text: 'text-st-absent',
    fill: 'bg-st-absent',
    soft: 'bg-st-absent/12 border-st-absent/30',
    color: 'var(--c-st-absent)',
    counted: true,
  },
  Proxy: {
    label: 'Proxy',
    letter: 'Px',
    hint: 'Counts as attended',
    text: 'text-st-proxy',
    fill: 'bg-st-proxy',
    soft: 'bg-st-proxy/12 border-st-proxy/30',
    color: 'var(--c-st-proxy)',
    counted: true,
  },
  'Class Cancelled': {
    label: 'No class',
    letter: 'C',
    hint: 'Cancelled · not counted',
    text: 'text-st-cancel',
    fill: 'bg-st-cancel',
    soft: 'bg-st-cancel/12 border-st-cancel/30',
    color: 'var(--c-st-cancel)',
    counted: false,
  },
  'No Attendance': {
    label: 'Not taken',
    letter: 'N',
    hint: 'Roll not taken · not counted',
    text: 'text-st-none',
    fill: 'bg-st-none',
    soft: 'bg-st-none/12 border-st-none/30',
    color: 'var(--c-st-none)',
    counted: false,
  },
}

export const STANDING_META: Record<Standing, { text: string; soft: string; color: string }> = {
  empty: { text: 'text-ink-3', soft: 'bg-surface-2 border-line', color: 'var(--c-ink-3)' },
  danger: { text: 'text-st-absent', soft: 'bg-st-absent/12 border-st-absent/30', color: 'var(--c-st-absent)' },
  edge: { text: 'text-st-cancel', soft: 'bg-st-cancel/12 border-st-cancel/30', color: 'var(--c-st-cancel)' },
  safe: { text: 'text-st-present', soft: 'bg-st-present/12 border-st-present/30', color: 'var(--c-st-present)' },
}

/** Pastel tiles that read well in both themes (icon drawn in near-black on top). */
export const COURSE_COLORS = [
  '#c6f36b', // lime
  '#8ee6b0', // mint
  '#8fcbfa', // sky
  '#bfb0ff', // lavender
  '#ffb98f', // peach
  '#ffa6cb', // pink
  '#ffd86e', // butter
  '#7fe3de', // aqua
]

export function courseColor(color: number | undefined, id: number | undefined): string {
  const idx = color ?? (id ?? 0)
  return COURSE_COLORS[((idx % COURSE_COLORS.length) + COURSE_COLORS.length) % COURSE_COLORS.length]
}
