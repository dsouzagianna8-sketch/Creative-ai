import { useState, useEffect, useRef } from 'react';
import { Bold, Italic, Underline, Strikethrough, Code, Link } from 'lucide-react';

export default function FormatToolbar() {
  const [position, setPosition] = useState(null);
  const [formats, setFormats] = useState({});
  const toolbarRef = useRef(null);

  useEffect(() => {
    function handleSelection() {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
        setPosition(null);
        return;
      }

      const range = sel.getRangeAt(0);
      const container = range.commonAncestorContainer;
      const editableParent = container.nodeType === 3
        ? container.parentElement?.closest('[contenteditable]')
        : container.closest?.('[contenteditable]');

      if (!editableParent) {
        setPosition(null);
        return;
      }

      const rect = range.getBoundingClientRect();
      if (rect.width === 0) {
        setPosition(null);
        return;
      }

      setPosition({
        top: rect.top - 50,
        left: rect.left + rect.width / 2,
      });

      setFormats({
        bold: document.queryCommandState('bold'),
        italic: document.queryCommandState('italic'),
        underline: document.queryCommandState('underline'),
        strikeThrough: document.queryCommandState('strikeThrough'),
      });
    }

    document.addEventListener('selectionchange', handleSelection);
    return () => document.removeEventListener('selectionchange', handleSelection);
  }, []);

  const applyFormat = (command, value = null) => {
    document.execCommand(command, false, value);
    setFormats(prev => ({ ...prev, [command]: !prev[command] }));
  };

  const applyLink = () => {
    const url = prompt('Enter URL:');
    if (url) {
      document.execCommand('createLink', false, url);
    }
  };

  const applyCode = () => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    const selectedText = range.toString();
    if (!selectedText) return;

    const parentCode = range.commonAncestorContainer.parentElement?.closest('code');
    if (parentCode) {
      const text = document.createTextNode(parentCode.textContent);
      parentCode.parentNode.replaceChild(text, parentCode);
    } else {
      const code = document.createElement('code');
      code.className = 'bg-surface-tertiary px-1.5 py-0.5 rounded text-sm font-mono text-ios-pink';
      range.surroundContents(code);
    }
  };

  if (!position) return null;

  const buttons = [
    { icon: Bold, command: 'bold', active: formats.bold },
    { icon: Italic, command: 'italic', active: formats.italic },
    { icon: Underline, command: 'underline', active: formats.underline },
    { icon: Strikethrough, command: 'strikeThrough', active: formats.strikeThrough },
    { icon: Code, command: 'code', active: false, onClick: applyCode },
    { icon: Link, command: 'link', active: false, onClick: applyLink },
  ];

  return (
    <div
      ref={toolbarRef}
      className="format-toolbar fixed z-50 flex items-center gap-0.5 px-1.5 py-1 bg-gray-900 dark:bg-gray-100 rounded-xl shadow-xl"
      style={{
        top: Math.max(8, position.top),
        left: position.left,
        transform: 'translateX(-50%)',
      }}
    >
      {buttons.map(({ icon: Icon, command, active, onClick }) => (
        <button
          key={command}
          onMouseDown={(e) => {
            e.preventDefault();
            onClick ? onClick() : applyFormat(command);
          }}
          className={`p-1.5 rounded-lg transition-colors
            ${active
              ? 'bg-white/20 dark:bg-black/20 text-white dark:text-black'
              : 'text-gray-300 dark:text-gray-600 hover:text-white dark:hover:text-black hover:bg-white/10 dark:hover:bg-black/10'
            }`}
        >
          <Icon size={15} />
        </button>
      ))}
    </div>
  );
}
