import { db, ALL_TABLES, type TableName } from '../db/db'
import type { AttendanceRecord, Course } from '../types/attendance'
import { STATUSES, STATUS_META } from './status'
import { isValidISODate, todayISO, formatDate } from './date'
import { readPref, writePref, setLastBackupAt } from './prefs'

const APP_ID = 'attendance-tracker'
const FORMAT = 1

export interface BackupFile {
  app: typeof APP_ID
  format: number
  exportedAt: string
  settings: Record<string, string | null>
  data: Partial<Record<TableName, unknown[]>>
}

const SETTING_KEYS = ['theme', 'defaultTarget']

export async function buildBackup(): Promise<BackupFile> {
  const data: Partial<Record<TableName, unknown[]>> = {}
  await db.transaction('r', ALL_TABLES.map((t) => db.table(t)), async () => {
    for (const name of ALL_TABLES) {
      data[name] = await db.table(name).toArray()
    }
  })
  const settings: Record<string, string | null> = {}
  for (const key of SETTING_KEYS) settings[key] = readPref(key)
  return { app: APP_ID, format: FORMAT, exportedAt: new Date().toISOString(), settings, data }
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

export interface RestoreSummary {
  courses: number
  records: number
}

/** Validates a backup file. Throws a readable error if it isn't one of ours. */
export function parseBackup(text: string): BackupFile {
  let json: unknown
  try {
    json = JSON.parse(text)
  } catch {
    throw new Error("That file isn't valid JSON.")
  }
  if (!isObject(json) || json.app !== APP_ID || !isObject(json.data)) {
    throw new Error("That file isn't an Attendance Tracker backup.")
  }
  if (typeof json.format !== 'number' || json.format > FORMAT) {
    throw new Error('This backup was made by a newer version of the app.')
  }
  const data = json.data as Record<string, unknown>
  if (!Array.isArray(data.courses) || !Array.isArray(data.attendanceRecords)) {
    throw new Error('The backup is missing courses or attendance records.')
  }
  return json as unknown as BackupFile
}

export function summarizeBackup(b: BackupFile): RestoreSummary {
  return {
    courses: (b.data.courses ?? []).length,
    records: (b.data.attendanceRecords ?? []).length,
  }
}

/** Replaces everything on this device with the backup's contents. */
export async function restoreBackup(b: BackupFile): Promise<RestoreSummary> {
  const courses = ((b.data.courses ?? []) as Course[]).filter(
    (c) => isObject(c) && typeof c.id === 'number' && typeof c.name === 'string',
  )
  const courseIds = new Set(courses.map((c) => c.id))
  const records = ((b.data.attendanceRecords ?? []) as AttendanceRecord[]).filter(
    (r) =>
      isObject(r) &&
      courseIds.has(r.courseId) &&
      isValidISODate(r.date) &&
      STATUSES.includes(r.status),
  )

  await db.transaction('rw', ALL_TABLES.map((t) => db.table(t)), async () => {
    for (const name of ALL_TABLES) {
      await db.table(name).clear()
    }
    await db.courses.bulkAdd(courses)
    await db.attendanceRecords.bulkAdd(records)
    for (const name of ALL_TABLES) {
      if (name === 'courses' || name === 'attendanceRecords') continue
      const rows = (b.data[name] ?? []).filter(isObject)
      if (rows.length) await db.table(name).bulkAdd(rows)
    }
  })

  for (const key of SETTING_KEYS) {
    const v = b.settings?.[key]
    if (typeof v === 'string') writePref(key, v)
  }

  return { courses: courses.length, records: records.length }
}

function csvCell(v: unknown): string {
  const s = v === undefined || v === null ? '' : String(v)
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

export async function buildCsv(): Promise<string> {
  const [courses, records] = await Promise.all([db.courses.toArray(), db.attendanceRecords.toArray()])
  const byId = new Map(courses.map((c) => [c.id, c]))
  const rows = records
    .filter((r) => byId.has(r.courseId))
    .sort((a, b) => (a.date === b.date ? (a.id ?? 0) - (b.id ?? 0) : a.date < b.date ? -1 : 1))
  const lines = [['Course', 'Code', 'Date', 'Day', 'Status', 'Counts towards %', 'Note'].join(',')]
  for (const r of rows) {
    const c = byId.get(r.courseId)!
    lines.push(
      [
        c.name,
        c.code ?? '',
        r.date,
        formatDate(r.date, { weekday: 'short' }),
        STATUS_META[r.status]?.label ?? r.status,
        STATUS_META[r.status]?.counted ? 'Yes' : 'No',
        r.note ?? '',
      ]
        .map(csvCell)
        .join(','),
    )
  }
  // BOM so Excel opens it as UTF-8
  return '﻿' + lines.join('\r\n')
}

export type DeliverResult = 'shared' | 'downloaded' | 'cancelled'

/** Opens the phone's share sheet when possible (Drive, WhatsApp…), else downloads. */
export async function deliverFile(filename: string, content: string, mime: string, preferShare: boolean): Promise<DeliverResult> {
  const blob = new Blob([content], { type: mime })
  if (preferShare && typeof navigator.canShare === 'function') {
    const file = new File([blob], filename, { type: mime })
    if (navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: filename })
        return 'shared'
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return 'cancelled'
        // fall through to download
      }
    }
  }
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
  return 'downloaded'
}

export async function exportBackup(preferShare: boolean): Promise<DeliverResult> {
  const backup = await buildBackup()
  const result = await deliverFile(
    `attendance-backup-${todayISO()}.json`,
    JSON.stringify(backup, null, 2),
    'application/json',
    preferShare,
  )
  if (result !== 'cancelled') setLastBackupAt(backup.exportedAt)
  return result
}

export async function exportCsv(preferShare: boolean): Promise<DeliverResult> {
  return deliverFile(`attendance-${todayISO()}.csv`, await buildCsv(), 'text/csv', preferShare)
}

export async function wipeAllData() {
  await db.transaction('rw', ALL_TABLES.map((t) => db.table(t)), async () => {
    for (const name of ALL_TABLES) await db.table(name).clear()
  })
}
