import { useState, useMemo, useEffect, useRef } from 'react';
import {
  Sparkles, BookOpen, Gamepad2, Brain, Upload, X, ArrowLeft,
  GraduationCap, HelpCircle, PenLine, Layers, GitBranch, Play,
  CheckCircle, XCircle, ArrowRight, RotateCcw, Home, Trophy, Zap,
  Lightbulb, Eye, Clock, Pause, SkipBack, SkipForward,
  ZoomIn, ZoomOut, Maximize2, Palette, FileText, FileUp, Loader2,
  Sun, Moon, History, Trash2, ChevronRight,
} from 'lucide-react';
import {
  generateQuiz, generateFillBlanks, generateMemoryPairs,
  generateMindmap, generateVideoSlides,
} from './utils/storage';
import { parseFile, SUPPORTED_EXTENSIONS } from './utils/fileParser';

/* ═══════════════════════════════════════════════════════════
   Background Theme Presets (with Light Mode variants)
   ═══════════════════════════════════════════════════════════ */
const BG_THEMES = {
  deepOcean: {
    name: 'Deep Ocean',
    emoji: '🌊',
    surface: '#0F0F1A',
    surfaceLight: '#1A1A2E',
    surfaceCard: '#16213E',
    surfaceHover: '#1F2B47',
    border: '#2D3436',
    primary: '#6C5CE7',
    primaryLight: '#A29BFE',
    primaryDark: '#5A4BD1',
    secondary: '#00CEC9',
    secondaryLight: '#55EFC4',
    accentPink: '#FD79A8',
    accentOrange: '#FDCB6E',
    accentRed: '#E17055',
    accentBlue: '#74B9FF',
    glassCardBg: 'rgba(22, 33, 62, 0.6)',
    glassCardBorder: 'rgba(108, 92, 231, 0.15)',
    gradientText: 'linear-gradient(135deg, #6C5CE7, #A29BFE, #00CEC9)',
    previewColors: ['#0F0F1A', '#6C5CE7', '#00CEC9'],
    light: {
      surface: '#F0F2F8',
      surfaceLight: '#FFFFFF',
      surfaceCard: '#FFFFFF',
      surfaceHover: '#E8ECF5',
      border: '#D0D5E3',
      glassCardBg: 'rgba(255, 255, 255, 0.75)',
      glassCardBorder: 'rgba(108, 92, 231, 0.18)',
      gradientText: 'linear-gradient(135deg, #5A4BD1, #6C5CE7, #00A8A3)',
    },
  },
  midnightPurple: {
    name: 'Midnight Purple',
    emoji: '🔮',
    surface: '#1A0A2E',
    surfaceLight: '#2D1B4E',
    surfaceCard: '#261447',
    surfaceHover: '#3A2160',
    border: '#3D2560',
    primary: '#9B59B6',
    primaryLight: '#BE7DDB',
    primaryDark: '#7D3C98',
    secondary: '#E056A0',
    secondaryLight: '#F078B4',
    accentPink: '#E056A0',
    accentOrange: '#F5B041',
    accentRed: '#E74C3C',
    accentBlue: '#8E44AD',
    glassCardBg: 'rgba(38, 20, 71, 0.6)',
    glassCardBorder: 'rgba(155, 89, 182, 0.15)',
    gradientText: 'linear-gradient(135deg, #9B59B6, #BE7DDB, #E056A0)',
    previewColors: ['#1A0A2E', '#9B59B6', '#E056A0'],
    light: {
      surface: '#F5F0FA',
      surfaceLight: '#FFFFFF',
      surfaceCard: '#FFFFFF',
      surfaceHover: '#EDE5F5',
      border: '#D5C8E8',
      glassCardBg: 'rgba(255, 255, 255, 0.75)',
      glassCardBorder: 'rgba(155, 89, 182, 0.18)',
      gradientText: 'linear-gradient(135deg, #7D3C98, #9B59B6, #C040A0)',
    },
  },
  forestGreen: {
    name: 'Forest Green',
    emoji: '🌲',
    surface: '#0A1A14',
    surfaceLight: '#142E22',
    surfaceCard: '#0F2E1E',
    surfaceHover: '#1A3D2B',
    border: '#1E4030',
    primary: '#27AE60',
    primaryLight: '#55D98B',
    primaryDark: '#1E8449',
    secondary: '#2ECC71',
    secondaryLight: '#6EE7A0',
    accentPink: '#E74C3C',
    accentOrange: '#F39C12',
    accentRed: '#E74C3C',
    accentBlue: '#1ABC9C',
    glassCardBg: 'rgba(15, 46, 30, 0.6)',
    glassCardBorder: 'rgba(39, 174, 96, 0.15)',
    gradientText: 'linear-gradient(135deg, #27AE60, #55D98B, #2ECC71)',
    previewColors: ['#0A1A14', '#27AE60', '#2ECC71'],
    light: {
      surface: '#F0F8F4',
      surfaceLight: '#FFFFFF',
      surfaceCard: '#FFFFFF',
      surfaceHover: '#E2F0E8',
      border: '#C5DDD0',
      glassCardBg: 'rgba(255, 255, 255, 0.75)',
      glassCardBorder: 'rgba(39, 174, 96, 0.18)',
      gradientText: 'linear-gradient(135deg, #1E8449, #27AE60, #20A060)',
    },
  },
  sunsetWarm: {
    name: 'Sunset Warm',
    emoji: '🌅',
    surface: '#1A0F0A',
    surfaceLight: '#2E1A0F',
    surfaceCard: '#2E1810',
    surfaceHover: '#3D2518',
    border: '#40291A',
    primary: '#E67E22',
    primaryLight: '#F0A04B',
    primaryDark: '#CA6F1E',
    secondary: '#E74C3C',
    secondaryLight: '#F07070',
    accentPink: '#FD79A8',
    accentOrange: '#FDCB6E',
    accentRed: '#E74C3C',
    accentBlue: '#E67E22',
    glassCardBg: 'rgba(46, 24, 16, 0.6)',
    glassCardBorder: 'rgba(230, 126, 34, 0.15)',
    gradientText: 'linear-gradient(135deg, #E67E22, #F0A04B, #E74C3C)',
    previewColors: ['#1A0F0A', '#E67E22', '#E74C3C'],
    light: {
      surface: '#FDF5F0',
      surfaceLight: '#FFFFFF',
      surfaceCard: '#FFFFFF',
      surfaceHover: '#F5E8DE',
      border: '#E8D5C5',
      glassCardBg: 'rgba(255, 255, 255, 0.75)',
      glassCardBorder: 'rgba(230, 126, 34, 0.18)',
      gradientText: 'linear-gradient(135deg, #CA6F1E, #E67E22, #D04030)',
    },
  },
  arcticBlue: {
    name: 'Arctic Blue',
    emoji: '❄️',
    surface: '#0A0F1A',
    surfaceLight: '#0F1A2E',
    surfaceCard: '#0E1A3A',
    surfaceHover: '#152647',
    border: '#1A3050',
    primary: '#2980B9',
    primaryLight: '#5DADE2',
    primaryDark: '#1F6DA0',
    secondary: '#1ABC9C',
    secondaryLight: '#48D1B5',
    accentPink: '#E91E63',
    accentOrange: '#FF9800',
    accentRed: '#E91E63',
    accentBlue: '#2196F3',
    glassCardBg: 'rgba(14, 26, 58, 0.6)',
    glassCardBorder: 'rgba(41, 128, 185, 0.15)',
    gradientText: 'linear-gradient(135deg, #2980B9, #5DADE2, #1ABC9C)',
    previewColors: ['#0A0F1A', '#2980B9', '#1ABC9C'],
    light: {
      surface: '#F0F5FA',
      surfaceLight: '#FFFFFF',
      surfaceCard: '#FFFFFF',
      surfaceHover: '#E0EBF5',
      border: '#C8D8E8',
      glassCardBg: 'rgba(255, 255, 255, 0.75)',
      glassCardBorder: 'rgba(41, 128, 185, 0.18)',
      gradientText: 'linear-gradient(135deg, #1F6DA0, #2980B9, #15A085)',
    },
  },
  charcoal: {
    name: 'Charcoal',
    emoji: '🖤',
    surface: '#141414',
    surfaceLight: '#1E1E1E',
    surfaceCard: '#1C1C1C',
    surfaceHover: '#282828',
    border: '#333333',
    primary: '#95A5A6',
    primaryLight: '#BDC3C7',
    primaryDark: '#7F8C8D',
    secondary: '#E0E0E0',
    secondaryLight: '#F0F0F0',
    accentPink: '#E91E63',
    accentOrange: '#FF9800',
    accentRed: '#F44336',
    accentBlue: '#90CAF9',
    glassCardBg: 'rgba(28, 28, 28, 0.6)',
    glassCardBorder: 'rgba(149, 165, 166, 0.15)',
    gradientText: 'linear-gradient(135deg, #95A5A6, #BDC3C7, #E0E0E0)',
    previewColors: ['#141414', '#95A5A6', '#E0E0E0'],
    light: {
      surface: '#F5F5F5',
      surfaceLight: '#FFFFFF',
      surfaceCard: '#FFFFFF',
      surfaceHover: '#EBEBEB',
      border: '#D5D5D5',
      glassCardBg: 'rgba(255, 255, 255, 0.75)',
      glassCardBorder: 'rgba(149, 165, 166, 0.18)',
      gradientText: 'linear-gradient(135deg, #7F8C8D, #95A5A6, #808080)',
    },
  },
  rosePetal: {
    name: 'Rose Petal',
    emoji: '🌸',
    surface: '#1A0A15',
    surfaceLight: '#2E1525',
    surfaceCard: '#2A1020',
    surfaceHover: '#3D1830',
    border: '#4A2040',
    primary: '#E84393',
    primaryLight: '#FD79A8',
    primaryDark: '#C0307A',
    secondary: '#A29BFE',
    secondaryLight: '#C4BDFF',
    accentPink: '#FD79A8',
    accentOrange: '#FFEAA7',
    accentRed: '#FF6B6B',
    accentBlue: '#74B9FF',
    glassCardBg: 'rgba(42, 16, 32, 0.6)',
    glassCardBorder: 'rgba(232, 67, 147, 0.15)',
    gradientText: 'linear-gradient(135deg, #E84393, #FD79A8, #A29BFE)',
    previewColors: ['#1A0A15', '#E84393', '#A29BFE'],
    light: {
      surface: '#FDF0F5',
      surfaceLight: '#FFFFFF',
      surfaceCard: '#FFFFFF',
      surfaceHover: '#F8E0EB',
      border: '#F0C8D8',
      glassCardBg: 'rgba(255, 255, 255, 0.75)',
      glassCardBorder: 'rgba(232, 67, 147, 0.18)',
      gradientText: 'linear-gradient(135deg, #C0307A, #E84393, #8A85E0)',
    },
  },
  cyberNeon: {
    name: 'Cyber Neon',
    emoji: '💜',
    surface: '#0D0D1A',
    surfaceLight: '#15152A',
    surfaceCard: '#121225',
    surfaceHover: '#1C1C35',
    border: '#252545',
    primary: '#00F5D4',
    primaryLight: '#72FFEB',
    primaryDark: '#00C4A8',
    secondary: '#F15BB5',
    secondaryLight: '#FF85CC',
    accentPink: '#F15BB5',
    accentOrange: '#FEE440',
    accentRed: '#FF006E',
    accentBlue: '#00BBF9',
    glassCardBg: 'rgba(18, 18, 37, 0.6)',
    glassCardBorder: 'rgba(0, 245, 212, 0.15)',
    gradientText: 'linear-gradient(135deg, #00F5D4, #72FFEB, #F15BB5)',
    previewColors: ['#0D0D1A', '#00F5D4', '#F15BB5'],
    light: {
      surface: '#F0FDFB',
      surfaceLight: '#FFFFFF',
      surfaceCard: '#FFFFFF',
      surfaceHover: '#E0F8F4',
      border: '#B8E8E0',
      glassCardBg: 'rgba(255, 255, 255, 0.75)',
      glassCardBorder: 'rgba(0, 200, 170, 0.18)',
      gradientText: 'linear-gradient(135deg, #00A88D, #00C4A8, #D04898)',
    },
  },
};

