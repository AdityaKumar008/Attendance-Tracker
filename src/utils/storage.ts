/**
 * Ask the browser to keep this app's data even when the phone is low on space.
 * Without this, Chrome may evict IndexedDB for sites it considers unimportant.
 * Installed PWAs are normally granted this silently.
 */
export async function requestPersistentStorage(): Promise<boolean> {
  try {
    if (!navigator.storage?.persist) return false
    if (await navigator.storage.persisted()) return true
    return await navigator.storage.persist()
  } catch {
    return false
  }
}

export interface StorageInfo {
  persisted: boolean | null
  usage: number | null
  quota: number | null
}

export async function getStorageInfo(): Promise<StorageInfo> {
  const info: StorageInfo = { persisted: null, usage: null, quota: null }
  try {
    if (navigator.storage?.persisted) info.persisted = await navigator.storage.persisted()
    if (navigator.storage?.estimate) {
      const est = await navigator.storage.estimate()
      info.usage = est.usage ?? null
      info.quota = est.quota ?? null
    }
  } catch {
    /* ignore */
  }
  return info
}

export function formatBytes(n: number | null): string {
  if (n === null) return '—'
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`
  if (n < 1024 * 1024 * 1024) return `${(n / 1024 / 1024).toFixed(1)} MB`
  return `${(n / 1024 / 1024 / 1024).toFixed(1)} GB`
}
