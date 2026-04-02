import ReactMarkdown from 'react-markdown'
import { Clock } from 'lucide-react'

export default function AIResponseCard({ item }) {
  const time = new Date(item.created_at).toLocaleString('en-US', {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
  })

  return (
    <div className="bg-gray-50 border border-gray-100 rounded-xl p-3 space-y-2">
      {/* Prompt */}
      <div className="bg-sky-50 border border-sky-100 rounded-lg px-3 py-2">
        <p className="text-xs text-sky-700 font-medium leading-relaxed">{item.prompt}</p>
      </div>

      {/* Response */}
      <div className="prose prose-xs max-w-none text-gray-700">
        <ReactMarkdown
          components={{
            p: ({ children }) => <p className="text-xs leading-relaxed mb-2 last:mb-0 text-gray-700">{children}</p>,
            code: ({ children }) => <code className="bg-gray-200 px-1.5 py-0.5 rounded text-[11px] font-mono text-gray-800">{children}</code>,
            pre: ({ children }) => <pre className="bg-gray-800 text-gray-100 p-3 rounded-lg text-[11px] overflow-x-auto my-2">{children}</pre>,
            strong: ({ children }) => <strong className="font-semibold text-gray-900">{children}</strong>,
            ul: ({ children }) => <ul className="list-disc list-inside text-xs space-y-1 my-2">{children}</ul>,
            ol: ({ children }) => <ol className="list-decimal list-inside text-xs space-y-1 my-2">{children}</ol>,
            li: ({ children }) => <li className="text-gray-700">{children}</li>,
            h1: ({ children }) => <h1 className="text-sm font-bold text-gray-900 mb-1">{children}</h1>,
            h2: ({ children }) => <h2 className="text-xs font-bold text-gray-900 mb-1">{children}</h2>,
          }}
        >
          {item.response}
        </ReactMarkdown>
      </div>

      {/* Timestamp */}
      <div className="flex items-center gap-1 pt-1 border-t border-gray-200">
        <Clock size={9} className="text-gray-400" />
        <span className="text-[10px] text-gray-400">{time}</span>
      </div>
    </div>
  )
}