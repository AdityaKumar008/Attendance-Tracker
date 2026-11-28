import Dexie, { type Table } from 'dexie'
import type {
  Course,
  AttendanceRecord,
  Semester,
  Profile,
  ScheduleData,
  ClassSlot,
  Exam,
  Note,
} from '../types/attendance'

export class AttendanceDB extends Dexie {
  semesters!: Table<Semester, number>
  courses!: Table<Course, number>
  attendanceRecords!: Table<AttendanceRecord, number>
  profile!: Table<Profile, number>
  schedules!: Table<ScheduleData, number>
  slots!: Table<ClassSlot, number>
  exams!: Table<Exam, number>
  notes!: Table<Note, number>

  constructor() {
    // Database name and the v3 tables must stay exactly as they were,
    // otherwise data already saved on the phone would not be found.
    super('AttendanceDB')
    this.version(3).stores({
      semesters: '++id, isActive',
      courses: '++id, semesterId, name',
      attendanceRecords: '++id, courseId, date, status',
      profile: '++id',
      schedules: '++id, kind',
    })
    this.version(4)
      .stores({
        semesters: '++id, isActive',
        courses: '++id, semesterId, name',
        attendanceRecords: '++id, courseId, date, status, [courseId+date]',
        profile: '++id',
        schedules: '++id, kind',
        slots: '++id, courseId, day',
        exams: '++id, date, courseId',
        notes: '++id, pinned, updatedAt',
      })
      .upgrade(async (tx) => {
        // v2 had a single note stored in `schedules` – move it into the new notes list.
        const legacy = await tx.table<ScheduleData, number>('schedules').where('kind').equals('notes').toArray()
        const now = new Date().toISOString()
        for (const item of legacy) {
          const body = item.textContent?.trim()
          if (!body) continue
          await tx.table<Note, number>('notes').add({
            title: '',
            body,
            pinned: 0,
            createdAt: item.updatedAt || now,
            updatedAt: item.updatedAt || now,
          })
        }
      })
  }
}

export const db = new AttendanceDB()

export const ALL_TABLES = [
  'semesters',
  'courses',
  'attendanceRecords',
  'profile',
  'schedules',
  'slots',
  'exams',
  'notes',
] as const

export type TableName = (typeof ALL_TABLES)[number]
