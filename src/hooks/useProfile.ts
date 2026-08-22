import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'

export function useProfile() {
  return useLiveQuery(() => db.profile.toCollection().first(), [])
}