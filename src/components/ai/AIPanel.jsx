import { useState } from 'react'
import { X, Sparkles, Send } from 'lucide-react'
import AIHistory from './AIHistory'

export default function AIPanel({ note, onClose, aiHook }) {
  const [prompt, setPrompt] = useState('')
  const { history, loading, ask } = aiHook

  const handleAsk = async () => {
    if (!prompt.trim() || loading) return
    const p = prompt
    setPrompt('')
    await ask(p, note?.content)
  }

  return (
    <>
      {/* Mobile backdrop */}
      <div
        className="fixed inset-0 bg-black/20 z-30 md:hidden"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="
        fixed right-0 top-0 bottom-0 z-40
        md:relative md:z-auto
        w-[85vw] sm:w-80 md:w-80 lg:w-96
        h-full border-l border-gray-200 bg-white
        flex flex-col shadow-xl md:shadow-none
        transition-transform duration-200
      ">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-gray-200 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-sky-500 rounded-md flex items-center justify-center">
              <Sparkles size={11} className="text-white" />
            </div>
            <span className="text-sm font-semibold text-gray-900 font-['Poppins']">AI Assistant</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors text-gray-400"
          >
            <X size={15} />
          </button>
        </div>

        {/* History */}
        <div className="flex-1 overflow-y-auto">
          <AIHistory history={history} loading={loading} />
        </div>

        {/* Input */}
        <div className="border-t border-gray-200 p-3 shrink-0">
          <div className="flex items-end gap-2 bg-gray-50 border border-gray-200 rounded-xl p-2 focus-within:ring-2 focus-within:ring-sky-500/20 focus-within:border-sky-400 transition-all">
            <textarea
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  handleAsk()
                }
              }}
              placeholder="Ask about this note..."
              rows={2}
              className="flex-1 bg-transparent text-xs text-gray-700 placeholder-gray-400 resize-none outline-none leading-relaxed"
            />
            <button
              onClick={handleAsk}
              disabled={!prompt.trim() || loading}
              className="p-2 bg-sky-500 hover:bg-sky-600 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-lg transition-all shrink-0"
            >
              {loading ? (
                <div className="w-3 h-3 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              ) : (
                <Send size={12} />
              )}
            </button>
          </div>
          <p className="text-[10px] text-gray-400 mt-2 text-center">
            Enter to send · Shift+Enter for newline
          </p>
        </div>
      </div>
    </>
  )
}