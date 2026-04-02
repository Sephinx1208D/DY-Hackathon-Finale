import { useState, useEffect, useRef } from 'react'
import { supabase } from '../lib/supabase'
import { Plus, MoreHorizontal, CheckCircle2, Circle, Layout, ArrowRight, X, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'

export default function KanbanPage({ user, onToggleSidebar }) {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [draggingOver, setDraggingOver] = useState(null)
  const [openAddCol, setOpenAddCol] = useState(null)
  const [newTaskText, setNewTaskText] = useState('')
  const inputRef = useRef(null)

  const columns = [
    { id: 'todo',     title: 'To Do',      color: 'text-gray-600',    bg: 'bg-gray-100/80',    dot: 'bg-gray-400',    ring: 'ring-gray-200', next: 'progress' },
    { id: 'progress', title: 'In Progress', color: 'text-sky-600',     bg: 'bg-sky-100/80',     dot: 'bg-sky-400',     ring: 'ring-sky-200',  next: 'done'     },
    { id: 'done',     title: 'Completed',   color: 'text-emerald-600', bg: 'bg-emerald-100/80', dot: 'bg-emerald-400', ring: 'ring-emerald-200', next: null    }
  ]

  useEffect(() => { if (user) fetchTasks() }, [user])

  useEffect(() => {
    if (openAddCol && inputRef.current) inputRef.current.focus()
  }, [openAddCol])

  const fetchTasks = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('todos')
      .select('*')
      .eq('user_id', user.id) // Ensure we only get user's tasks
      .order('created_at', { ascending: false })
    
    if (error) toast.error('Failed to load board')
    else setTasks(data || [])
    setLoading(false)
  }

  const updateStatus = async (taskId, newStatus) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t))
    const { error } = await supabase.from('todos').update({ status: newStatus }).eq('id', taskId)
    if (error) toast.error('Move failed')
  }

  const deleteTask = async (taskId) => {
    setTasks(prev => prev.filter(t => t.id !== taskId))
    const { error } = await supabase.from('todos').delete().eq('id', taskId)
    if (error) {
      toast.error('Delete failed')
      fetchTasks() // Refresh to restore
    } else {
      toast.success('Task removed')
    }
  }

  const handleAddTask = async (colId) => {
    const text = newTaskText.trim()
    if (!text) return

    const tempId = crypto.randomUUID()
    const tempTask = { id: tempId, text, status: colId, completed: false, user_id: user.id }
    
    setTasks(prev => [tempTask, ...prev])
    setOpenAddCol(null)
    setNewTaskText('')

    const { data, error } = await supabase
      .from('todos')
      .insert({ text, status: colId, completed: false, user_id: user.id })
      .select().single()

    if (error) {
      setTasks(prev => prev.filter(t => t.id !== tempId))
      toast.error('Could not save task')
    } else {
      setTasks(prev => prev.map(t => t.id === tempId ? data : t))
    }
  }

  return (
    <div className="flex-1 bg-gray-50 flex flex-col h-full overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-white shrink-0">
        <div className="flex items-center gap-3">
          <button onClick={onToggleSidebar} className="p-2 hover:bg-gray-100 rounded-xl md:hidden">
            <Layout size={17} className="text-gray-500"/>
          </button>
          <h2 className="text-xl font-bold text-gray-900 font-['Poppins']">Task Board</h2>
        </div>
      </div>

      <div className="flex-1 overflow-x-auto p-6 flex gap-6 items-start scrollbar-hide">
        {columns.map(col => {
          const colTasks = tasks.filter(t => (t.status || 'todo') === col.id)
          return (
            <div 
              key={col.id} 
              className="w-80 shrink-0 flex flex-col max-h-full"
              onDragOver={(e) => { e.preventDefault(); setDraggingOver(col.id) }}
              onDrop={(e) => {
                const id = e.dataTransfer.getData("taskId");
                updateStatus(id, col.id);
                setDraggingOver(null);
              }}
            >
              <div className="flex items-center justify-between mb-4 px-1">
                <div className={`flex items-center gap-2 px-3 py-1 rounded-xl text-[10px] font-black uppercase ${col.bg} ${col.color}`}>
                   <div className={`w-1.5 h-1.5 rounded-full ${col.dot}`} /> {col.title}
                   <span className="ml-1 opacity-60">{colTasks.length}</span>
                </div>
              </div>

              <div className={`flex-1 overflow-y-auto space-y-3 min-h-[150px] p-2 rounded-2xl transition-colors ${draggingOver === col.id ? 'bg-sky-50/50 ring-2 ring-sky-200' : ''}`}>
                {colTasks.map(task => (
                  <div
                    key={task.id}
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData("taskId", task.id)}
                    className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all cursor-grab group relative"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <p className="text-xs font-medium text-gray-700 pr-6">{task.text}</p>
                      <button 
                        onClick={() => deleteTask(task.id)}
                        className="opacity-0 group-hover:opacity-100 absolute top-3 right-3 p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                    
                    <div className="flex items-center justify-between">
                       <div className="flex items-center gap-1.5 text-[9px] font-bold text-gray-400">
                          {col.id === 'done' ? <CheckCircle2 size={11} className="text-emerald-500"/> : <Circle size={11}/>}
                          {col.id === 'done' ? 'Completed' : 'Pending'}
                       </div>
                       {col.next && (
                         <button onClick={() => updateStatus(task.id, col.next)} className="p-1 text-sky-500 hover:bg-sky-50 rounded-lg transition-colors">
                           <ArrowRight size={14} />
                         </button>
                       )}
                    </div>
                  </div>
                ))}

                {openAddCol === col.id ? (
                  <div className="bg-white border-2 border-sky-200 rounded-2xl p-3 shadow-lg">
                    <textarea
                      ref={inputRef}
                      value={newTaskText}
                      onChange={e => setNewTaskText(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleAddTask(col.id); } }}
                      placeholder="What needs to be done?"
                      className="w-full text-xs font-medium border-none outline-none resize-none mb-2"
                    />
                    <div className="flex gap-2">
                      <button onClick={() => handleAddTask(col.id)} className="bg-sky-500 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg">Add</button>
                      <button onClick={() => setOpenAddCol(null)} className="text-gray-400 p-1.5"><X size={14}/></button>
                    </div>
                  </div>
                ) : (
                  <button onClick={() => setOpenAddCol(col.id)} className="w-full py-3 border-2 border-dashed border-gray-200 rounded-2xl text-gray-300 hover:text-sky-500 hover:border-sky-300 transition-all text-xs font-bold">+ New Task</button>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}