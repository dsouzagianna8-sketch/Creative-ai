import { useState, useCallback } from 'react';
import { Image, Smile, MoreHorizontal, Menu } from 'lucide-react';
import Block from './Block';
import CoverPicker from './CoverPicker';
import FormatToolbar from './FormatToolbar';
import { useEditor } from '../hooks/useEditor';

export default function Editor({
  note, updateNote, covers, icons, onSetCover, onSetIcon, onToggleSidebar
}) {
  const {
    blocks, blockRefs, addBlock, updateBlock, deleteBlock,
    moveBlock, changeBlockType, focusBlock,
    draggedBlockId, setDraggedBlockId, dragOverBlockId, setDragOverBlockId,
  } = useEditor(note, updateNote);

  const [showCoverPicker, setShowCoverPicker] = useState(false);
  const [showIconPicker, setShowIconPicker] = useState(false);

  const handleTitleChange = useCallback((e) => {
    updateNote(note.id, { title: e.target.value });
  }, [note?.id, updateNote]);

  const handleTitleKeyDown = useCallback((e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (blocks.length > 0) {
        focusBlock(blocks[0].id, 'start');
      }
    }
  }, [blocks, focusBlock]);

  if (!note) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-surface text-text-tertiary">
        <button
          onClick={onToggleSidebar}
          className="lg:hidden fixed top-4 left-4 p-2 rounded-xl bg-surface-secondary hover:bg-surface-tertiary transition-colors text-text-secondary z-20"
        >
          <Menu size={20} />
        </button>
        <div className="text-center">
          <div className="text-6xl mb-4 opacity-30">📝</div>
          <h2 className="text-xl font-semibold text-text-secondary mb-2">No Note Selected</h2>
          <p className="text-sm">Select a note from the sidebar or create a new one</p>
        </div>
      </div>
    );
  }

  const formatDate = (ts) => new Date(ts).toLocaleDateString(undefined, {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });

  // Calculate numbered list indices
  const numberedIndices = {};
  let numberedCount = 0;
  blocks.forEach(b => {
    if (b.type === 'numbered') {
      numberedCount++;
      numberedIndices[b.id] = numberedCount;
    } else {
      numberedCount = 0;
    }
  });

  return (
    <div className="flex-1 flex flex-col bg-surface overflow-hidden">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-border-light shrink-0">
        <button
          onClick={onToggleSidebar}
          className="lg:hidden p-2 rounded-xl hover:bg-surface-secondary transition-colors text-text-secondary"
        >
          <Menu size={20} />
        </button>
        <div className="flex items-center gap-1 ml-auto">
          <button
            onClick={() => setShowCoverPicker(!showCoverPicker)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-text-tertiary hover:text-text-secondary
              hover:bg-surface-secondary rounded-lg transition-colors"
          >
            <Image size={14} /> Cover
          </button>
          <button
            onClick={() => setShowIconPicker(!showIconPicker)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-text-tertiary hover:text-text-secondary
              hover:bg-surface-secondary rounded-lg transition-colors"
          >
            <Smile size={14} /> Icon
          </button>
        </div>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-6 lg:px-16 py-8">
          {/* Cover */}
          {note.cover && (
            <div className="relative -mx-6 lg:-mx-16 -mt-8 mb-8">
              <div
                className="h-48 w-full"
                style={{ background: note.cover }}
              />
              <div className="relative" style={{ marginTop: '-20px' }}>
                {showCoverPicker && (
                  <CoverPicker
                    covers={covers}
                    currentCover={note.cover}
                    onSelect={(cover) => onSetCover(note.id, cover)}
                    onClose={() => setShowCoverPicker(false)}
                  />
                )}
              </div>
            </div>
          )}

          {/* Cover picker without cover */}
          {!note.cover && showCoverPicker && (
            <div className="relative mb-4">
              <CoverPicker
                covers={covers}
                currentCover={null}
                onSelect={(cover) => onSetCover(note.id, cover)}
                onClose={() => setShowCoverPicker(false)}
              />
            </div>
          )}

          {/* Icon */}
          <div className="relative mb-2">
            <button
              onClick={() => setShowIconPicker(!showIconPicker)}
              className="text-5xl hover:scale-110 transition-transform cursor-pointer"
            >
              {note.icon}
            </button>
            {showIconPicker && (
              <div className="absolute top-full left-0 mt-2 z-40 bg-surface rounded-2xl shadow-xl border border-border-light p-3 animate-scale-in">
                <div className="grid grid-cols-6 gap-1">
                  {icons.map((icon) => (
                    <button
                      key={icon}
                      onClick={() => { onSetIcon(note.id, icon); setShowIconPicker(false); }}
                      className={`text-2xl p-2 rounded-xl hover:bg-surface-secondary transition-colors
                        ${note.icon === icon ? 'bg-ios-blue/10' : ''}`}
                    >
                      {icon}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Title */}
          <input
            type="text"
            value={note.title}
            onChange={handleTitleChange}
            onKeyDown={handleTitleKeyDown}
            placeholder="Untitled"
            className="w-full text-4xl font-bold text-text-primary placeholder:text-text-tertiary/40
              bg-transparent border-0 outline-none mb-1 tracking-tight"
          />

          {/* Date */}
          <p className="text-xs text-text-tertiary mb-8">
            {formatDate(note.updatedAt)}
          </p>

          {/* Blocks */}
          <div className="pl-10 space-y-0.5">
            {blocks.map((block, index) => (
              <Block
                key={block.id}
                block={block}
                index={block.type === 'numbered' ? (numberedIndices[block.id] - 1) : index}
                totalBlocks={blocks.length}
                blockRef={(el) => { blockRefs.current[block.id] = el; }}
                onUpdate={updateBlock}
                onAddAfter={addBlock}
                onDelete={deleteBlock}
                onChangeType={changeBlockType}
                onFocusBlock={focusBlock}
                onDragStart={setDraggedBlockId}
                onDragOver={setDragOverBlockId}
                onDragEnd={() => {
                  if (draggedBlockId && dragOverBlockId) {
                    moveBlock(draggedBlockId, dragOverBlockId);
                  }
                  setDraggedBlockId(null);
                  setDragOverBlockId(null);
                }}
                isDragOver={dragOverBlockId === block.id && draggedBlockId !== block.id}
              />
            ))}
          </div>

          {/* Click to add block at end */}
          <div
            className="min-h-[200px] cursor-text pl-10"
            onClick={() => {
              const lastBlock = blocks[blocks.length - 1];
              if (lastBlock && lastBlock.content === '') {
                focusBlock(lastBlock.id);
              } else {
                const newId = addBlock(blocks[blocks.length - 1]?.id || null);
                if (newId) focusBlock(newId);
              }
            }}
          />
        </div>
      </div>

      {/* Format toolbar */}
      <FormatToolbar />
    </div>
  );
}
