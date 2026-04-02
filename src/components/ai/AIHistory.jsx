import AIResponseCard from './AIResponseCard'
import Skeleton from '../ui/Skeleton'
import { Sparkles } from 'lucide-react'

export default function AIHistory({ history, loading }) {
  if (loading && history.length === 0) return (
    <div className="p-4 space-y-3">
      {[1, 2].map(i => <Skeleton key={i} className="h-24 rounded-xl" />)}
    </div>
  )

  if (history.length === 0) return (
    <div className="flex flex-col items-center justify-center h-full px-6 text-center py-16">
      <div className="w-10 h-10 bg-sky-50 rounded-xl flex items-center justify-center mb-3">
        <Sparkles size={16} className="text-sky-400" />
      </div>
      <p className="text-xs font-medium text-gray-600 mb-1">Ask AI anything</p>
      <p className="text-xs text-gray-400 leading-relaxed">Ask questions about your note content and get smart answers.</p>
    </div>
  )

  return (
    <div className="p-3 space-y-3">
      {loading && (
        <Skeleton className="h-20 rounded-xl" />
      )}
      {history.map(item => (
        <AIResponseCard key={item.id} item={item} />
      ))}
    </div>
  )
}