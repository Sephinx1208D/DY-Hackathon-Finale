import { useApp } from '../../context/AppContext'
import { useAuth } from '../../hooks/useAuth'
import NoteItem from './NoteItem'
import SearchBar from './SearchBar'
import { useState } from 'react'
import {
  Plus, LayoutDashboard, KanbanSquare,
  Calendar, Trash2, LogOut, Star, PenLine
} from 'lucide-react'

export default function Sidebar({
  notes, loading, activeNote, onSelect, onCreate,
  onDelete, hardDeleteNote, restoreNote, onTogglePin,
  onSignOut, user, currentView, setView
}) {
  const [search, setSearch] = useState('')

  const deletedCount = notes.filter(n => n.is_deleted).length
  const visibleNotes = notes
    .filter(n => !n.is_deleted)
    .filter(n =>
      !search ||
      n.title?.toLowerCase().includes(search.toLowerCase()) ||
      n.content?.toLowerCase().includes(search.toLowerCase())
    )

  const pinned = visibleNotes.filter(n => n.is_pinned)
  const regular = visibleNotes.filter(n => !n.is_pinned)

  const navItems = [
    { id: 'overview', label: 'Overview',    icon: <LayoutDashboard size={15}/> },
    { id: 'kanban',   label: 'Board',       icon: <KanbanSquare size={15}/>    },
    { id: 'calendar', label: 'Calendar',    icon: <Calendar size={15}/>        },
  ]

  return (
    <div className="w-64 h-full flex flex-col relative overflow-hidden shrink-0 border-r border-gray-100/80">
      {/* Sidebar mesh background */}
      <div className="absolute inset-0 -z-10" style={{
        backgroundColor: '#f8faff',
        backgroundImage: `
          radial-gradient(ellipse at 0% 0%, rgba(14,165,233,0.07) 0%, transparent 60%),
          radial-gradient(ellipse at 100% 100%, rgba(99,102,241,0.05) 0%, transparent 60%),
          linear-gradient(rgba(14,165,233,0.025) 1px, transparent 1px),
          linear-gradient(90deg, rgba(14,165,233,0.025) 1px, transparent 1px)
        `,
        backgroundSize: '100% 100%, 100% 100%, 24px 24px, 24px 24px'
      }} />

      {/* Logo / top */}
      <div className="px-4 pt-5 pb-3 shrink-0">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-7 h-7 bg-gradient-to-br from-sky-400 to-sky-600 rounded-lg flex items-center justify-center shadow-md shadow-sky-300/30">
            <PenLine size={12} className="text-white" />
          </div>
          <span className="font-bold text-gray-900 font-['Poppins'] text-sm tracking-tight">Notiq</span>
        </div>
        <SearchBar value={search} onChange={setSearch} />
      </div>

      {/* Nav */}
      <div className="px-3 py-2 shrink-0 space-y-0.5">
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => setView(item.id)}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 group
              ${currentView === item.id
                ? 'bg-sky-500/10 text-sky-600 shadow-sm'
                : 'text-gray-500 hover:bg-white/70 hover:text-gray-800 hover:shadow-sm'
              }
            `}
          >
            <span className={`transition-colors ${currentView === item.id ? 'text-sky-500' : 'text-gray-400 group-hover:text-gray-600'}`}>
              {item.icon}
            </span>
            {item.label}
          </button>
        ))}

        {/* Trash */}
        <button
          onClick={() => setView('trash')}
          className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 group
            ${currentView === 'trash'
              ? 'bg-red-50 text-red-500'
              : 'text-gray-500 hover:bg-white/70 hover:text-gray-800 hover:shadow-sm'
            }
          `}
        >
          <Trash2 size={15} className={currentView === 'trash' ? 'text-red-400' : 'text-gray-400 group-hover:text-gray-600'} />
          Trash
          {deletedCount > 0 && (
            <span className="ml-auto bg-red-100 text-red-500 text-[10px] font-black px-1.5 py-0.5 rounded-full">
              {deletedCount}
            </span>
          )}
        </button>
      </div>

      <div className="mx-3 my-2 h-px bg-gray-100/80 shrink-0" />

      {/* Notes section */}
      <div className="flex items-center justify-between px-4 py-1.5 shrink-0">
        {/* Heading: no icon, bigger, blue dot */}
        <div className="flex items-center gap-1.5">
          <span className="text-sm font-bold text-gray-800 font-['Poppins'] tracking-tight">Notes</span>
          <span className="w-1.5 h-1.5 rounded-full bg-sky-500 inline-block mb-0.5" />
        </div>
        <button
          onClick={onCreate}
          className="w-6 h-6 rounded-lg bg-sky-500/10 hover:bg-sky-500 text-sky-500 hover:text-white flex items-center justify-center transition-all duration-200 active:scale-90 shadow-sm hover:shadow-md hover:shadow-sky-400/25"
        >
          <Plus size={13} />
        </button>
      </div>

      {/* Notes list */}
      <div className="flex-1 overflow-y-auto px-2 pb-2">
        {loading ? (
          <div className="space-y-2 px-2 pt-2">
            {[1,2,3].map(i => (
              <div key={i} className="h-10 bg-gray-100/60 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : (
          <>
            {pinned.length > 0 && (
              <div className="mb-1">
                <div className="flex items-center gap-1.5 px-2 py-1.5">
                  <Star size={10} className="text-amber-400 fill-amber-400" />
                  <span className="text-[9px] font-black uppercase tracking-widest text-gray-400">Pinned</span>
                </div>
                {pinned.map(note => (
                  <NoteItem
                    key={note.id}
                    note={note}
                    active={activeNote?.id === note.id}
                    onSelect={onSelect}
                    onDelete={onDelete}
                    onTogglePin={onTogglePin}
                  />
                ))}
              </div>
            )}
            {regular.map(note => (
              <NoteItem
                key={note.id}
                note={note}
                active={activeNote?.id === note.id}
                onSelect={onSelect}
                onDelete={onDelete}
                onTogglePin={onTogglePin}
              />
            ))}
            {visibleNotes.length === 0 && (
              <div className="text-center py-8">
                <p className="text-xs text-gray-300 font-medium">No notes yet</p>
                <button onClick={onCreate} className="mt-2 text-xs text-sky-400 hover:text-sky-500 font-semibold transition-colors">
                  Create one
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* User footer */}
      <div className="px-3 py-3 border-t border-gray-100/80 shrink-0 bg-white/40 backdrop-blur-sm">
        <div className="flex items-center gap-2.5 px-2 py-2 rounded-2xl hover:bg-white/70 transition-all group">
          <div className="w-7 h-7 bg-gradient-to-br from-sky-400 to-sky-600 rounded-xl flex items-center justify-center text-white text-[10px] font-bold shadow-sm shadow-sky-300/30 shrink-0">
            {user?.email?.[0]?.toUpperCase()}
          </div>
          <span className="text-[11px] text-gray-500 font-medium truncate flex-1">{user?.email}</span>
          <button
            onClick={onSignOut}
            className="text-gray-300 hover:text-red-400 transition-colors active:scale-90 opacity-0 group-hover:opacity-100"
            title="Sign out"
          >
            <LogOut size={13} />
          </button>
        </div>
      </div>
    </div>
  )
}