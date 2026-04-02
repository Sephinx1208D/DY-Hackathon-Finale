import { useState, useEffect, useRef, useCallback } from 'react'
import { Eye, EyeOff, Sparkles, Menu, Bold, Italic, Code, List, Minus, Save } from 'lucide-react'
import ReactMarkdown from 'react-markdown'

// Slash command definitions
const SLASH_COMMANDS = [
  { label: 'Heading 1',  icon: 'H1', action: (ta, set) => insertBlock(ta, set, '# ',    '') },
  { label: 'Heading 2',  icon: 'H2', action: (ta, set) => insertBlock(ta, set, '## ',   '') },
  { label: 'Bold',       icon: 'B',  action: (ta, set) => insertInline(ta, set, '**', '**') },
  { label: 'Italic',     icon: 'I',  action: (ta, set) => insertInline(ta, set, '_',  '_')  },
  { label: 'Todo',       icon: '☐',  action: (ta, set) => insertBlock(ta, set, '- [ ] ', '') },
  { label: 'Bullet',     icon: '•',  action: (ta, set) => insertBlock(ta, set, '- ',    '') },
  { label: 'Divider',    icon: '—',  action: (ta, set) => insertBlock(ta, set, '\n---\n','') },
]

function insertBlock(textarea, setValue, prefix, suffix) {
  const s = textarea.selectionStart
  const val = textarea.value
  // Remove the slash that triggered the menu
  const lineStart = val.lastIndexOf('\n', s - 1) + 1
  const before = val.slice(0, lineStart) + prefix
  const after  = val.slice(s) + suffix
  setValue(before + after)
  setTimeout(() => {
    textarea.focus()
    textarea.setSelectionRange(before.length, before.length)
  }, 0)
}

function insertInline(textarea, setValue, before, after) {
  const s = textarea.selectionStart
  const e = textarea.selectionEnd
  const val = textarea.value
  const selected = val.slice(s, e) || 'text'
  const newVal = val.slice(0, s) + before + selected + after + val.slice(e)
  setValue(newVal)
  setTimeout(() => {
    textarea.focus()
    textarea.setSelectionRange(s + before.length, s + before.length + selected.length)
  }, 0)
}

