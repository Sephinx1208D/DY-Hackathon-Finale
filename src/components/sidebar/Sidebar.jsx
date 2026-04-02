import { useState } from 'react'
import { Plus, Trash2, FileText, LogOut, PenLine, Star, Calendar, ChevronDown, ChevronRight, LayoutDashboard, Archive, Columns4, RotateCcw, X } from 'lucide-react'

export default function Sidebar({ notes, activeNote, onSelect, onCreate, onDelete, onSignOut, user, currentView, setView, hardDeleteNote, restoreNote }) {
  const [showNotes, setShowNotes] = useState(true)

  const activeNotes = (notes || []).filter(n => !n.is_deleted)
  const trashedNotes = (notes || []).filter(n => n.is_deleted)
  const pinned = activeNotes.filter(n => n.is_pinned)
  const regular = activeNotes.filter(n => !n.is_pinned)

  const NavButton = ({ icon: Icon, label, viewId, badge }) => (
    <button
      onClick={() => setView(viewId)}
      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all mb-0.5 border ${
        currentView === viewId
          ? 'bg-sky-50 text-sky-600 border-sky-100 shadow-sm'
          : 'text-gray-500 border-transparent hover:bg-gray-100'
      }`}
    >
      <div className="flex items-center gap-3">
        <Icon size={14} /> {label}
      </div>
      {badge > 0 && (
        <span className="text-[9px] font-bold bg-red-100 text-red-500 px-1.5 py-0.5 rounded-full">{badge}</span>
      )}
    </button>
  )

  const NoteItem = ({ n }) => (
    <div className={`group flex items-center justify-between px-3 py-2 rounded-lg cursor-pointer text-[12px] font-medium transition-all ${
      activeNote?.id === n.id && currentView === 'notes'
        ? 'bg-white shadow-sm border border-gray-200 text-sky-600'
        : 'text-gray-500 hover:bg-gray-100 border border-transparent'
    }`}>
      <div
        onClick={() => { setView('notes'); onSelect(n) }}
        className="flex items-center gap-2 truncate flex-1 min-w-0"
      >
        {n.is_pinned
          ? <Star size={11} className="text-amber-400 fill-amber-400 shrink-0" />
          : <FileText size={11} className="text-gray-400 shrink-0 group-hover:text-sky-500 transition-colors" />
        }
        <span className="truncate">{n.title || 'Untitled'}</span>
      </div>
      <button
        onClick={e => { e.stopPropagation(); onDelete(n.id) }}
        className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-50 hover:text-red-500 text-gray-400 rounded-lg transition-all shrink-0"
        title="Move to trash"
      >
        <Trash2 size={11} />
      </button>
    </div>
  )

  const TrashItem = ({ n }) => (
    <div className="group flex items-center justify-between px-3 py-2 rounded-lg text-[12px] font-medium text-gray-400 hover:bg-gray-100 transition-all border border-transparent">
      <div className="flex items-center gap-2 truncate flex-1 min-w-0">
        <FileText size={11} className="text-gray-300 shrink-0" />
        <span className="truncate line-through">{n.title || 'Untitled'}</span>
      </div>
      <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 shrink-0">
        <button
          onClick={e => { e.stopPropagation(); restoreNote(n.id) }}
          className="p-1.5 hover:bg-green-50 hover:text-green-500 text-gray-400 rounded-lg transition-all"
          title="Restore"
        >
          <RotateCcw size={10} />
        </button>
        <button
          onClick={e => { e.stopPropagation(); hardDeleteNote(n.id) }}
          className="p-1.5 hover:bg-red-50 hover:text-red-500 text-gray-400 rounded-lg transition-all"
          title="Delete permanently"
        >
          <X size={10} />
        </button>
      </div>
    </div>
  )

  return (
    <div className="h-screen flex flex-col bg-[#FBFBFB] border-r border-gray-200 w-64 shrink-0 font-['Inter']">
      {/* Logo */}
      <div className="p-4 flex items-center gap-3 border-b border-gray-100">
        <div className="w-8 h-8 bg-sky-500 rounded-xl flex items-center justify-center shadow-lg shadow-sky-500/20">
          <PenLine size={16} className="text-white" />
        </div>
        <span className="font-bold text-gray-900 text-base font-['Poppins'] tracking-tight">Notiq</span>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1 scrollbar-hide">
        {/* Nav */}
        <div className="mb-3">
          <p className="px-3 py-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Main Menu</p>
          <NavButton icon={LayoutDashboard} label="Overview" viewId="overview" />
          <NavButton icon={Columns4} label="Kanban Board" viewId="kanban" />
          <NavButton icon={Calendar} label="Task Calendar" viewId="calendar" />
          <NavButton icon={Archive} label="Trash" viewId="trash" badge={trashedNotes.length} />
        </div>

        {/* Notes section */}
        <div>
          <button
            onClick={() => setShowNotes(!showNotes)}
            className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-widest hover:text-gray-600 transition-colors"
          >
            <span>Your Workspace</span>
            {showNotes ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
          </button>

          {showNotes && (
            <div className="mt-1 space-y-0.5">
              <button
                onClick={onCreate}
                className="w-full flex items-center gap-2 text-sky-600 bg-sky-50/80 hover:bg-sky-100 text-[11px] font-bold px-3 py-2.5 rounded-xl mb-2 border border-sky-100 transition-all active:scale-[0.98]"
              >
                <Plus size={14} /> New Page
              </button>

              {/* Trash view */}
              {currentView === 'trash' ? (
                trashedNotes.length === 0 ? (
                  <p className="text-[11px] text-gray-400 text-center py-6 px-3">Trash is empty</p>
                ) : (
                  trashedNotes.map(n => <TrashItem key={n.id} n={n} />)
                )
              ) : (
                <>
                  {pinned.length > 0 && (
                    <>
                      <p className="px-3 py-1 text-[9px] font-bold text-amber-400 uppercase tracking-widest">Pinned</p>
                      {pinned.map(n => <NoteItem key={n.id} n={n} />)}
                      <div className="my-1.5 border-t border-gray-100" />
                    </>
                  )}
                  {regular.map(n => <NoteItem key={n.id} n={n} />)}
                  {activeNotes.length === 0 && (
                    <p className="text-[11px] text-gray-400 text-center py-6 px-3">No pages yet</p>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* User footer */}
      <div className="p-3 border-t border-gray-100">
        <div className="flex items-center justify-between bg-white p-2.5 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 overflow-hidden px-1">
            <div className="w-7 h-7 bg-gradient-to-br from-sky-400 to-blue-600 rounded-xl flex items-center justify-center text-white text-[10px] font-black shrink-0">
              {user?.email?.[0].toUpperCase()}
            </div>
            <span className="text-[11px] font-bold text-gray-700 truncate">{user?.email?.split('@')[0]}</span>
          </div>
          <button
            onClick={onSignOut}
            className="p-2 hover:bg-red-50 hover:text-red-500 text-gray-400 rounded-xl transition-colors"
            title="Sign out"
          >
            <LogOut size={14} />
          </button>
        </div>
      </div>
    </div>
  )
}