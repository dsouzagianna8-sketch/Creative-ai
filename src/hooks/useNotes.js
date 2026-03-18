import { useState, useCallback, useEffect } from 'react';
import { loadNotes, saveNotes, generateId } from '../utils/storage';

const COVERS = [
  'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
  'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
  'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
  'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
  'linear-gradient(135deg, #fccb90 0%, #d57eeb 100%)',
  'linear-gradient(135deg, #e0c3fc 0%, #8ec5fc 100%)',
  'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
  'linear-gradient(135deg, #667eea 0%, #f5576c 100%)',
];

const ICONS = ['📝', '📋', '💡', '🎯', '📌', '⭐', '🔖', '📎', '🗂️', '✏️', '📓', '🖊️'];

function createEmptyBlock() {
  return { id: generateId(), type: 'text', content: '' };
}

export function useNotes() {
  const [notes, setNotes] = useState(() => loadNotes());
  const [activeNoteId, setActiveNoteId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    saveNotes(notes);
  }, [notes]);

  const activeNote = notes.find(n => n.id === activeNoteId) || null;

  const createNote = useCallback(() => {
    const newNote = {
      id: generateId(),
      title: '',
      icon: '📝',
      cover: null,
      blocks: [createEmptyBlock()],
      pinned: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setNotes(prev => [newNote, ...prev]);
    setActiveNoteId(newNote.id);
    return newNote;
  }, []);

  const updateNote = useCallback((id, updates) => {
    setNotes(prev =>
      prev.map(note =>
        note.id === id
          ? { ...note, ...updates, updatedAt: Date.now() }
          : note
      )
    );
  }, []);

  const deleteNote = useCallback((id) => {
    setNotes(prev => prev.filter(note => note.id !== id));
    if (activeNoteId === id) {
      setActiveNoteId(null);
    }
  }, [activeNoteId]);

  const togglePin = useCallback((id) => {
    setNotes(prev =>
      prev.map(note =>
        note.id === id ? { ...note, pinned: !note.pinned } : note
      )
    );
  }, []);

  const duplicateNote = useCallback((id) => {
    const original = notes.find(n => n.id === id);
    if (!original) return;
    const duplicate = {
      ...JSON.parse(JSON.stringify(original)),
      id: generateId(),
      title: original.title ? `${original.title} (copy)` : 'Untitled (copy)',
      pinned: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    duplicate.blocks = duplicate.blocks.map(b => ({ ...b, id: generateId() }));
    setNotes(prev => [duplicate, ...prev]);
    setActiveNoteId(duplicate.id);
  }, [notes]);

  const setCover = useCallback((id, cover) => {
    updateNote(id, { cover });
  }, [updateNote]);

  const setIcon = useCallback((id, icon) => {
    updateNote(id, { icon });
  }, [updateNote]);

  const filteredNotes = searchQuery
    ? notes.filter(n => {
        const q = searchQuery.toLowerCase();
        const titleMatch = (n.title || '').toLowerCase().includes(q);
        const contentMatch = n.blocks.some(b =>
          (b.content || '').toLowerCase().includes(q)
        );
        return titleMatch || contentMatch;
      })
    : notes;

  const pinnedNotes = filteredNotes.filter(n => n.pinned);
  const unpinnedNotes = filteredNotes.filter(n => !n.pinned);

  return {
    notes,
    activeNote,
    activeNoteId,
    setActiveNoteId,
    searchQuery,
    setSearchQuery,
    pinnedNotes,
    unpinnedNotes,
    createNote,
    updateNote,
    deleteNote,
    togglePin,
    duplicateNote,
    setCover,
    setIcon,
    COVERS,
    ICONS,
  };
}
