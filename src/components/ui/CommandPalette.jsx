import { useState, useEffect } from 'react'
import { Search, FileText, Calendar, Zap, X } from 'lucide-react'
import { useNotes } from '../../hooks/useNotes'
import { useAuth } from '../../hooks/useAuth'
import { useApp } from '../../context/AppContext'

export default function CommandPalette({ onClose }) {
  const { user } = useAuth()
  const { notes } = useNotes(user)
  const { setActiveNote } = useApp()
  const [query, setQuery] = useState('')

  const filtered = notes.filter(n => 
    n.title.toLowerCase().includes(query.toLowerCase()) || 
    n.content.toLowerCase().includes(query.toLowerCase())
  ).slice(0, 6)

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] px-4 bg-gray-900/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="flex items-center px-4 py-3 border-b border-gray-100 bg-gray-50/50">
          <Search size={20} className="text-gray-400 mr-3" />
          <input 
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pages, tasks, or settings..."
            className="flex-1 bg-transparent border-none outline-none text-gray-800 placeholder-gray-400 text-sm"
          />
          <div className="flex items-center gap-1 ml-2">
             <kbd className="px-1.5 py-0.5 rounded border border-gray-200 bg-white text-[10px] text-gray-400 shadow-sm">ESC</kbd>
          </div>
        </div>

        <div className="p-2 max-h-[400px] overflow-y-auto">
          {filtered.length > 0 ? (
            <div className="space-y-1">
              <p className="px-3 py-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Suggestions</p>
              {filtered.map(note => (
                <button
                  key={note.id}
                  onClick={() => { setActiveNote(note); onClose(); }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-sky-50 rounded-xl text-left transition-colors group"
                >
                  <div className="p-2 bg-gray-50 group-hover:bg-white rounded-lg text-gray-400 group-hover:text-sky-500 border border-transparent group-hover:border-sky-100 transition-all">
                    <FileText size={16} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-700">{note.title || 'Untitled Page'}</p>
                    <p className="text-[11px] text-gray-400 truncate max-w-[300px]">{note.content || 'Empty page...'}</p>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center">
              <p className="text-sm text-gray-400">No results found for "{query}"</p>
            </div>
          )}
        </div>
        
        <div className="px-4 py-3 bg-gray-50 border-t border-gray-100 flex justify-between items-center">
           <span className="text-[10px] text-gray-400 font-medium italic">Tip: Use ↑↓ to navigate</span>
           <div className="flex items-center gap-2 text-sky-500 font-bold text-[10px]">
              <Zap size={10}/> Notiq Search
           </div>
        </div>
      </div>
    </div>
  )
}