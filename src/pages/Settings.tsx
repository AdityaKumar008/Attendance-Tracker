import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import { useProfile } from '../hooks/useProfile'
import { useTheme, type ThemeMode } from '../context/theme'
import { useToast } from '../context/toast'
import { exportBackup, exportCsv, parseBackup, restoreBackup, summarizeBackup, wipeAllData, type BackupFile } from '../utils/backup'
import { getDefaultTarget, getLastBackupAt, setDefaultTarget } from '../utils/prefs'
import { formatBytes, getStorageInfo, requestPersistentStorage, type StorageInfo } from '../utils/storage'
import { daysBetween, todayISO, toISODate } from '../utils/date'
import PageHeader from '../components/PageHeader'
import ProfileSheet from '../components/ProfileSheet'
import ConfirmDialog from '../components/ConfirmDialog'
import Icon from '../components/Icon'
import { Avatar, Segmented, SectionTitle, Stepper } from '../components/ui'

const APP_VERSION = '3.0'

function Settings() {
  const profile = useProfile()
  const { mode, setMode } = useTheme()
  const toast = useToast()
  const courseCount = useLiveQuery(() => db.courses.count(), [])
  const recordCount = useLiveQuery(() => db.attendanceRecords.count(), [])

  const [editProfile, setEditProfile] = useState(false)
  const [target, setTarget] = useState(getDefaultTarget)
  const [confirmApply, setConfirmApply] = useState(false)
  const [storage, setStorage] = useState<StorageInfo | null>(null)
  const [lastBackup, setLastBackup] = useState(getLastBackupAt)
  const [pendingRestore, setPendingRestore] = useState<BackupFile | null>(null)
  const [confirmWipe, setConfirmWipe] = useState(false)
  const [busy, setBusy] = useState<string | null>(null)
  const restoreInput = useRef<HTMLInputElement>(null)
  const canShare = typeof navigator.canShare === 'function'

  useEffect(() => {
    getStorageInfo().then(setStorage)
  }, [recordCount])

  const backupAge = lastBackup ? daysBetween(toISODate(new Date(lastBackup)), todayISO()) : null

  const run = async (key: string, fn: () => Promise<void>) => {
    if (busy) return
    setBusy(key)
    try {
      await fn()
    } catch (err) {
      toast({ message: err instanceof Error ? err.message : 'Something went wrong.', tone: 'error' })
    } finally {
      setBusy(null)
    }
  }

  const onBackup = (share: boolean) =>
    run('backup', async () => {
      const res = await exportBackup(share)
      if (res === 'cancelled') return
      setLastBackup(getLastBackupAt())
      toast({ message: res === 'shared' ? 'Backup shared' : 'Backup saved to Downloads' })
    })

  const onCsv = () =>
    run('csv', async () => {
      const res = await exportCsv(canShare)
      if (res !== 'cancelled') toast({ message: res === 'shared' ? 'Spreadsheet shared' : 'Spreadsheet saved to Downloads' })
    })

  const onRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      setPendingRestore(parseBackup(await file.text()))
    } catch (err) {
      toast({ message: err instanceof Error ? err.message : 'Could not read that file.', tone: 'error' })
    }
  }

  const protect = async () => {
    const ok = await requestPersistentStorage()
    setStorage(await getStorageInfo())
    toast(
      ok
        ? { message: 'Storage is now protected' }
        : { message: 'Chrome declined for now — install the app to Home screen and keep backups.', tone: 'error', duration: 6000 },
    )
  }

  return (
    <div className="min-h-dvh pb-nav">
      <PageHeader eyebrow="Profile, look & data" title="Settings" />
      <main className="mx-auto max-w-lg px-5">
        {/* ---------- Profile ---------- */}
        <button onClick={() => setEditProfile(true)} className="card rise pressable flex w-full items-center gap-4 p-4 text-left">
          <Avatar name={profile?.name} photo={profile?.photoDataUrl} size={60} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[17px] font-bold">{profile?.name || 'Add your name'}</p>
            <p className="truncate text-[13px] text-ink-2">
              {[profile?.branch, profile?.semester].filter(Boolean).join(' · ') || 'Branch · Semester'}
            </p>
            {profile?.college && <p className="truncate text-[12px] text-ink-3">{profile.college}</p>}
          </div>
          <span className="flex h-9 items-center gap-1 rounded-full bg-surface-2 px-3 text-[12.5px] font-semibold">
            <Icon name="edit" size={14} /> Edit
          </span>
        </button>

        {/* ---------- Appearance ---------- */}
        <SectionTitle>Appearance</SectionTitle>
        <Segmented<ThemeMode>
          value={mode}
          onChange={setMode}
          options={[
            { value: 'system', label: <><Icon name="phone" size={16} /> Auto</> },
            { value: 'light', label: <><Icon name="sun" size={16} /> Light</> },
            { value: 'dark', label: <><Icon name="moon" size={16} /> Dark</> },
          ]}
        />

        {/* ---------- Attendance ---------- */}
        <SectionTitle>Attendance</SectionTitle>
        <div className="card divide-y divide-line">
          <Row icon="target" title="Default target" text="Used for new courses">
            <Stepper
              value={target}
              min={50}
              max={95}
              step={5}
              suffix="%"
              onChange={(v) => {
                setTarget(v)
                setDefaultTarget(v)
              }}
            />
          </Row>
          <button onClick={() => setConfirmApply(true)} className="flex w-full items-center gap-3.5 p-4 text-left active:bg-surface-2">
            <RowIcon icon="layers" />
            <div className="min-w-0 flex-1">
              <p className="text-[14.5px] font-semibold">Apply {target}% to all courses</p>
              <p className="text-[12.5px] text-ink-3">Or set it per course from its menu</p>
            </div>
            <Icon name="chevron-right" size={18} className="text-ink-3" />
          </button>
          <details className="group p-4">
            <summary className="flex cursor-pointer list-none items-center gap-3.5">
              <RowIcon icon="info" />
              <span className="flex-1 text-[14.5px] font-semibold">How it's calculated</span>
              <Icon name="chevron-down" size={18} className="text-ink-3 transition-transform group-open:rotate-180" />
            </summary>
            <ul className="mt-3 ml-[54px] list-disc space-y-1.5 pl-4 text-[13px] leading-relaxed text-ink-2">
              <li>
                <b className="text-ink">Present</b> and <b className="text-ink">Proxy</b> count as attended.
              </li>
              <li>
                <b className="text-ink">Absent</b> counts as a class held but missed.
              </li>
              <li>
                <b className="text-ink">No class</b> and <b className="text-ink">Not taken</b> are ignored.
              </li>
              <li>
                <b className="text-ink">Can skip</b> = absences still allowed out of the classes held so far while staying above the target.
              </li>
              <li>
                <b className="text-ink">Attend next</b> = classes in a row needed to get back to the target.
              </li>
            </ul>
          </details>
        </div>

        {/* ---------- Backup ---------- */}
        <SectionTitle>Backup & data</SectionTitle>
        {backupAge === null || backupAge >= 14 ? (
          <div className="mb-3 flex items-start gap-3 rounded-3xl border border-st-cancel/30 bg-st-cancel/12 p-4">
            <Icon name="alert" size={20} className="mt-0.5 shrink-0 text-st-cancel" />
            <p className="text-[13px] leading-relaxed text-ink">
              Your data lives only on this phone. If you clear Chrome's data, reset or lose the phone, it's gone.{' '}
              <b>{backupAge === null ? 'You have never made a backup.' : `Last backup was ${backupAge} days ago.`}</b>
            </p>
          </div>
        ) : null}
        <div className="card divide-y divide-line">
          <ActionRow
            icon="download"
            title="Back up now"
            text={lastBackup ? `Last: ${new Date(lastBackup).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}` : 'Saves a .json file — keep a copy in Drive'}
            loading={busy === 'backup'}
            onClick={() => onBackup(canShare)}
          />
          <ActionRow icon="upload" title="Restore from backup" text="Replaces everything on this phone" onClick={() => restoreInput.current?.click()} />
          <ActionRow icon="file" title="Export spreadsheet" text="All attendance as .csv for Excel / Sheets" loading={busy === 'csv'} onClick={onCsv} />
          {/* no accept filter: many Android pickers grey out .json files */}
          <input ref={restoreInput} type="file" onChange={onRestoreFile} className="hidden" />
        </div>

        <div className="card mt-3 divide-y divide-line">
          <Row icon="shield" title="Storage protection" text={storage?.persisted ? 'Chrome will not auto-delete your data' : 'Chrome may clear data when space is low'}>
            {storage?.persisted ? (
              <span className="rounded-full bg-st-present/12 px-3 py-1 text-[12px] font-bold text-st-present">On</span>
            ) : (
              <button onClick={protect} className="pressable h-9 rounded-full bg-accent px-3.5 text-[12.5px] font-bold text-on-accent">
                Protect
              </button>
            )}
          </Row>
          <Row icon="database" title="Stored on this phone" text={`${courseCount ?? '…'} courses · ${recordCount ?? '…'} entries`}>
            <span className="num text-[13px] font-semibold text-ink-2">{formatBytes(storage?.usage ?? null)}</span>
          </Row>
        </div>

        <button
          onClick={() => setConfirmWipe(true)}
          className="pressable mt-3 flex h-14 w-full items-center justify-center gap-2 rounded-3xl border border-st-absent/30 text-sm font-semibold text-st-absent"
        >
          <Icon name="trash" size={17} /> Erase all data
        </button>

        {/* ---------- About ---------- */}
        <div className="mt-8 flex flex-col items-center text-center">
          <img src="/icon-192.png" alt="" className="h-14 w-14 rounded-2xl" />
          <p className="mt-3 text-[15px] font-bold">Attendance Tracker</p>
          <p className="text-[12.5px] text-ink-3">Version {APP_VERSION} · works offline · no account, no tracking</p>
        </div>
      </main>

      {editProfile && <ProfileSheet profile={profile} onClose={() => setEditProfile(false)} />}

      {confirmApply && (
        <ConfirmDialog
          title={`Set every course to ${target}%?`}
          message="Your attendance entries don't change — only the target each course is measured against."
          confirmLabel="Apply"
          tone="default"
          onConfirm={async () => {
            await db.courses.toCollection().modify({ attendanceCriteria: target })
            setConfirmApply(false)
            toast({ message: `All courses now target ${target}%` })
          }}
          onCancel={() => setConfirmApply(false)}
        />
      )}

      {pendingRestore && (
        <ConfirmDialog
          title="Restore this backup?"
          message={(() => {
            const s = summarizeBackup(pendingRestore)
            return (
              <>
                From {new Date(pendingRestore.exportedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })} with{' '}
                <b className="text-ink">{s.courses} courses</b> and <b className="text-ink">{s.records} entries</b>. Everything currently on this
                phone will be replaced.
              </>
            )
          })()}
          confirmLabel="Restore"
          tone="default"
          onConfirm={() =>
            run('restore', async () => {
              const backup = pendingRestore
              setPendingRestore(null)
              const res = await restoreBackup(backup)
              setTarget(getDefaultTarget())
              toast({ message: `Restored ${res.courses} courses and ${res.records} entries` })
            })
          }
          onCancel={() => setPendingRestore(null)}
        />
      )}

      {confirmWipe && (
        <ConfirmDialog
          title="Erase everything?"
          message={`This permanently deletes ${courseCount ?? 0} courses, ${recordCount ?? 0} attendance entries, your timetable, exams, notes and profile from this phone. Make a backup first if you might need it.`}
          confirmLabel="Erase"
          onConfirm={() =>
            run('wipe', async () => {
              setConfirmWipe(false)
              await wipeAllData()
              toast({ message: 'All data erased' })
            })
          }
          onCancel={() => setConfirmWipe(false)}
        />
      )}
    </div>
  )
}

function RowIcon({ icon }: { icon: string }) {
  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-2 text-ink">
      <Icon name={icon} size={19} />
    </span>
  )
}

function Row({ icon, title, text, children }: { icon: string; title: string; text: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2 p-4">
      <RowIcon icon={icon} />
      <div className="min-w-[8.5rem] flex-1">
        <p className="text-[14.5px] font-semibold">{title}</p>
        <p className="text-[12.5px] text-ink-3">{text}</p>
      </div>
      <div className="ml-auto">{children}</div>
    </div>
  )
}

function ActionRow({ icon, title, text, onClick, loading }: { icon: string; title: string; text: string; onClick: () => void; loading?: boolean }) {
  return (
    <button onClick={onClick} disabled={loading} className="flex w-full items-center gap-3.5 p-4 text-left active:bg-surface-2 disabled:opacity-60">
      <RowIcon icon={loading ? 'refresh' : icon} />
      <div className="min-w-0 flex-1">
        <p className="text-[14.5px] font-semibold">{title}</p>
        <p className="truncate text-[12.5px] text-ink-3">{text}</p>
      </div>
      <Icon name="chevron-right" size={18} className="text-ink-3" />
    </button>
  )
}

export default Settings
