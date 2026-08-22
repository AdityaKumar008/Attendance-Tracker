import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { db } from '../db/db'
import type { ScheduleData } from '../types/attendance'

const config = {
    timetable: { title: 'Timetable', subtitle: 'Add your class timetable' },
    examSchedule: { title: 'Exam Schedule', subtitle: 'Add your exam schedule' },
}

function Schedule() {
    const navigate = useNavigate()
    const { kind } = useParams<{ kind: 'timetable' | 'examSchedule' }>()
    const activeKind = kind === 'examSchedule' ? 'examSchedule' : 'timetable'
    const meta = config[activeKind]

    const [record, setRecord] = useState<ScheduleData | null>(null)
    const [view, setView] = useState<'image' | 'text'>('image')

    const [textInput, setTextInput] = useState('')
    const [imagePreview, setImagePreview] = useState<string | undefined>(undefined)
    const [isEditing, setIsEditing] = useState(false)

    useEffect(() => {
        async function load() {
            const existing = await db.schedules.where('kind').equals(activeKind).first()
            if (existing && (existing.textContent || existing.imageDataUrl)) {
                setRecord(existing)
                setTextInput(existing.textContent || '')
                setImagePreview(existing.imageDataUrl)
                setView(existing.imageDataUrl ? 'image' : 'text')
                setIsEditing(false)
            } else {
                setRecord(existing || null)
                setIsEditing(true)
            }
        }
        load()
    }, [activeKind])

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return
        const reader = new FileReader()
        reader.onload = () => setImagePreview(reader.result as string)
        reader.readAsDataURL(file)
    }

    const handleSave = async () => {
        const data: Omit<ScheduleData, 'id'> = {
            kind: activeKind,
            textContent: textInput.trim() || undefined,
            imageDataUrl: imagePreview,
            updatedAt: new Date().toISOString(),
        }

        if (record?.id) {
            await db.schedules.update(record.id, data)
        } else {
            await db.schedules.add(data)
        }

        const updated = await db.schedules.where('kind').equals(activeKind).first()
        setRecord(updated || null)
        setIsEditing(false)
        setView(imagePreview ? 'image' : 'text')
    }

    const handleRemoveImage = async () => {
        if (!record?.id) return
        await db.schedules.update(record.id, { imageDataUrl: undefined })
        setImagePreview(undefined)
        const updated = await db.schedules.where('kind').equals(activeKind).first()
        setRecord(updated || null)
        if (updated?.textContent) {
            setView('text')
        } else {
            setIsEditing(true)
        }
    }

    const handleDeleteText = async () => {
        if (!record?.id) return
        await db.schedules.update(record.id, { textContent: undefined })
        setTextInput('')
        const updated = await db.schedules.where('kind').equals(activeKind).first()
        setRecord(updated || null)
        if (updated?.imageDataUrl) {
            setView('image')
        } else {
            setIsEditing(true)
        }
    }

    // ---- Add/Edit form view ----
    if (isEditing) {
        return (
            <div className="min-h-screen bg-bg-primary text-text-primary pb-8">
                <div className="flex items-center gap-3 px-4 py-4 border-b border-border">
                    <button onClick={() => ((record?.textContent || record?.imageDataUrl) ? setIsEditing(false) : navigate(-1))} className="text-text-primary">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="15 18 9 12 15 6" />
                        </svg>
                    </button>
                    <div>
                        <p className="font-semibold text-base">{meta.title}</p>
                        <p className="text-text-secondary text-xs">{meta.subtitle}</p>
                    </div>
                </div>

                <div className="mx-4 mt-5 bg-bg-card border border-border rounded-2xl p-4">
                    <p className="text-text-primary font-semibold text-sm mb-1">Add {meta.title}</p>
                    <p className="text-text-secondary text-xs mb-4">You can add it as text or upload an image</p>

                    <p className="text-accent-blue text-xs font-semibold mb-2">1. ADD AS TEXT</p>
                    <textarea
                        value={textInput}
                        onChange={(e) => setTextInput(e.target.value.slice(0, 5000))}
                        placeholder="Paste or type here..."
                        rows={6}
                        className="w-full bg-bg-elevated border border-border rounded-lg px-3 py-2 text-text-primary text-sm outline-none focus:border-accent-blue resize-none"
                    />
                    <p className="text-text-muted text-[10px] text-right mb-4">{textInput.length}/5000</p>

                    <div className="text-center text-text-muted text-xs mb-4">OR</div>

                    <p className="text-accent-blue text-xs font-semibold mb-2">2. UPLOAD IMAGE</p>
                    <label className="block border border-dashed border-border rounded-xl py-6 text-center cursor-pointer mb-4">
                        {imagePreview ? (
                            <img src={imagePreview} alt="preview" className="max-h-40 mx-auto rounded-lg object-contain" />
                        ) : (
                            <>
                                <p className="text-accent-blue text-sm">Tap to choose an image</p>
                                <p className="text-text-muted text-[10px] mt-1">JPG, PNG or WEBP (Max 10MB)</p>
                            </>
                        )}
                        <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                    </label>

                    <button
                        onClick={handleSave}
                        className="w-full bg-gradient-to-r from-blue-600 to-violet-600 text-white font-semibold py-2.5 rounded-lg text-sm mb-2"
                    >
                        💾 Save {meta.title}
                    </button>
                    <button
                        onClick={() => ((record?.textContent || record?.imageDataUrl) ? setIsEditing(false) : navigate(-1))}
                        className="w-full text-accent-blue text-sm py-1.5"
                    >
                        Cancel
                    </button>

                    <p className="text-text-muted text-[10px] text-center mt-3">
                        🔒 Your {meta.title.toLowerCase()} is stored only on your device.
                    </p>
                </div>
            </div>
        )
    }

    // ---- View mode ----
    return (
        <div className="min-h-screen bg-bg-primary text-text-primary pb-8">
            <div className="flex items-center justify-between px-4 py-4 border-b border-border">
                <button onClick={() => navigate(-1)} className="text-text-primary">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="15 18 9 12 15 6" />
                    </svg>
                </button>
                <p className="font-semibold text-base">{meta.title}</p>
                <div className="w-5" />
            </div>

            <div className="mx-4 mt-5 bg-bg-card border border-border rounded-2xl p-4">
                <div className="flex items-center justify-between mb-3">
                    <div>
                        <p className="text-text-primary font-semibold text-sm">Current {meta.title}</p>
                        {record?.updatedAt && (
                            <p className="text-text-muted text-[10px]">
                                Last updated: {new Date(record.updatedAt).toLocaleString()}
                            </p>
                        )}
                    </div>
                </div>

                {record?.imageDataUrl && record?.textContent && (
                    <div className="flex gap-2 mb-3">
                        <button
                            onClick={() => setView('image')}
                            className={`flex-1 py-1.5 rounded-lg text-xs font-medium ${view === 'image' ? 'bg-violet-600 text-white' : 'bg-bg-elevated text-text-secondary'
                                }`}
                        >
                            Image
                        </button>
                        <button
                            onClick={() => setView('text')}
                            className={`flex-1 py-1.5 rounded-lg text-xs font-medium ${view === 'text' ? 'bg-violet-600 text-white' : 'bg-bg-elevated text-text-secondary'
                                }`}
                        >
                            Text
                        </button>
                    </div>
                )}

                {view === 'image' && record?.imageDataUrl && (
                    <>
                        <img
                            src={record.imageDataUrl}
                            alt={meta.title}
                            className="w-full max-h-80 object-contain bg-bg-elevated rounded-lg mb-3"
                        />
                        <div className="flex gap-4">
                            <button onClick={() => setIsEditing(true)} className="text-accent-blue text-xs font-medium">
                                ✏️ Change Image
                            </button>
                            <button onClick={handleRemoveImage} className="text-rose-400 text-xs font-medium">
                                🗑 Remove
                            </button>
                        </div>
                    </>
                )}

                {view === 'text' && record?.textContent && (
                    <>
                        <pre className="text-text-primary text-xs whitespace-pre-wrap font-sans mb-3">
                            {record.textContent}
                        </pre>
                        <div className="flex gap-4">
                            <button onClick={() => setIsEditing(true)} className="text-accent-blue text-xs font-medium">
                                ✏️ Edit Text
                            </button>
                            <button onClick={handleDeleteText} className="text-rose-400 text-xs font-medium">
                                🗑 Delete Text
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    )
}

export default Schedule