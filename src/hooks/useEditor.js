import { useState, useCallback, useRef } from 'react';
import { generateId } from '../utils/storage';

export function useEditor(note, updateNote) {
  const [draggedBlockId, setDraggedBlockId] = useState(null);
  const [dragOverBlockId, setDragOverBlockId] = useState(null);
  const blockRefs = useRef({});

  const blocks = note?.blocks || [];

  const updateBlocks = useCallback((newBlocks) => {
    if (!note) return;
    updateNote(note.id, { blocks: newBlocks });
  }, [note, updateNote]);

  const addBlock = useCallback((afterId, type = 'text', content = '') => {
    const newBlock = { id: generateId(), type, content };
    const idx = blocks.findIndex(b => b.id === afterId);
    const newBlocks = [...blocks];
    newBlocks.splice(idx + 1, 0, newBlock);
    updateBlocks(newBlocks);
    return newBlock.id;
  }, [blocks, updateBlocks]);

  const updateBlock = useCallback((id, updates) => {
    updateBlocks(blocks.map(b => b.id === id ? { ...b, ...updates } : b));
  }, [blocks, updateBlocks]);

  const deleteBlock = useCallback((id) => {
    if (blocks.length <= 1) {
      updateBlocks([{ id: blocks[0].id, type: 'text', content: '' }]);
      return blocks[0].id;
    }
    const idx = blocks.findIndex(b => b.id === id);
    const focusId = idx > 0 ? blocks[idx - 1].id : blocks[idx + 1]?.id;
    updateBlocks(blocks.filter(b => b.id !== id));
    return focusId;
  }, [blocks, updateBlocks]);

  const moveBlock = useCallback((fromId, toId) => {
    if (fromId === toId) return;
    const fromIdx = blocks.findIndex(b => b.id === fromId);
    const toIdx = blocks.findIndex(b => b.id === toId);
    const newBlocks = [...blocks];
    const [moved] = newBlocks.splice(fromIdx, 1);
    newBlocks.splice(toIdx, 0, moved);
    updateBlocks(newBlocks);
  }, [blocks, updateBlocks]);

  const changeBlockType = useCallback((id, newType) => {
    updateBlocks(blocks.map(b =>
      b.id === id ? { ...b, type: newType, checked: newType === 'todo' ? false : undefined } : b
    ));
  }, [blocks, updateBlocks]);

  const focusBlock = useCallback((id, position = 'end') => {
    setTimeout(() => {
      const el = blockRefs.current[id];
      if (!el) return;
      el.focus();
      if (position === 'end' && el.textContent) {
        const range = document.createRange();
        const sel = window.getSelection();
        range.selectNodeContents(el);
        range.collapse(false);
        sel.removeAllRanges();
        sel.addRange(range);
      } else if (position === 'start') {
        const range = document.createRange();
        const sel = window.getSelection();
        range.selectNodeContents(el);
        range.collapse(true);
        sel.removeAllRanges();
        sel.addRange(range);
      }
    }, 10);
  }, []);

  return {
    blocks,
    blockRefs,
    draggedBlockId,
    setDraggedBlockId,
    dragOverBlockId,
    setDragOverBlockId,
    addBlock,
    updateBlock,
    deleteBlock,
    moveBlock,
    changeBlockType,
    focusBlock,
  };
}
