import { useEffect } from 'react'
import { useApp } from '../context/AppContext'
import { useNotes } from '../hooks/useNotes'
import { useAuth } from '../hooks/useAuth'
import { useAI } from '../hooks/useAI'
import Sidebar from '../components/sidebar/Sidebar'
import NoteEditor from '../components/editor/NoteEditor'
import AIPanel from '../components/ai/AIPanel'

export default function DashboardPage() {
  const { user, signOut } = useAuth()
  const { notes, loading, createNote, updateNote, deleteNote, togglePin } = useNotes(user)
  const { activeNote, setActiveNote, sidebarOpen, setSidebarOpen, aiPanelOpen, setAiPanelOpen } = useApp()
  const aiHook = useAI(user, activeNote?.id)

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'e') {
        e.preventDefault()
        createNote().then(n => n && setActiveNote(n))
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'j') {
        e.preventDefault()
        setAiPanelOpen(!aiPanelOpen)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [createNote, aiPanelOpen])

  return (
    <div className="h-screen w-full flex overflow-hidden bg-white">
      {sidebarOpen && (
        <Sidebar 
          notes={notes} 
          loading={loading}
          activeNote={activeNote}
          onSelect={setActiveNote}
          onCreate={async () => { const n = await createNote(); setActiveNote(n); }}
          onDelete={deleteNote}
          onTogglePin={togglePin}
          onSignOut={signOut}
          user={user}
        />
      )}

      <NoteEditor 
        note={activeNote} 
        onUpdate={updateNote}
        onToggleAI={() => setAiPanelOpen(!aiPanelOpen)}
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        askAI={aiHook.ask}
      />

      {aiPanelOpen && activeNote && (
        <AIPanel 
          note={activeNote} 
          onClose={() => setAiPanelOpen(false)} 
          aiHook={aiHook}
        />
      )}
    </div>
  )
}