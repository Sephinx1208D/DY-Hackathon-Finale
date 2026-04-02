import { Bold, Italic, Code, List, Minus } from 'lucide-react'

const tools = [
  { icon: Bold, label: 'Bold', before: '**', after: '**' },
  { icon: Italic, label: 'Italic', before: '_', after: '_' },
  { icon: Code, label: 'Code', before: '`', after: '`' },
  { icon: List, label: 'List', before: '- ', after: '' },
  { icon: Minus, label: 'Divider', before: '\n---\n', after: '' },
]

export default function EditorToolbar({ onInsert }) {
  return (
    <div className="flex items-center gap-0.5 mb-4 pb-3 border-b border-gray-100">
      {tools.map(({ icon: Icon, label, before, after }) => (
        <button
          key={label}
          onClick={() => onInsert(before, after)}
          title={label}
          className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-md transition-all text-xs"
        >
          <Icon size={13} />
        </button>
      ))}
    </div>
  )
}