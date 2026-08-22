import Dexie, { type Table } from 'dexie'
import type { Course, AttendanceRecord, Semester, Profile, ScheduleData } from '../types/attendance'

export class AttendanceDB extends Dexie {
  semesters!: Table<Semester, number>
  courses!: Table<Course, number>
  attendanceRecords!: Table<AttendanceRecord, number>
  profile!: Table<Profile, number>
  schedules!: Table<ScheduleData, number>

  constructor() {
    super('AttendanceDB')
    this.version(3).stores({
      semesters: '++id, isActive',
      courses: '++id, semesterId, name',
      attendanceRecords: '++id, courseId, date, status',
      profile: '++id',
      schedules: '++id, kind',
    })
  }
}

export const db = new AttendanceDB()