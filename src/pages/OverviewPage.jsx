import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { 
  FileText, CheckCircle2, Clock, Zap, 
  ArrowRight, Plus, Star, BarChart3, Menu 
} from 'lucide-react'
import { format } from 'date-fns'

export default function OverviewPage({ notes, user, onAction, onToggleSidebar }) {
  const [stats, setStats] = useState({ tasks: 0, completed: 0, recentNotes: [] })

  useEffect(() => {
    const fetchDashboardData = async () => {
      // Fetch Task Stats from Supabase
      const { data: tasks } = await supabase
        .from('todos')
        .select('completed')
        .eq('user_id', user.id)
      
      const completedCount = tasks?.filter(t => t.completed).length || 0
      
      setStats({
        tasks: tasks?.length || 0,
        completed: completedCount,
        recentNotes: notes.slice(0, 3)
      })
    }
    if (user) fetchDashboardData()
  }, [notes, user])

  const cards = [
    { label: 'Total Pages', value: notes.length, icon: <FileText size={20}/>, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Pending Tasks', value: stats.tasks - stats.completed, icon: <Clock size={20}/>, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'Completed', value: stats.completed, icon: <CheckCircle2 size={20}/>, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'AI Credits', value: 'Active', icon: <Zap size={20}/>, color: 'text-purple-600', bg: 'bg-purple-50', pulse: true },
  ]

  return (
    <div className="flex-1 bg-[#FBFBFB] overflow-y-auto p-4 md:p-12 animate-in fade-in duration-500">
      {/* Mobile Header */}
      <div className="flex items-center justify-between md:hidden mb-6">
        <button 
          onClick={onToggleSidebar} 
          className="p-2 bg-white border border-gray-100 rounded-xl shadow-sm active:scale-95 transition-transform"
        >
          <Menu size={20} className="text-gray-600" />
        </button>
        <div className="w-8 h-8 bg-sky-500 rounded-lg flex items-center justify-center text-white font-bold text-xs">
          {user?.email?.[0].toUpperCase()}
        </div>
      </div>

      <header className="mb-8 md:mb-10">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 font-['Poppins'] tracking-tight">
          Good day, {user?.email?.split('@')[0]}
        </h1>
        <p className="text-gray-500 text-sm mt-1">Here is what's happening in your workspace today.</p>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-8 md:mb-10">
        {cards.map((card, i) => (
          <div key={i} className="bg-white p-4 md:p-5 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all group">
            <div className={`w-10 h-10 ${card.bg} ${card.color} rounded-2xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110`}>
              {card.icon}
              {card.pulse && (
                <span className="absolute flex h-3 w-3 -top-1 -right-1">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-purple-500"></span>
                </span>
              )}
            </div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{card.label}</p>
            <h3 className="text-xl md:text-2xl font-bold text-gray-900 mt-1">{card.value}</h3>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Recent Notes Section */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-bold text-gray-800 flex items-center gap-2">
              <FileText size={18} className="text-sky-500"/> Recent Pages
            </h2>
            <button 
              onClick={() => onAction('notes')} 
              className="text-[11px] font-bold text-sky-600 hover:text-sky-700 flex items-center gap-1 uppercase tracking-wider"
            >
              View all <ArrowRight size={12}/>
            </button>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {stats.recentNotes.map(note => (
              <div 
                key={note.id} 
                onClick={() => onAction('edit-note', note)}
                className="bg-white p-5 rounded-3xl border border-gray-100 hover:border-sky-200 cursor-pointer transition-all group active:scale-[0.98]"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="p-2 bg-gray-50 rounded-xl group-hover:bg-sky-50 transition-colors">
                    <FileText size={18} className="text-gray-400 group-hover:text-sky-500 transition-colors"/>
                  </div>
                  {note.is_pinned && <Star size={14} className="text-amber-400 fill-amber-400"/>}
                </div>
                <h4 className="font-bold text-gray-800 truncate group-hover:text-sky-600 transition-colors">
                  {note.title || 'Untitled Page'}
                </h4>
                <p className="text-[10px] text-gray-400 mt-2 font-medium">
                  Updated {format(new Date(note.updated_at), 'MMM d, h:mm a')}
                </p>
              </div>
            ))}
            
            <div 
              onClick={() => onAction('new-note')}
              className="border-2 border-dashed border-gray-200 rounded-3xl flex flex-col items-center justify-center p-8 hover:bg-white hover:border-sky-300 hover:shadow-xl hover:shadow-sky-500/5 cursor-pointer transition-all text-gray-400 hover:text-sky-500 group"
            >
              <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center mb-2 group-hover:bg-sky-50 transition-colors">
                <Plus size={20} />
              </div>
              <span className="text-[11px] font-bold uppercase tracking-widest">New Page</span>
            </div>
          </div>
        </div>

        {/* Sidebar Widgets */}
        <div className="space-y-6">
           <div className="bg-sky-600 rounded-[2rem] p-7 text-white shadow-xl shadow-sky-200 relative overflow-hidden group">
              <div className="relative z-10">
                <Zap size={28} className="mb-4 text-sky-200" />
                <h3 className="font-bold text-lg leading-tight mb-2">Power User Tip</h3>
                <p className="text-sky-100 text-xs leading-relaxed opacity-90">
                  Type <code className="bg-sky-700 px-1.5 py-0.5 rounded text-white mx-1">/</code> anywhere in your notes to quickly format headings, checklists, or trigger AI insights.
                </p>
              </div>
              {/* Decorative Circle */}
              <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-sky-500 rounded-full opacity-50 group-hover:scale-110 transition-transform duration-700"></div>
           </div>
           
           <div className="bg-white rounded-[2rem] p-7 border border-gray-100 shadow-sm">
              <div className="flex items-center gap-3 mb-5">
                <div className="p-2 bg-emerald-50 rounded-xl">
                  <BarChart3 size={18} className="text-emerald-500"/>
                </div>
                <h3 className="font-bold text-gray-800 text-sm uppercase tracking-tight">Today's Progress</h3>
              </div>
              <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden mb-3">
                <div 
                  className="bg-emerald-500 h-full transition-all duration-1000 ease-out" 
                  style={{ width: `${(stats.completed / (stats.tasks || 1)) * 100}%` }}
                />
              </div>
              <div className="flex justify-between items-center">
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">
                  {stats.completed} of {stats.tasks} tasks done
                </p>
                <span className="text-xs font-black text-emerald-600">
                  {Math.round((stats.completed / (stats.tasks || 1)) * 100)}%
                </span>
              </div>
           </div>
        </div>
      </div>
    </div>
  )
}