import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import { calculateStats, type AttendanceStats } from '../utils/attendanceCalc'
import type { AttendanceRecord, Course } from '../types/attendance'
import { todayISO } from '../utils/date'

export interface CourseWithStats extends Course {
  id: number
  stats: AttendanceStats
  todayRecords: AttendanceRecord[]
}

/** All courses with their stats, from a single live query over courses + records. */
export function useCourses(today: string = todayISO()): CourseWithStats[] | undefined {
  return useLiveQuery(async () => {
    const [courses, records] = await Promise.all([db.courses.toArray(), db.attendanceRecords.toArray()])
    const byCourse = new Map<number, AttendanceRecord[]>()
    for (const r of records) {
      const list = byCourse.get(r.courseId)
      if (list) list.push(r)
      else byCourse.set(r.courseId, [r])
    }
    return courses.map((course) => {
      const list = byCourse.get(course.id!) ?? []
      return {
        ...course,
        id: course.id!,
        stats: calculateStats(list, course.attendanceCriteria),
        todayRecords: list.filter((r) => r.date === today).sort((a, b) => (a.id ?? 0) - (b.id ?? 0)),
      }
    })
  }, [today])
}
