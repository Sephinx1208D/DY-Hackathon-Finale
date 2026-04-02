import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { FileText, CheckCircle2, Clock, Zap, ArrowRight, Plus, Star, BarChart3, Menu } from 'lucide-react'
import { format } from 'date-fns'

export default function OverviewPage({ notes, user, onAction, onToggleSidebar }) {
  const [stats, setStats] = useState({ tasks: 0, completed: 0, recentNotes: [] })

  useEffect(() => {
    const fetchDashboardData = async () => {
      const { data: tasks } = await supabase
        .from('todos')
        .select('status')
        .eq('user_id', user.id)
      const completedCount = tasks?.filter(t => t.status === 'done').length || 0
      setStats({ tasks: tasks?.length || 0, completed: completedCount, recentNotes: notes.slice(0, 3) })
    }
    if (user) fetchDashboardData()
  }, [notes, user])

  const cards = [
    { label: 'Total Pages',   value: notes.length,                  icon: <FileText size={19}/>,    color: 'text-blue-600',    bg: 'bg-blue-50',    glow: 'shadow-blue-100/60'    },
    { label: 'Pending Tasks', value: stats.tasks - stats.completed,  icon: <Clock size={19}/>,       color: 'text-amber-600',   bg: 'bg-amber-50',   glow: 'shadow-amber-100/60'   },
    { label: 'Completed',     value: stats.completed,               icon: <CheckCircle2 size={19}/>, color: 'text-emerald-600', bg: 'bg-emerald-50', glow: 'shadow-emerald-100/60' },
    { label: 'AI Credits',    value: 'Active',                      icon: <Zap size={19}/>,         color: 'text-purple-600',  bg: 'bg-purple-50',  glow: 'shadow-purple-100/60', pulse: true },
  ]

  const progressPct = Math.round((stats.completed / (stats.tasks || 1)) * 100)

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-12 relative">
      {/* Mesh background */}
      <div className="fixed inset-0 -z-10 pointer-events-none" style={{
        backgroundColor: '#f9fbff',
        backgroundImage: `
          radial-gradient(ellipse at 5% 5%,   rgba(14,165,233,0.08) 0%, transparent 45%),
          radial-gradient(ellipse at 95% 95%,  rgba(99,102,241,0.06) 0%, transparent 45%),
          radial-gradient(ellipse at 90% 10%,  rgba(56,189,248,0.05) 0%, transparent 40%),
          linear-gradient(rgba(14,165,233,0.03) 1px, transparent 1px),
          linear-gradient(90deg, rgba(14,165,233,0.03) 1px, transparent 1px)
        `,
        backgroundSize: '100% 100%, 100% 100%, 100% 100%, 28px 28px, 28px 28px'
      }} />

      {/* Mobile Header */}
      <div className="flex items-center justify-between md:hidden mb-6">
        <button onClick={onToggleSidebar} className="p-2.5 bg-white/80 backdrop-blur-sm border border-gray-100 rounded-2xl shadow-sm active:scale-95 transition-all hover:shadow-md">
          <Menu size={18} className="text-gray-600" />
        </button>
        <div className="w-9 h-9 bg-gradient-to-br from-sky-400 to-sky-600 rounded-xl flex items-center justify-center text-white font-bold text-xs shadow-md shadow-sky-300/30">
          {user?.email?.[0].toUpperCase()}
        </div>
      </div>

      <header className="mb-8 md:mb-10">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 font-['Poppins'] tracking-tight">
          Good day, {user?.email?.split('@')[0]} 👋
        </h1>
        <p className="text-gray-400 text-sm mt-1">Here's what's happening in your workspace today.</p>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-8 md:mb-10">
        {cards.map((card, i) => (
          <div key={i} className={`relative bg-white/75 backdrop-blur-sm p-4 md:p-5 rounded-3xl border border-white/80 shadow-lg ${card.glow} hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 group overflow-hidden`}>
            <div className={`absolute -top-5 -right-5 w-20 h-20 ${card.bg} rounded-full opacity-50 blur-2xl group-hover:opacity-80 transition-opacity`} />
            <div className={`relative w-10 h-10 ${card.bg} ${card.color} rounded-2xl flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110 shadow-sm`}>
              {card.icon}
              {card.pulse && (
                <span className="absolute flex h-2.5 w-2.5 -top-1 -right-1">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-purple-500" />
                </span>
              )}
            </div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{card.label}</p>
            <h3 className="text-xl md:text-2xl font-bold text-gray-900 mt-1">{card.value}</h3>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6 md:gap-8">
        {/* Recent Notes */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-bold text-gray-800 flex items-center gap-2 text-sm">
              <FileText size={16} className="text-sky-500"/> Recent Pages
            </h2>
            <button onClick={() => onAction('notes')} className="text-[11px] font-bold text-sky-600 hover:text-sky-700 flex items-center gap-1 uppercase tracking-wider transition-colors group">
              View all <ArrowRight size={12} className="group-hover:translate-x-0.5 transition-transform"/>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {stats.recentNotes.map(note => (
              <div
                key={note.id}
                onClick={() => onAction('edit-note', note)}
                className="bg-white/75 backdrop-blur-sm p-5 rounded-3xl border border-white/80 hover:border-sky-200/60 cursor-pointer transition-all duration-300 group active:scale-[0.98] shadow-sm hover:shadow-lg hover:shadow-sky-50/80 hover:-translate-y-0.5"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="p-2 bg-gray-50 rounded-xl group-hover:bg-sky-50 transition-colors shadow-sm">
                    <FileText size={17} className="text-gray-300 group-hover:text-sky-400 transition-colors"/>
                  </div>
                  {note.is_pinned && <Star size={14} className="text-amber-400 fill-amber-400"/>}
                </div>
                <h4 className="font-bold text-gray-800 truncate group-hover:text-sky-600 transition-colors text-sm">
                  {note.title || 'Untitled Page'}
                </h4>
                <p className="text-[10px] text-gray-400 mt-2 font-medium">
                  Updated {format(new Date(note.updated_at), 'MMM d, h:mm a')}
                </p>
              </div>
            ))}

            <div
              onClick={() => onAction('new-note')}
              className="border-2 border-dashed border-gray-200/80 rounded-3xl flex flex-col items-center justify-center p-8 hover:bg-white/60 hover:border-sky-300/60 hover:shadow-lg hover:shadow-sky-50 cursor-pointer transition-all duration-300 text-gray-300 hover:text-sky-500 group active:scale-[0.98] backdrop-blur-sm"
            >
              <div className="w-10 h-10 rounded-2xl bg-gray-50 flex items-center justify-center mb-2 group-hover:bg-sky-100/60 transition-all group-hover:scale-110 shadow-sm">
                <Plus size={20} />
              </div>
              <span className="text-[11px] font-bold uppercase tracking-widest">New Page</span>
            </div>
          </div>
        </div>

        {/* Sidebar Widgets */}
        <div className="space-y-5">
          {/* Power User Tip */}
          <div className="bg-gradient-to-br from-sky-500 to-blue-600 rounded-[2rem] p-7 text-white shadow-xl shadow-sky-300/30 relative overflow-hidden group hover:shadow-2xl hover:shadow-sky-300/40 transition-all duration-300 hover:-translate-y-0.5">
            <div className="relative z-10">
              <Zap size={24} className="mb-4 text-sky-200" />
              <h3 className="font-bold text-lg leading-tight mb-3">Power User Tip</h3>
              <p className="text-sky-100 text-xs leading-relaxed opacity-90">
                Type{' '}
                <span className="inline-flex items-center justify-center bg-white/25 border border-white/30 text-white font-mono font-bold text-xs px-2 py-0.5 rounded-lg mx-1 shadow-inner">
                  /
                </span>
                {' '}anywhere in your notes to quickly format headings, checklists, or trigger AI insights.
              </p>
            </div>
            <div className="absolute -bottom-8 -right-8 w-28 h-28 bg-white/10 rounded-full group-hover:scale-125 transition-transform duration-700" />
            <div className="absolute top-4 right-4 w-10 h-10 bg-white/5 rounded-full" />
          </div>

          {/* Progress */}
          <div className="bg-white/75 backdrop-blur-sm rounded-[2rem] p-7 border border-white/80 shadow-md hover:shadow-lg transition-all duration-300">
            <div className="flex items-center gap-3 mb-5">
              <div className="p-2 bg-emerald-50 rounded-xl shadow-sm">
                <BarChart3 size={17} className="text-emerald-500"/>
              </div>
              <h3 className="font-bold text-gray-800 text-sm uppercase tracking-tight">Today's Progress</h3>
            </div>
            <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden mb-3">
              <div
                className="bg-gradient-to-r from-emerald-400 to-emerald-500 h-full transition-all duration-1000 ease-out rounded-full shadow-sm shadow-emerald-300/40"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="flex justify-between items-center">
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">
                {stats.completed} of {stats.tasks} tasks done
              </p>
              <span className="text-xs font-black text-emerald-600">{progressPct}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}