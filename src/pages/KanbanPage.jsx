import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { 
  Plus, MoreHorizontal, CheckCircle2, 
  Circle, Clock, Layout, ArrowRight 
} from 'lucide-react'

export default function KanbanPage({ user, onToggleSidebar }) {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)

  const columns = [
    { id: 'todo', title: 'To Do', color: 'bg-gray-100 text-gray-600' },
    { id: 'progress', title: 'In Progress', color: 'bg-sky-100 text-sky-600' },
    { id: 'done', title: 'Completed', color: 'bg-emerald-100 text-emerald-600' }
  ]

  useEffect(() => {
    fetchTasks()
  }, [])

  const fetchTasks = async () => {
    const { data } = await supabase.from('todos').select('*').order('created_at', { ascending: false })
    setTasks(data || [])
    setLoading(false)
  }

  const updateStatus = async (taskId, newStatus) => {
    // Optimistic Update
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t))
    await supabase.from('todos').update({ status: newStatus }).eq('id', taskId)
  }

  return (
    <div className="flex-1 bg-[#FBFBFB] flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-white shrink-0">
        <div className="flex items-center gap-3">
          <button onClick={onToggleSidebar} className="p-2 hover:bg-gray-100 rounded-lg md:hidden"><Layout size={18}/></button>
          <h2 className="text-xl font-bold text-gray-900 font-['Poppins']">Project Board</h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold text-gray-400 uppercase bg-gray-50 px-2 py-1 rounded">Visual Mode</span>
        </div>
      </div>

      {/* Board Content */}
      <div className="flex-1 overflow-x-auto p-6 flex gap-6 items-start">
        {columns.map(col => (
          <div key={col.id} className="w-80 shrink-0 flex flex-col max-h-full">
            <div className="flex items-center justify-between mb-4 px-2">
              <div className="flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider ${col.color}`}>
                  {col.title}
                </span>
                <span className="text-xs font-bold text-gray-300">
                  {tasks.filter(t => (t.status || 'todo') === col.id).length}
                </span>
              </div>
              <button className="text-gray-300 hover:text-gray-600"><MoreHorizontal size={14}/></button>
            </div>

            <div 
              className="flex-1 overflow-y-auto space-y-3 min-h-[200px] pb-10"
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => updateStatus(window.draggedTaskId, col.id)}
            >
              {tasks.filter(t => (t.status || 'todo') === col.id).map(task => (
                <div
                  key={task.id}
                  draggable
                  onDragStart={() => { window.draggedTaskId = task.id }}
                  className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:border-sky-200 transition-all cursor-grab active:cursor-grabbing group relative"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-xs font-medium text-gray-700 leading-relaxed">{task.text}</p>
                    <button 
                      onClick={() => {
                        const nextStatus = col.id === 'todo' ? 'progress' : 'done'
                        if (col.id !== 'done') updateStatus(task.id, nextStatus)
                      }}
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-sky-50 rounded text-sky-500"
                    >
                      <ArrowRight size={14} />
                    </button>
                  </div>
                  
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-400">
                      {task.completed ? <CheckCircle2 size={12} className="text-emerald-500"/> : <Circle size={12}/>}
                      {task.due_date ? new Date(task.due_date).toLocaleDateString() : 'No date'}
                    </div>
                  </div>
                </div>
              ))}

              <button className="w-full py-3 border-2 border-dashed border-gray-100 rounded-2xl text-gray-300 hover:text-sky-500 hover:border-sky-200 hover:bg-sky-50/30 transition-all flex items-center justify-center gap-2 text-xs font-bold">
                <Plus size={14}/> Add Task
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}