export default function NoteEditor({ note, onUpdate, onToggleAI, onToggleSidebar, askAI }) {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [preview, setPreview] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [slashMenu, setSlashMenu] = useState({ open: false, x: 0, y: 0 })
  const [slashIndex, setSlashIndex] = useState(0)

  const textareaRef = useRef(null)
  const saveTimer = useRef(null)
  const menuRef = useRef(null)

  // Sync note into state when active note changes
  useEffect(() => {
    if (note) {
      setTitle(note.title || '')
      setContent(note.content || '')
      setSaved(false)
    }
  }, [note?.id])

  // Debounced save
  const scheduleSave = useCallback((newTitle, newContent) => {
    if (!note) return
    clearTimeout(saveTimer.current)
    setSaving(true)
    saveTimer.current = setTimeout(async () => {
      await onUpdate(note.id, { title: newTitle, content: newContent })
      setSaving(false)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    }, 800)
  }, [note, onUpdate])

  const handleTitleChange = (e) => {
    setTitle(e.target.value)
    scheduleSave(e.target.value, content)
  }

  const handleContentChange = (e) => {
    const val = e.target.value
    setContent(val)
    scheduleSave(title, val)

    // Detect slash command trigger
    const cursor = e.target.selectionStart
    const textBefore = val.slice(0, cursor)
    const lastChar = textBefore[textBefore.length - 1]

    if (lastChar === '/') {
      const ta = e.target
      // Position menu near cursor (simple estimate)
      setSlashMenu({ open: true, x: 16, y: 0 })
      setSlashIndex(0)
    } else {
      setSlashMenu(m => ({ ...m, open: false }))
    }
  }

  const handleKeyDown = (e) => {
    if (slashMenu.open) {
      if (e.key === 'ArrowDown') { e.preventDefault(); setSlashIndex(i => (i + 1) % SLASH_COMMANDS.length) }
      if (e.key === 'ArrowUp')   { e.preventDefault(); setSlashIndex(i => (i - 1 + SLASH_COMMANDS.length) % SLASH_COMMANDS.length) }
      if (e.key === 'Enter')     { e.preventDefault(); execSlash(slashIndex) }
      if (e.key === 'Escape')    { setSlashMenu(m => ({ ...m, open: false })) }
    }
  }

  const execSlash = (idx) => {
    setSlashMenu(m => ({ ...m, open: false }))
    const ta = textareaRef.current
    if (!ta) return
    SLASH_COMMANDS[idx].action(ta, (val) => {
      setContent(val)
      scheduleSave(title, val)
    })
  }

  const insertFormat = (before, after) => {
    const ta = textareaRef.current
    if (!ta) return
    insertInline(ta, (val) => {
      setContent(val)
      scheduleSave(title, val)
    }, before, after)
  }

  if (!note) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-white to-sky-50/30 relative">
        <div className="absolute inset-0 -z-10" style={{
          backgroundImage: `linear-gradient(rgba(14,165,233,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(14,165,233,0.03) 1px, transparent 1px)`,
          backgroundSize: '28px 28px'
        }} />
        <div className="text-center">
          <div className="w-14 h-14 bg-sky-50 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-sm border border-sky-100/60">
            <Save size={22} className="text-sky-300" />
          </div>
          <p className="text-gray-400 text-sm font-medium">Select a note or create a new one</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden relative bg-white">
      {/* Subtle mesh bg */}
      <div className="absolute inset-0 -z-10 pointer-events-none" style={{
        backgroundImage: `linear-gradient(rgba(14,165,233,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(14,165,233,0.02) 1px, transparent 1px)`,
        backgroundSize: '28px 28px'
      }} />

      {/* Topbar */}
      <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-gray-100/80 bg-white/80 backdrop-blur-xl shrink-0 shadow-sm shadow-gray-100/30 z-20">
        <div className="flex items-center gap-2">
          <button onClick={onToggleSidebar} className="p-2 hover:bg-gray-100 rounded-xl transition-all active:scale-95 text-gray-400 hover:text-gray-600">
            <Menu size={17} />
          </button>
          {/* Mobile title preview */}
          <span className="sm:hidden text-sm font-semibold text-gray-700 truncate max-w-[140px]">
            {title || 'Untitled'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Save indicator */}
          <span className={`text-[10px] font-bold transition-all duration-300 ${
            saving ? 'text-sky-400' : saved ? 'text-emerald-400' : 'text-transparent'
          }`}>
            {saving ? 'Saving...' : 'Saved'}
          </span>

          {/* Preview toggle */}
          <button
            onClick={() => setPreview(!preview)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 border ${
              preview
                ? 'bg-sky-50 text-sky-600 border-sky-200/60 shadow-sm'
                : 'text-gray-400 border-gray-200/60 hover:bg-gray-50 hover:text-gray-600'
            }`}
          >
            {preview ? <EyeOff size={13}/> : <Eye size={13}/>}
            <span className="hidden sm:inline">{preview ? 'Edit' : 'Preview'}</span>
          </button>

          {/* Ask AI */}
          <button
            onClick={onToggleAI}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-sky-500 to-sky-600 hover:from-sky-400 hover:to-sky-500 text-white shadow-sm shadow-sky-400/20 hover:shadow-md hover:shadow-sky-400/30 transition-all duration-200 active:scale-95"
          >
            <Sparkles size={13}/>
            <span className="hidden sm:inline">Ask AI</span>
          </button>
        </div>
      </div>

      {/* Formatting toolbar */}
      {!preview && (
        <div className="flex items-center gap-1 px-4 sm:px-6 py-2 border-b border-gray-100/60 bg-white/70 backdrop-blur-sm shrink-0 overflow-x-auto">
          {[
            { icon: <Bold size={13}/>,   label: 'Bold',   action: () => insertFormat('**','**') },
            { icon: <Italic size={13}/>, label: 'Italic', action: () => insertFormat('_','_')   },
            { icon: <Code size={13}/>,   label: 'Code',   action: () => insertFormat('`','`')   },
            { icon: <List size={13}/>,   label: 'List',   action: () => insertFormat('\n- ','') },
            { icon: <Minus size={13}/>,  label: 'Rule',   action: () => insertFormat('\n---\n','') },
          ].map(btn => (
            <button
              key={btn.label}
              onClick={btn.action}
              title={btn.label}
              className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100/80 transition-all duration-150 active:scale-90"
            >
              {btn.icon}
            </button>
          ))}
          <div className="ml-auto text-[10px] text-gray-300 font-medium hidden sm:block">
            Type <kbd className="bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded text-[10px] font-mono">/</kbd> for commands
          </div>
        </div>
      )}

      {/* Editor body */}
      <div className="flex-1 overflow-y-auto relative">
        <div className="max-w-3xl mx-auto px-4 sm:px-8 md:px-16 py-8">
          {/* Title */}
          <input
            type="text"
            value={title}
            onChange={handleTitleChange}
            placeholder="Untitled"
            className="w-full text-2xl sm:text-3xl font-bold text-gray-900 font-['Poppins'] placeholder-gray-200 bg-transparent border-none outline-none mb-6 resize-none"
          />

          {preview ? (
            <div className="prose prose-sm prose-gray max-w-none prose-headings:font-['Poppins'] prose-headings:font-bold prose-a:text-sky-500 prose-code:bg-gray-100 prose-code:rounded prose-code:px-1">
              {content ? <ReactMarkdown>{content}</ReactMarkdown> : (
                <p className="text-gray-300 italic">Nothing to preview yet.</p>
              )}
            </div>
          ) : (
            <div className="relative">
              <textarea
                ref={textareaRef}
                value={content}
                onChange={handleContentChange}
                onKeyDown={handleKeyDown}
                placeholder="Start writing... (type / for commands)"
                className="w-full min-h-[60vh] text-sm text-gray-700 leading-7 bg-transparent border-none outline-none resize-none placeholder-gray-200 font-['Inter']"
              />

              {/* Slash command menu */}
              {slashMenu.open && (
                <div
                  ref={menuRef}
                  className="absolute left-0 top-8 bg-white/95 backdrop-blur-xl border border-gray-100 rounded-2xl shadow-xl shadow-gray-200/50 z-30 overflow-hidden w-52"
                  onMouseDown={e => e.preventDefault()}
                >
                  {SLASH_COMMANDS.map((cmd, i) => (
                    <button
                      key={cmd.label}
                      className={`w-full flex items-center gap-3 px-4 py-2.5 text-xs font-medium transition-colors text-left ${
                        i === slashIndex ? 'bg-sky-50 text-sky-600' : 'text-gray-600 hover:bg-gray-50'
                      }`}
                      onMouseDown={() => execSlash(i)}
                    >
                      <span className="w-6 h-6 bg-gray-100 rounded-lg flex items-center justify-center text-[10px] font-black text-gray-500 shrink-0">
                        {cmd.icon}
                      </span>
                      {cmd.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Footer word count */}
      <div className="px-4 sm:px-8 md:px-16 py-2 border-t border-gray-100/60 bg-white/60 backdrop-blur-sm shrink-0 flex items-center gap-4 max-w-3xl mx-auto w-full">
        <span className="text-[10px] text-gray-300 font-medium">
          {content.trim() ? content.trim().split(/\s+/).length : 0} words
        </span>
        <span className="text-[10px] text-gray-300 font-medium">
          {content.length} chars
        </span>
      </div>
    </div>
  )
}