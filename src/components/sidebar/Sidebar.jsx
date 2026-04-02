import { useState } from 'react'
import { 
  Plus, Trash2, FileText, LogOut, PenLine, Star, 
  Calendar, ChevronDown, ChevronRight, LayoutDashboard, 
  Archive, Layout, Columns4, Search 
} from 'lucide-react'

export default function Sidebar({ 
  notes, loading, activeNote, onSelect, onCreate, onDelete, 
  onTogglePin, onSignOut, user, currentView, setView 
}) {
  const [showNotes, setShowNotes] = useState(true)
  
  // Filter out notes that are in the trash
  const activeNotesList = (notes || []).filter(n => !n.is_deleted)
  const pinned = activeNotesList.filter(n => n.is_pinned)
  const regular = activeNotesList.filter(n => !n.is_pinned)

  const NavButton = ({ icon: Icon, label, viewId }) => (
    <button 
      onClick={() => setView(viewId)}
      className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all mb-0.5 border ${
        currentView === viewId 
          ? 'bg-sky-50 text-sky-600 border-sky-100 shadow-sm' 
          : 'text-gray-500 border-transparent hover:bg-gray-100'
      }`}
    >
      <Icon size={14} /> {label}
    </button>
  )

  return (
    <div className="h-screen flex flex-col bg-[#FBFBFB] border-r border-gray-200 w-64 shrink-0 font-['Inter']">
      {/* Brand & Global Search Trigger */}
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-sky-500 rounded-xl flex items-center justify-center shadow-lg shadow-sky-500/20">
            <PenLine size={16} className="text-white" />
          </div>
          <span className="font-bold text-gray-900 text-base font-['Poppins'] tracking-tight">Notiq</span>
        </div>
      </div>

      {/* Main OS Navigation */}
      <div className="px-3 mb-4 space-y-0.5 overflow-y-auto flex-1 scrollbar-hide">
        <div className="mb-4 space-y-0.5">
          <p className="px-3 py-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Main Menu</p>
          <NavButton icon={LayoutDashboard} label="Overview" viewId="overview" />
          <NavButton icon={Columns4} label="Kanban Board" viewId="kanban" />
          <NavButton icon={Calendar} label="Task Calendar" viewId="calendar" />
          <NavButton icon={Archive} label="Trash" viewId="trash" />
        </div>
        
        <div className="pt-2">
          <button 
            onClick={() => setShowNotes(!showNotes)} 
            className="w-full flex items-center justify-between px-3 py-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest hover:text-gray-600 transition-colors"
          >
            <span>Your Workspace</span>
            {showNotes ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
          </button>
          
          {showNotes && (
            <div className="mt-1 space-y-0.5">
              <button 
                onClick={onCreate} 
                className="w-full flex items-center gap-2 text-sky-600 bg-sky-50/50 hover:bg-sky-50 text-[11px] font-bold px-3 py-2.5 rounded-xl mb-3 border border-sky-100 transition-all shadow-sm"
              >
                <Plus size={14} /> New Page / Template
              </button>

              {/* Pinned Pages */}
              {pinned.length > 0 && (
                <div className="mb-3 space-y-0.5">
                  {pinned.map(n => (
                    <div 
                      key={n.id} 
                      onClick={() => { setView('notes'); onSelect(n); }} 
                      className={`group flex items-center justify-between px-3 py-2 rounded-lg cursor-pointer text-[12px] font-medium transition-all ${activeNote?.id === n.id && currentView === 'notes' ? 'bg-white shadow-sm border border-gray-200 text-sky-600' : 'text-gray-500 hover:bg-gray-100 border border-transparent'}`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Star size={11} className="text-amber-400 fill-amber-400 shrink-0" /> 
                        <span className="truncate">{n.title || 'Untitled'}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* All Other Pages */}
              <div className="space-y-0.5">
                {regular.map(n => (
                  <div 
                    key={n.id} 
                    onClick={() => { setView('notes'); onSelect(n); }} 
                    className={`group flex items-center justify-between px-3 py-2 rounded-lg cursor-pointer text-[12px] font-medium transition-all ${activeNote?.id === n.id && currentView === 'notes' ? 'bg-white shadow-sm border border-gray-200 text-gray-900 font-semibold' : 'text-gray-500 hover:bg-gray-100 border border-transparent'}`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <FileText size={11} className="text-gray-400 shrink-0 group-hover:text-sky-500 transition-colors" /> 
                      <span className="truncate">{n.title || 'Untitled'}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* User Session Footer */}
      <div className="p-4 border-t border-gray-100 bg-white/60 backdrop-blur-md">
         <div className="flex items-center justify-between bg-white p-2 rounded-2xl border border-gray-50 shadow-sm">
            <div className="flex items-center gap-2 overflow-hidden px-1">
               <div className="w-7 h-7 bg-gradient-to-tr from-sky-500 to-sky-400 rounded-xl flex items-center justify-center text-white text-[10px] font-black border border-sky-100 shadow-inner">
                  {user?.email?.[0].toUpperCase()}
               </div>
               <div className="flex flex-col truncate">
                  <span className="text-[11px] font-bold text-gray-700 truncate capitalize">{user?.email?.split('@')[0]}</span>
                  <span className="text-[9px] text-gray-400 font-medium">Free Plan</span>
               </div>
            </div>
            <button 
              onClick={onSignOut} 
              className="p-2 hover:bg-red-50 hover:text-red-500 rounded-xl transition-colors shrink-0 border border-transparent hover:border-red-100"
            >
               <LogOut size={14}/>
            </button>
         </div>
      </div>
    </div>
  )
}