/* ═══════════════════════════════════════════════════════════
   Theme Picker Component
   ═══════════════════════════════════════════════════════════ */
function ThemePicker({ current, onChange, colorMode }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="p-2 rounded-xl hover:bg-surface-hover transition-colors text-text-secondary hover:text-text-primary"
        title="Change color theme"
      >
        <Palette size={20} />
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-2 w-56 glass-card rounded-xl p-2 z-50 animate-slide-down shadow-xl">
          <div className="text-xs text-text-muted px-2 py-1 mb-1 font-semibold uppercase tracking-wider">Color Theme</div>
          <div className="max-h-72 overflow-y-auto">
            {Object.entries(BG_THEMES).map(([key, theme]) => (
              <button
                key={key}
                onClick={() => { onChange(key); setOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left text-sm transition-colors ${
                  current === key ? 'bg-primary/20 text-primary-light' : 'text-text-secondary hover:bg-surface-hover'
                }`}
              >
                <span className="text-base">{theme.emoji}</span>
                <div className="flex gap-1">
                  {(colorMode === 'light' ? [theme.light.surface, theme.primary, theme.secondary] : theme.previewColors).map((c, i) => (
                    <div key={i} className="w-3 h-3 rounded-full border border-border/50" style={{ backgroundColor: c }} />
                  ))}
                </div>
                <span className="font-medium flex-1">{theme.name}</span>
                {current === key && <CheckCircle size={14} className="text-primary-light" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   Color Mode Toggle (Light / Dark)
   ═══════════════════════════════════════════════════════════ */
function ColorModeToggle({ colorMode, setColorMode }) {
  return (
    <button
      onClick={() => setColorMode(colorMode === 'dark' ? 'light' : 'dark')}
      className="p-2 rounded-xl hover:bg-surface-hover transition-colors text-text-secondary hover:text-text-primary"
      title={colorMode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {colorMode === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
    </button>
  );
}

/* ═══════════════════════════════════════════════════════════
   Navbar
   ═══════════════════════════════════════════════════════════ */
function Navbar({ title, onBack, onHome, onHistory, bgTheme, setBgTheme, colorMode, setColorMode }) {
  return (
    <nav className="sticky top-0 z-50 glass-card border-b border-border/50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {onBack && (
            <button onClick={onBack} className="p-2 rounded-xl hover:bg-surface-hover transition-colors text-text-secondary hover:text-text-primary">
              <ArrowLeft size={20} />
            </button>
          )}
          <button onClick={onHome} className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-xl bg-primary/20 flex items-center justify-center group-hover:bg-primary/30 transition-colors">
              <GraduationCap size={20} className="text-primary-light" />
            </div>
            <span className="text-lg font-bold gradient-text hidden sm:inline">Creative AI</span>
          </button>
        </div>
        {title && <h1 className="text-sm sm:text-base font-semibold text-text-secondary">{title}</h1>}
        <div className="flex items-center gap-1">
          {onHistory && (
            <button onClick={onHistory} className="p-2 rounded-xl hover:bg-surface-hover transition-colors text-text-secondary hover:text-text-primary" title="View history">
              <History size={20} />
            </button>
          )}
          {setColorMode && <ColorModeToggle colorMode={colorMode} setColorMode={setColorMode} />}
          {setBgTheme && <ThemePicker current={bgTheme} onChange={setBgTheme} colorMode={colorMode} />}
        </div>
      </div>
    </nav>
  );
}

/* ═══════════════════════════════════════════════════════════
   File Upload Zone Component
   ═══════════════════════════════════════════════════════════ */
function FileUploadZone({ onTextExtracted }) {
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [fileName, setFileName] = useState(null);
  const fileInputRef = useRef(null);

  const handleFile = async (file) => {
    if (!file) return;
    setLoading(true);
    setError(null);
    setFileName(file.name);
    try {
      const text = await parseFile(file);
      onTextExtracted(text);
    } catch (err) {
      setError(err.message || 'Failed to parse file');
      setFileName(null);
    } finally {
      setLoading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  };

  const handleDragOver = (e) => { e.preventDefault(); setDragActive(true); };
  const handleDragLeave = (e) => { e.preventDefault(); setDragActive(false); };
  const handleInputChange = (e) => { const file = e.target.files[0]; handleFile(file); e.target.value = ''; };

  const getFileIcon = () => {
    if (!fileName) return <FileUp size={28} className="text-text-muted" />;
    const ext = fileName.split('.').pop().toLowerCase();
    if (ext === 'pdf') return <FileText size={28} className="text-red-400" />;
    if (ext === 'docx') return <FileText size={28} className="text-blue-400" />;
    return <FileText size={28} className="text-green-400" />;
  };

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onClick={() => fileInputRef.current?.click()}
      className={`relative rounded-2xl border-2 border-dashed p-8 text-center cursor-pointer transition-all duration-300 ${
        dragActive
          ? 'border-primary bg-primary/10 scale-[1.02]'
          : 'border-border/50 hover:border-primary/40 hover:bg-surface-hover/50'
      }`}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept={SUPPORTED_EXTENSIONS}
        onChange={handleInputChange}
        className="hidden"
      />
      {loading ? (
        <div className="flex flex-col items-center gap-3 py-6">
          <Loader2 size={36} className="text-primary animate-spin" />
          <p className="text-sm text-text-secondary">Extracting text from <span className="font-semibold text-text-primary">{fileName}</span>...</p>
        </div>
      ) : fileName && !error ? (
        <div className="flex flex-col items-center gap-3 py-6">
          {getFileIcon()}
          <div>
            <p className="text-sm font-semibold text-text-primary">{fileName}</p>
            <p className="text-xs text-success mt-1 flex items-center justify-center gap-1"><CheckCircle size={12} /> Text extracted successfully!</p>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 py-6">
          {getFileIcon()}
          <div>
            <p className="text-sm font-medium text-text-primary">
              {dragActive ? 'Drop your file here' : 'Drop a file or click to upload'}
            </p>
            <p className="text-xs text-text-muted mt-1.5">
              Supports PDF, DOCX, TXT, MD, CSV
            </p>
          </div>
        </div>
      )}
      {error && (
        <div className="mt-3 px-3 py-2 rounded-lg bg-error/10 border border-error/20">
          <p className="text-xs text-error">{error}</p>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   History Page
   ═══════════════════════════════════════════════════════════ */
function HistoryPage({ history, onLoadEntry, onDeleteEntry, onClearHistory, onBack, onHome, bgTheme, setBgTheme, colorMode, setColorMode }) {
  const formatDate = (ts) => {
    const d = new Date(ts);
    const now = new Date();
    const diffMs = now - d;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHrs = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHrs < 24) return `${diffHrs}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="min-h-full">
      <Navbar title="History" onBack={onBack} onHome={onHome} bgTheme={bgTheme} setBgTheme={setBgTheme} colorMode={colorMode} setColorMode={setColorMode} />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <div className="text-center mb-8 animate-slide-up">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card mb-4">
            <History size={16} className="text-primary-light" />
            <span className="text-sm text-text-secondary">Study History</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-text-primary mb-2">
            Your <span className="gradient-text">Past Sessions</span>
          </h1>
          <p className="text-text-secondary">Load a previous study material to continue learning</p>
        </div>

        {history.length === 0 ? (
          <div className="text-center py-16 animate-fade-in">
            <div className="text-6xl mb-4 opacity-30">📚</div>
            <h3 className="text-lg font-semibold text-text-secondary mb-2">No history yet</h3>
            <p className="text-sm text-text-muted mb-6">Your study sessions will appear here after you start learning</p>
            <button onClick={onHome} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary hover:bg-primary-dark text-white font-semibold transition-all">
              <ArrowLeft size={18} /> Go to Home
            </button>
          </div>
        ) : (
          <>
            <div className="space-y-3 mb-6">
              {history.map((entry, i) => (
                <div
                  key={entry.id}
                  className="glass-card rounded-2xl p-4 sm:p-5 card-hover group animate-slide-up cursor-pointer"
                  style={{ animationDelay: `${i * 0.05}s` }}
                  onClick={() => onLoadEntry(entry)}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs font-medium text-primary-light bg-primary/10 px-2 py-0.5 rounded-md">
                          {entry.wordCount} words
                        </span>
                        <span className="text-xs text-text-muted flex items-center gap-1">
                          <Clock size={10} /> {formatDate(entry.timestamp)}
                        </span>
                      </div>
                      <p className="text-sm text-text-primary leading-relaxed line-clamp-2">
                        {entry.preview}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={(e) => { e.stopPropagation(); onDeleteEntry(entry.id); }}
                        className="p-2 rounded-lg text-text-muted hover:text-error hover:bg-error/10 transition-colors opacity-0 group-hover:opacity-100"
                        title="Delete entry"
                      >
                        <Trash2 size={14} />
                      </button>
                      <ChevronRight size={16} className="text-text-muted group-hover:text-primary-light transition-colors" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="text-center">
              <button
                onClick={onClearHistory}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl glass-card hover:bg-error/10 hover:border-error/30 text-text-muted hover:text-error text-sm font-medium transition-all"
              >
                <Trash2 size={14} /> Clear All History
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   Home Page
   ═══════════════════════════════════════════════════════════ */
function HomePage({ studyMaterial, setStudyMaterial, onStart, onHistory, history, bgTheme, setBgTheme, colorMode, setColorMode }) {
  const [inputMode, setInputMode] = useState('text');
  const sampleText = `Photosynthesis is the process by which green plants and some other organisms use sunlight to synthesize nutrients from carbon dioxide and water. Photosynthesis in plants generally involves the green pigment chlorophyll and generates oxygen as a by-product.

The light-dependent reactions take place in the thylakoid membranes of the chloroplasts. These reactions capture light energy and convert it into chemical energy in the form of ATP and NADPH.

The Calvin cycle, also known as the light-independent reactions, takes place in the stroma of the chloroplasts. During this cycle, carbon dioxide is fixed into glucose using the energy from ATP and NADPH.

Chloroplasts are organelles found in plant cells and eukaryotic algae that conduct photosynthesis. They absorb light energy to drive the synthesis of organic molecules from carbon dioxide and water.

The overall equation for photosynthesis is: 6CO2 + 6H2O + light energy produces C6H12O6 + 6O2. This means six molecules of carbon dioxide and six molecules of water produce one molecule of glucose and six molecules of oxygen.`;

  return (
    <div className="min-h-full">
      {/* Top bar with controls */}
      <div className="flex items-center justify-between px-4 sm:px-6 pt-3">
        <div className="flex items-center gap-1">
          {history && history.length > 0 && (
            <button
              onClick={onHistory}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl glass-card hover:bg-surface-hover text-text-secondary text-xs font-medium transition-colors"
            >
              <History size={14} />
              <span className="hidden sm:inline">History ({history.length})</span>
            </button>
          )}
        </div>
        <div className="flex items-center gap-1">
          {setColorMode && <ColorModeToggle colorMode={colorMode} setColorMode={setColorMode} />}
          {setBgTheme && <ThemePicker current={bgTheme} onChange={setBgTheme} colorMode={colorMode} />}
        </div>
      </div>

      <div className="relative overflow-hidden">
        {/* Background blobs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl animate-float" />
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-secondary/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }} />
          <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-accent-pink/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
        </div>

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 pt-10 pb-8">
          {/* Hero */}
          <div className="text-center mb-12 animate-slide-up">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card mb-6">
              <Sparkles size={16} className="text-accent-orange" />
              <span className="text-sm text-text-secondary">AI-Powered Learning</span>
            </div>
            <h1 className="text-5xl sm:text-7xl font-black mb-4 tracking-tight">
              <span className="gradient-text">Creative AI</span>
            </h1>
            <p className="text-lg sm:text-xl text-text-secondary max-w-2xl mx-auto leading-relaxed">
              Transform your study materials into fun and engaging games, mind maps, or animated videos. Make learning an adventure!
            </p>
            <div className="flex flex-wrap justify-center gap-3 mt-8">
              {[
                { icon: Gamepad2, label: 'Quiz Games', color: 'text-primary' },
                { icon: Brain, label: 'Memory Cards', color: 'text-accent-pink' },
                { icon: BookOpen, label: 'Mind Maps', color: 'text-secondary' },
              ].map(({ icon: Icon, label, color }) => (
                <div key={label} className="flex items-center gap-2 px-4 py-2 rounded-xl glass-card">
                  <Icon size={16} className={color} />
                  <span className="text-sm text-text-secondary">{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Input Section */}
          <div className="animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <div className="relative glass-card rounded-2xl transition-all duration-300">
              <div className="p-1">
                {/* Tab header */}
                <div className="flex items-center justify-between px-4 py-2">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setInputMode('text')}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        inputMode === 'text'
                          ? 'bg-primary/20 text-primary-light'
                          : 'text-text-muted hover:text-text-secondary hover:bg-surface-hover'
                      }`}
                    >
                      <PenLine size={12} />
                      <span>Type / Paste</span>
                    </button>
                    <button
                      onClick={() => setInputMode('upload')}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        inputMode === 'upload'
                          ? 'bg-primary/20 text-primary-light'
                          : 'text-text-muted hover:text-text-secondary hover:bg-surface-hover'
                      }`}
                    >
                      <Upload size={12} />
                      <span>Upload File</span>
                    </button>
                  </div>
                  {studyMaterial && (
                    <button onClick={() => setStudyMaterial('')} className="p-1 rounded-lg hover:bg-surface-hover text-text-muted transition-colors">
                      <X size={14} />
                    </button>
                  )}
                </div>

                {/* Content area */}
                {inputMode === 'text' ? (
                  <textarea
                    value={studyMaterial}
                    onChange={(e) => setStudyMaterial(e.target.value)}
                    placeholder={"Paste your study notes, textbook excerpts, lecture notes, or any learning material here...\n\nThe more detail you provide, the better your games and quizzes will be!"}
                    className="w-full h-56 sm:h-64 px-4 py-2 bg-transparent border-0 resize-none text-text-primary placeholder:text-text-muted/50 focus:outline-none text-sm sm:text-base leading-relaxed"
                  />
                ) : (
                  <div className="px-4 py-2">
                    <FileUploadZone onTextExtracted={(text) => {
                      setStudyMaterial(text);
                      setInputMode('text');
                    }} />
                  </div>
                )}
              </div>
              <div className="flex items-center justify-between px-4 py-2 border-t border-border/30">
                <span className="text-xs text-text-muted">
                  {studyMaterial.length > 0
                    ? `${studyMaterial.length} chars \u00B7 ${studyMaterial.split(/\s+/).filter(Boolean).length} words`
                    : 'Min 20 characters to start'}
                </span>
                <button onClick={() => { setStudyMaterial(sampleText); setInputMode('text'); }} className="text-xs text-primary hover:text-primary-light transition-colors font-medium">
                  Try sample text
                </button>
              </div>
            </div>

            <div className="text-center mt-8">
              <button
                onClick={onStart}
                disabled={studyMaterial.trim().length <= 20}
                className={`px-10 py-4 rounded-2xl text-lg font-bold transition-all duration-300 inline-flex items-center gap-3
                  ${studyMaterial.trim().length > 20
                    ? 'bg-primary hover:bg-primary-dark text-white shadow-lg shadow-primary/30 hover:shadow-xl hover:shadow-primary/40 hover:-translate-y-0.5 animate-pulse-glow'
                    : 'bg-surface-card text-text-muted cursor-not-allowed border border-border'}`}
              >
                <Sparkles size={20} /> Start Learning
              </button>
            </div>
          </div>

          {/* Quick History Section (show last 3 items) */}
          {history && history.length > 0 && (
            <div className="mt-10 animate-slide-up" style={{ animationDelay: '0.4s' }}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider flex items-center gap-2">
                  <History size={14} /> Recent Sessions
                </h3>
                {history.length > 3 && (
                  <button onClick={onHistory} className="text-xs text-primary hover:text-primary-light transition-colors font-medium">
                    View all ({history.length})
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {history.slice(0, 3).map((entry) => (
                  <button
                    key={entry.id}
                    onClick={() => { setStudyMaterial(entry.fullText); setInputMode('text'); }}
                    className="glass-card rounded-xl p-3 text-left card-hover group"
                  >
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-[10px] font-medium text-primary-light bg-primary/10 px-1.5 py-0.5 rounded">
                        {entry.wordCount}w
                      </span>
                      <span className="text-[10px] text-text-muted">
                        {new Date(entry.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                    <p className="text-xs text-text-secondary leading-relaxed line-clamp-2 group-hover:text-text-primary transition-colors">
                      {entry.preview}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   Select Mode
   ═══════════════════════════════════════════════════════════ */
const MODES = [
  { id: 'quiz', title: 'Quiz Game', desc: 'Test your knowledge with multiple choice questions', icon: HelpCircle, gradient: 'from-[#6C5CE7] to-[#A29BFE]', iconBg: 'bg-[#6C5CE7]/20', iconColor: 'text-[#A29BFE]' },
  { id: 'fillblank', title: 'Fill in the Blank', desc: 'Complete sentences with missing key terms', icon: PenLine, gradient: 'from-[#00CEC9] to-[#55EFC4]', iconBg: 'bg-[#00CEC9]/20', iconColor: 'text-[#55EFC4]' },
  { id: 'memory', title: 'Memory Game', desc: 'Match terms with definitions by flipping cards', icon: Layers, gradient: 'from-[#FD79A8] to-[#FDCB6E]', iconBg: 'bg-[#FD79A8]/20', iconColor: 'text-[#FD79A8]' },
  { id: 'mindmap', title: 'Mind Map', desc: 'Visualize your notes as a connected mind map', icon: GitBranch, gradient: 'from-[#FDCB6E] to-[#E17055]', iconBg: 'bg-[#FDCB6E]/20', iconColor: 'text-[#FDCB6E]' },
  { id: 'video', title: 'Video Creator', desc: 'Turn your notes into an animated slideshow', icon: Play, gradient: 'from-[#E17055] to-[#6C5CE7]', iconBg: 'bg-[#E17055]/20', iconColor: 'text-[#E17055]' },
];

function SelectModePage({ studyMaterial, onSelectMode, onBack, onHome, bgTheme, setBgTheme, colorMode, setColorMode }) {
  return (
    <div className="min-h-full">
      <Navbar title="Choose Mode" onBack={onBack} onHome={onHome} bgTheme={bgTheme} setBgTheme={setBgTheme} colorMode={colorMode} setColorMode={setColorMode} />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <div className="text-center mb-10 animate-slide-up">
          <h1 className="text-3xl sm:text-4xl font-bold text-text-primary mb-3">
            How do you want to <span className="gradient-text">learn?</span>
          </h1>
          <p className="text-text-secondary max-w-lg mx-auto">Choose a learning mode. Your study material is loaded and ready!</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {MODES.map((mode, i) => {
            const Icon = mode.icon;
            return (
              <button key={mode.id} onClick={() => onSelectMode(mode.id)}
                className="glass-card rounded-2xl p-6 text-left card-hover group animate-slide-up"
                style={{ animationDelay: `${i * 0.1}s` }}>
                <div className={`w-14 h-14 rounded-2xl ${mode.iconBg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  <Icon size={26} className={mode.iconColor} />
                </div>
                <h3 className="text-lg font-bold text-text-primary mb-2 group-hover:text-primary-light transition-colors">{mode.title}</h3>
                <p className="text-sm text-text-secondary leading-relaxed">{mode.desc}</p>
                <div className={`mt-4 h-1 rounded-full bg-gradient-to-r ${mode.gradient} opacity-40 group-hover:opacity-100 transition-opacity`} />
              </button>
            );
          })}
        </div>
        <div className="mt-10 glass-card rounded-2xl p-6 animate-fade-in">
          <h3 className="text-sm font-semibold text-text-secondary mb-2 uppercase tracking-wider">Your Study Material</h3>
          <p className="text-sm text-text-muted leading-relaxed">{studyMaterial.slice(0, 200)}{studyMaterial.length > 200 ? '...' : ''}</p>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   Quiz Game
   ═══════════════════════════════════════════════════════════ */
function QuizGamePage({ studyMaterial, onBack, onHome, onModes, bgTheme, setBgTheme, colorMode, setColorMode }) {
  const questions = useMemo(() => generateQuiz(studyMaterial || ''), [studyMaterial]);
  const [ci, setCi] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState(null);
  const [showRes, setShowRes] = useState(false);
  const [done, setDone] = useState(false);
  const [streak, setStreak] = useState(0);
  const [anim, setAnim] = useState('');

  const cur = questions[ci];
  const progress = (ci / questions.length) * 100;

  const answer = (a) => {
    if (selected) return;
    setSelected(a); setShowRes(true);
    if (a === cur.correctAnswer) { setScore(s => s + 1); setStreak(s => s + 1); setAnim('correct'); }
    else { setStreak(0); setAnim('wrong'); }
  };
  const nextQ = () => { setAnim(''); if (ci + 1 >= questions.length) setDone(true); else { setCi(i => i + 1); setSelected(null); setShowRes(false); } };
  const restart = () => { setCi(0); setScore(0); setSelected(null); setShowRes(false); setDone(false); setStreak(0); setAnim(''); };

  if (done) {
    const pct = Math.round((score / questions.length) * 100);
    const emoji = pct >= 90 ? '🏆' : pct >= 70 ? '🌟' : pct >= 50 ? '👍' : '📚';
    const msg = pct >= 90 ? 'Outstanding!' : pct >= 70 ? 'Great job!' : pct >= 50 ? 'Good effort!' : 'Keep studying!';
    return (
      <div className="min-h-full"><Navbar title="Quiz Complete" onHome={onHome} bgTheme={bgTheme} setBgTheme={setBgTheme} colorMode={colorMode} setColorMode={setColorMode} />
        <div className="max-w-lg mx-auto px-4 py-16 text-center">
          <div className="animate-bounce-in"><div className="text-8xl mb-6">{emoji}</div><h1 className="text-4xl font-black text-text-primary mb-2">{msg}</h1><div className="text-6xl font-black gradient-text mb-2">{pct}%</div><p className="text-text-secondary text-lg mb-8">You got {score} out of {questions.length} correct</p></div>
          <div className="glass-card rounded-2xl p-6 mb-8 animate-slide-up"><div className="grid grid-cols-3 gap-4">
            <div><div className="text-2xl font-bold text-success">{score}</div><div className="text-xs text-text-muted">Correct</div></div>
            <div><div className="text-2xl font-bold text-error">{questions.length - score}</div><div className="text-xs text-text-muted">Wrong</div></div>
            <div><div className="text-2xl font-bold text-primary-light">{questions.length}</div><div className="text-xs text-text-muted">Total</div></div>
          </div></div>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button onClick={restart} className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl glass-card hover:bg-surface-hover text-text-primary font-semibold"><RotateCcw size={18} /> Try Again</button>
            <button onClick={onModes} className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-primary hover:bg-primary-dark text-white font-semibold"><Home size={18} /> Other Modes</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full"><Navbar title="Quiz Game" onBack={onBack} onHome={onHome} bgTheme={bgTheme} setBgTheme={setBgTheme} colorMode={colorMode} setColorMode={setColorMode} />
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-text-muted font-medium">Question {ci + 1} of {questions.length}</span>
          <div className="flex items-center gap-4">
            {streak >= 2 && <div className="flex items-center gap-1 text-accent-orange animate-bounce-in"><Zap size={14} /><span className="text-sm font-bold">{streak} streak!</span></div>}
            <div className="flex items-center gap-1.5"><Trophy size={14} className="text-primary-light" /><span className="text-sm font-bold text-text-primary">{score}</span></div>
          </div>
        </div>
        <div className="h-2 bg-surface-card rounded-full mb-8 overflow-hidden"><div className="h-full bg-gradient-to-r from-primary to-primary-light rounded-full transition-all duration-500 ease-out" style={{ width: `${progress}%` }} /></div>
        <div className={`glass-card rounded-2xl p-6 sm:p-8 mb-6 animate-scale-in ${anim === 'correct' ? 'ring-2 ring-success/50' : anim === 'wrong' ? 'animate-shake ring-2 ring-error/50' : ''}`}>
          <div className="text-xs text-primary-light font-semibold uppercase tracking-wider mb-3">Question {ci + 1}</div>
          <h2 className="text-lg sm:text-xl font-semibold text-text-primary leading-relaxed">{cur.question}</h2>
        </div>
        <div className="grid gap-3 mb-6">
          {cur.options.map((opt, i) => {
            const letter = ['A','B','C','D'][i];
            let bs = 'glass-card hover:bg-surface-hover hover:border-primary/30', ls = 'bg-surface-hover text-text-secondary';
            if (showRes) {
              if (opt === cur.correctAnswer) { bs = 'bg-success/10 border-success/40 ring-1 ring-success/30'; ls = 'bg-success text-white'; }
              else if (opt === selected) { bs = 'bg-error/10 border-error/40 ring-1 ring-error/30'; ls = 'bg-error text-white'; }
              else bs = 'glass-card opacity-50';
            }
            return (
              <button key={i} onClick={() => answer(opt)} disabled={showRes}
                className={`flex items-center gap-4 p-4 rounded-xl border border-border/30 transition-all duration-200 ${bs} ${!showRes ? 'card-hover' : ''} animate-slide-up`} style={{ animationDelay: `${i * 0.05}s` }}>
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-sm font-bold shrink-0 transition-colors ${ls}`}>
                  {showRes && opt === cur.correctAnswer ? <CheckCircle size={18} /> : showRes && opt === selected ? <XCircle size={18} /> : letter}
                </div>
                <span className="text-left text-sm sm:text-base text-text-primary font-medium">{opt}</span>
              </button>
            );
          })}
        </div>
        {showRes && (
          <div className="animate-slide-up">
            {selected === cur.correctAnswer
              ? <div className="glass-card rounded-xl p-4 border border-success/20 mb-4"><div className="flex items-center gap-2 text-success font-semibold mb-1"><CheckCircle size={18} /> Correct!</div><p className="text-sm text-text-secondary">{cur.explanation}</p></div>
              : <div className="glass-card rounded-xl p-4 border border-error/20 mb-4"><div className="flex items-center gap-2 text-error font-semibold mb-1"><XCircle size={18} /> Incorrect</div><p className="text-sm text-text-secondary">The correct answer was <strong className="text-success">{cur.correctAnswer}</strong></p></div>}
            <button onClick={nextQ} className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-primary hover:bg-primary-dark text-white font-semibold transition-all">
              {ci + 1 >= questions.length ? 'See Results' : 'Next Question'} <ArrowRight size={18} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   Fill in the Blank
   ═══════════════════════════════════════════════════════════ */
function FillBlankPage({ studyMaterial, onBack, onHome, onModes, bgTheme, setBgTheme, colorMode, setColorMode }) {
  const blanks = useMemo(() => generateFillBlanks(studyMaterial || ''), [studyMaterial]);
  const [ci, setCi] = useState(0);
  const [input, setInput] = useState('');
  const [showRes, setShowRes] = useState(false);
  const [correct, setCorrect] = useState(false);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [hint, setHint] = useState(false);
  const inputRef = useRef(null);
  const cur = blanks[ci];

  useEffect(() => { if (!showRes && inputRef.current) inputRef.current.focus(); }, [ci, showRes]);

  const check = () => { if (!input.trim()) return; const c = input.trim().toLowerCase() === cur.answer.toLowerCase(); setCorrect(c); setShowRes(true); if (c) setScore(s => s + 1); };
  const next = () => { if (ci + 1 >= blanks.length) setDone(true); else { setCi(i => i + 1); setInput(''); setShowRes(false); setCorrect(false); setHint(false); } };
  const restart = () => { setCi(0); setInput(''); setShowRes(false); setCorrect(false); setScore(0); setDone(false); setHint(false); };

  const parts = cur.sentence.split('______');

  if (done) {
    const pct = Math.round((score / blanks.length) * 100);
    const emoji = pct >= 90 ? '🎯' : pct >= 70 ? '✨' : pct >= 50 ? '💪' : '📖';
    return (
      <div className="min-h-full"><Navbar title="Complete!" onHome={onHome} bgTheme={bgTheme} setBgTheme={setBgTheme} colorMode={colorMode} setColorMode={setColorMode} />
        <div className="max-w-lg mx-auto px-4 py-16 text-center">
          <div className="animate-bounce-in"><div className="text-8xl mb-6">{emoji}</div><div className="text-6xl font-black gradient-text mb-2">{pct}%</div><p className="text-text-secondary text-lg mb-8">You filled {score} out of {blanks.length} blanks correctly</p></div>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button onClick={restart} className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl glass-card hover:bg-surface-hover text-text-primary font-semibold"><RotateCcw size={18} /> Try Again</button>
            <button onClick={onModes} className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-primary hover:bg-primary-dark text-white font-semibold"><Home size={18} /> Other Modes</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full"><Navbar title="Fill in the Blank" onBack={onBack} onHome={onHome} bgTheme={bgTheme} setBgTheme={setBgTheme} colorMode={colorMode} setColorMode={setColorMode} />
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-text-muted font-medium">{ci + 1} of {blanks.length}</span>
          <div className="flex items-center gap-1.5"><Trophy size={14} className="text-primary-light" /><span className="text-sm font-bold text-text-primary">{score}</span></div>
        </div>
        <div className="h-2 bg-surface-card rounded-full mb-8 overflow-hidden"><div className="h-full bg-gradient-to-r from-secondary to-secondary-light rounded-full transition-all duration-500" style={{ width: `${(ci / blanks.length) * 100}%` }} /></div>
        <div className="glass-card rounded-2xl p-6 sm:p-8 mb-6 animate-scale-in">
          <div className="text-xs text-secondary font-semibold uppercase tracking-wider mb-4">Fill in the missing word</div>
          <p className="text-lg sm:text-xl leading-relaxed text-text-primary">
            {parts[0]}
            <span className={`inline-block min-w-[80px] mx-1 px-3 py-0.5 rounded-lg text-center font-bold border-2 border-dashed ${showRes ? (correct ? 'bg-success/10 border-success/40 text-success' : 'bg-error/10 border-error/40 text-error') : 'bg-primary/10 border-primary/40 text-primary-light'}`}>
              {showRes ? (correct ? input : cur.answer) : (input || '?')}
            </span>
            {parts[1]}
          </p>
        </div>
        {!showRes && (
          <div className="animate-slide-up">
            <div className="flex gap-3 mb-4">
              <input ref={inputRef} type="text" value={input} onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') check(); }}
                placeholder="Type your answer..." className="flex-1 px-5 py-3 rounded-xl bg-surface-card border border-border text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-secondary/30 text-base font-medium transition-all" />
              <button onClick={check} disabled={!input.trim()} className={`px-6 py-3 rounded-xl font-semibold transition-all shrink-0 ${input.trim() ? 'bg-secondary hover:bg-secondary/80 text-white' : 'bg-surface-card text-text-muted cursor-not-allowed border border-border'}`}>Check</button>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setHint(!hint)} className="flex items-center gap-2 px-4 py-2 rounded-xl glass-card hover:bg-surface-hover text-text-secondary text-sm"><Lightbulb size={14} /> {hint ? 'Hide' : 'Show'} Hint</button>
              <button onClick={() => setInput(cur.answer)} className="flex items-center gap-2 px-4 py-2 rounded-xl glass-card hover:bg-surface-hover text-text-secondary text-sm"><Eye size={14} /> Reveal</button>
            </div>
            {hint && <div className="mt-3 glass-card rounded-xl p-3 animate-slide-down"><p className="text-sm text-text-secondary">💡 <strong>Hint:</strong> {cur.hint}</p></div>}
          </div>
        )}
        {showRes && (
          <div className="animate-slide-up">
            {correct
              ? <div className="glass-card rounded-xl p-4 border border-success/20 mb-4"><div className="flex items-center gap-2 text-success font-semibold"><CheckCircle size={18} /> Correct!</div></div>
              : <div className="glass-card rounded-xl p-4 border border-error/20 mb-4"><div className="flex items-center gap-2 text-error font-semibold mb-1"><XCircle size={18} /> Not quite!</div><p className="text-sm text-text-secondary">The answer was <strong className="text-success">{cur.answer}</strong></p></div>}
            <button onClick={next} className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-primary hover:bg-primary-dark text-white font-semibold">{ci + 1 >= blanks.length ? 'See Results' : 'Next'} <ArrowRight size={18} /></button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   Memory Game
   ═══════════════════════════════════════════════════════════ */
function MemoryGamePage({ studyMaterial, onBack, onHome, onModes, bgTheme, setBgTheme, colorMode, setColorMode }) {
  const pairs = useMemo(() => generateMemoryPairs(studyMaterial || ''), [studyMaterial]);
  const cards = useMemo(() => {
    const all = [];
    pairs.forEach(p => { all.push({ id: `t-${p.id}`, pairId: p.id, type: 'term', text: p.term }); all.push({ id: `d-${p.id}`, pairId: p.id, type: 'definition', text: p.definition }); });
    const s = [...all]; for (let i = s.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [s[i], s[j]] = [s[j], s[i]]; } return s;
  }, [pairs]);

  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState(new Set());
  const [moves, setMoves] = useState(0);
  const [time, setTime] = useState(0);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [wrong, setWrong] = useState(null);
  const lock = useRef(false);

  useEffect(() => { if (!running || done) return; const iv = setInterval(() => setTime(t => t + 1), 1000); return () => clearInterval(iv); }, [running, done]);

  useEffect(() => {
    if (flipped.length !== 2) return;
    lock.current = true;
    const [f, s] = flipped;
    const c1 = cards.find(c => c.id === f), c2 = cards.find(c => c.id === s);
    setMoves(m => m + 1);
    if (c1.pairId === c2.pairId && c1.type !== c2.type) {
      setTimeout(() => { setMatched(prev => { const n = new Set(prev); n.add(c1.pairId); return n; }); setFlipped([]); lock.current = false; if (matched.size + 1 >= pairs.length) { setDone(true); setRunning(false); } }, 600);
    } else {
      setWrong(flipped); setTimeout(() => { setFlipped([]); setWrong(null); lock.current = false; }, 1000);
    }
  }, [flipped]);

  const clickCard = (id) => { if (lock.current || flipped.includes(id) || matched.has(cards.find(c => c.id === id)?.pairId)) return; if (!running) setRunning(true); setFlipped(p => p.length >= 2 ? p : [...p, id]); };
  const restart = () => { setFlipped([]); setMatched(new Set()); setMoves(0); setTime(0); setRunning(false); setDone(false); setWrong(null); lock.current = false; };
  const fmt = (s) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;

  if (done) {
    return (
      <div className="min-h-full"><Navbar title="You Win!" onHome={onHome} bgTheme={bgTheme} setBgTheme={setBgTheme} colorMode={colorMode} setColorMode={setColorMode} />
        <div className="max-w-lg mx-auto px-4 py-16 text-center">
          <div className="animate-bounce-in"><div className="text-8xl mb-4">🎉</div><h1 className="text-4xl font-black text-text-primary mb-4">Congratulations!</h1><p className="text-text-secondary text-lg mb-8">All pairs matched!</p></div>
          <div className="glass-card rounded-2xl p-6 mb-8"><div className="grid grid-cols-3 gap-4">
            <div><div className="text-2xl font-bold text-primary-light">{moves}</div><div className="text-xs text-text-muted">Moves</div></div>
            <div><div className="text-2xl font-bold text-secondary">{fmt(time)}</div><div className="text-xs text-text-muted">Time</div></div>
            <div><div className="text-2xl font-bold text-accent-pink">{pairs.length}</div><div className="text-xs text-text-muted">Pairs</div></div>
          </div></div>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button onClick={restart} className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl glass-card hover:bg-surface-hover text-text-primary font-semibold"><RotateCcw size={18} /> Play Again</button>
            <button onClick={onModes} className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-primary hover:bg-primary-dark text-white font-semibold"><Home size={18} /> Other Modes</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full"><Navbar title="Memory Game" onBack={onBack} onHome={onHome} bgTheme={bgTheme} setBgTheme={setBgTheme} colorMode={colorMode} setColorMode={setColorMode} />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex items-center justify-between mb-6 glass-card rounded-xl px-4 py-3">
          <div className="flex items-center gap-2"><Layers size={16} className="text-accent-pink" /><span className="text-sm font-medium text-text-secondary">{matched.size}/{pairs.length} matched</span></div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5"><Trophy size={14} className="text-primary-light" /><span className="text-sm font-medium text-text-secondary">{moves} moves</span></div>
            <div className="flex items-center gap-1.5"><Clock size={14} className="text-secondary" /><span className="text-sm font-mono font-medium text-text-secondary">{fmt(time)}</span></div>
          </div>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 sm:gap-4">
          {cards.map(card => {
            const isF = flipped.includes(card.id), isM = matched.has(card.pairId), isW = wrong?.includes(card.id);
            return (
              <button key={card.id} onClick={() => clickCard(card.id)} disabled={isM}
                className={`relative rounded-2xl transition-all duration-300 cursor-pointer ${isM ? 'opacity-40 scale-95' : isW ? 'animate-shake' : 'hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/20'}`}
                style={{ perspective: '1000px', aspectRatio: '3/4' }}>
                <div className="absolute inset-0 transition-transform duration-500" style={{ transformStyle: 'preserve-3d', transform: isF || isM ? 'rotateY(180deg)' : 'rotateY(0deg)' }}>
                  <div className="absolute inset-0 rounded-2xl glass-card glow-border flex items-center justify-center" style={{ backfaceVisibility: 'hidden' }}><div className="text-4xl opacity-30">?</div></div>
                  <div className={`absolute inset-0 rounded-2xl flex items-center justify-center p-3 text-center ${card.type === 'term' ? 'bg-gradient-to-br from-primary/20 to-primary/10 border border-primary/30' : 'bg-gradient-to-br from-secondary/20 to-secondary/10 border border-secondary/30'}`}
                    style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
                    <div><div className={`text-[10px] uppercase tracking-wider font-bold mb-1 ${card.type === 'term' ? 'text-primary-light' : 'text-secondary'}`}>{card.type}</div>
                      <p className={`font-semibold leading-tight text-text-primary ${card.text.length > 30 ? 'text-xs' : card.text.length > 15 ? 'text-sm' : 'text-base'}`}>{card.text}</p></div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
        <div className="text-center mt-6"><button onClick={restart} className="flex items-center gap-2 px-5 py-2.5 rounded-xl glass-card hover:bg-surface-hover text-text-secondary text-sm font-medium mx-auto"><RotateCcw size={14} /> Restart</button></div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   Mind Map (Improved with Sub-branches)
   ═══════════════════════════════════════════════════════════ */
function MindmapPage({ studyMaterial, onBack, onHome, onModes, bgTheme, setBgTheme, colorMode, setColorMode }) {
  const mindmap = useMemo(() => generateMindmap(studyMaterial || ''), [studyMaterial]);
  const [scale, setScale] = useState(0.85);
  const [sel, setSel] = useState(null);
  const branches = mindmap.branches;

  const cx = 600, cy = 400, r = 260;
  const mainPos = branches.map((_, i) => {
    const angle = (i / branches.length) * 2 * Math.PI - Math.PI / 2;
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle), angle };
  });

  // Sub-branch positions: radiate outward from parent
  const subPositions = branches.map((b, i) => {
    const parent = mainPos[i];
    const subs = b.subBranches || [];
    const sr = 110;
    const spreadAngle = Math.PI * 0.6;
    return subs.map((_, j) => {
      const baseAngle = parent.angle;
      const offset = subs.length > 1
        ? (j / (subs.length - 1) - 0.5) * spreadAngle
        : 0;
      const subAngle = baseAngle + offset;
      return {
        x: parent.x + sr * Math.cos(subAngle),
        y: parent.y + sr * Math.sin(subAngle),
      };
    });
  });

  return (
    <div className="min-h-full flex flex-col"><Navbar title="Mind Map" onBack={onBack} onHome={onHome} bgTheme={bgTheme} setBgTheme={setBgTheme} colorMode={colorMode} setColorMode={setColorMode} />
      <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-border/30">
        <div className="flex items-center gap-2">
          <button onClick={() => setScale(s => Math.max(0.3, s - 0.1))} className="p-2 rounded-xl glass-card hover:bg-surface-hover text-text-secondary"><ZoomOut size={16} /></button>
          <span className="text-xs text-text-muted w-12 text-center font-mono">{Math.round(scale * 100)}%</span>
          <button onClick={() => setScale(s => Math.min(2.0, s + 0.1))} className="p-2 rounded-xl glass-card hover:bg-surface-hover text-text-secondary"><ZoomIn size={16} /></button>
          <button onClick={() => setScale(0.85)} className="p-2 rounded-xl glass-card hover:bg-surface-hover text-text-secondary"><Maximize2 size={16} /></button>
        </div>
        <button onClick={onModes} className="flex items-center gap-2 px-4 py-2 rounded-xl glass-card hover:bg-surface-hover text-text-secondary text-sm"><Home size={14} /> Modes</button>
      </div>
      <div className="flex-1 overflow-auto">
        <div className="min-w-[1200px] min-h-[800px] relative" style={{ transform: `scale(${scale})`, transformOrigin: 'center center' }}>
          <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1200 800">
            {/* Main branch lines from center */}
            {mainPos.map((p, i) => (
              <g key={`main-${i}`}>
                <line x1={cx} y1={cy} x2={p.x} y2={p.y} stroke={branches[i].color} strokeWidth="2.5" strokeOpacity="0.5" />
                <circle r="3" fill={branches[i].color} opacity="0.7">
                  <animateMotion dur={`${2 + i * 0.5}s`} repeatCount="indefinite" path={`M${cx},${cy} L${p.x},${p.y}`} />
                </circle>
              </g>
            ))}
            {/* Sub-branch lines from parent to sub-branch */}
            {branches.map((b, i) =>
              (b.subBranches || []).map((_, j) => {
                const parent = mainPos[i];
                const sub = subPositions[i]?.[j];
                if (!sub) return null;
                return (
                  <line key={`sub-${i}-${j}`}
                    x1={parent.x} y1={parent.y} x2={sub.x} y2={sub.y}
                    stroke={b.color} strokeWidth="1.5" strokeOpacity="0.3" strokeDasharray="4,3" />
                );
              })
            )}
          </svg>

          {/* Central node */}
          <div className="absolute animate-bounce-in" style={{ left: cx, top: cy, transform: 'translate(-50%, -50%)' }}>
            <div className="relative"><div className="absolute inset-0 rounded-full bg-primary/30 blur-xl animate-pulse-glow" />
              <div className="relative w-44 h-44 rounded-full bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center shadow-2xl shadow-primary/30 border-2 border-primary-light/30">
                <div className="text-center px-4"><div className="text-2xl mb-1">🧠</div><h2 className="text-sm font-bold text-white leading-tight">{mindmap.central.length > 30 ? mindmap.central.slice(0, 27) + '...' : mindmap.central}</h2></div>
              </div>
            </div>
          </div>

          {/* Main branch nodes */}
          {branches.map((b, i) => {
            const p = mainPos[i]; const isSel = sel === b.id;
            return (
              <div key={`branch-${b.id}`} className="absolute animate-scale-in cursor-pointer" style={{ left: p.x, top: p.y, transform: 'translate(-50%, -50%)', animationDelay: `${i * 0.1 + 0.3}s`, animationFillMode: 'both' }}
                onClick={() => setSel(isSel ? null : b.id)}>
                <div className={`relative transition-all duration-300 ${isSel ? 'scale-110' : 'hover:scale-105'}`}>
                  <div className="w-36 sm:w-40 rounded-2xl p-4 text-center shadow-lg border transition-all" style={{ backgroundColor: `${b.color}15`, borderColor: isSel ? b.color : `${b.color}30`, boxShadow: isSel ? `0 0 30px ${b.color}30` : undefined }}>
                    <div className="w-8 h-8 rounded-lg mx-auto mb-2 flex items-center justify-center" style={{ backgroundColor: `${b.color}25` }}><div className="w-3 h-3 rounded-full" style={{ backgroundColor: b.color }} /></div>
                    <h3 className="text-xs sm:text-sm font-bold text-text-primary leading-tight">{b.label.length > 25 ? b.label.slice(0, 22) + '...' : b.label}</h3>
                    {(b.subBranches || []).length > 0 && (
                      <div className="text-[10px] text-text-muted mt-1">{b.subBranches.length} sub-topics</div>
                    )}
                  </div>
                  {isSel && <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 z-20 w-60 glass-card rounded-xl p-3 text-left animate-slide-up shadow-xl"><p className="text-xs text-text-secondary leading-relaxed">{b.detail}</p></div>}
                </div>
              </div>
            );
          })}

          {/* Sub-branch nodes */}
          {branches.map((b, i) =>
            (b.subBranches || []).map((sub, j) => {
              const sp = subPositions[i]?.[j];
              if (!sp) return null;
              const isSubSel = sel === sub.id;
              return (
                <div key={`sub-${i}-${j}`} className="absolute animate-scale-in cursor-pointer"
                  style={{
                    left: sp.x, top: sp.y,
                    transform: 'translate(-50%, -50%)',
                    animationDelay: `${i * 0.1 + j * 0.08 + 0.5}s`,
                    animationFillMode: 'both'
                  }}
                  onClick={(e) => { e.stopPropagation(); setSel(isSubSel ? null : sub.id); }}
                >
                  <div className={`transition-all duration-300 ${isSubSel ? 'scale-110' : 'hover:scale-105'}`}>
                    <div className="w-24 sm:w-28 rounded-xl p-2.5 text-center shadow-md border transition-all"
                      style={{
                        backgroundColor: `${b.color}10`,
                        borderColor: isSubSel ? b.color : `${b.color}20`,
                        boxShadow: isSubSel ? `0 0 20px ${b.color}20` : undefined,
                      }}
                    >
                      <span className="text-[11px] font-semibold text-text-primary leading-tight block">
                        {sub.label.length > 20 ? sub.label.slice(0, 18) + '...' : sub.label}
                      </span>
                    </div>
                    {isSubSel && (
                      <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1 z-20 w-52 glass-card rounded-xl p-2.5 text-left animate-slide-up shadow-xl">
                        <p className="text-xs text-text-secondary leading-relaxed">{sub.detail}</p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   Video Creator
   ═══════════════════════════════════════════════════════════ */
const SLIDE_COLORS = ['from-[#6C5CE7] to-[#A29BFE]','from-[#00CEC9] to-[#55EFC4]','from-[#FD79A8] to-[#FDCB6E]','from-[#E17055] to-[#6C5CE7]','from-[#FDCB6E] to-[#E17055]','from-[#A29BFE] to-[#FD79A8]'];

function VideoPage({ studyMaterial, onBack, onHome, onModes, bgTheme, setBgTheme, colorMode, setColorMode }) {
  const slides = useMemo(() => generateVideoSlides(studyMaterial || ''), [studyMaterial]);
  const [ci, setCi] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [pv, setPv] = useState(0);
  const iv = useRef(null);
  const slide = slides[ci];
  const grad = SLIDE_COLORS[ci % SLIDE_COLORS.length];

  useEffect(() => { if (playing) { iv.current = setInterval(() => { setCi(p => { if (p + 1 >= slides.length) { setPlaying(false); return p; } setPv(0); return p + 1; }); }, 5000); } return () => clearInterval(iv.current); }, [playing, slides.length]);
  useEffect(() => { setPv(0); let c = 0; const n = slide?.points?.length || 0; const t = setInterval(() => { c++; setPv(c); if (c >= n) clearInterval(t); }, 300); return () => clearInterval(t); }, [ci]);

  return (
    <div className="min-h-full flex flex-col"><Navbar title="Video Creator" onBack={onBack} onHome={onHome} bgTheme={bgTheme} setBgTheme={setBgTheme} colorMode={colorMode} setColorMode={setColorMode} />
      <div className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-4xl">
          <div key={ci} className="relative rounded-3xl overflow-hidden shadow-2xl animate-scale-in" style={{ aspectRatio: '16/9' }}>
            <div className={`absolute inset-0 bg-gradient-to-br ${grad} opacity-90`} />
            <div className="absolute inset-0 overflow-hidden"><div className="absolute -top-20 -right-20 w-60 h-60 bg-white/5 rounded-full blur-2xl" /><div className="absolute -bottom-20 -left-20 w-48 h-48 bg-white/5 rounded-full blur-2xl" /></div>
            <div className="relative h-full flex flex-col justify-center px-8 sm:px-16 py-10">
              <div className="absolute top-4 right-6 text-white/30 text-sm font-mono">{ci + 1} / {slides.length}</div>
              <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white mb-6 sm:mb-8 leading-tight animate-slide-down">{slide.title}</h2>
              <ul className="space-y-3 sm:space-y-4">
                {slide.points.map((pt, i) => (
                  <li key={i} className={`flex items-start gap-3 transition-all duration-500 ${i < pv ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-8'}`}>
                    <div className="w-2 h-2 rounded-full bg-white/60 mt-2 shrink-0" /><span className="text-sm sm:text-lg text-white/90 leading-relaxed">{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
      <div className="px-4 sm:px-8 pb-6"><div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-2 mb-4">{slides.map((_, i) => (<button key={i} onClick={() => { setPv(0); setCi(i); }} className={`h-1.5 rounded-full transition-all duration-300 flex-1 ${i === ci ? 'bg-primary' : i < ci ? 'bg-primary/40' : 'bg-surface-card'}`} />))}</div>
        <div className="flex items-center justify-between">
          <button onClick={onModes} className="flex items-center gap-2 px-4 py-2 rounded-xl glass-card hover:bg-surface-hover text-text-secondary text-sm"><Home size={14} /> Modes</button>
          <div className="flex items-center gap-2">
            <button onClick={() => { if (ci > 0) { setPv(0); setCi(ci - 1); } }} disabled={ci === 0} className="p-3 rounded-xl glass-card hover:bg-surface-hover text-text-secondary disabled:opacity-30 disabled:cursor-not-allowed"><SkipBack size={18} /></button>
            <button onClick={() => setPlaying(!playing)} className="p-4 rounded-2xl bg-primary hover:bg-primary-dark text-white shadow-lg shadow-primary/30">{playing ? <Pause size={22} /> : <Play size={22} />}</button>
            <button onClick={() => { if (ci < slides.length - 1) { setPv(0); setCi(ci + 1); } }} disabled={ci >= slides.length - 1} className="p-3 rounded-xl glass-card hover:bg-surface-hover text-text-secondary disabled:opacity-30 disabled:cursor-not-allowed"><SkipForward size={18} /></button>
          </div>
          <button onClick={() => { setCi(0); setPlaying(false); setPv(0); }} className="flex items-center gap-2 px-4 py-2 rounded-xl glass-card hover:bg-surface-hover text-text-secondary text-sm"><RotateCcw size={14} /> Restart</button>
        </div>
      </div></div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   Main App — State-based routing with Theme, History & Color Mode
   ═══════════════════════════════════════════════════════════ */
export default function App() {
  const [page, setPage] = useState('home');
  const [studyMaterial, setStudyMaterial] = useState('');

  // Color theme
  const [bgTheme, setBgTheme] = useState(() => {
    try { return localStorage.getItem('creativeai-bg-theme') || 'deepOcean'; } catch { return 'deepOcean'; }
  });

  // Light / Dark mode
  const [colorMode, setColorMode] = useState(() => {
    try { return localStorage.getItem('creativeai-color-mode') || 'dark'; } catch { return 'dark'; }
  });

  // Study history
  const [history, setHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem('creativeai-history')) || []; } catch { return []; }
  });

  // Persist settings
  useEffect(() => {
    try { localStorage.setItem('creativeai-bg-theme', bgTheme); } catch {}
  }, [bgTheme]);

  useEffect(() => {
    try { localStorage.setItem('creativeai-color-mode', colorMode); } catch {}
  }, [colorMode]);

  useEffect(() => {
    try { localStorage.setItem('creativeai-history', JSON.stringify(history)); } catch {}
  }, [history]);

  // Add to history when starting learning
  const addToHistory = (text) => {
    const entry = {
      id: Date.now(),
      preview: text.slice(0, 150).trim(),
      fullText: text,
      timestamp: Date.now(),
      wordCount: text.split(/\s+/).filter(Boolean).length,
    };
    setHistory(prev => {
      const filtered = prev.filter(h => h.fullText !== text);
      return [entry, ...filtered].slice(0, 20);
    });
  };

  const deleteFromHistory = (id) => {
    setHistory(prev => prev.filter(h => h.id !== id));
  };

  const clearHistory = () => {
    setHistory([]);
  };

  const loadFromHistory = (entry) => {
    setStudyMaterial(entry.fullText);
    setPage('home');
  };

  // Compute theme CSS variables
  const themeStyles = useMemo(() => {
    const t = BG_THEMES[bgTheme] || BG_THEMES.deepOcean;
    const isLight = colorMode === 'light';
    const lt = t.light;

    return {
      '--color-surface': isLight ? lt.surface : t.surface,
      '--color-surface-light': isLight ? lt.surfaceLight : t.surfaceLight,
      '--color-surface-card': isLight ? lt.surfaceCard : t.surfaceCard,
      '--color-surface-hover': isLight ? lt.surfaceHover : t.surfaceHover,
      '--color-border': isLight ? lt.border : t.border,
      '--color-primary': t.primary,
      '--color-primary-light': isLight ? t.primaryDark : t.primaryLight,
      '--color-primary-dark': t.primaryDark,
      '--color-secondary': t.secondary,
      '--color-secondary-light': isLight ? t.secondary : t.secondaryLight,
      '--color-text-primary': isLight ? '#1A1A2E' : '#FFFFFF',
      '--color-text-secondary': isLight ? '#555770' : '#B2BEC3',
      '--color-text-muted': isLight ? '#8890A5' : '#636E72',
      '--color-accent-pink': t.accentPink,
      '--color-accent-orange': t.accentOrange,
      '--color-accent-red': t.accentRed,
      '--color-accent-blue': t.accentBlue,
      '--color-success': isLight ? '#00956F' : '#00B894',
      '--color-error': isLight ? '#C02020' : '#D63031',
      '--glass-card-bg': isLight ? lt.glassCardBg : t.glassCardBg,
      '--glass-card-border': isLight ? lt.glassCardBorder : t.glassCardBorder,
      '--gradient-text': isLight ? lt.gradientText : t.gradientText,
      '--glow-color': isLight
        ? lt.glassCardBorder.replace('0.18', '0.15')
        : t.glassCardBorder.replace('0.15', '0.2'),
      '--glow-color-inner': isLight
        ? lt.glassCardBorder.replace('0.18', '0.05')
        : t.glassCardBorder.replace('0.15', '0.05'),
      '--card-hover-shadow': isLight
        ? lt.glassCardBorder.replace('0.18', '0.25')
        : t.glassCardBorder.replace('0.15', '0.3'),
      '--card-hover-border': isLight
        ? lt.glassCardBorder.replace('0.18', '0.35')
        : t.glassCardBorder.replace('0.15', '0.4'),
      background: isLight ? lt.surface : t.surface,
      color: isLight ? '#1A1A2E' : '#FFFFFF',
    };
  }, [bgTheme, colorMode]);

  const goHome = () => setPage('home');
  const goModes = () => setPage('select');
  const goBack = () => setPage('select');
  const goHistory = () => setPage('history');

  const themeProps = { bgTheme, setBgTheme, colorMode, setColorMode };

  const handleStart = () => {
    if (studyMaterial.trim().length > 20) {
      addToHistory(studyMaterial);
      setPage('select');
    }
  };

  const renderPage = () => {
    switch (page) {
      case 'home':
        return <HomePage studyMaterial={studyMaterial} setStudyMaterial={setStudyMaterial} onStart={handleStart} onHistory={goHistory} history={history} {...themeProps} />;
      case 'history':
        return <HistoryPage history={history} onLoadEntry={loadFromHistory} onDeleteEntry={deleteFromHistory} onClearHistory={clearHistory} onBack={goHome} onHome={goHome} {...themeProps} />;
      case 'select':
        return <SelectModePage studyMaterial={studyMaterial} onSelectMode={(m) => setPage(m)} onBack={goHome} onHome={goHome} {...themeProps} />;
      case 'quiz':
        return <QuizGamePage studyMaterial={studyMaterial} onBack={goBack} onHome={goHome} onModes={goModes} {...themeProps} />;
      case 'fillblank':
        return <FillBlankPage studyMaterial={studyMaterial} onBack={goBack} onHome={goHome} onModes={goModes} {...themeProps} />;
      case 'memory':
        return <MemoryGamePage studyMaterial={studyMaterial} onBack={goBack} onHome={goHome} onModes={goModes} {...themeProps} />;
      case 'mindmap':
        return <MindmapPage studyMaterial={studyMaterial} onBack={goBack} onHome={goHome} onModes={goModes} {...themeProps} />;
      case 'video':
        return <VideoPage studyMaterial={studyMaterial} onBack={goBack} onHome={goHome} onModes={goModes} {...themeProps} />;
      default:
        return <HomePage studyMaterial={studyMaterial} setStudyMaterial={setStudyMaterial} onStart={handleStart} onHistory={goHistory} history={history} {...themeProps} />;
    }
  };

  return (
    <div className="min-h-screen" style={themeStyles}>
      {renderPage()}
    </div>
  );
}
