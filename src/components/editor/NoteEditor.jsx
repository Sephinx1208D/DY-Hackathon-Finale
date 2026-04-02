import { useEffect, useState, useRef, useCallback } from 'react'
import { Menu, Sparkles, Save, Hash, Wand2, Type } from 'lucide-react'
import EditorToolbar from './EditorToolbar'

function debounce(fn, delay) {
  let timer
  return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), delay) }
}

export default function NoteEditor({ note, onUpdate, onToggleAI, onToggleSidebar, askAI }) {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [saving, setSaving] = useState(false)
  const [showSlashMenu, setShowSlashMenu] = useState(false)
  const textareaRef = useRef(null)

  useEffect(() => {
    setTitle(note?.title || '')
    setContent(note?.content || '')
  }, [note?.id])

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0

  const save = useCallback(
    debounce(async (id, updates) => {
      setSaving(true)
      await onUpdate(id, updates)
      setSaving(false)
    }, 800),
    [onUpdate]
  )

  const handleContentChange = (e) => {
    const val = e.target.value
    setContent(val)
    if (val.endsWith('/')) setShowSlashMenu(true)
    else if (showSlashMenu) setShowSlashMenu(false)
    if (note) save(note.id, { title, content: val })
  }

  const runCommand = async (command) => {
    setShowSlashMenu(false)
    if (command === 'summarize') {
      const res = await askAI("Summarize this note", content, "summarize")
      const newContent = content + "\n\n### Summary\n" + res
      setContent(newContent)
      onUpdate(note.id, { content: newContent })
    }
  }

  const insertFormat = (before, after = '') => {
    const el = textareaRef.current
    const start = el.selectionStart
    const end = el.selectionEnd
    const newContent = content.slice(0, start) + before + content.slice(start, end) + after + content.slice(end)
    setContent(newContent)
    onUpdate(note.id, { content: newContent })
  }

  if (!note) return (
    <div className="flex-1 flex flex-col items-center justify-center bg-white animate-in fade-in duration-500">
      <div className="w-16 h-16 bg-gray-50 rounded-3xl flex items-center justify-center mb-6 border border-gray-100">
        <Sparkles size={28} className="text-gray-300" />
      </div>
      <h2 className="text-xl font-semibold text-gray-800 mb-2 font-['Poppins']">Ready to write?</h2>
      <p className="text-sm text-gray-400">Select a page or create a new one to begin.</p>
    </div>
  )

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-white relative">
      <div className="flex items-center justify-between px-6 py-3 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <button onClick={onToggleSidebar} className="p-2 hover:bg-gray-100 rounded-lg md:hidden"><Menu size={18} /></button>
          <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 bg-gray-50 px-2 py-0.5 rounded">Markdown Mode</span>
        </div>
        <div className="flex items-center gap-3">
          {saving && <span className="text-[11px] text-gray-400 animate-pulse">Saving...</span>}
          <button onClick={onToggleAI} className="flex items-center gap-2 text-xs font-semibold text-sky-600 bg-sky-50 hover:bg-sky-100 px-4 py-2 rounded-xl transition-all border border-sky-100 shadow-sm active:scale-95">
            <Sparkles size={14} /> AI Tools
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 md:px-20 lg:px-40 py-10">
        <input
          value={title}
          onChange={(e) => { setTitle(e.target.value); save(note.id, { title: e.target.value, content }) }}
          placeholder="Untitled Page"
          className="w-full text-4xl font-bold text-gray-900 font-['Poppins'] border-none outline-none placeholder-gray-100 mb-6"
        />
        <EditorToolbar onInsert={insertFormat} />
        
        <div className="relative">
          <textarea
            ref={textareaRef}
            value={content}
            onChange={handleContentChange}
            placeholder="Type '/' for commands..."
            className="w-full min-h-[70vh] text-base text-gray-700 border-none outline-none bg-transparent resize-none leading-relaxed font-['Inter']"
          />

          {showSlashMenu && (
            <div className="absolute top-10 left-0 w-64 bg-white border border-gray-200 rounded-xl shadow-2xl z-50 p-2 animate-in zoom-in-95 duration-100">
              <p className="text-[10px] font-bold text-gray-400 px-3 py-2 uppercase">AI Commands</p>
              <button onClick={() => runCommand('summarize')} className="w-full flex items-center gap-3 px-3 py-2 hover:bg-sky-50 text-gray-700 rounded-lg text-sm transition-colors">
                <Wand2 size={14} className="text-sky-500" /> Summarize Note
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="px-6 py-2 border-t border-gray-50 flex justify-between items-center bg-white">
        <span className="text-[10px] text-gray-400 font-medium">{wordCount} words</span>
        <div className="flex gap-4">
           <span className="text-[10px] text-gray-300">UTF-8</span>
        </div>
      </div>
    </div>
  )
}