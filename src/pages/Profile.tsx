import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { db } from '../db/db'

function Profile() {
    const navigate = useNavigate()
    const [profileId, setProfileId] = useState<number | null>(null)
    const [name, setName] = useState('')
    const [branch, setBranch] = useState('')
    const [semester, setSemester] = useState('Semester 1')
    const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(undefined)

    useEffect(() => {
        async function loadProfile() {
            const existing = await db.profile.toCollection().first()
            if (existing) {
                setProfileId(existing.id ?? null)
                setName(existing.name)
                setBranch(existing.branch)
                setSemester(existing.semester)
                setPhotoDataUrl(existing.photoDataUrl)
            }
        }
        loadProfile()
    }, [])

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        const reader = new FileReader()
        reader.onload = () => {
            setPhotoDataUrl(reader.result as string)
        }
        reader.readAsDataURL(file)
    }

    const handleSave = async () => {
        const data = { name, branch, semester, photoDataUrl }

        if (profileId !== null) {
            await db.profile.update(profileId, data)
        } else {
            await db.profile.add(data)
        }

        navigate(-1)
    }

    const initials = name
        ? name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
        : '?'

    return (
        <div className="min-h-screen bg-bg-primary text-text-primary pb-8">
            <div className="flex items-center px-4 py-4 border-b border-border relative">
                <button onClick={() => navigate(-1)} className="text-text-primary">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="15 18 9 12 15 6" />
                    </svg>
                </button>
                <div className="absolute left-1/2 -translate-x-1/2 text-center">
                    <p className="font-semibold text-base">Profile</p>
                    <p className="text-text-secondary text-xs">Manage your profile information</p>
                </div>
            </div>

            <div className="mx-4 mt-5 bg-bg-card border border-border rounded-2xl p-5">
                <div className="flex flex-col items-center mb-4">
                    <div className="relative">
                        <div className="w-24 h-24 rounded-full bg-violet-500/20 border border-violet-500/40 flex items-center justify-center text-2xl font-bold text-violet-300 overflow-hidden">
                            {photoDataUrl ? (
                                <img src={photoDataUrl} alt="Profile" className="w-full h-full object-cover" />
                            ) : (
                                initials
                            )}
                        </div>
                        <label className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-violet-600 flex items-center justify-center cursor-pointer">
                            <span className="text-white text-sm">📷</span>
                            <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
                        </label>
                    </div>
                    <div className="flex gap-3 mt-3">
                        <label className="text-accent-blue text-sm font-medium border border-accent-blue/40 rounded-lg px-4 py-1.5 cursor-pointer">
                            📷 Change Photo
                            <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
                        </label>
                        {photoDataUrl && (
                            <button
                                onClick={() => setPhotoDataUrl(undefined)}
                                className="text-rose-400 text-sm font-medium border border-rose-500/40 rounded-lg px-4 py-1.5"
                            >
                                🗑 Remove
                            </button>
                        )}
                    </div>
                </div>

                <div className="border-t border-border my-4" />

                <div className="mb-3">
                    <label className="text-text-primary text-sm font-medium">Name</label>
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        className="w-full mt-1 bg-bg-elevated border border-border rounded-xl px-3 py-2.5 text-text-primary text-sm outline-none focus:border-accent-blue"
                    />
                </div>

                <div className="mb-3">
                    <label className="text-text-primary text-sm font-medium">Branch</label>
                    <input
                        type="text"
                        value={branch}
                        onChange={(e) => setBranch(e.target.value)}
                        placeholder="Your branch"
                        className="w-full mt-1 bg-bg-elevated border border-border rounded-xl px-3 py-2.5 text-text-primary text-sm outline-none focus:border-accent-blue"
                    />
                </div>

                <div className="mb-4">
                    <label className="text-text-primary text-sm font-medium">Semester</label>
                    <select
                        value={semester}
                        onChange={(e) => setSemester(e.target.value)}
                        className="w-full mt-1 bg-bg-elevated border border-border rounded-xl px-3 py-2.5 text-text-primary text-sm outline-none focus:border-accent-blue"
                    >
                        {Array.from({ length: 8 }, (_, i) => `Semester ${i + 1}`).map((s) => (
                            <option key={s} value={s}>
                                {s}
                            </option>
                        ))}
                    </select>
                </div>

                <button
                    onClick={handleSave}
                    className="w-full bg-gradient-to-r from-blue-600 to-violet-600 text-white font-semibold py-2.5 rounded-xl text-sm"
                >
                    💾 Save Profile
                </button>
            </div>

            <p className="text-text-muted text-xs text-center mt-4 px-4">
                Your profile information is stored only on your device.
            </p>
        </div>
    )
}

export default Profile