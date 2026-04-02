import { FileText, RotateCcw, Trash2, ArchiveX } from 'lucide-react'

export default function TrashPage({ notes, onRestore, onPermanentDelete, onToggleSidebar }) {
  const deletedNotes = notes.filter(n => n.is_deleted)

  return (
    <div className="flex-1 bg-white flex flex-col h-full overflow-hidden animate-in fade-in">
      <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between shrink-0">
        <h2 className="text-xl font-bold text-gray-900 font-['Poppins']">Trash Archive</h2>
        <span className="text-[10px] font-bold text-red-500 bg-red-50 px-2 py-1 rounded">Stored for 30 days</span>
      </div>

      <div className="flex-1 overflow-y-auto p-6 md:p-10">
        {deletedNotes.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center opacity-40">
            <ArchiveX size={48} className="mb-4 text-gray-300" />
            <p className="text-sm font-medium">Trash is empty.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {deletedNotes.map(note => (
              <div key={note.id} className="p-5 bg-gray-50 border border-gray-200 rounded-3xl group transition-all">
                <div className="flex items-start justify-between mb-3">
                  <div className="p-2 bg-white rounded-xl shadow-sm"><FileText size={18} className="text-gray-400" /></div>
                  <div className="flex gap-2">
                    <button onClick={() => onRestore(note.id)} className="p-2 hover:bg-emerald-500 hover:text-white rounded-xl transition-all text-gray-400" title="Restore">
                      <RotateCcw size={16} />
                    </button>
                    <button onClick={() => onPermanentDelete(note.id)} className="p-2 hover:bg-red-500 hover:text-white rounded-xl transition-all text-gray-400" title="Delete Forever">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                <h4 className="font-bold text-gray-700 truncate">{note.title || 'Untitled'}</h4>
                <p className="text-[10px] text-gray-400 mt-2 italic">Waiting for permanent deletion...</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}