import { DEFAULT_TARGET, clampTarget } from './attendanceCalc'

// Small wrappers so a blocked/cleared localStorage never crashes the app.

export function readPref(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export function writePref(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
  } catch {
    /* ignore */
  }
}

export function getDefaultTarget(): number {
  const raw = readPref('defaultTarget')
  return raw === null ? DEFAULT_TARGET : clampTarget(Number(raw))
}

export function setDefaultTarget(value: number) {
  writePref('defaultTarget', String(clampTarget(value)))
}

export function getLastBackupAt(): string | null {
  return readPref('lastBackupAt')
}

export function setLastBackupAt(iso: string) {
  writePref('lastBackupAt', iso)
}
