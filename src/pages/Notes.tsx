import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { db } from '../db/db'
import type { ScheduleData } from '../types/attendance'
import ConfirmDialog from '../components/ConfirmDialog'
import PageHeader from '../components/PageHeader'

function Notes() {
    const navigate = useNavigate()
    const [record, setRecord] = useState<ScheduleData | null>(null)
    const [textInput, setTextInput] = useState('')
    const [isEditing, setIsEditing] = useState(false)
    const [showDelete, setShowDelete] = useState(false)

    const hasContent = !!record?.textContent

    useEffect(() => {
        async function load() {
            const existing = await db.schedules.where('kind').equals('notes').first()
            setRecord(existing || null)
            setTextInput(existing?.textContent || '')
            setIsEditing(!existing?.textContent)
        }
        load()
    }, [])

    const handleSave = async () => {
        const text = textInput.trim()
        if (!text) return

        const data: Omit<ScheduleData, 'id'> = {
            kind: 'notes',
            textContent: text,
            updatedAt: new Date().toISOString(),
        }

        if (record?.id) {
            await db.schedules.update(record.id, data)
        } else {
            await db.schedules.add(data)
        }

        const updated = await db.schedules.where('kind').equals('notes').first()
        setRecord(updated || null)
        setIsEditing(false)
    }

    const handleDelete = async () => {
        if (record?.id) {
            await db.schedules.update(record.id, { textContent: undefined })
        }
        setTextInput('')
        const updated = await db.schedules.where('kind').equals('notes').first()
        setRecord(updated || null)
        setShowDelete(false)
        setIsEditing(true)
    }

    const handleCancel = () => {
        if (hasContent) {
            setTextInput(record?.textContent || '')
            setIsEditing(false)
        } else {
            navigate('/')
        }
    }

    return (
        <div className="min-h-screen bg-bg-primary text-text-primary pb-8">
            <PageHeader title="Notes" subtitle="Write anything you want to remember" />

            <div className="mx-4 mt-5 bg-bg-card border border-border rounded-2xl p-4">
                {isEditing ? (
                    <>
                        <textarea
                            value={textInput}
                            onChange={(e) => setTextInput(e.target.value.slice(0, 5000))}
                            placeholder="Type your note here..."
                            rows={10}
                            className="w-full bg-bg-elevated border border-border rounded-lg px-3 py-2 text-text-primary text-sm outline-none focus:border-accent-blue resize-none"
                        />
                        <p className="text-text-secondary text-[10px] text-right mb-4">{textInput.length}/5000</p>

                        <button
                            onClick={handleSave}
                            disabled={!textInput.trim()}
                            className="w-full bg-gradient-to-r from-blue-600 to-violet-600 text-white font-semibold py-2.5 rounded-lg text-sm mb-2 disabled:opacity-40"
                        >
                            Save Note
                        </button>
                        <button onClick={handleCancel} className="w-full text-accent-blue text-sm py-1.5">
                            Cancel
                        </button>

                        <p className="text-text-secondary text-[10px] text-center mt-3">
                            🔒 Your notes are stored only on your device.
                        </p>
                    </>
                ) : (
                    <>
                        <div className="mb-3">
                            <p className="text-text-primary font-semibold text-sm">Current Note</p>
                            {record?.updatedAt && (
                                <p className="text-text-secondary text-[10px]">
                                    Last updated: {new Date(record.updatedAt).toLocaleString()}
                                </p>
                            )}
                        </div>
                        <pre className="text-text-primary text-sm whitespace-pre-wrap font-sans mb-3">
                            {record?.textContent}
                        </pre>
                        <div className="flex gap-4">
                            <button onClick={() => setIsEditing(true)} className="text-accent-blue text-xs font-medium">
                                ✏️ Edit Note
                            </button>
                            <button onClick={() => setShowDelete(true)} className="text-rose-400 text-xs font-medium">
                                🗑 Delete Note
                            </button>
                        </div>
                    </>
                )}
            </div>

            {showDelete && (
                <ConfirmDialog
                    title="Delete Note"
                    message="This will permanently delete your note. This cannot be undone."
                    onConfirm={handleDelete}
                    onCancel={() => setShowDelete(false)}
                />
            )}
        </div>
    )
}

export default Notes