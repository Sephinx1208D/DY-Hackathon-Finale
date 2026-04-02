import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import { 
  format, addMonths, subMonths, startOfMonth, endOfMonth, 
  startOfWeek, endOfWeek, isSameMonth, isSameDay, addDays, 
  parseISO 
} from 'date-fns';
import { 
  ChevronLeft, ChevronRight, Plus, Calendar as CalIcon, 
  CheckCircle2, Circle, Trash2, Menu, Clock 
} from 'lucide-react';

export default function CalendarPage({ onToggleSidebar }) {
  const { user } = useAuth();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [todos, setTodos] = useState([]);
  const [newTodo, setNewTodo] = useState('');

  useEffect(() => { if (user) fetchTodos(); }, [user]);

  const fetchTodos = async () => {
    const { data } = await supabase.from('todos').select('*').order('due_date', { ascending: true });
    setTodos(data || []);
  };

  const addTodo = async (e) => {
    e.preventDefault();
    if (!newTodo.trim()) return;
    
    const { data, error } = await supabase
      .from('todos')
      .insert({ 
        text: newTodo, 
        user_id: user.id, 
        due_date: selectedDate.toISOString() 
      })
      .select().single();
    
    if (!error) {
      setTodos([...todos, data]);
      setNewTodo('');
    }
  };

  const deleteTodo = async (id) => {
    setTodos(todos.filter(t => t.id !== id));
    await supabase.from('todos').delete().eq('id', id);
  };

  const renderHeader = () => (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-sky-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-sky-500/20 shrink-0">
          <CalIcon size={20} />
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 font-['Poppins']">
          {format(currentMonth, 'MMMM yyyy')}
        </h2>
      </div>
      <div className="flex w-full sm:w-auto gap-2 bg-gray-50 p-1 rounded-xl border border-gray-100">
        <button onClick={() => setCurrentMonth(subMonths(currentMonth, 1))} className="flex-1 sm:flex-none p-2 hover:bg-white hover:shadow-sm rounded-lg transition-all text-gray-600 flex justify-center">
          <ChevronLeft size={18} />
        </button>
        <button onClick={() => setCurrentMonth(new Date())} className="px-4 py-1 text-xs font-bold text-gray-500 hover:text-sky-600 transition-colors">
          Today
        </button>
        <button onClick={() => setCurrentMonth(addMonths(currentMonth, 1))} className="flex-1 sm:flex-none p-2 hover:bg-white hover:shadow-sm rounded-lg transition-all text-gray-600 flex justify-center">
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );

  const renderCells = () => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const rows = [];
    let days = [];
    let day = startDate;

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        const cloneDay = day;
        // FIX: Added safety check for t.due_date to prevent 'split' error
        const hasEvents = todos.some(t => t.due_date && isSameDay(parseISO(t.due_date), cloneDay));
        
        days.push(
          <div
            key={day.toString()}
            onClick={() => setSelectedDate(cloneDay)}
            className={`relative h-14 sm:h-24 border border-gray-50 p-1 sm:p-2 transition-all cursor-pointer group
              ${!isSameMonth(day, monthStart) ? 'bg-gray-50/30 text-gray-200' : 'text-gray-700 hover:bg-sky-50/30'}
              ${isSameDay(day, selectedDate) ? 'bg-sky-50/50 ring-1 ring-inset ring-sky-200' : ''}
              ${isSameDay(day, new Date()) ? 'font-black text-sky-600 bg-sky-50/20' : ''}
            `}
          >
            <span className="text-[10px] sm:text-xs font-medium">{format(day, 'd')}</span>
            {hasEvents && (
              <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex gap-0.5">
                <div className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-sky-400 shadow-sm" />
              </div>
            )}
          </div>
        );
        day = addDays(day, 1);
      }
      rows.push(<div className="grid grid-cols-7" key={day.toString()}>{days}</div>);
      days = [];
    }
    return <div className="rounded-2xl overflow-hidden border border-gray-100 bg-white shadow-sm mb-8 lg:mb-0">{rows}</div>;
  };

  return (
    <div className="flex-1 bg-white flex flex-col h-full overflow-hidden">
      {/* Mobile Toggle & Header */}
      <div className="flex items-center px-4 sm:px-6 py-3 border-b border-gray-100 shrink-0">
        <button onClick={onToggleSidebar} className="p-2 hover:bg-gray-100 rounded-lg md:hidden mr-2">
          <Menu size={18} />
        </button>
        <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-gray-400 bg-gray-50 px-2 py-0.5 rounded">Schedule</span>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Calendar Section */}
        <div className="flex-1 p-4 sm:p-6 md:p-10 overflow-y-auto border-r border-gray-50">
          {renderHeader()}
          
          <div className="grid grid-cols-7 mb-2">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
              <div key={i} className="text-center text-[10px] font-bold text-gray-400 py-2">{d}</div>
            ))}
          </div>
          
          {renderCells()}
        </div>

        {/* Task Panel */}
        <div className="w-full lg:w-80 bg-[#FBFBFB] p-5 sm:p-6 flex flex-col shrink-0 lg:h-full border-t lg:border-t-0 border-gray-100">
          <div className="mb-6">
            <h3 className="text-sm font-bold text-gray-900 mb-1">
              {isSameDay(selectedDate, new Date()) ? "Today's Agenda" : format(selectedDate, 'MMMM d, yyyy')}
            </h3>
            <p className="text-[11px] text-gray-400">Plan your specific tasks below.</p>
          </div>

          <form onSubmit={addTodo} className="mb-6 flex gap-2">
            <input 
              value={newTodo}
              onChange={e => setNewTodo(e.target.value)}
              placeholder="What needs doing?"
              className="flex-1 bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-xs outline-none focus:ring-4 focus:ring-sky-500/5 focus:border-sky-300 transition-all"
            />
            <button className="bg-sky-500 text-white p-2.5 rounded-xl hover:bg-sky-600 transition-all active:scale-95 shadow-md shadow-sky-500/10 shrink-0">
              <Plus size={18} />
            </button>
          </form>

          <div className="flex-1 overflow-y-auto space-y-2.5 pb-20 lg:pb-0">
            {todos
              .filter(t => t.due_date && isSameDay(parseISO(t.due_date), selectedDate))
              .map(todo => (
                <div key={todo.id} className="group bg-white p-3.5 rounded-xl border border-gray-100 shadow-sm flex items-start justify-between animate-in fade-in slide-in-from-bottom-2">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5"><Circle size={14} className="text-sky-300" /></div>
                    <span className="text-xs font-medium text-gray-700 leading-tight">{todo.text}</span>
                  </div>
                  <button onClick={() => deleteTodo(todo.id)} className="text-gray-300 hover:text-red-500 transition-all shrink-0">
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            
            {todos.filter(t => t.due_date && isSameDay(parseISO(t.due_date), selectedDate)).length === 0 && (
              <div className="py-12 text-center border-2 border-dashed border-gray-100 rounded-2xl bg-white/50">
                <Clock size={20} className="mx-auto text-gray-200 mb-2" />
                <p className="text-[10px] text-gray-400 font-medium tracking-tight">Clear schedule for this day</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}