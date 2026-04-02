import ReactMarkdown from 'react-markdown'
import { Clock, User, Sparkles } from 'lucide-react'

export default function AIResponseCard({ item }) {
  const time = new Date(item.created_at).toLocaleString('en-US', {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
  })

  return (
    <div className="space-y-2 animate-in fade-in slide-in-from-bottom-2 duration-300">
      {/* User prompt bubble */}
      <div className="flex items-start gap-2 justify-end">
        <div className="bg-sky-500 rounded-2xl rounded-tr-sm px-3.5 py-2.5 max-w-[85%] shadow-sm shadow-sky-500/10">
          <p className="text-xs text-white leading-relaxed">{item.prompt}</p>
        </div>
        <div className="w-6 h-6 bg-sky-100 rounded-full flex items-center justify-center shrink-0 mt-0.5">
          <User size={10} className="text-sky-600" />
        </div>
      </div>

      {/* AI response bubble */}
      <div className="flex items-start gap-2">
        <div className="w-6 h-6 bg-gradient-to-br from-sky-500 to-blue-600 rounded-full flex items-center justify-center shrink-0 mt-0.5 shadow-md shadow-sky-500/20">
          <Sparkles size={10} className="text-white" />
        </div>
        <div className="bg-gray-50 border border-gray-100 rounded-2xl rounded-tl-sm px-3.5 py-2.5 max-w-[85%] shadow-sm">
          <ReactMarkdown
            components={{
              p: ({ children }) => <p className="text-xs leading-relaxed mb-2 last:mb-0 text-gray-700">{children}</p>,
              code: ({ children }) => <code className="bg-gray-200 px-1.5 py-0.5 rounded text-[11px] font-mono text-gray-800">{children}</code>,
              pre: ({ children }) => <pre className="bg-gray-900 text-gray-100 p-3 rounded-xl text-[11px] overflow-x-auto my-2">{children}</pre>,
              strong: ({ children }) => <strong className="font-semibold text-gray-900">{children}</strong>,
              ul: ({ children }) => <ul className="list-disc list-inside text-xs space-y-1 my-1.5 text-gray-700">{children}</ul>,
              ol: ({ children }) => <ol className="list-decimal list-inside text-xs space-y-1 my-1.5 text-gray-700">{children}</ol>,
              li: ({ children }) => <li className="text-gray-700 leading-relaxed">{children}</li>,
              h1: ({ children }) => <h1 className="text-sm font-bold text-gray-900 mb-1">{children}</h1>,
              h2: ({ children }) => <h2 className="text-xs font-bold text-gray-900 mb-1">{children}</h2>,
              blockquote: ({ children }) => <blockquote className="border-l-3 border-sky-300 pl-3 text-gray-500 italic my-2">{children}</blockquote>,
            }}
          >
            {item.response}
          </ReactMarkdown>
          <div className="flex items-center gap-1 mt-2 pt-2 border-t border-gray-100">
            <Clock size={9} className="text-gray-300" />
            <span className="text-[10px] text-gray-300">{time}</span>
          </div>
        </div>
      </div>
    </div>
  )
}