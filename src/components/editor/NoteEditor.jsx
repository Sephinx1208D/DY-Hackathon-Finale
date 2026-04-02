import { useEffect, useState, useRef, useCallback } from 'react'
import { Menu, Sparkles, Bold, Italic, Type, CheckCircle, Wand2, Eye, Edit3 } from 'lucide-react'
import EditorToolbar from './EditorToolbar'
import ReactMarkdown from 'react-markdown'

function debounce(fn, delay) {
  let timer
  return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), delay) }
}

export default function NoteEditor({ note, onUpdate, onToggleAI, onToggleSidebar, askAI }) {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [saving, setSaving] = useState(false)
  const [showSlashMenu, setShowSlashMenu] = useState(false)
  const [slashIndex, setSlashIndex] = useState(null) // where the '/' was typed
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0 })
  const [isPreview, setIsPreview] = useState(false)
  const textareaRef = useRef(null)
  const menuRef = useRef(null)

  const COMMANDS = [
    { id: 'h1',      label: 'Heading 1',   icon: <Type size={14} />,                          prefix: '# ',    suffix: '' },
    { id: 'h2',      label: 'Heading 2',   icon: <Type size={13} />,                          prefix: '## ',   suffix: '' },
    { id: 'bold',    label: 'Bold Text',   icon: <Bold size={14} />,                          prefix: '**',    suffix: '**' },
    { id: 'italic',  label: 'Italic',      icon: <Italic size={14} />,                        prefix: '_',     suffix: '_' },
    { id: 'todo',    label: 'To-do',       icon: <CheckCircle size={14} />,                   prefix: '- [ ] ', suffix: '' },
    { id: 'bullet',  label: 'Bullet List', icon: <span className="text-xs font-bold">•</span>, prefix: '- ',    suffix: '' },
    { id: 'ai',      label: 'AI Summarize',icon: <Wand2 size={14} className="text-sky-500" />, isAI: true },
  ]

  useEffect(() => {
    setTitle(note?.title || '')
    setContent(note?.content || '')
    setIsPreview(false)
    setShowSlashMenu(false)
  }, [note?.id])

  // Close slash menu on outside click
  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowSlashMenu(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0
  const charCount = content.length

  const save = useCallback(
    debounce(async (id, updates) => {
      setSaving(true)
      await onUpdate(id, updates)
      setSaving(false)
    }, 800),
    [onUpdate]
  )

  // Calculate pixel position of cursor inside textarea
  const getCaretCoordinates = (el, position) => {
    const div = document.createElement('div')
    const style = window.getComputedStyle(el)
    ;[
      'fontFamily','fontSize','fontWeight','lineHeight',
      'paddingTop','paddingLeft','paddingRight','borderWidth','whiteSpace','wordWrap','width'
    ].forEach(p => div.style[p] = style[p])
    div.style.position = 'absolute'
    div.style.visibility = 'hidden'
    div.style.whiteSpace = 'pre-wrap'
    div.style.wordWrap = 'break-word'
    div.textContent = el.value.substring(0, position)
    const span = document.createElement('span')
    span.textContent = el.value.substring(position) || '.'
    div.appendChild(span)
    document.body.appendChild(div)
    const { offsetTop: top, offsetLeft: left } = span
    document.body.removeChild(div)
    return { top, left }
  }

  const handleContentChange = (e) => {
    const val = e.target.value
    const cursor = e.target.selectionStart
    setContent(val)
    if (note) save(note.id, { title, content: val })

    const lastChar = val[cursor - 1]
    if (lastChar === '/') {
      // Record exactly where the slash was
      setSlashIndex(cursor - 1)

      // Calculate menu position near caret
      const el = textareaRef.current
      const coords = getCaretCoordinates(el, cursor - 1)
      const rect = el.getBoundingClientRect()
      setMenuPos({
        top: rect.top + coords.top - el.scrollTop + 24,
        left: Math.min(rect.left + coords.left, window.innerWidth - 280),
      })
      setShowSlashMenu(true)
    } else {
      // If user keeps typing after '/', close menu
      // But if they deleted back past the slash, also close
      if (slashIndex !== null && cursor <= slashIndex) {
        setShowSlashMenu(false)
        setSlashIndex(null)
      }
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setShowSlashMenu(false)
      setSlashIndex(null)
    }
  }

  const runCommand = async (cmd) => {
    setShowSlashMenu(false)
    const el = textareaRef.current

    if (slashIndex === null) return

    if (cmd.isAI) {
      // Remove the slash first
      const newContent = content.slice(0, slashIndex) + content.slice(slashIndex + 1)
      const summary = await askAI('Summarize this note in 3 bullet points', content)
      const withSummary = newContent + '\n\n> **AI Summary:**\n' + summary
      setContent(withSummary)
      onUpdate(note.id, { content: withSummary })
      setSlashIndex(null)
      return
    }

    // Find the full line that contains the slash
    const beforeSlash = content.slice(0, slashIndex)
    const afterSlash = content.slice(slashIndex + 1) // +1 to remove the '/'

    const lineStart = beforeSlash.lastIndexOf('\n') + 1
    // Everything on this line before the slash (the text the user typed before /)
    const textBeforeSlashOnLine = beforeSlash.slice(lineStart)
    // Everything after the slash until end of line
    const newlineAfter = afterSlash.indexOf('\n')
    const textAfterSlashOnLine = newlineAfter === -1
      ? afterSlash
      : afterSlash.slice(0, newlineAfter)
    const restOfContent = newlineAfter === -1
      ? ''
      : afterSlash.slice(newlineAfter)

    // Rebuild: prefix + existing text on line + suffix
    const lineText = textBeforeSlashOnLine + textAfterSlashOnLine
    const formatted = (cmd.prefix || '') + lineText + (cmd.suffix || '')
    const newContent = content.slice(0, lineStart) + formatted + restOfContent

    setContent(newContent)
    onUpdate(note.id, { content: newContent })
    setSlashIndex(null)

    // Place cursor right after the prefix (so user can type into it)
    setTimeout(() => {
      el.focus()
      const newCursor = lineStart + (cmd.prefix?.length || 0) + lineText.length
      el.setSelectionRange(newCursor, newCursor)
    }, 10)
  }

  const insertFormat = (before, after = '') => {
    const el = textareaRef.current
    const start = el.selectionStart
    const end = el.selectionEnd
    const newContent =
      content.slice(0, start) + before + content.slice(start, end) + after + content.slice(end)
    setContent(newContent)
    if (note) onUpdate(note.id, { content: newContent })
    setTimeout(() => {
      el.focus()
      el.setSelectionRange(start + before.length, end + before.length)
    }, 10)
  }

  if (!note) return (
    <div className="flex-1 flex flex-col items-center justify-center bg-white text-center px-6">
      <button onClick={onToggleSidebar} className="mb-8 p-2 hover:bg-gray-100 rounded-lg md:hidden">
        <Menu size={20} className="text-gray-400" />
      </button>
      <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center mb-5">
        <Sparkles size={22} className="text-gray-400" />
      </div>
      <h2 className="text-lg font-semibold text-gray-700 mb-2 font-['Poppins']">Ready to write?</h2>
      <p className="text-sm text-gray-400 max-w-xs">Select a page or create a new one to begin.</p>
    </div>
  )

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-white relative h-full">

      {/* Topbar */}
      <div className="flex items-center justify-between px-3 sm:px-6 py-3 border-b border-gray-100 shrink-0">
        <div className="flex items-center gap-2">
          <button
            onClick={onToggleSidebar}
            className="p-1.5 hover:bg-gray-100 rounded-lg md:hidden text-gray-500"
          >
            <Menu size={17} />
          </button>
          {/* Mobile title */}
          <p className="text-sm font-medium text-gray-600 truncate max-w-[140px] md:hidden font-['Poppins']">
            {note?.title || 'Untitled'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {saving && (
            <span className="text-[11px] text-gray-400 animate-pulse hidden sm:block">Saving...</span>
          )}
          <button
            onClick={() => setIsPreview(!isPreview)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              isPreview
                ? 'bg-sky-500 text-white'
                : 'bg-gray-50 text-gray-500 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            {isPreview ? <Edit3 size={12} /> : <Eye size={12} />}
            <span className="hidden sm:inline">{isPreview ? 'Edit' : 'Preview'}</span>
          </button>
          <button
            onClick={onToggleAI}
            className="flex items-center gap-1.5 text-xs font-semibold text-sky-600 bg-sky-50 hover:bg-sky-100 px-3 py-1.5 rounded-lg transition-all border border-sky-100 active:scale-95"
          >
            <Sparkles size={13} />
            <span className="hidden sm:inline">Ask </span>AI
          </button>
        </div>
      </div>

      {/* Editor */}
      <div className="flex-1 overflow-y-auto px-5 md:px-16 lg:px-32 py-8">
        <input
          value={title}
          onChange={e => { setTitle(e.target.value); if (note) save(note.id, { title: e.target.value, content }) }}
          placeholder="Untitled"
          className="w-full text-2xl md:text-4xl font-bold text-gray-900 font-['Poppins'] border-none outline-none bg-transparent placeholder-gray-200 mb-4"
        />

        {!isPreview && <EditorToolbar onInsert={insertFormat} />}

        <div className="relative mt-2">
          {isPreview ? (
            <div className="prose prose-gray max-w-none text-gray-700 leading-relaxed font-['Inter']">
              <ReactMarkdown
                components={{
                  p: ({ children }) => <p className="text-sm leading-relaxed mb-3 text-gray-700">{children}</p>,
                  h1: ({ children }) => <h1 className="text-2xl font-bold text-gray-900 mb-3 font-['Poppins']">{children}</h1>,
                  h2: ({ children }) => <h2 className="text-xl font-bold text-gray-800 mb-2 font-['Poppins']">{children}</h2>,
                  h3: ({ children }) => <h3 className="text-lg font-semibold text-gray-800 mb-2">{children}</h3>,
                  strong: ({ children }) => <strong className="font-semibold text-gray-900">{children}</strong>,
                  em: ({ children }) => <em className="italic text-gray-600">{children}</em>,
                  code: ({ children }) => <code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs font-mono text-gray-800">{children}</code>,
                  pre: ({ children }) => <pre className="bg-gray-900 text-gray-100 p-4 rounded-xl text-xs overflow-x-auto my-3">{children}</pre>,
                  ul: ({ children }) => <ul className="list-disc list-inside text-sm space-y-1 my-2 text-gray-700">{children}</ul>,
                  ol: ({ children }) => <ol className="list-decimal list-inside text-sm space-y-1 my-2 text-gray-700">{children}</ol>,
                  li: ({ children }) => <li className="text-gray-700">{children}</li>,
                  blockquote: ({ children }) => <blockquote className="border-l-4 border-sky-300 pl-4 my-3 text-gray-500 italic">{children}</blockquote>,
                  input: ({ checked }) => <input type="checkbox" checked={checked} readOnly className="mr-2 accent-sky-500" />,
                }}
              >
                {content || '_No content yet. Switch to Edit mode to start writing._'}
              </ReactMarkdown>
            </div>
          ) : (
            <textarea
              ref={textareaRef}
              value={content}
              onChange={handleContentChange}
              onKeyDown={handleKeyDown}
              placeholder="Type '/' for commands, or just start writing..."
              className="w-full min-h-[65vh] text-sm md:text-base text-gray-700 border-none outline-none bg-transparent resize-none leading-relaxed font-['Inter'] placeholder-gray-300"
            />
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="px-5 py-2 border-t border-gray-100 flex items-center justify-between shrink-0">
        <span className="text-[10px] text-gray-400">{wordCount} words · {charCount} chars</span>
        <span className="text-[10px] text-gray-300 uppercase tracking-wide">
          {isPreview ? 'Preview' : 'Editing'}
        </span>
      </div>

      {/* Slash Command Menu — fixed positioned near cursor */}
      {showSlashMenu && (
        <div
          ref={menuRef}
          className="fixed w-60 bg-white border border-gray-200 rounded-2xl shadow-2xl shadow-gray-200/80 z-50 p-1.5 overflow-hidden"
          style={{ top: menuPos.top, left: menuPos.left }}
        >
          <p className="text-[10px] font-bold text-gray-400 px-3 py-1.5 uppercase tracking-widest">
            Commands
          </p>
          {COMMANDS.map(cmd => (
            <button
              key={cmd.id}
              onMouseDown={e => { e.preventDefault(); runCommand(cmd) }}
              className="w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-50 rounded-xl text-sm text-gray-700 transition-colors group"
            >
              <div className="w-7 h-7 flex items-center justify-center bg-gray-50 group-hover:bg-sky-50 border border-gray-100 group-hover:border-sky-200 rounded-lg transition-all text-gray-400 group-hover:text-sky-500 shrink-0">
                {cmd.icon}
              </div>
              <div className="text-left">
                <p className="text-xs font-medium text-gray-700">{cmd.label}</p>
                {cmd.isAI && <p className="text-[10px] text-sky-400">Powered by Gemini</p>}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}