import { useState, useCallback, useRef, useEffect } from 'react';
import { GripVertical, Plus, ChevronRight, ChevronDown, Check } from 'lucide-react';
import SlashMenu from './SlashMenu';

export default function Block({
  block, blockRef, onUpdate, onAddAfter, onDelete,
  onChangeType, onFocusBlock, onDragStart, onDragOver, onDragEnd,
  isDragOver, index, totalBlocks
}) {
  const [showSlashMenu, setShowSlashMenu] = useState(false);
  const [slashFilter, setSlashFilter] = useState('');
  const [slashPosition, setSlashPosition] = useState({ top: 0, left: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(block.collapsed || false);
  const wrapperRef = useRef(null);

  const handleInput = useCallback((e) => {
    const content = e.currentTarget.innerHTML;
    onUpdate(block.id, { content });
  }, [block.id, onUpdate]);

  const openSlashMenu = useCallback(() => {
    const el = blockRef;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setSlashPosition({
      top: rect.bottom + 4,
      left: rect.left,
    });
    setSlashFilter('');
    setShowSlashMenu(true);
  }, [blockRef]);

  const handleKeyDown = useCallback((e) => {
    if (showSlashMenu) return;

    if (e.key === 'Enter' && !e.shiftKey) {
      if (block.type === 'code') return;
      e.preventDefault();

      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0) {
        const range = sel.getRangeAt(0);
        range.deleteContents();

        const afterRange = range.cloneRange();
        afterRange.selectNodeContents(e.currentTarget);
        afterRange.setStart(range.endContainer, range.endOffset);
        const afterContent = afterRange.cloneContents();

        const tempDiv = document.createElement('div');
        tempDiv.appendChild(afterContent);
        const afterHtml = tempDiv.innerHTML;

        afterRange.deleteContents();
        onUpdate(block.id, { content: e.currentTarget.innerHTML });

        const newType = ['bullet', 'numbered', 'todo'].includes(block.type) ? block.type : 'text';
        const newId = onAddAfter(block.id, newType, afterHtml);
        if (newId) onFocusBlock(newId, 'start');
      } else {
        const newId = onAddAfter(block.id);
        if (newId) onFocusBlock(newId, 'start');
      }
    }

    if (e.key === 'Backspace') {
      const el = e.currentTarget;
      const sel = window.getSelection();
      if (sel && sel.isCollapsed && sel.anchorOffset === 0) {
        const isAtStart = !sel.anchorNode.previousSibling ||
          (sel.anchorNode === el || sel.anchorNode === el.firstChild);
        if (isAtStart && (el.textContent === '' || block.type !== 'text')) {
          if (block.type !== 'text') {
            e.preventDefault();
            onChangeType(block.id, 'text');
            return;
          }
          if (el.textContent === '' && totalBlocks > 1) {
            e.preventDefault();
            const focusId = onDelete(block.id);
            if (focusId) onFocusBlock(focusId, 'end');
          }
        }
      }
    }

    if (e.key === 'ArrowUp') {
      const sel = window.getSelection();
      if (sel && sel.isCollapsed) {
        const el = e.currentTarget;
        const range = sel.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        const elRect = el.getBoundingClientRect();
        if (Math.abs(rect.top - elRect.top) < 5) {
          e.preventDefault();
          // focus prev
        }
      }
    }

    if (e.key === '/' && e.currentTarget.textContent === '') {
      setTimeout(() => openSlashMenu(), 0);
    }
  }, [block, showSlashMenu, onUpdate, onAddAfter, onDelete, onChangeType, onFocusBlock, openSlashMenu, totalBlocks]);

  const handleSlashInput = useCallback((e) => {
    if (showSlashMenu) {
      const text = e.currentTarget.textContent;
      const slashIdx = text.lastIndexOf('/');
      if (slashIdx >= 0) {
        setSlashFilter(text.slice(slashIdx + 1));
      } else {
        setShowSlashMenu(false);
      }
    }
  }, [showSlashMenu]);

  const handleSlashSelect = useCallback((type) => {
    setShowSlashMenu(false);
    if (blockRef) {
      blockRef.textContent = '';
      blockRef.innerHTML = '';
    }
    if (type === 'divider') {
      onChangeType(block.id, 'divider');
      onUpdate(block.id, { content: '' });
    } else {
      onChangeType(block.id, type);
    }
    setTimeout(() => {
      if (blockRef) blockRef.focus();
    }, 10);
  }, [block.id, blockRef, onChangeType, onUpdate]);

  const handleToggleCheck = useCallback(() => {
    onUpdate(block.id, { checked: !block.checked });
  }, [block.id, block.checked, onUpdate]);

  const handleToggleCollapse = useCallback(() => {
    setIsCollapsed(prev => !prev);
    onUpdate(block.id, { collapsed: !isCollapsed });
  }, [block.id, isCollapsed, onUpdate]);

  // Divider block
  if (block.type === 'divider') {
    return (
      <div
        ref={wrapperRef}
        className={`block-wrapper group relative flex items-center gap-2 py-2 ${isDragOver ? 'block-drag-over' : ''}`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="block-handle flex items-center gap-0.5 shrink-0 -ml-10">
          <button
            onClick={() => onAddAfter(block.id)}
            className="p-0.5 rounded hover:bg-surface-tertiary text-text-tertiary transition-colors"
          >
            <Plus size={14} />
          </button>
          <div
            draggable
            onDragStart={(e) => { e.dataTransfer.effectAllowed = 'move'; onDragStart(block.id); }}
            onDragEnd={onDragEnd}
            className="p-0.5 rounded cursor-grab hover:bg-surface-tertiary text-text-tertiary transition-colors"
          >
            <GripVertical size={14} />
          </div>
        </div>
        <hr className="flex-1 border-border-light" />
      </div>
    );
  }

  const blockStyles = {
    text: 'text-base leading-relaxed',
    h1: 'text-3xl font-bold leading-tight',
    h2: 'text-2xl font-semibold leading-tight',
    h3: 'text-xl font-semibold leading-snug',
    bullet: 'text-base leading-relaxed',
    numbered: 'text-base leading-relaxed',
    todo: 'text-base leading-relaxed',
    quote: 'text-base leading-relaxed italic text-text-secondary border-l-[3px] border-ios-gray3 pl-4',
    code: 'font-mono text-sm leading-relaxed bg-surface-secondary p-3 rounded-xl whitespace-pre-wrap',
    callout: 'text-base leading-relaxed bg-ios-blue/5 border border-ios-blue/15 rounded-xl p-3',
    toggle: 'text-base leading-relaxed',
  };

  const placeholder = {
    text: "Type '/' for commands...",
    h1: 'Heading 1',
    h2: 'Heading 2',
    h3: 'Heading 3',
    bullet: 'List item',
    numbered: 'List item',
    todo: 'To-do',
    quote: 'Quote',
    code: 'Code',
    callout: 'Callout',
    toggle: 'Toggle heading',
  };

  return (
    <div
      ref={wrapperRef}
      className={`block-wrapper group relative flex items-start gap-2 py-0.5 ${isDragOver ? 'block-drag-over' : ''}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onDragOver={(e) => { e.preventDefault(); onDragOver(block.id); }}
    >
      {/* Handle + Add */}
      <div className="block-handle flex items-center gap-0.5 shrink-0 -ml-10 mt-1">
        <button
          onClick={() => {
            const newId = onAddAfter(block.id);
            if (newId) onFocusBlock(newId);
          }}
          className="p-0.5 rounded hover:bg-surface-tertiary text-text-tertiary transition-colors"
        >
          <Plus size={14} />
        </button>
        <div
          draggable
          onDragStart={(e) => { e.dataTransfer.effectAllowed = 'move'; onDragStart(block.id); }}
          onDragEnd={onDragEnd}
          className="p-0.5 rounded cursor-grab active:cursor-grabbing hover:bg-surface-tertiary text-text-tertiary transition-colors"
        >
          <GripVertical size={14} />
        </div>
      </div>

      {/* Block prefix icons */}
      {block.type === 'bullet' && (
        <span className="mt-2 w-1.5 h-1.5 rounded-full bg-text-primary shrink-0" />
      )}
      {block.type === 'numbered' && (
        <span className="mt-0.5 text-text-tertiary text-sm font-medium w-5 text-right shrink-0">
          {index + 1}.
        </span>
      )}
      {block.type === 'todo' && (
        <button
          onClick={handleToggleCheck}
          className={`mt-1 w-5 h-5 rounded-md border-2 shrink-0 flex items-center justify-center transition-all
            ${block.checked
              ? 'bg-ios-blue border-ios-blue'
              : 'border-ios-gray3 hover:border-ios-blue'
            }`}
        >
          {block.checked && <Check size={12} className="text-white" strokeWidth={3} />}
        </button>
      )}
      {block.type === 'toggle' && (
        <button
          onClick={handleToggleCollapse}
          className="mt-1 p-0.5 rounded hover:bg-surface-tertiary text-text-secondary transition-all shrink-0"
        >
          {isCollapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
        </button>
      )}
      {block.type === 'callout' && (
        <span className="mt-0.5 text-lg shrink-0">💡</span>
      )}

      {/* Editable content */}
      <div
        ref={(el) => {
          if (typeof blockRef === 'function') blockRef(el);
        }}
        contentEditable
        suppressContentEditableWarning
        data-placeholder={placeholder[block.type] || "Type '/' for commands..."}
        className={`flex-1 outline-none min-h-[1.5em] ${blockStyles[block.type] || blockStyles.text}
          ${block.type === 'todo' && block.checked ? 'line-through text-text-tertiary' : 'text-text-primary'}`}
        onInput={(e) => { handleInput(e); handleSlashInput(e); }}
        onKeyDown={handleKeyDown}
        dangerouslySetInnerHTML={{ __html: block.content }}
      />

      {/* Slash menu */}
      {showSlashMenu && (
        <SlashMenu
          position={slashPosition}
          filter={slashFilter}
          onSelect={handleSlashSelect}
          onClose={() => setShowSlashMenu(false)}
        />
      )}
    </div>
  );
}
