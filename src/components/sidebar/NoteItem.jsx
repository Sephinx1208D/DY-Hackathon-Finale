import { PenLine, Trash2 } from 'lucide-react'
import { useState } from 'react'

export default function NoteItem({ note, active, onSelect, onDelete }) {
  const [hovered, setHovered] = useState(false)

  const date = new Date(note.updated_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

  return (
    <div
      onClick={() => onSelect(note)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`group flex items-center justify-between px-2.5 py-2 rounded-lg cursor-pointer transition-all duration-150 ${
        active ? 'bg-sky-50 border border-sky-100' : 'hover:bg-gray-100'
      }`}
    >
      <div className="flex items-center gap-2 min-w-0">
        <PenLine size={11} className={active ? 'text-sky-500 shrink-0' : 'text-gray-400 shrink-0'} />
        <div className="min-w-0">
          <p className={`text-xs font-medium truncate ${active ? 'text-sky-700' : 'text-gray-700'}`}>
            {note.title || 'Untitled'}
          </p>
          <p className="text-[10px] text-gray-400">{date}</p>
        </div>
      </div>
      {hovered && (
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(note.id) }}
          className="p-1 hover:bg-red-50 hover:text-red-500 text-gray-400 rounded transition-colors shrink-0 ml-1"
        >
          <Trash2 size={11} />
        </button>
      )}
    </div>
  )
}