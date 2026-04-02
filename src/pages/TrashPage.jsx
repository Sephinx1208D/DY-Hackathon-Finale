import { FileText, RotateCcw, Trash2, ArchiveX, Menu } from 'lucide-react'

export default function TrashPage({ notes, onRestore, onPermanentDelete, onToggleSidebar }) {
  const deletedNotes = notes.filter(n => n.is_deleted)

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden relative">
      {/* Mesh background */}
      <div className="absolute inset-0 -z-10" style={{
        backgroundColor: '#fafafa',
        backgroundImage: `
          radial-gradient(ellipse at 0% 0%, rgba(239,68,68,0.04) 0%, transparent 50%),
          linear-gradient(rgba(0,0,0,0.02) 1px, transparent 1px),
          linear-gradient(90deg, rgba(0,0,0,0.02) 1px, transparent 1px)
        `,
        backgroundSize: '100% 100%, 28px 28px, 28px 28px'
      }} />

      {/* Header */}
      <div className="px-4 sm:px-6 py-4 border-b border-gray-100/80 flex items-center gap-3 shrink-0 bg-white/70 backdrop-blur-xl shadow-sm relative z-10">
        <button onClick={onToggleSidebar} className="p-2 hover:bg-gray-100 rounded-xl transition-all md:hidden text-gray-400 active:scale-95">
          <Menu size={17} />
        </button>
        <div className="flex-1 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900 font-['Poppins'] tracking-tight">Trash</h2>
            <p className="text-[11px] text-gray-400 mt-0.5">
              {deletedNotes.length === 0 ? 'No deleted pages' : `${deletedNotes.length} deleted page${deletedNotes.length > 1 ? 's' : ''}`}
            </p>
          </div>
          {deletedNotes.length > 0 && (
            <span className="text-[10px] font-bold text-red-400 bg-red-50/80 backdrop-blur-sm border border-red-100/80 px-3 py-1.5 rounded-xl">
              Stored 30 days
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-10 relative z-10">
        {deletedNotes.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center">
            <div className="w-16 h-16 bg-white/80 backdrop-blur-sm rounded-3xl flex items-center justify-center mb-4 border border-gray-100/80 shadow-sm">
              <ArchiveX size={26} className="text-gray-200" />
            </div>
            <p className="text-sm font-semibold text-gray-400 mb-1">Trash is empty</p>
            <p className="text-xs text-gray-300">Deleted pages will appear here</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {deletedNotes.map(note => (
              <div key={note.id} className="p-5 bg-white/70 backdrop-blur-sm border border-gray-100/80 rounded-3xl group hover:border-gray-200/60 hover:shadow-lg hover:shadow-gray-100/50 transition-all duration-300 hover:-translate-y-0.5">
                <div className="flex items-start justify-between mb-4">
                  <div className="p-2 bg-gray-50/80 rounded-xl shadow-sm border border-gray-100/60">
                    <FileText size={15} className="text-gray-300" />
                  </div>
                  <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-all duration-200 translate-y-1 group-hover:translate-y-0">
                    <button
                      onClick={() => onRestore(note.id)}
                      className="p-2 bg-white/90 backdrop-blur-sm hover:bg-emerald-500 hover:text-white text-gray-400 rounded-xl transition-all duration-200 border border-gray-100/80 hover:border-emerald-500 shadow-sm hover:shadow-md hover:shadow-emerald-300/30 active:scale-90"
                      title="Restore page"
                    >
                      <RotateCcw size={13} />
                    </button>
                    <button
                      onClick={() => onPermanentDelete(note.id)}
                      className="p-2 bg-white/90 backdrop-blur-sm hover:bg-red-500 hover:text-white text-gray-400 rounded-xl transition-all duration-200 border border-gray-100/80 hover:border-red-500 shadow-sm hover:shadow-md hover:shadow-red-300/30 active:scale-90"
                      title="Delete forever"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
                <h4 className="font-bold text-gray-600 truncate text-sm mb-1">{note.title || 'Untitled'}</h4>
                <p className="text-[10px] text-gray-400 leading-relaxed line-clamp-2">
                  {note.content ? note.content.replace(/[#*`_>-]/g, '').slice(0, 80) + '...' : 'No content'}
                </p>
                <div className="mt-3 pt-3 border-t border-gray-100/80">
                  <p className="text-[10px] text-gray-300 font-medium">Deleted · hover to restore or delete</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}