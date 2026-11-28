import { db } from '../db/db'
import type { AttendanceStatus } from '../types/attendance'
import { todayISO } from './date'

export async function addRecord(courseId: number, status: AttendanceStatus, date = todayISO(), note?: string, proxyBy?: string) {
  return db.attendanceRecords.add({
    courseId,
    date,
    status,
    note: note?.trim() || undefined,
    proxyBy: status === 'Proxy' ? proxyBy?.trim() || undefined : undefined,
  })
}

export async function deleteCourseCascade(courseId: number) {
  await db.transaction('rw', db.courses, db.attendanceRecords, db.slots, db.exams, async () => {
    await db.attendanceRecords.where('courseId').equals(courseId).delete()
    await db.slots.where('courseId').equals(courseId).delete()
    // Keep exams but detach them from the deleted course.
    await db.exams.where('courseId').equals(courseId).modify({ courseId: undefined })
    await db.courses.delete(courseId)
  })
}
