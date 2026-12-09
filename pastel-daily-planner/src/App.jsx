import React, { useState, useEffect, useRef } from 'react';
import {
  Plus,
  Trash2,
  Pencil,
  Check,
  X,
  RotateCcw,
  Sparkles,
  StickyNote,
  CheckCircle2,
  Calendar,
  Clock,
  ArrowUpRight,
  Search,
  Download,
  Upload,
  Lightbulb,
} from 'lucide-react';

const STORAGE_KEYS = {
  todos: 'pastel_planner_todos_v1',
  focus: 'pastel_planner_focus_v1',
  remember: 'pastel_planner_remember_v1',
  notes: 'pastel_planner_notes_v1',
};

const DEFAULT_TODOS = [
  { id: 't-1', text: 'Plan top priorities for today', done: true, createdAt: Date.now() - 3600000 },
  { id: 't-2', text: 'Review project notes & reply to messages', done: false, createdAt: Date.now() - 1800000 },
  { id: 't-3', text: 'Take a 15-minute walk & drink water', done: false, createdAt: Date.now() - 900000 },
];

const DEFAULT_FOCUS = [
  'Finish the main task before evening',
  'Keep distractions away for 1 hour',
  '',
];

const DEFAULT_REMEMBER = 'Small consistent steps beat perfection. Clear finished tasks at night!';

const DEFAULT_NOTES = [
  {
    id: 'n-1',
    title: 'Weekend Project Idea',
    content: 'Organize bookmarks and build a simple reading list for next month.',
    category: 'Idea',
    color: 'peach',
    updatedAt: Date.now() - 7200000,
  },
  {
    id: 'n-2',
    title: 'Take Care of Later',
    content: 'Renew library card and pick up new notebooks when heading out.',
    category: 'Later',
    color: 'mint',
    updatedAt: Date.now() - 3600000,
  },
];

const NOTE_COLORS = {
  peach: {
    bg: 'bg-[#F9B89E]',
    border: 'border-[#F29E7E]',
    tape: '#F4A2A2',
    badge: 'bg-white/65 text-[#7A3E2A]',
    swatch: '#F9B89E',
  },
  mint: {
    bg: 'bg-[#BCE3E0]',
    border: 'border-[#9AD0CC]',
    tape: '#F5B8C6',
    badge: 'bg-white/65 text-[#2E5D59]',
    swatch: '#BCE3E0',
  },
  butter: {
    bg: 'bg-[#FBE6A2]',
    border: 'border-[#EED27B]',
    tape: '#A8CFCB',
    badge: 'bg-white/65 text-[#6E5616]',
    swatch: '#FBE6A2',
  },
  blush: {
    bg: 'bg-[#FCD5D5]',
    border: 'border-[#F3B6B6]',
    tape: '#88A69E',
    badge: 'bg-white/65 text-[#7B3838]',
    swatch: '#FCD5D5',
  },
};

function safeLoad(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function safeSave(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or sandbox restrictions
  }
}

function DaisySVG({ color = '#F49D8C', center = '#F7D070', className = 'w-12 h-12' }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((angle) => (
        <ellipse
          key={angle}
          cx="50"
          cy="22"
          rx="6.5"
          ry="19"
          fill={color}
          transform={`rotate(${angle} 50 50)`}
        />
      ))}
      <circle cx="50" cy="50" r="10" fill={center} />
    </svg>
  );
}

