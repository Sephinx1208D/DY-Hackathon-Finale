import { useState } from 'react'
import { Plus, Trash2, FileText, Search, LogOut, PenLine, Star, Hash } from 'lucide-react'

export default function Sidebar({ notes, loading, activeNote, onSelect, onCreate, onDelete, onTogglePin, onSignOut, user }) {
  const [search, setSearch] = useState('')
  const filtered = notes.filter(n => n.title.toLowerCase().includes(search.toLowerCase()))
  const pinned = filtered.filter(n => n.is_pinned)
  const regular = filtered.filter(n => !n.is_pinned)

  const NoteLink = ({ note }) => (
    <div
      onClick={() => onSelect(note)}
      className={`group flex items-center justify-between px-3 py-2 rounded-lg cursor-pointer transition-all duration-150 mb-0.5 ${
        activeNote?.id === note.id ? 'bg-white shadow-sm border border-gray-200 text-gray-900' : 'text-gray-500 hover:bg-gray-200 hover:text-gray-800'
      }`}
    >
      <div className="flex items-center gap-2 truncate">
        <FileText size={14} className={activeNote?.id === note.id ? 'text-sky-500' : 'text-gray-400'} />
        <span className="text-xs font-medium truncate">{note.title || 'Untitled'}</span>
      </div>
      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button onClick={(e) => { e.stopPropagation(); onTogglePin(note.id, note.is_pinned) }} className="p-1 hover:text-sky-500">
          <Star size={12} fill={note.is_pinned ? "currentColor" : "none"} className={note.is_pinned ? "text-sky-500" : ""} />
        </button>
        <button onClick={(e) => { e.stopPropagation(); onDelete(note.id) }} className="p-1 hover:text-red-500">
          <Trash2 size={12} />
        </button>
      </div>
    </div>
  )

  return (
    <div className="h-full flex flex-col bg-[#FBFBFB] border-r border-gray-200 w-64 shrink-0 font-['Inter']">
      <div className="p-4 flex items-center gap-3">
        <div className="w-8 h-8 bg-sky-500 rounded-xl flex items-center justify-center shadow-lg shadow-sky-500/20">
          <PenLine size={16} className="text-white" />
        </div>
        <span className="font-bold text-gray-900 text-base font-['Poppins'] tracking-tight">Notiq</span>
      </div>

      <div className="px-3 mb-4">
        <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-1.5 focus-within:ring-2 focus-within:ring-sky-500/10 transition-all">
          <Search size={14} className="text-gray-400" />
          <input 
            placeholder="Quick search..." 
            className="bg-transparent text-xs outline-none w-full py-1"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3">
        <button onClick={onCreate} className="w-full flex items-center gap-2 text-gray-500 hover:bg-gray-200 text-xs font-bold px-3 py-2 rounded-lg mb-4 transition-all">
          <Plus size={14} /> New Page
        </button>

        {pinned.length > 0 && (
          <div className="mb-6">
            <p className="text-[10px] font-bold text-gray-400 px-3 mb-2 uppercase tracking-widest">Favorites</p>
            {pinned.map(n => <NoteLink key={n.id} note={n} />)}
          </div>
        )}

        <div>
          <p className="text-[10px] font-bold text-gray-400 px-3 mb-2 uppercase tracking-widest">Private</p>
          {regular.map(n => <NoteLink key={n.id} note={n} />)}
          {!loading && regular.length === 0 && !pinned.length && (
             <div className="p-4 text-center border-2 border-dashed border-gray-100 rounded-2xl">
               <p className="text-[11px] text-gray-400">Your workspace is empty.</p>
             </div>
          )}
        </div>
      </div>

      <div className="p-4 border-t border-gray-100 bg-white/50">
        <div className="flex items-center justify-between group">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-gray-100 rounded-full flex items-center justify-center border border-gray-200">
               <span className="text-[10px] font-bold text-gray-500">{user?.email?.[0].toUpperCase()}</span>
            </div>
            <span className="text-[11px] font-medium text-gray-600 truncate max-w-[100px]">{user?.email}</span>
          </div>
          <button onClick={onSignOut} className="p-2 hover:bg-red-50 hover:text-red-500 rounded-lg transition-colors">
            <LogOut size={14} />
          </button>
        </div>
      </div>
    </div>
  )
}