import { useState } from 'react';
import {
  Search, Plus, Pin, PinOff, Trash2, Copy, MoreHorizontal,
  FileText, ChevronDown, ChevronRight, Moon, Sun
} from 'lucide-react';

function NoteItem({ note, isActive, onSelect, onDelete, onTogglePin, onDuplicate }) {
  const [showMenu, setShowMenu] = useState(false);

  const getPreview = () => {
    const firstBlock = note.blocks.find(b => b.content && b.type !== 'divider');
    if (!firstBlock) return 'Empty note';
    const text = firstBlock.content.replace(/<[^>]*>/g, '');
    return text.length > 60 ? text.slice(0, 60) + '...' : text;
  };

  const formatDate = (ts) => {
    const d = new Date(ts);
    const now = new Date();
    const diff = now - d;
    if (diff < 86400000) {
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    if (diff < 604800000) {
      return d.toLocaleDateString([], { weekday: 'short' });
    }
    return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  return (
    <div
      onClick={() => onSelect(note.id)}
      className={`group relative px-3 py-2.5 mx-2 rounded-xl cursor-pointer transition-all duration-200
        ${isActive
          ? 'bg-ios-blue text-white shadow-md shadow-ios-blue/20'
          : 'hover:bg-surface-tertiary/50 text-text-primary'
        }`}
    >
      <div className="flex items-start gap-2.5">
        <span className="text-lg mt-0.5 shrink-0">{note.icon}</span>
        <div className="flex-1 min-w-0">
          <div className={`font-semibold text-sm truncate ${isActive ? 'text-white' : 'text-text-primary'}`}>
            {note.title || 'Untitled'}
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            <span className={`text-xs ${isActive ? 'text-white/70' : 'text-text-tertiary'}`}>
              {formatDate(note.updatedAt)}
            </span>
            <span className={`text-xs truncate ${isActive ? 'text-white/60' : 'text-text-tertiary'}`}>
              {getPreview()}
            </span>
          </div>
        </div>
        <button
          onClick={(e) => { e.stopPropagation(); setShowMenu(!showMenu); }}
          className={`opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-lg
            ${isActive ? 'hover:bg-white/20' : 'hover:bg-surface-tertiary'}`}
        >
          <MoreHorizontal size={14} />
        </button>
      </div>

      {showMenu && (
        <div
          className="absolute right-2 top-full mt-1 z-50 bg-surface rounded-xl shadow-lg border border-border-light py-1 min-w-[160px] animate-scale-in"
          onMouseLeave={() => setShowMenu(false)}
        >
          <button
            onClick={(e) => { e.stopPropagation(); onTogglePin(note.id); setShowMenu(false); }}
            className="flex items-center gap-2 w-full px-3 py-2 text-sm text-text-primary hover:bg-surface-secondary transition-colors"
          >
            {note.pinned ? <PinOff size={14} /> : <Pin size={14} />}
            {note.pinned ? 'Unpin' : 'Pin to top'}
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDuplicate(note.id); setShowMenu(false); }}
            className="flex items-center gap-2 w-full px-3 py-2 text-sm text-text-primary hover:bg-surface-secondary transition-colors"
          >
            <Copy size={14} /> Duplicate
          </button>
          <div className="h-px bg-border-light my-1" />
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(note.id); setShowMenu(false); }}
            className="flex items-center gap-2 w-full px-3 py-2 text-sm text-ios-red hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
          >
            <Trash2 size={14} /> Delete
          </button>
        </div>
      )}
    </div>
  );
}

function NoteSection({ title, notes, activeNoteId, onSelect, onDelete, onTogglePin, onDuplicate, defaultOpen = true }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  if (notes.length === 0) return null;

  return (
    <div className="mb-2">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-text-tertiary hover:text-text-secondary transition-colors w-full"
      >
        {isOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
        {title}
        <span className="ml-auto text-text-tertiary font-normal">{notes.length}</span>
      </button>
      {isOpen && (
        <div className="space-y-0.5">
          {notes.map(note => (
            <NoteItem
              key={note.id}
              note={note}
              isActive={note.id === activeNoteId}
              onSelect={onSelect}
              onDelete={onDelete}
              onTogglePin={onTogglePin}
              onDuplicate={onDuplicate}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function Sidebar({
  pinnedNotes, unpinnedNotes, activeNoteId, searchQuery,
  onSelectNote, onCreateNote, onDeleteNote, onTogglePin, onDuplicate,
  onSearchChange, darkMode, onToggleDarkMode, isOpen, onToggleSidebar
}) {
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-30 lg:hidden backdrop-blur-sm"
          onClick={onToggleSidebar}
        />
      )}

      <aside className={`
        fixed lg:relative z-40 h-full flex flex-col
        bg-surface-secondary border-r border-border-light
        w-72 transition-transform duration-300 ease-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        lg:w-72
      `}>
        {/* Header */}
        <div className="p-4 pb-2">
          <div className="flex items-center justify-between mb-3">
            <h1 className="text-xl font-bold text-text-primary tracking-tight">Notes</h1>
            <div className="flex items-center gap-1">
              <button
                onClick={onToggleDarkMode}
                className="p-2 rounded-xl hover:bg-surface-tertiary transition-colors text-text-secondary"
                title={darkMode ? 'Light mode' : 'Dark mode'}
              >
                {darkMode ? <Sun size={16} /> : <Moon size={16} />}
              </button>
              <button
                onClick={onCreateNote}
                className="p-2 rounded-xl bg-ios-blue text-white hover:bg-ios-blue-light transition-colors shadow-sm"
                title="New note"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          {/* Search */}
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
            <input
              type="text"
              placeholder="Search notes..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-surface-tertiary/60 border-0 rounded-xl text-sm
                text-text-primary placeholder:text-text-tertiary
                focus:outline-none focus:ring-2 focus:ring-ios-blue/30 transition-all"
            />
          </div>
        </div>

        {/* Notes list */}
        <div className="flex-1 overflow-y-auto py-2">
          {pinnedNotes.length === 0 && unpinnedNotes.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-text-tertiary px-4">
              <FileText size={40} strokeWidth={1} className="mb-3 opacity-40" />
              <p className="text-sm font-medium">No notes yet</p>
              <p className="text-xs mt-1">Create your first note to get started</p>
            </div>
          ) : (
            <>
              <NoteSection
                title="Pinned"
                notes={pinnedNotes}
                activeNoteId={activeNoteId}
                onSelect={(id) => { onSelectNote(id); if (window.innerWidth < 1024) onToggleSidebar(); }}
                onDelete={onDeleteNote}
                onTogglePin={onTogglePin}
                onDuplicate={onDuplicate}
              />
              <NoteSection
                title={pinnedNotes.length > 0 ? 'Other Notes' : 'All Notes'}
                notes={unpinnedNotes}
                activeNoteId={activeNoteId}
                onSelect={(id) => { onSelectNote(id); if (window.innerWidth < 1024) onToggleSidebar(); }}
                onDelete={onDeleteNote}
                onTogglePin={onTogglePin}
                onDuplicate={onDuplicate}
              />
            </>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-border-light">
          <p className="text-xs text-text-tertiary text-center">
            {pinnedNotes.length + unpinnedNotes.length} note{(pinnedNotes.length + unpinnedNotes.length) !== 1 ? 's' : ''}
          </p>
        </div>
      </aside>
    </>
  );
}
