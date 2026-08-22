import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import { calculateStats } from '../utils/attendanceCalc'

export function useCourses() {
  const courses = useLiveQuery(() => db.courses.toArray(), [])

  const coursesWithStats = useLiveQuery(async () => {
    if (!courses) return undefined

    const results = await Promise.all(
      courses.map(async (course) => {
        const records = await db.attendanceRecords
          .where('courseId')
          .equals(course.id!)
          .toArray()

        const stats = calculateStats(records)

        return {
          ...course,
          stats,
        }
      })
    )

    return results
  }, [courses])

  return coursesWithStats
}