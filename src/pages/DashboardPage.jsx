import { useEffect, useState } from 'react'
import { useApp } from '../context/AppContext'
import { useNotes } from '../hooks/useNotes'
import { useAuth } from '../hooks/useAuth'
import { useAI } from '../hooks/useAI'
import Sidebar from '../components/sidebar/Sidebar'
import NoteEditor from '../components/editor/NoteEditor'
import AIPanel from '../components/ai/AIPanel'
import CalendarPage from './CalendarPage'
import OverviewPage from './OverviewPage'
import KanbanPage from './KanbanPage'
import TrashPage from './TrashPage'
import { Trash2 } from 'lucide-react'

export default function DashboardPage() {
  const { user, signOut } = useAuth()
  const { notes, loading, createNote, updateNote, deleteNote, hardDeleteNote, restoreNote, togglePin } = useNotes(user)
  const { activeNote, setActiveNote, sidebarOpen, setSidebarOpen, aiPanelOpen, setAiPanelOpen } = useApp()
  const aiHook = useAI(user, activeNote?.id)
  // Default view is overview — not notes
  const [view, setView] = useState('overview')
  const [deleteTarget, setDeleteTarget] = useState(null)

  // Don't auto-switch view on load; just set the active note silently
  useEffect(() => {
    if (!loading && notes.filter(n => !n.is_deleted).length > 0 && !activeNote) {
      setActiveNote(notes.filter(n => !n.is_deleted)[0])
    }
  }, [loading, notes])

  const handleCreateNew = async () => {
    setView('notes')
    const newNote = await createNote()
    if (newNote) setActiveNote(newNote)
    if (window.innerWidth < 768) setSidebarOpen(false)
  }

  const handleAction = (action, payload) => {
    if (action === 'new-note') handleCreateNew()
    if (action === 'edit-note') { setView('notes'); setActiveNote(payload) }
    if (action === 'notes') setView('notes')
  }

  const handleDeleteRequest = (id) => setDeleteTarget(id)

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    await hardDeleteNote(deleteTarget)
    setDeleteTarget(null)
  }

  return (
    <div className="h-screen w-full flex overflow-hidden bg-white">
      {sidebarOpen && (
        <Sidebar
          notes={notes}
          loading={loading}
          activeNote={activeNote}
          onSelect={note => {
            setView('notes')
            setActiveNote(note)
            if (window.innerWidth < 768) setSidebarOpen(false)
          }}
          onCreate={handleCreateNew}
          onDelete={deleteNote}
          hardDeleteNote={hardDeleteNote}
          restoreNote={restoreNote}
          onTogglePin={togglePin}
          onSignOut={signOut}
          user={user}
          currentView={view}
          setView={setView}
        />
      )}

      <div className="flex-1 flex min-w-0 overflow-hidden relative">
        {view === 'notes' && (
          <NoteEditor
            note={activeNote}
            onUpdate={updateNote}
            onToggleAI={() => setAiPanelOpen(!aiPanelOpen)}
            onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
            askAI={aiHook.ask}
          />
        )}
        {view === 'overview' && (
          <OverviewPage
            notes={notes.filter(n => !n.is_deleted)}
            user={user}
            onAction={handleAction}
            onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          />
        )}
        {view === 'calendar' && (
          <CalendarPage onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
        )}
        {view === 'kanban' && (
          <KanbanPage user={user} onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
        )}
        {view === 'trash' && (
          <TrashPage
            notes={notes}
            onRestore={restoreNote}
            onPermanentDelete={handleDeleteRequest}
            onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          />
        )}

        {aiPanelOpen && activeNote && view === 'notes' && (
          <AIPanel
            note={activeNote}
            onClose={() => setAiPanelOpen(false)}
            aiHook={aiHook}
          />
        )}
      </div>

      {/* Glassmorphic delete modal */}
      {deleteTarget && (
        <div className="fixed inset-0 bg-black/20 backdrop-blur-md z-50 flex items-center justify-center px-5 animate-in fade-in duration-200">
          <div className="bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl shadow-red-100/40 p-6 w-full max-w-sm border border-white/70 ring-1 ring-gray-100/50 animate-in zoom-in-95 duration-200">
            <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center mb-4 shadow-sm">
              <Trash2 size={20} className="text-red-400" />
            </div>
            <h3 className="text-base font-bold text-gray-900 mb-1 font-['Poppins']">Delete permanently?</h3>
            <p className="text-sm text-gray-400 mb-6 leading-relaxed">
              This page will be gone forever. There is no way to recover it after this.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setDeleteTarget(null)}
                className="flex-1 text-sm font-medium text-gray-500 border border-gray-200 hover:border-gray-300 hover:bg-gray-50 py-3 rounded-2xl transition-all duration-200 active:scale-[0.98]"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="flex-1 text-sm font-medium text-white bg-gradient-to-r from-red-500 to-red-600 hover:from-red-400 hover:to-red-500 py-3 rounded-2xl transition-all duration-200 active:scale-[0.98] shadow-md shadow-red-400/25 hover:shadow-lg hover:shadow-red-400/30"
              >
                Delete forever
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}