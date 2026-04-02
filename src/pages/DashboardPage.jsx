import { useEffect, useState } from 'react'
import { useApp } from '../context/AppContext'
import { useNotes } from '../hooks/useNotes'
import { useAuth } from '../hooks/useAuth'
import { useAI } from '../hooks/useAI'
import { supabase } from '../lib/supabase'
import toast from 'react-hot-toast'

import Sidebar from '../components/sidebar/Sidebar'
import NoteEditor from '../components/editor/NoteEditor'
import AIPanel from '../components/ai/AIPanel'
import CalendarPage from './CalendarPage'
import OverviewPage from './OverviewPage'
import KanbanPage from './KanbanPage'
import TrashPage from './TrashPage'
import TemplateModal from '../components/modals/TemplateModal'

export default function DashboardPage() {
  const { user, signOut } = useAuth()
  const { notes, loading, createNote, updateNote, deleteNote, togglePin, setNotes } = useNotes(user)
  const { 
    activeNote, 
    setActiveNote, 
    sidebarOpen, 
    setSidebarOpen, 
    aiPanelOpen, 
    setAiPanelOpen 
  } = useApp()
  
  const aiHook = useAI(user, activeNote?.id)
  const [view, setView] = useState('overview')
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false)

  // Handle Restore from Trash
  const handleRestore = async (id) => {
    const { error } = await supabase.from('notes').update({ is_deleted: false }).eq('id', id)
    if (error) return toast.error('Restore failed')
    
    setNotes(prev => prev.map(n => n.id === id ? { ...n, is_deleted: false } : n))
    toast.success('Note restored')
  }

  // Handle Wipe Forever
  const handlePermanentDelete = async (id) => {
    const { error } = await supabase.from('notes').delete().eq('id', id)
    if (error) return toast.error('Delete failed')
    
    setNotes(prev => prev.filter(n => n.id !== id))
    toast.success('Deleted permanently')
  }

  // Unified action handler
  const handleAction = async (type, payload) => {
    if (type === 'notes') setView('notes')
    if (type === 'new-note') setIsTemplateModalOpen(true)
    if (type === 'edit-note') {
      setActiveNote(payload)
      setView('notes')
      if (window.innerWidth < 768) setSidebarOpen(false)
    }
  }

  const handleTemplateSelect = async (content, title) => {
    const n = await createNote(title, content)
    if (n) {
      setActiveNote(n)
      setView('notes')
      setIsTemplateModalOpen(false)
    }
  }

  return (
    <div className="h-screen w-full flex overflow-hidden bg-white font-['Inter']">
      <TemplateModal 
        isOpen={isTemplateModalOpen} 
        onClose={() => setIsTemplateModalOpen(false)} 
        onSelect={handleTemplateSelect} 
      />

      {sidebarOpen && (
        <Sidebar 
          notes={notes} 
          loading={loading}
          activeNote={activeNote}
          onSelect={(note) => { 
            setActiveNote(note)
            setView('notes')
            if (window.innerWidth < 768) setSidebarOpen(false) 
          }}
          onCreate={() => setIsTemplateModalOpen(true)}
          onDelete={deleteNote}
          onTogglePin={togglePin}
          onSignOut={signOut}
          user={user}
          currentView={view}
          setView={setView}
        />
      )}

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative bg-[#FBFBFB]">
        {view === 'overview' && (
          <OverviewPage 
            notes={notes.filter(n => !n.is_deleted)} 
            user={user} 
            onAction={handleAction} 
            onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          />
        )}

        {view === 'notes' && (
          <NoteEditor 
            note={activeNote} 
            onUpdate={updateNote}
            onToggleAI={() => setAiPanelOpen(!aiPanelOpen)}
            onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
            askAI={aiHook.ask}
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
            onRestore={handleRestore} 
            onPermanentDelete={handlePermanentDelete}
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
    </div>
  )
}