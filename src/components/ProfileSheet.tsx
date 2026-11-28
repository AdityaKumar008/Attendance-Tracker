import { useRef, useState } from 'react'
import { db } from '../db/db'
import type { Profile } from '../types/attendance'
import { compressImage } from '../utils/image'
import { useToast } from '../context/toast'
import Sheet from './Sheet'
import Icon from './Icon'
import { Avatar, Field, PrimaryButton } from './ui'

const SEMESTERS = Array.from({ length: 10 }, (_, i) => `Semester ${i + 1}`)

interface ProfileSheetProps {
  profile?: Profile
  onClose: () => void
}

function ProfileSheet({ profile, onClose }: ProfileSheetProps) {
  const toast = useToast()
  const [name, setName] = useState(profile?.name ?? '')
  const [branch, setBranch] = useState(profile?.branch ?? '')
  const [semester, setSemester] = useState(profile?.semester ?? 'Semester 1')
  const [college, setCollege] = useState(profile?.college ?? '')
  const [photo, setPhoto] = useState<string | undefined>(profile?.photoDataUrl)
  const fileInput = useRef<HTMLInputElement>(null)

  const onPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      setPhoto(await compressImage(file, 512, 0.85))
    } catch (err) {
      toast({ message: err instanceof Error ? err.message : 'Could not use that image.', tone: 'error' })
    }
  }

  const save = async () => {
    const data: Profile = {
      name: name.trim(),
      branch: branch.trim(),
      semester,
      college: college.trim() || undefined,
      photoDataUrl: photo,
    }
    if (profile?.id) await db.profile.update(profile.id, { ...data, photoDataUrl: photo })
    else await db.profile.add(data)
    toast({ message: 'Profile saved' })
    onClose()
  }

  const semesterOptions = SEMESTERS.includes(semester) ? SEMESTERS : [semester, ...SEMESTERS]

  return (
    <Sheet
      title="Your profile"
      onClose={onClose}
      footer={
        <PrimaryButton onClick={save}>
          <Icon name="check" size={18} /> Save profile
        </PrimaryButton>
      }
    >
      <div className="mb-5 flex flex-col items-center">
        <Avatar name={name} photo={photo} size={96} />
        <div className="mt-3 flex gap-2">
          <button
            onClick={() => fileInput.current?.click()}
            className="pressable flex h-10 items-center gap-1.5 rounded-full bg-surface-2 px-4 text-[13px] font-semibold"
          >
            <Icon name="image" size={16} /> {photo ? 'Change photo' : 'Add photo'}
          </button>
          {photo && (
            <button
              onClick={() => setPhoto(undefined)}
              className="pressable flex h-10 items-center rounded-full bg-surface-2 px-4 text-[13px] font-semibold text-st-absent"
            >
              Remove
            </button>
          )}
        </div>
        <input ref={fileInput} type="file" accept="image/*" onChange={onPhoto} className="hidden" />
      </div>

      <Field label="Name" htmlFor="p-name">
        <input id="p-name" value={name} onChange={(e) => setName(e.target.value.slice(0, 50))} placeholder="Your name" className="field" autoComplete="name" />
      </Field>
      <Field label="Branch / programme" htmlFor="p-branch">
        <input id="p-branch" value={branch} onChange={(e) => setBranch(e.target.value.slice(0, 60))} placeholder="e.g. B.Tech CSE" className="field" />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Semester" htmlFor="p-sem">
          <select id="p-sem" value={semester} onChange={(e) => setSemester(e.target.value)} className="field appearance-none">
            {semesterOptions.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </Field>
        <Field label="College" hint="Optional" htmlFor="p-college">
          <input id="p-college" value={college} onChange={(e) => setCollege(e.target.value.slice(0, 60))} placeholder="College" className="field" />
        </Field>
      </div>
    </Sheet>
  )
}

export default ProfileSheet
