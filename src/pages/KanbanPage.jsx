import { useState, useEffect, useRef } from 'react'
import { supabase } from '../lib/supabase'
import { Plus, MoreHorizontal, CheckCircle2, Circle, Layout, ArrowRight, X } from 'lucide-react'

export default function KanbanPage({ user, onToggleSidebar }) {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [draggingOver, setDraggingOver] = useState(null)
  const [openAddCol, setOpenAddCol] = useState(null)   // which col has the add form open
  const [newTaskText, setNewTaskText] = useState('')    // controlled input value
  const inputRef = useRef(null)

  const columns = [
    { id: 'todo',     title: 'To Do',      color: 'text-gray-600',    bg: 'bg-gray-100/80',    dot: 'bg-gray-400',    ring: 'ring-gray-200', next: 'progress' },
    { id: 'progress', title: 'In Progress', color: 'text-sky-600',     bg: 'bg-sky-100/80',     dot: 'bg-sky-400',     ring: 'ring-sky-200',  next: 'done'     },
    { id: 'done',     title: 'Completed',   color: 'text-emerald-600', bg: 'bg-emerald-100/80', dot: 'bg-emerald-400', ring: 'ring-emerald-200', next: null    }
  ]

  useEffect(() => { fetchTasks() }, [])

  // Auto-focus textarea when add form opens
  useEffect(() => {
    if (openAddCol && inputRef.current) inputRef.current.focus()
  }, [openAddCol])

  const fetchTasks = async () => {
    const { data } = await supabase.from('todos').select('*').order('created_at', { ascending: false })
    setTasks(data || [])
    setLoading(false)
  }

  const updateStatus = async (taskId, newStatus) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t))
    await supabase.from('todos').update({ status: newStatus }).eq('id', taskId)
  }

  const handleOpenAdd = (colId) => {
    setOpenAddCol(colId)
    setNewTaskText('')
  }

  const handleCancelAdd = () => {
    setOpenAddCol(null)
    setNewTaskText('')
  }

  const handleAddTask = async (colId) => {
    const text = newTaskText.trim()
    if (!text) return

    // Optimistic UI
    const tempId = `temp-${Date.now()}`
    const tempTask = { id: tempId, text, status: colId, completed: false, due_date: null }
    setTasks(prev => [tempTask, ...prev])
    setOpenAddCol(null)
    setNewTaskText('')

    // Persist to DB
    const { data, error } = await supabase
      .from('todos')
      .insert({ text, status: colId, completed: false })
      .select()
      .single()

    if (!error && data) {
      // Replace temp with real record
      setTasks(prev => prev.map(t => t.id === tempId ? data : t))
    } else {
      // Rollback on error
      setTasks(prev => prev.filter(t => t.id !== tempId))
    }
  }

  return (
    <div className="flex-1 bg-gradient-to-br from-gray-50/80 via-white to-sky-50/20 flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-100/80 flex items-center justify-between bg-white/70 backdrop-blur-xl shrink-0 shadow-sm shadow-gray-100/40">
        <div className="flex items-center gap-3">
          <button onClick={onToggleSidebar} className="p-2 hover:bg-gray-100 rounded-xl md:hidden transition-all active:scale-95">
            <Layout size={17} className="text-gray-500"/>
          </button>
          <h2 className="text-xl font-bold text-gray-900 font-['Poppins'] tracking-tight">Project Board</h2>
        </div>
        <span className="text-[10px] font-bold text-gray-400 uppercase bg-gray-50/80 backdrop-blur-sm px-3 py-1.5 rounded-xl border border-gray-100">Visual Mode</span>
      </div>

      {/* Board */}
      <div className="flex-1 overflow-x-auto p-6 flex gap-5 items-start">
        {columns.map(col => {
          const colTasks = tasks.filter(t => (t.status || 'todo') === col.id)
          const isDragTarget = draggingOver === col.id
          const isAdding = openAddCol === col.id

          return (
            <div key={col.id} className="w-80 shrink-0 flex flex-col max-h-full">
              {/* Column header */}
              <div className="flex items-center justify-between mb-4 px-1">
                <div className="flex items-center gap-2">
                  <div className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider ${col.bg} ${col.color} backdrop-blur-sm`}>
                    <div className={`w-1.5 h-1.5 rounded-full ${col.dot}`} />
                    {col.title}
                  </div>
                  <span className="text-xs font-bold text-gray-300 tabular-nums">{colTasks.length}</span>
                </div>
                <button className="text-gray-200 hover:text-gray-500 transition-colors p-1 rounded-lg hover:bg-gray-100 active:scale-90">
                  <MoreHorizontal size={14}/>
                </button>
              </div>

              {/* Drop zone */}
              <div
                className={`flex-1 overflow-y-auto space-y-3 min-h-[200px] pb-10 rounded-3xl transition-all duration-200 p-2 -m-2
                  ${isDragTarget ? `ring-2 ${col.ring} bg-sky-50/30` : ''}`}
                onDragOver={(e) => { e.preventDefault(); setDraggingOver(col.id) }}
                onDragLeave={() => setDraggingOver(null)}
                onDrop={() => { updateStatus(window.draggedTaskId, col.id); setDraggingOver(null) }}
              >
                {colTasks.map(task => (
                  <div
                    key={task.id}
                    draggable
                    onDragStart={() => { window.draggedTaskId = task.id }}
                    className="bg-white/80 backdrop-blur-sm p-4 rounded-2xl border border-gray-100/80 shadow-sm hover:shadow-lg hover:shadow-gray-100/60 hover:border-sky-100 hover:-translate-y-0.5 transition-all duration-200 cursor-grab active:cursor-grabbing active:shadow-xl active:shadow-sky-100/50 active:scale-[0.98] group"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-xs font-medium text-gray-700 leading-relaxed">{task.text}</p>
                      {col.next && (
                        <button
                          onClick={() => updateStatus(task.id, col.next)}
                          className="opacity-0 group-hover:opacity-100 transition-all duration-200 p-1.5 hover:bg-sky-50 rounded-xl text-sky-400 hover:text-sky-600 active:scale-90 shrink-0"
                        >
                          <ArrowRight size={13} />
                        </button>
                      )}
                    </div>
                    <div className="mt-4 flex items-center gap-1.5 text-[10px] font-bold text-gray-300">
                      {task.completed
                        ? <CheckCircle2 size={12} className="text-emerald-400"/>
                        : <Circle size={12} className="text-gray-200"/>}
                      {task.due_date ? new Date(task.due_date).toLocaleDateString() : 'No date'}
                    </div>
                  </div>
                ))}

                {/* ── Add Task: inline form or trigger button ── */}
                {isAdding ? (
                  <div className="border-2 border-blue-200 rounded-2xl p-3 bg-blue-50/40 flex flex-col gap-2">
                    <textarea
                      ref={inputRef}
                      value={newTaskText}
                      onChange={e => setNewTaskText(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleAddTask(col.id)
                        if (e.key === 'Escape') handleCancelAdd()
                      }}
                      placeholder="Task description…"
                      rows={2}
                      className="w-full text-xs font-medium text-gray-700 bg-transparent border-none outline-none resize-none placeholder-gray-300 leading-relaxed"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleAddTask(col.id)}
                        className="px-3 py-1.5 bg-blue-500 hover:bg-blue-600 text-white text-[11px] font-bold rounded-xl transition-colors active:scale-95"
                      >
                        Add Task
                      </button>
                      <button
                        onClick={handleCancelAdd}
                        className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-colors active:scale-95"
                      >
                        <X size={13}/>
                      </button>
                      <span className="text-[10px] text-gray-300 ml-auto">⌘↵ to save</span>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => handleOpenAdd(col.id)}
                    className="w-full py-3 border-2 border-dashed border-gray-100 rounded-2xl text-gray-300 hover:text-sky-500 hover:border-sky-200/60 hover:bg-sky-50/30 transition-all duration-200 flex items-center justify-center gap-2 text-xs font-bold active:scale-[0.97] group"
                  >
                    <Plus size={13} className="group-hover:rotate-90 transition-transform duration-200"/> Add Task
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}