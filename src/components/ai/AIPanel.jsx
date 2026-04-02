import { useState } from 'react'
import { X, Sparkles, Send, Trash2, Wand2, FileText, Expand, Wrench } from 'lucide-react'
import AIHistory from './AIHistory'

const QUICK_ACTIONS = [
  { label: 'Summarize', icon: FileText, mode: 'summarize', prompt: 'Summarize this note' },
  { label: 'Expand', icon: Expand, mode: 'expand', prompt: 'Expand this note with more detail' },
  { label: 'Fix Grammar', icon: Wrench, mode: 'fix', prompt: 'Fix grammar and clarity' },
  { label: 'Key Points', icon: Wand2, mode: 'chat', prompt: 'What are the key points of this note?' },
]

export default function AIPanel({ note, onClose, aiHook }) {
  const [prompt, setPrompt] = useState('')
  const { history, loading, ask, clearHistory } = aiHook

  const handleAsk = async (customPrompt, mode) => {
    const p = customPrompt || prompt
    if (!p.trim() || loading) return
    setPrompt('')
    await ask(p, note?.content, mode || 'chat')
  }

  return (
    <>
      {/* Mobile backdrop */}
      <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-30 md:hidden" onClick={onClose} />

      {/* Panel */}
      <div className="
        fixed right-0 top-0 bottom-0 z-40
        md:relative md:z-auto
        w-[88vw] sm:w-96 md:w-80 lg:w-96
        h-full bg-white border-l border-gray-100
        flex flex-col shadow-2xl shadow-gray-200/50 md:shadow-none
      ">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-gray-100 shrink-0 bg-gradient-to-r from-sky-500 to-blue-600">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
              <Sparkles size={13} className="text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-white font-['Poppins']">Notiq AI</p>
              <p className="text-[10px] text-sky-200">Powered by Gemini</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {history.length > 0 && (
              <button
                onClick={clearHistory}
                className="p-1.5 hover:bg-white/20 rounded-lg transition-colors text-sky-200 hover:text-white"
                title="Clear history"
              >
                <Trash2 size={13} />
              </button>
            )}
            <button onClick={onClose} className="p-1.5 hover:bg-white/20 rounded-lg transition-colors text-sky-200 hover:text-white">
              <X size={15} />
            </button>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="px-3 py-2.5 border-b border-gray-100 bg-gray-50/50 shrink-0">
          <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-2 px-1">Quick Actions</p>
          <div className="grid grid-cols-2 gap-1.5">
            {QUICK_ACTIONS.map(action => (
              <button
                key={action.label}
                onClick={() => handleAsk(action.prompt, action.mode)}
                disabled={loading}
                className="flex items-center gap-2 px-3 py-2 bg-white hover:bg-sky-50 border border-gray-100 hover:border-sky-200 rounded-xl text-xs font-medium text-gray-600 hover:text-sky-600 transition-all active:scale-95 disabled:opacity-40 shadow-sm"
              >
                <action.icon size={11} className="shrink-0" />
                {action.label}
              </button>
            ))}
          </div>
        </div>

        {/* History */}
        <div className="flex-1 overflow-y-auto">
          <AIHistory history={history} loading={loading} />
        </div>

        {/* Input */}
        <div className="border-t border-gray-100 p-3 shrink-0 bg-white">
          <div className="flex items-end gap-2 bg-gray-50 border border-gray-200 rounded-2xl p-2.5 focus-within:ring-2 focus-within:ring-sky-500/20 focus-within:border-sky-400 transition-all">
            <textarea
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleAsk() } }}
              placeholder="Ask anything about this note..."
              rows={2}
              className="flex-1 bg-transparent text-xs text-gray-700 placeholder-gray-400 resize-none outline-none leading-relaxed"
            />
            <button
              onClick={() => handleAsk()}
              disabled={!prompt.trim() || loading}
              className="p-2 bg-sky-500 hover:bg-sky-600 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl transition-all active:scale-95 shrink-0 shadow-md shadow-sky-500/20"
            >
              {loading
                ? <div className="w-3 h-3 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                : <Send size={12} />
              }
            </button>
          </div>
          <p className="text-[10px] text-gray-400 mt-2 text-center">↵ Send · ⇧↵ New line</p>
        </div>
      </div>
    </>
  )
}