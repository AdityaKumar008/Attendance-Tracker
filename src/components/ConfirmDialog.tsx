interface ConfirmDialogProps {
  title: string
  message: string
  onConfirm: () => void
  onCancel: () => void
}

function ConfirmDialog({ title, message, onConfirm, onCancel }: ConfirmDialogProps) {
  return (
    <div className="dialog-overlay fixed inset-0 bg-black/60 flex items-center justify-center z-[60] px-4">
  <div className="dialog-card bg-bg-card border border-border w-full max-w-sm rounded-2xl p-5">
        <h3 className="text-text-primary font-semibold text-base mb-1">{title}</h3>
        <p className="text-text-secondary text-sm mb-4">{message}</p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-2.5 rounded-lg border border-border text-text-primary text-sm font-medium"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-2.5 rounded-lg bg-rose-600 text-white text-sm font-medium"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmDialog