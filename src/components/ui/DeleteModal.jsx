import { Trash2, X } from 'lucide-react'

export default function DeleteModal({ title, onConfirm, onCancel }) {
  return (
    <div
      className="fixed inset-0 bg-black/10 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center px-4 pb-4 sm:pb-0"
      onClick={onCancel}
    >
      <div
        className="bg-white rounded-2xl border border-gray-200 shadow-xl p-6 w-full max-w-sm"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="w-9 h-9 bg-red-50 rounded-xl flex items-center justify-center">
            <Trash2 size={16} className="text-red-500" />
          </div>
          <button onClick={onCancel} className="text-gray-400 hover:text-gray-600 transition-colors p-1">
            <X size={16} />
          </button>
        </div>
        <h3 className="text-sm font-semibold text-gray-900 mb-1 font-['Poppins']">Delete page?</h3>
        <p className="text-xs text-gray-500 mb-5 leading-relaxed">
          "<span className="font-medium text-gray-700">{title || 'Untitled'}</span>" will be permanently deleted. This cannot be undone.
        </p>
        <div className="flex gap-2">
          <button
            onClick={onCancel}
            className="flex-1 text-sm text-gray-600 border border-gray-200 hover:bg-gray-50 py-2.5 rounded-xl transition-all duration-150"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 text-sm text-white bg-red-500 hover:bg-red-600 py-2.5 rounded-xl transition-all duration-200"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}