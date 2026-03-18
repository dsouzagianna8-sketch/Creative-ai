import { useState, useEffect, useRef } from 'react';
import {
  Type, Heading1, Heading2, Heading3, List, ListOrdered,
  CheckSquare, Quote, Code, Minus, AlertCircle, ChevronRight
} from 'lucide-react';

const BLOCK_OPTIONS = [
  { type: 'text', label: 'Text', description: 'Plain text block', icon: Type },
  { type: 'h1', label: 'Heading 1', description: 'Large section heading', icon: Heading1 },
  { type: 'h2', label: 'Heading 2', description: 'Medium section heading', icon: Heading2 },
  { type: 'h3', label: 'Heading 3', description: 'Small section heading', icon: Heading3 },
  { type: 'bullet', label: 'Bulleted List', description: 'Unordered list item', icon: List },
  { type: 'numbered', label: 'Numbered List', description: 'Ordered list item', icon: ListOrdered },
  { type: 'todo', label: 'To-do', description: 'Checkbox item', icon: CheckSquare },
  { type: 'quote', label: 'Quote', description: 'Blockquote text', icon: Quote },
  { type: 'code', label: 'Code', description: 'Code snippet', icon: Code },
  { type: 'divider', label: 'Divider', description: 'Horizontal line', icon: Minus },
  { type: 'callout', label: 'Callout', description: 'Highlighted info box', icon: AlertCircle },
  { type: 'toggle', label: 'Toggle', description: 'Collapsible content', icon: ChevronRight },
];

export default function SlashMenu({ position, onSelect, onClose, filter = '' }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const menuRef = useRef(null);
  const itemRefs = useRef([]);

  const filtered = BLOCK_OPTIONS.filter(opt =>
    opt.label.toLowerCase().includes(filter.toLowerCase()) ||
    opt.type.toLowerCase().includes(filter.toLowerCase())
  );

  useEffect(() => {
    setActiveIndex(0);
  }, [filter]);

  useEffect(() => {
    itemRefs.current[activeIndex]?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex(prev => (prev + 1) % filtered.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex(prev => (prev - 1 + filtered.length) % filtered.length);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filtered[activeIndex]) {
          onSelect(filtered[activeIndex].type);
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    }
    document.addEventListener('keydown', handleKeyDown, true);
    return () => document.removeEventListener('keydown', handleKeyDown, true);
  }, [activeIndex, filtered, onSelect, onClose]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        onClose();
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  if (filtered.length === 0) {
    return (
      <div
        ref={menuRef}
        style={{ top: position.top, left: position.left }}
        className="fixed z-50 bg-surface rounded-xl shadow-xl border border-border-light py-2 px-3 w-60 animate-scale-in"
      >
        <p className="text-sm text-text-tertiary py-2">No results</p>
      </div>
    );
  }

  return (
    <div
      ref={menuRef}
      style={{ top: position.top, left: position.left }}
      className="fixed z-50 bg-surface rounded-xl shadow-xl border border-border-light py-1.5 w-64 max-h-[320px] overflow-y-auto animate-scale-in"
    >
      <div className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-text-tertiary">
        Blocks
      </div>
      {filtered.map((option, index) => {
        const Icon = option.icon;
        return (
          <button
            key={option.type}
            ref={el => itemRefs.current[index] = el}
            onClick={() => onSelect(option.type)}
            onMouseEnter={() => setActiveIndex(index)}
            className={`flex items-center gap-3 w-full px-3 py-2 text-left transition-colors rounded-lg mx-0
              ${index === activeIndex ? 'bg-ios-blue/10 text-ios-blue' : 'text-text-primary hover:bg-surface-secondary'}`}
          >
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0
              ${index === activeIndex ? 'bg-ios-blue/15' : 'bg-surface-secondary'}`}>
              <Icon size={16} />
            </div>
            <div>
              <div className="text-sm font-medium">{option.label}</div>
              <div className="text-xs text-text-tertiary">{option.description}</div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
