import { X, FileText, CheckSquare, Zap, BookOpen, Presentation } from 'lucide-react'

const TEMPLATES = [
  {
    id: 'meeting',
    title: 'Meeting Notes',
    icon: <FileText className="text-blue-500"/>,
    content: "# 📅 Meeting: [Topic]\n\n## 👥 Attendees\n- \n\n## 📝 Agenda\n1. \n\n## ✅ Action Items\n- [ ] Task 1"
  },
  {
    id: 'journal',
    title: 'Daily Journal',
    icon: <BookOpen className="text-emerald-500"/>,
    content: "# 🌞 Daily Entry: " + new Date().toLocaleDateString() + "\n\n### 🎯 Goals for today\n- \n\n### 💭 Reflections\n"
  },
  {
    id: 'project',
    title: 'Project Roadmap',
    icon: <Presentation className="text-purple-500"/>,
    content: "# 🚀 Project: [Name]\n\n## 📌 Overview\nDescribe the project goals here.\n\n## 🛠 Tech Stack\n- \n\n## 📈 Milestones\n- [ ] MVP Release"
  }
]

export default function TemplateModal({ isOpen, onClose, onSelect }) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between px-8 py-6 border-b border-gray-100">
          <div>
            <h2 className="text-xl font-bold text-gray-900 font-['Poppins']">Template Gallery</h2>
            <p className="text-xs text-gray-400 mt-1">Start your page with a pre-defined structure</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors"><X size={20}/></button>
        </div>

        <div className="p-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {TEMPLATES.map(t => (
            <button
              key={t.id}
              onClick={() => { onSelect(t.content, t.title); onClose(); }}
              className="flex items-start gap-4 p-5 rounded-3xl border border-gray-100 hover:border-sky-500 hover:bg-sky-50/50 transition-all text-left group"
            >
              <div className="p-3 bg-gray-50 rounded-2xl group-hover:bg-white transition-colors">
                {t.icon}
              </div>
              <div>
                <h3 className="font-bold text-gray-800 text-sm">{t.title}</h3>
                <p className="text-[11px] text-gray-400 mt-1">Click to use this layout</p>
              </div>
            </button>
          ))}
        </div>
        
        <div className="px-8 py-4 bg-gray-50 border-t border-gray-100 flex justify-center">
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest flex items-center gap-2">
            <Zap size={12} className="text-sky-500" /> More templates coming soon
          </p>
        </div>
      </div>
    </div>
  )
}