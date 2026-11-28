export type AttendanceStatus =
  | 'Present'
  | 'Absent'
  | 'Proxy'
  | 'Class Cancelled'
  | 'No Attendance'

export interface Course {
  id?: number
  name: string
  code?: string
  semesterId: number
  attendanceCriteria: number // target %, e.g. 75
  color?: number // index into the course colour palette
  createdAt?: string
}

export interface AttendanceRecord {
  id?: number
  courseId: number
  date: string // local calendar date 'YYYY-MM-DD'
  status: AttendanceStatus
  note?: string
  proxyBy?: string // only relevant if status === 'Proxy'
}

export interface Semester {
  id?: number
  name: string // e.g. "Semester 5"
  isActive: boolean
}

export interface Profile {
  id?: number
  name: string
  branch: string
  semester: string
  college?: string
  photoDataUrl?: string
}

/** Free-form timetable / exam schedule attachment (text and/or photo). */
export interface ScheduleData {
  id?: number
  kind: 'timetable' | 'examSchedule' | 'notes'
  textContent?: string
  imageDataUrl?: string
  updatedAt: string
}

/** One weekly class in the structured timetable. */
export interface ClassSlot {
  id?: number
  courseId: number
  day: number // 0 = Sunday … 6 = Saturday
  start: string // 'HH:MM'
  end: string // 'HH:MM'
  room?: string
}

export interface Exam {
  id?: number
  courseId?: number
  title: string
  date: string // 'YYYY-MM-DD'
  time?: string // 'HH:MM'
  room?: string
  note?: string
}

export interface Note {
  id?: number
  title: string
  body: string
  pinned: number // 1 = pinned, 0 = not (number so it can be indexed)
  createdAt: string
  updatedAt: string
}