function SquiggleSVG({ className = 'w-44 h-5' }) {
  return (
    <svg viewBox="0 0 220 26" fill="none" className={className} aria-hidden="true">
      <path
        d="M6 16C18 4 30 4 42 15C54 26 66 24 78 13C90 2 102 4 114 15C126 25 138 23 150 12C162 2 174 5 186 15C196 23 206 20 214 11"
        stroke="#6D8C86"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function WashiTape({ color = '#F3A1A1' }) {
  return (
    <div
      className="h-6 w-28 mx-auto -mt-5 mb-2 rounded-sm opacity-90 shadow-sm relative overflow-hidden"
      style={{
        backgroundColor: color,
        backgroundImage:
          'repeating-linear-gradient(90deg, rgba(255,255,255,0.45) 0 10px, transparent 10px 20px), repeating-linear-gradient(0deg, rgba(255,255,255,0.35) 0 8px, transparent 8px 16px)',
        transform: 'rotate(-1.5deg)',
      }}
      aria-hidden="true"
    />
  );
}

function HeartDoodle({ className = 'w-6 h-6' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path
        d="M16 27s-9.5-5.8-12-12C2 10 5.5 5 10.5 5c2.7 0 4.6 1.6 5.5 3.2C16.9 6.6 18.8 5 21.5 5 26.5 5 30 10 28 15c-2.5 6.2-12 12-12 12z"
        fill="#FAD0D5"
      />
    </svg>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState('todos');
  const [now, setNow] = useState(() => new Date());

  // To-Do state
  const [todos, setTodos] = useState(() => safeLoad(STORAGE_KEYS.todos, DEFAULT_TODOS));
  const [newTodo, setNewTodo] = useState('');
  const [todoFilter, setTodoFilter] = useState('all');
  const [editingTodoId, setEditingTodoId] = useState(null);
  const [editingTodoText, setEditingTodoText] = useState('');

  // Focus & Remember cards (Image 1 right-column widgets)
  const [focusItems, setFocusItems] = useState(() => safeLoad(STORAGE_KEYS.focus, DEFAULT_FOCUS));
  const [rememberText, setRememberText] = useState(() =>
    safeLoad(STORAGE_KEYS.remember, DEFAULT_REMEMBER)
  );

  // Notes & Later state
  const [notes, setNotes] = useState(() => safeLoad(STORAGE_KEYS.notes, DEFAULT_NOTES));
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [noteCategory, setNoteCategory] = useState('Idea');
  const [noteColor, setNoteColor] = useState('peach');
  const [noteFilter, setNoteFilter] = useState('All');
  const [noteSearch, setNoteSearch] = useState('');
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [editNoteDraft, setEditNoteDraft] = useState({
    title: '',
    content: '',
    category: 'Idea',
    color: 'peach',
  });

  // UI feedback
  const [confirmClearModal, setConfirmClearModal] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const fileInputRef = useRef(null);

  // Live clock
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Persist to localStorage
  useEffect(() => {
    safeSave(STORAGE_KEYS.todos, todos);
  }, [todos]);

  useEffect(() => {
    safeSave(STORAGE_KEYS.focus, focusItems);
  }, [focusItems]);

  useEffect(() => {
    safeSave(STORAGE_KEYS.remember, rememberText);
  }, [rememberText]);

  useEffect(() => {
    safeSave(STORAGE_KEYS.notes, notes);
  }, [notes]);

  const showToast = (message) => {
    setToast(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2600);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Date & time formatting
  const formattedDate = now.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const formattedTime = now.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  // To-Do handlers
  const handleAddTodo = (e) => {
    e.preventDefault();
    const trimmed = newTodo.trim();
    if (!trimmed) return;
    setTodos((prev) => [
      { id: `t-${Date.now()}`, text: trimmed, done: false, createdAt: Date.now() },
      ...prev,
    ]);
    setNewTodo('');
  };

  const handleToggleTodo = (id) => {
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const handleDeleteTodo = (id) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
    if (editingTodoId === id) {
      setEditingTodoId(null);
      setEditingTodoText('');
    }
  };

  const startEditTodo = (todo) => {
    setEditingTodoId(todo.id);
    setEditingTodoText(todo.text);
  };

  const saveEditTodo = (id) => {
    const trimmed = editingTodoText.trim();
    if (!trimmed) {
      handleDeleteTodo(id);
      return;
    }
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, text: trimmed } : t)));
    setEditingTodoId(null);
    setEditingTodoText('');
  };

  const cancelEditTodo = () => {
    setEditingTodoId(null);
    setEditingTodoText('');
  };

  const handleClearCompleted = () => {
    const doneCount = todos.filter((t) => t.done).length;
    if (doneCount === 0) return;
    setTodos((prev) => prev.filter((t) => !t.done));
    showToast(`Cleared ${doneCount} completed ${doneCount === 1 ? 'task' : 'tasks'}`);
  };

  const handleConfirmClearDay = () => {
    setTodos([]);
    setFocusItems(['', '', '']);
    setConfirmClearModal(false);
    showToast('Fresh slate! Cleared today’s list & focus.');
  };

  const handleFocusChange = (idx, value) => {
    setFocusItems((prev) => prev.map((item, i) => (i === idx ? value : item)));
  };

  // Notes handlers
  const handleAddNote = (e) => {
    e.preventDefault();
    const trimmedContent = noteContent.trim();
    const trimmedTitle = noteTitle.trim();
    if (!trimmedContent && !trimmedTitle) return;
    const newItem = {
      id: `n-${Date.now()}`,
      title: trimmedTitle || (noteCategory === 'Idea' ? 'Quick Idea' : 'For Later'),
      content: trimmedContent,
      category: noteCategory,
      color: noteColor,
      updatedAt: Date.now(),
    };
    setNotes((prev) => [newItem, ...prev]);
    setNoteTitle('');
    setNoteContent('');
    showToast('Saved to your notes!');
  };

  const handleDeleteNote = (id) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    if (editingNoteId === id) setEditingNoteId(null);
    showToast('Note removed');
  };

  const startEditNote = (note) => {
    setEditingNoteId(note.id);
    setEditNoteDraft({
      title: note.title,
      content: note.content,
      category: note.category,
      color: note.color,
    });
  };

  const saveEditNote = (id) => {
    if (!editNoteDraft.title.trim() && !editNoteDraft.content.trim()) return;
    setNotes((prev) =>
      prev.map((n) =>
        n.id === id
          ? {
              ...n,
              title: editNoteDraft.title.trim() || 'Untitled Note',
              content: editNoteDraft.content.trim(),
              category: editNoteDraft.category,
              color: editNoteDraft.color,
              updatedAt: Date.now(),
            }
          : n
      )
    );
    setEditingNoteId(null);
    showToast('Note updated');
  };

  const promoteNoteToTodo = (note) => {
    const label = note.title && note.content
      ? `${note.title}: ${note.content}`
      : note.title || note.content;
    setTodos((prev) => [
      { id: `t-${Date.now()}`, text: label.slice(0, 140), done: false, createdAt: Date.now() },
      ...prev,
    ]);
    showToast('Added to today’s To-Do List!');
  };

  // Export & Import JSON backup (zero-database portability)
  const handleExportBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      todos,
      focusItems,
      rememberText,
      notes,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `daily-planner-backup-${now.toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup file downloaded');
  };

  const handleImportBackup = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(String(ev.target?.result || '{}'));
        if (Array.isArray(parsed.todos)) setTodos(parsed.todos);
        if (Array.isArray(parsed.focusItems)) setFocusItems(parsed.focusItems.slice(0, 3));
        if (typeof parsed.rememberText === 'string') setRememberText(parsed.rememberText);
        if (Array.isArray(parsed.notes)) setNotes(parsed.notes);
        showToast('Backup restored successfully!');
      } catch {
        showToast('Could not read that backup file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Derived values
  const filteredTodos = todos.filter((t) => {
    if (todoFilter === 'active') return !t.done;
    if (todoFilter === 'done') return t.done;
    return true;
  });

  const remainingTodos = todos.filter((t) => !t.done).length;
  const completedTodos = todos.filter((t) => t.done).length;
  const progressPct = todos.length > 0 ? Math.round((completedTodos / todos.length) * 100) : 0;

  const filteredNotes = notes.filter((n) => {
    const matchesCat = noteFilter === 'All' || n.category === noteFilter;
    const q = noteSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      n.title.toLowerCase().includes(q) ||
      n.content.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[#FFFDF8] text-[#2F3634] relative overflow-x-hidden selection:bg-[#FCD5D5]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=Quicksand:wght@400;500;600;700&display=swap');
        .font-hand {
          font-family: 'Caveat', 'Comic Sans MS', cursive;
        }
        .font-body {
          font-family: 'Quicksand', system-ui, -apple-system, sans-serif;
        }
        .paper-dots {
          background-image: radial-gradient(#E5DDD0 1px, transparent 1px);
          background-size: 22px 22px;
        }
      `}</style>

      {/* Decorative Corner Stationery Doodles (matching Image 1 & 2) */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <DaisySVG
          color="#F3A698"
          center="#F7D794"
          className="w-20 h-20 absolute -top-4 -left-4 opacity-80"
        />
        <DaisySVG
          color="#6A837C"
          center="#FFFDF8"
          className="w-16 h-16 absolute top-14 -right-5 opacity-75"
        />
        <DaisySVG
          color="#F3A698"
          center="#FFFDF8"
          className="w-24 h-24 absolute -bottom-6 -right-6 opacity-75"
        />
        <DaisySVG
          color="#6A837C"
          center="#F7D794"
          className="w-16 h-16 absolute bottom-12 -left-6 opacity-70 hidden sm:block"
        />
      </div>

      {/* Main Stationery Sheet */}
      <div className="font-body paper-dots relative z-10 min-h-screen py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          {/* Header with Handwritten Title, Live Date/Time & 2-Section Toggle */}
          <header className="text-center mb-6">
            <div className="inline-flex flex-col items-center">
              <h1 className="font-hand text-5xl sm:text-6xl font-bold tracking-wide text-[#2A2E2D] leading-none">
                {activeTab === 'todos' ? 'To Do List' : 'Notes & Ideas'}
              </h1>
              <SquiggleSVG className="w-40 sm:w-48 h-5 mt-1" />
            </div>

            {/* Live Date & Time Strip */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              <div className="inline-flex items-center gap-2 bg-white/90 border border-[#E9DFD3] px-3.5 py-1.5 rounded-full shadow-xs text-sm font-semibold text-[#4B5854]">
                <Calendar className="w-4 h-4 text-[#E4887C]" />
                <span>{formattedDate}</span>
              </div>
              <div className="inline-flex items-center gap-2 bg-[#EEF6F5] border border-[#CBE2DF] px-3.5 py-1.5 rounded-full shadow-xs text-sm font-bold text-[#3C615D] tabular-nums">
                <Clock className="w-4 h-4 text-[#6A8C86]" />
                <span>{formattedTime}</span>
              </div>
            </div>

            {/* 2-Section Toggle Switch (To-Do List <-> Notes & Later) */}
            <div className="mt-5 flex justify-center">
              <div
                role="tablist"
                aria-label="Switch between To-Do List and Notes"
                className="inline-flex p-1.5 rounded-full bg-[#F3ECE2] border border-[#E5D9C9] shadow-inner"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'todos'}
                  onClick={() => setActiveTab('todos')}
                  className={`flex items-center gap-2 px-5 py-2 rounded-full text-sm font-bold transition-all cursor-pointer ${
                    activeTab === 'todos'
                      ? 'bg-[#FCD5D5] text-[#4E2C2C] shadow-sm'
                      : 'text-[#6A635A] hover:text-[#2F3634]'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>To-Do List</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-white/75 text-[#5D3838]">
                    {remainingTodos}
                  </span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'notes'}
                  onClick={() => setActiveTab('notes')}
                  className={`flex items-center gap-2 px-5 py-2 rounded-full text-sm font-bold transition-all cursor-pointer ${
                    activeTab === 'notes'
                      ? 'bg-[#F9B89E] text-[#4E2B1E] shadow-sm'
                      : 'text-[#6A635A] hover:text-[#2F3634]'
                  }`}
                >
                  <StickyNote className="w-4 h-4" />
                  <span>Notes &amp; Later</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-white/75 text-[#613322]">
                    {notes.length}
                  </span>
                </button>
              </div>
            </div>
          </header>

          {/* SECTION 1: TO-DO LIST VIEW */}
          {activeTab === 'todos' ? (
            <main className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              {/* Left Column: Blush Pink To-Do Card (Image 1 signature card) */}
              <section className="md:col-span-7 bg-[#FCD5D5] rounded-[28px] p-5 sm:p-6 shadow-md border border-[#F5C0C0] relative">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="font-hand text-3xl font-bold text-[#2D2525]">To Do List</h2>
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-white/70 text-[#724040]">
                    {completedTodos}/{todos.length} done ({progressPct}%)
                  </span>
                </div>

                {/* Progress bar */}
                <div className="w-full h-2 bg-white/55 rounded-full overflow-hidden mb-4">
                  <div
                    className="h-full bg-[#6D8C86] rounded-full transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>

                {/* Add New Task Form */}
                <form onSubmit={handleAddTodo} className="flex gap-2 mb-4">
                  <input
                    type="text"
                    value={newTodo}
                    onChange={(e) => setNewTodo(e.target.value)}
                    placeholder="Write a task for today..."
                    aria-label="Add a task for today"
                    className="flex-1 bg-white/85 focus:bg-white rounded-2xl px-4 py-2.5 text-sm font-medium text-[#2F2A2A] placeholder:text-[#9E7D7D] border border-white focus:border-[#E59898] focus:outline-none shadow-xs"
                  />
                  <button
                    type="submit"
                    aria-label="Add task"
                    className="inline-flex items-center justify-center gap-1.5 bg-[#6D8C86] hover:bg-[#5A7872] text-white font-bold px-4 py-2.5 rounded-2xl shadow-xs transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span className="hidden sm:inline text-sm">Add</span>
                  </button>
                </form>

                {/* Filter & Clear Controls */}
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-2 border-b border-white/60">
                  <div className="flex items-center gap-1.5">
                    {['all', 'active', 'done'].map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setTodoFilter(f)}
                        className={`px-3 py-1 rounded-full text-xs font-bold capitalize transition-colors cursor-pointer ${
                          todoFilter === f
                            ? 'bg-white text-[#5D3333] shadow-xs'
                            : 'bg-white/35 text-[#6D4747] hover:bg-white/60'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    {completedTodos > 0 && (
                      <button
                        type="button"
                        onClick={handleClearCompleted}
                        className="text-xs font-bold text-[#6E3E3E] hover:text-[#3E1F1F] underline underline-offset-2 cursor-pointer"
                      >
                        Clear done
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setConfirmClearModal(true)}
                      className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-white/65 hover:bg-white text-[#8B3A3A] transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Clear Day</span>
                    </button>
                  </div>
                </div>

                {/* Ruled-Paper Task Lines */}
                <ul className="space-y-1 min-h-[260px]">
                  {filteredTodos.length === 0 ? (
                    <li className="py-10 text-center text-sm font-semibold text-[#7A5252]">
                      {todos.length === 0
                        ? 'Your page is clean! Add your first task above.'
                        : 'No tasks match this filter.'}
                    </li>
                  ) : (
                    filteredTodos.map((todo) => {
                      const isEditing = editingTodoId === todo.id;
                      return (
                        <li
                          key={todo.id}
                          className="group flex items-center gap-3 py-2.5 border-b-2 border-white/75"
                        >
                          {/* Circular Checkbox */}
                          <button
                            type="button"
                            onClick={() => handleToggleTodo(todo.id)}
                            aria-label={todo.done ? 'Mark as not done' : 'Mark as done'}
                            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                              todo.done
                                ? 'bg-[#6D8C86] border-[#6D8C86] text-white'
                                : 'bg-white/40 border-white hover:bg-white/80'
                            }`}
                          >
                            {todo.done && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </button>

                          {/* Task Text or Inline Editor */}
                          {isEditing ? (
                            <div className="flex-1 flex items-center gap-1.5">
                              <input
                                type="text"
                                value={editingTodoText}
                                onChange={(e) => setEditingTodoText(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') saveEditTodo(todo.id);
                                  if (e.key === 'Escape') cancelEditTodo();
                                }}
                                autoFocus
                                className="flex-1 bg-white rounded-xl px-3 py-1 text-sm font-medium text-[#2F2A2A] focus:outline-none ring-2 ring-[#6D8C86]"
                              />
                              <button
                                type="button"
                                onClick={() => saveEditTodo(todo.id)}
                                aria-label="Save edit"
                                className="p-1.5 rounded-lg bg-[#6D8C86] text-white hover:bg-[#5A7872] cursor-pointer"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={cancelEditTodo}
                                aria-label="Cancel edit"
                                className="p-1.5 rounded-lg bg-white/80 text-[#6A4A4A] hover:bg-white cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <>
                              <span
                                onDoubleClick={() => startEditTodo(todo)}
                                title="Double-click to edit"
                                className={`flex-1 text-sm sm:text-base font-semibold leading-snug break-words cursor-pointer ${
                                  todo.done ? 'line-through text-[#8D6868]' : 'text-[#362929]'
                                }`}
                              >
                                {todo.text}
                              </span>
                              <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                                <button
                                  type="button"
                                  onClick={() => startEditTodo(todo)}
                                  aria-label="Edit task"
                                  className="p-1.5 rounded-lg bg-white/65 hover:bg-white text-[#5B4545] cursor-pointer"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteTodo(todo.id)}
                                  aria-label="Delete task"
                                  className="p-1.5 rounded-lg bg-white/65 hover:bg-white text-[#9E3D3D] cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </>
                          )}
                        </li>
                      );
                    })
                  )}
                </ul>
              </section>

              {/* Right Column: Mint Focus Card + Sage Remember Card + Quick Notes Switch */}
              <aside className="md:col-span-5 space-y-6">
                {/* Mint "Focus" Notepad Card with Pink Binder Tabs */}
                <section className="bg-[#BCE3E0] rounded-[24px] p-5 pt-6 shadow-md border border-[#A5D3CF] relative">
                  {/* Binder Tabs */}
                  <div className="absolute -top-2.5 left-8 w-4 h-6 rounded-sm bg-[#F5B8C6] border border-[#E59FB0] shadow-xs" />
                  <div className="absolute -top-2.5 right-8 w-4 h-6 rounded-sm bg-[#F5B8C6] border border-[#E59FB0] shadow-xs" />

                  <h2 className="font-hand text-3xl font-bold text-center text-[#243836] mb-3">
                    Focus
                  </h2>
                  <div className="space-y-3">
                    {focusItems.map((val, idx) => (
                      <div key={idx} className="flex items-center gap-2 border-b-2 border-white/80 pb-1">
                        <span className="text-xs font-bold text-[#3C6A65] w-4">{idx + 1}.</span>
                        <input
                          type="text"
                          value={val}
                          onChange={(e) => handleFocusChange(idx, e.target.value)}
                          placeholder={`Top focus #${idx + 1}...`}
                          aria-label={`Top focus ${idx + 1}`}
                          className="w-full bg-transparent text-sm font-semibold text-[#233836] placeholder:text-[#5F8E89] focus:outline-none"
                        />
                      </div>
                    ))}
                  </div>
                </section>

                {/* Sage "Remember" Pill Card with Yellow Lightbulb */}
                <section className="bg-[#6A7F78] text-white rounded-[22px] p-5 shadow-md relative">
                  <div
                    className="absolute -top-4 right-4 w-10 h-10 rounded-full bg-[#FBE285] border-2 border-[#E9C44C] flex items-center justify-center shadow-sm"
                    aria-hidden="true"
                  >
                    <Lightbulb className="w-5 h-5 text-[#7A5908]" />
                  </div>
                  <h2 className="font-hand text-3xl font-bold text-white mb-2">Remember</h2>
                  <textarea
                    rows={3}
                    value={rememberText}
                    onChange={(e) => setRememberText(e.target.value)}
                    placeholder="Write a gentle reminder for today..."
                    aria-label="Remember note"
                    className="w-full bg-white/15 focus:bg-white/25 rounded-xl p-2.5 text-sm font-medium text-white placeholder:text-white/70 focus:outline-none resize-none"
                  />
                </section>

                {/* Peach Quick-Jump Card to Notes */}
                <section className="bg-[#F9B89E] rounded-[24px] p-4 pt-5 shadow-md border border-[#F0A486] relative">
                  <WashiTape color="#F29E9E" />
                  <HeartDoodle className="w-6 h-6 absolute top-2 right-3 opacity-90" />
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h3 className="font-hand text-2xl font-bold text-[#3F2319] leading-tight">
                        Got an idea or later task?
                      </h3>
                      <p className="text-xs font-semibold text-[#663A2B] mt-0.5">
                        You have {notes.length} saved {notes.length === 1 ? 'note' : 'notes'} waiting.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('notes')}
                      className="shrink-0 inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-white/85 hover:bg-white text-xs font-bold text-[#5E2F1E] shadow-xs transition-colors cursor-pointer"
                    >
                      <span>Open Notes</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </section>
              </aside>
            </main>
          ) : (
            /* SECTION 2: NOTES & IDEAS VIEW */
            <main className="space-y-6">
              {/* Peach Washi-Tape Composer Card */}
              <section className="bg-[#F9B89E] rounded-[28px] p-5 sm:p-6 shadow-md border border-[#F0A486] relative">
                <WashiTape color="#F39A9A" />
                <HeartDoodle className="w-7 h-7 absolute top-3 right-4" />
                <HeartDoodle className="w-6 h-6 absolute bottom-3 left-3 opacity-80" />

                <h2 className="font-hand text-3xl font-bold text-center text-[#3D2218] mb-4">
                  Jot Down an Idea or Something for Later
                </h2>

                <form onSubmit={handleAddNote} className="space-y-3 relative z-10">
                  <input
                    type="text"
                    value={noteTitle}
                    onChange={(e) => setNoteTitle(e.target.value)}
                    placeholder="Title (optional, e.g., App idea, Book to read, Weekend errand)"
                    aria-label="Note title"
                    className="w-full bg-white/85 focus:bg-white rounded-2xl px-4 py-2.5 text-sm font-bold text-[#35231C] placeholder:text-[#9D7768] focus:outline-none"
                  />
                  <textarea
                    rows={3}
                    value={noteContent}
                    onChange={(e) => setNoteContent(e.target.value)}
                    placeholder="Type your thought, idea, or non-urgent task here..."
                    aria-label="Note content"
                    className="w-full bg-white/85 focus:bg-white rounded-2xl px-4 py-3 text-sm font-medium text-[#35231C] placeholder:text-[#9D7768] focus:outline-none resize-y"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    {/* Category & Color Pickers */}
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="flex items-center gap-1.5">
                        {['Idea', 'Later', 'Quick Note'].map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setNoteCategory(cat)}
                            className={`px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                              noteCategory === cat
                                ? 'bg-[#3D2218] text-white'
                                : 'bg-white/65 text-[#5D3729] hover:bg-white'
                            }`}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-1.5 bg-white/55 px-2.5 py-1 rounded-full">
                        {Object.entries(NOTE_COLORS).map(([key, cfg]) => (
                          <button
                            key={key}
                            type="button"
                            onClick={() => setNoteColor(key)}
                            aria-label={`Card color ${key}`}
                            className={`w-5 h-5 rounded-full border-2 transition-transform cursor-pointer ${
                              noteColor === key ? 'border-[#3D2218] scale-110' : 'border-white'
                            }`}
                            style={{ backgroundColor: cfg.swatch }}
                          />
                        ))}
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 bg-[#6A7F78] hover:bg-[#566962] text-white font-bold text-sm px-5 py-2.5 rounded-full shadow-xs transition-colors cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Save Note</span>
                    </button>
                  </div>
                </form>
              </section>

              {/* Notes Filter & Search Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {['All', 'Idea', 'Later', 'Quick Note'].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setNoteFilter(cat)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                        noteFilter === cat
                          ? 'bg-[#6A7F78] text-white shadow-xs'
                          : 'bg-white border border-[#E6DCD0] text-[#5B554D] hover:bg-[#F7F1E8]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="relative flex-1 min-w-[200px] max-w-xs">
                  <Search className="w-4 h-4 text-[#8C847A] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={noteSearch}
                    onChange={(e) => setNoteSearch(e.target.value)}
                    placeholder="Search notes..."
                    aria-label="Search notes"
                    className="w-full pl-9 pr-3 py-1.5 rounded-full bg-white border border-[#E6DCD0] text-sm font-medium text-[#2F3634] placeholder:text-[#9A9287] focus:outline-none focus:border-[#6A7F78]"
                  />
                </div>
              </div>

              {/* Saved Notes Sticky-Card Grid */}
              {filteredNotes.length === 0 ? (
                <div className="bg-white/85 border border-dashed border-[#D8CBB8] rounded-3xl p-10 text-center">
                  <p className="font-hand text-2xl font-bold text-[#6A635A]">
                    No notes here yet!
                  </p>
                  <p className="text-sm text-[#867E74] mt-1">
                    Capture any idea or later reminder above whenever inspiration strikes.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filteredNotes.map((note) => {
                    const palette = NOTE_COLORS[note.color] || NOTE_COLORS.peach;
                    const isEditing = editingNoteId === note.id;

                    return (
                      <article
                        key={note.id}
                        className={`${palette.bg} ${palette.border} border rounded-[24px] p-5 pt-6 shadow-sm flex flex-col justify-between relative`}
                      >
                        <WashiTape color={palette.tape} />

                        {isEditing ? (
                          <div className="space-y-2.5">
                            <input
                              type="text"
                              value={editNoteDraft.title}
                              onChange={(e) =>
                                setEditNoteDraft((d) => ({ ...d, title: e.target.value }))
                              }
                              className="w-full bg-white/90 rounded-xl px-3 py-1.5 text-sm font-bold text-[#2F2A2A] focus:outline-none"
                            />
                            <textarea
                              rows={4}
                              value={editNoteDraft.content}
                              onChange={(e) =>
                                setEditNoteDraft((d) => ({ ...d, content: e.target.value }))
                              }
                              className="w-full bg-white/90 rounded-xl px-3 py-2 text-sm font-medium text-[#2F2A2A] focus:outline-none resize-none"
                            />
                            <div className="flex items-center justify-between gap-2 pt-1">
                              <select
                                value={editNoteDraft.category}
                                onChange={(e) =>
                                  setEditNoteDraft((d) => ({ ...d, category: e.target.value }))
                                }
                                className="bg-white/85 rounded-lg px-2 py-1 text-xs font-bold text-[#333]"
                              >
                                <option value="Idea">Idea</option>
                                <option value="Later">Later</option>
                                <option value="Quick Note">Quick Note</option>
                              </select>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => saveEditNote(note.id)}
                                  className="px-3 py-1 rounded-full bg-[#6A7F78] text-white text-xs font-bold cursor-pointer"
                                >
                                  Save
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingNoteId(null)}
                                  className="px-3 py-1 rounded-full bg-white/80 text-[#444] text-xs font-bold cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-2">
                                <span
                                  className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${palette.badge}`}
                                >
                                  {note.category}
                                </span>
                                <span className="text-[11px] font-semibold text-[#4A413B]/75">
                                  {new Date(note.updatedAt).toLocaleDateString(undefined, {
                                    month: 'short',
                                    day: 'numeric',
                                  })}
                                </span>
                              </div>
                              <h3 className="font-hand text-2xl font-bold text-[#2D2522] leading-snug mb-1.5">
                                {note.title}
                              </h3>
                              <p className="text-sm font-medium text-[#3D332F] whitespace-pre-wrap break-words leading-relaxed">
                                {note.content}
                              </p>
                            </div>

                            <div className="mt-4 pt-3 border-t border-white/60 flex items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => promoteNoteToTodo(note)}
                                title="Copy to today's To-Do List"
                                className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-white/75 hover:bg-white text-[#355450] transition-colors cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                                <span>Move to To-Do</span>
                              </button>

                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => startEditNote(note)}
                                  aria-label="Edit note"
                                  className="p-1.5 rounded-lg bg-white/70 hover:bg-white text-[#4E423E] cursor-pointer"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteNote(note.id)}
                                  aria-label="Delete note"
                                  className="p-1.5 rounded-lg bg-white/70 hover:bg-white text-[#9B3B3B] cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </main>
          )}

          {/* Footer: Zero-Database Local Backup Strip */}
          <footer className="mt-8 pt-4 border-t border-[#EAE0D4] flex flex-wrap items-center justify-between gap-3 text-xs font-semibold text-[#7A7168]">
            <span>Saved automatically on this device — no database or login needed.</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleExportBackup}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#E5DACD] hover:bg-[#F7F1E8] text-[#4E4841] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Backup JSON</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#E5DACD] hover:bg-[#F7F1E8] text-[#4E4841] cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Restore</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleImportBackup}
                className="hidden"
              />
            </div>
          </footer>
        </div>
      </div>

      {/* In-Page Confirmation Modal for Clear Day */}
      {confirmClearModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="clear-day-title"
          className="fixed inset-0 z-50 bg-black/35 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <div className="bg-[#FFFDF8] border-2 border-[#F5C0C0] rounded-3xl max-w-sm w-full p-6 shadow-xl font-body text-center">
            <h3 id="clear-day-title" className="font-hand text-3xl font-bold text-[#2F2A2A]">
              Clear today’s list?
            </h3>
            <p className="text-sm text-[#665E57] mt-2">
              This will clear all tasks in today’s To-Do List and reset your Focus lines. Your Notes
              &amp; Later cards will stay untouched.
            </p>
            <div className="mt-5 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setConfirmClearModal(false)}
                className="px-4 py-2 rounded-full bg-[#EFE8DF] hover:bg-[#E4DACD] text-sm font-bold text-[#4C453E] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmClearDay}
                className="px-4 py-2 rounded-full bg-[#D96B6B] hover:bg-[#C55757] text-sm font-bold text-white cursor-pointer"
              >
                Yes, Clear Day
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-[#32433E] text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-full shadow-lg font-body"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
