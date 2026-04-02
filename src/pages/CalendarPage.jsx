import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'
import {
  format, addMonths, subMonths, startOfMonth, endOfMonth,
  startOfWeek, endOfWeek, isSameMonth, isSameDay, addDays, parseISO
} from 'date-fns'
import { ChevronLeft, ChevronRight, Plus, Calendar as CalIcon, Circle, Trash2, Menu, Clock } from 'lucide-react'

export default function CalendarPage({ onToggleSidebar }) {
  const { user } = useAuth()
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [todos, setTodos] = useState([])
  const [newTodo, setNewTodo] = useState('')

  useEffect(() => { if (user) fetchTodos() }, [user])

  const fetchTodos = async () => {
    const { data } = await supabase
      .from('todos')
      .select('*')
      .eq('user_id', user.id)
      .order('due_date', { ascending: true })
    setTodos(data || [])
  }

  const addTodo = async (e) => {
    e.preventDefault()
    if (!newTodo.trim()) return

    // Use noon UTC on the selected date to avoid timezone shifting
    const d = new Date(selectedDate)
    d.setHours(12, 0, 0, 0)

    const { data, error } = await supabase
      .from('todos')
      .insert({ text: newTodo, user_id: user.id, due_date: d.toISOString() })
      .select()
      .single()

    if (!error && data) {
      setTodos(prev => [...prev, data])
      setNewTodo('')
    }
  }

  const deleteTodo = async (id) => {
    setTodos(prev => prev.filter(t => t.id !== id))
    await supabase.from('todos').delete().eq('id', id)
  }

  const todosForDate = (date) =>
    todos.filter(t => {
      if (!t.due_date) return false
      try { return isSameDay(parseISO(t.due_date), date) } catch { return false }
    })

  const renderHeader = () => (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-gradient-to-br from-sky-400 to-sky-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-sky-400/25 shrink-0">
          <CalIcon size={19} />
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 font-['Poppins']">
          {format(currentMonth, 'MMMM yyyy')}
        </h2>
      </div>
      <div className="flex w-full sm:w-auto gap-1 bg-white/70 backdrop-blur-sm p-1 rounded-2xl border border-gray-100/80 shadow-sm">
        <button onClick={() => setCurrentMonth(subMonths(currentMonth, 1))} className="flex-1 sm:flex-none p-2.5 hover:bg-sky-50 rounded-xl transition-all text-gray-400 hover:text-sky-500 flex justify-center active:scale-95">
          <ChevronLeft size={17} />
        </button>
        <button onClick={() => setCurrentMonth(new Date())} className="px-4 py-1 text-xs font-bold text-gray-400 hover:text-sky-600 transition-colors rounded-xl hover:bg-sky-50">
          Today
        </button>
        <button onClick={() => setCurrentMonth(addMonths(currentMonth, 1))} className="flex-1 sm:flex-none p-2.5 hover:bg-sky-50 rounded-xl transition-all text-gray-400 hover:text-sky-500 flex justify-center active:scale-95">
          <ChevronRight size={17} />
        </button>
      </div>
    </div>
  )

  const renderCells = () => {
    const monthStart = startOfMonth(currentMonth)
    const monthEnd = endOfMonth(monthStart)
    const startDate = startOfWeek(monthStart)
    const endDate = endOfWeek(monthEnd)

    const rows = []
    let days = []
    let day = startDate

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        const cloneDay = new Date(day) // important: clone so closure captures correct value
        const hasEvents = todosForDate(cloneDay).length > 0
        const isSelected = isSameDay(cloneDay, selectedDate)
        const isToday = isSameDay(cloneDay, new Date())
        const inMonth = isSameMonth(cloneDay, monthStart)

        days.push(
          <div
            key={cloneDay.toString()}
            onClick={() => setSelectedDate(cloneDay)}
            className={`
              relative h-14 sm:h-24 p-1 sm:p-2 transition-all duration-150 cursor-pointer rounded-xl
              border border-transparent
              ${!inMonth ? 'opacity-25' : ''}
              ${inMonth && !isSelected ? 'hover:bg-sky-50/70 hover:border-sky-100 hover:-translate-y-px hover:shadow-sm' : ''}
              ${isSelected ? 'bg-sky-50/90 border-sky-200 shadow-md shadow-sky-100/60 ring-1 ring-sky-200/60' : ''}
            `}
          >
            <span className={`
              text-[10px] sm:text-xs font-semibold inline-flex items-center justify-center w-5 h-5 sm:w-6 sm:h-6 rounded-full transition-all
              ${isToday ? 'bg-sky-500 text-white shadow-sm shadow-sky-300/50' : isSelected ? 'text-sky-600 font-bold' : 'text-gray-500'}
            `}>
              {format(cloneDay, 'd')}
            </span>
            {hasEvents && (
              <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 flex gap-0.5">
                <div className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-sky-400 shadow-sm shadow-sky-300/50" />
              </div>
            )}
          </div>
        )
        day = addDays(day, 1)
      }
      rows.push(
        <div className="grid grid-cols-7 gap-1" key={day.toString()}>{days}</div>
      )
      days = []
    }

    return (
      <div className="rounded-3xl overflow-hidden border border-gray-100/80 bg-white/70 backdrop-blur-sm shadow-lg shadow-gray-100/40 mb-8 lg:mb-0 p-3">
        {rows}
      </div>
    )
  }

  const selectedTodos = todosForDate(selectedDate)

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden relative">
      {/* Mesh background */}
      <div className="absolute inset-0 -z-10" style={{
        backgroundColor: '#f9fbff',
        backgroundImage: `
          radial-gradient(ellipse at 0% 0%, rgba(14,165,233,0.07) 0%, transparent 50%),
          radial-gradient(ellipse at 100% 100%, rgba(99,102,241,0.05) 0%, transparent 50%),
          linear-gradient(rgba(14,165,233,0.03) 1px, transparent 1px),
          linear-gradient(90deg, rgba(14,165,233,0.03) 1px, transparent 1px)
        `,
        backgroundSize: '100% 100%, 100% 100%, 28px 28px, 28px 28px'
      }} />

      {/* Mobile Toggle & Header */}
      <div className="flex items-center px-4 sm:px-6 py-3 border-b border-gray-100/80 bg-white/70 backdrop-blur-xl shrink-0 shadow-sm relative z-10">
        <button onClick={onToggleSidebar} className="p-2 hover:bg-gray-100 rounded-xl md:hidden mr-2 transition-all active:scale-95">
          <Menu size={18} className="text-gray-500" />
        </button>
        <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-gray-400 bg-white/80 px-2.5 py-1 rounded-lg border border-gray-100">Schedule</span>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden relative z-10">
        {/* Calendar grid */}
        <div className="flex-1 p-4 sm:p-6 md:p-10 overflow-y-auto">
          {renderHeader()}
          <div className="grid grid-cols-7 mb-2 px-1">
            {['S','M','T','W','T','F','S'].map((d, i) => (
              <div key={i} className="text-center text-[10px] font-bold text-gray-300 py-2">{d}</div>
            ))}
          </div>
          {renderCells()}
        </div>

        {/* Task panel */}
        <div className="w-full lg:w-80 bg-white/60 backdrop-blur-xl p-5 sm:p-6 flex flex-col shrink-0 lg:h-full border-t lg:border-t-0 lg:border-l border-gray-100/80 shadow-xl shadow-gray-100/20">
          <div className="mb-6">
            <h3 className="text-sm font-bold text-gray-900 mb-1">
              {isSameDay(selectedDate, new Date()) ? "Today's Agenda" : format(selectedDate, 'MMMM d, yyyy')}
            </h3>
            <p className="text-[11px] text-gray-400">Click any date to add tasks to it.</p>
          </div>

          <form onSubmit={addTodo} className="mb-6 flex gap-2">
            <input
              value={newTodo}
              onChange={e => setNewTodo(e.target.value)}
              placeholder="What needs doing?"
              className="flex-1 bg-white/80 border border-gray-200/80 rounded-2xl px-4 py-2.5 text-xs outline-none focus:ring-2 focus:ring-sky-500/15 focus:border-sky-300 transition-all hover:border-gray-300 backdrop-blur-sm"
            />
            <button
              type="submit"
              className="bg-gradient-to-br from-sky-500 to-sky-600 text-white p-2.5 rounded-2xl hover:from-sky-400 hover:to-sky-500 transition-all active:scale-95 shadow-md shadow-sky-400/20 shrink-0 hover:shadow-lg hover:shadow-sky-400/30"
            >
              <Plus size={17} />
            </button>
          </form>

          <div className="flex-1 overflow-y-auto space-y-2.5 pb-20 lg:pb-0">
            {selectedTodos.map(todo => (
              <div key={todo.id} className="group bg-white/80 backdrop-blur-sm p-3.5 rounded-2xl border border-gray-100/80 shadow-sm flex items-start justify-between hover:shadow-md hover:border-gray-200/60 transition-all duration-200">
                <div className="flex items-start gap-3">
                  <Circle size={13} className="text-sky-300 mt-0.5 shrink-0" />
                  <span className="text-xs font-medium text-gray-600 leading-tight">{todo.text}</span>
                </div>
                <button onClick={() => deleteTodo(todo.id)} className="text-gray-200 hover:text-red-400 transition-all shrink-0 p-0.5 rounded hover:bg-red-50 active:scale-90 ml-2">
                  <Trash2 size={13} />
                </button>
              </div>
            ))}

            {selectedTodos.length === 0 && (
              <div className="py-12 text-center border-2 border-dashed border-gray-100/80 rounded-3xl bg-white/40 backdrop-blur-sm">
                <Clock size={20} className="mx-auto text-gray-200 mb-2" />
                <p className="text-[10px] text-gray-300 font-semibold tracking-tight">No tasks for this day</p>
                <p className="text-[10px] text-gray-200 mt-1">Add one above</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}