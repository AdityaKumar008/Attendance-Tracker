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
  attendanceCriteria: number // e.g. 75
}

export interface AttendanceRecord {
  id?: number
  courseId: number
  date: string // ISO format: 'YYYY-MM-DD'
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
  photoDataUrl?: string
}

export interface ScheduleData {
  id?: number
    kind: 'timetable' | 'examSchedule' | 'notes'
  textContent?: string
  imageDataUrl?: string
  updatedAt: string
}