// Content Generator — parse study material into structured data for each game mode

function splitIntoSentences(text) {
  return text
    .replace(/\n+/g, '. ')
    .split(/(?<=[.!?])\s+/)
    .map(s => s.trim())
    .filter(s => s.length > 15 && s.split(' ').length >= 4);
}

function extractKeywords(sentence) {
  const stopWords = new Set([
    'the','a','an','is','are','was','were','be','been','being','have','has','had',
    'do','does','did','will','would','could','should','may','might','shall','can',
    'need','dare','ought','used','to','of','in','for','on','with','at','by','from',
    'as','into','through','during','before','after','above','below','between','out',
    'off','over','under','again','further','then','once','here','there','when','where',
    'why','how','all','each','every','both','few','more','most','other','some','such',
    'no','nor','not','only','own','same','so','than','too','very','just','because',
    'but','and','or','if','while','that','this','what','which','who','whom','these',
    'those','it','its','they','them','their','we','us','our','you','your','he','him',
    'his','she','her','also','about','up','make','like','time','many',
  ]);
  return sentence
    .replace(/[^a-zA-Z\s]/g, '')
    .split(/\s+/)
    .filter(w => w.length > 3 && !stopWords.has(w.toLowerCase()));
}

function shuffleArray(arr) {
  const s = [...arr];
  for (let i = s.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [s[i], s[j]] = [s[j], s[i]];
  }
  return s;
}

export function generateQuiz(text) {
  const sentences = splitIntoSentences(text);
  if (sentences.length < 2) return getDefaultQuiz();
  const allKw = new Set();
  sentences.forEach(s => extractKeywords(s).forEach(k => allKw.add(k.toLowerCase())));
  const pool = [...allKw];
  const questions = [];
  for (let i = 0; i < Math.min(sentences.length, 10); i++) {
    const s = sentences[i];
    const kws = extractKeywords(s);
    if (!kws.length) continue;
    const target = kws[Math.floor(Math.random() * kws.length)];
    const distractors = pool.filter(k => k.toLowerCase() !== target.toLowerCase()).sort(() => Math.random() - 0.5).slice(0, 3);
    while (distractors.length < 3) distractors.push(['concept','element','factor','component','principle'][distractors.length] || 'option');
    questions.push({
      id: i,
      question: `Based on: "${s.length > 120 ? s.slice(0, 120) + '...' : s}" — Which key term appears?`,
      options: shuffleArray([target, ...distractors]),
      correctAnswer: target,
      explanation: s,
    });
  }
  return questions.length > 0 ? questions : getDefaultQuiz();
}

function getDefaultQuiz() {
  return [{ id: 0, question: 'Please paste study material on the home page first!', options: ['Go back','Try again','Home','Okay'], correctAnswer: 'Go back', explanation: 'Navigate home and paste your study notes.' }];
}

export function generateFillBlanks(text) {
  const sentences = splitIntoSentences(text);
  if (sentences.length < 2) return [{ id: 0, sentence: 'Please paste some ______ material first!', answer: 'study', hint: '5 letters, starts with "s"', originalSentence: 'Please paste some study material first!' }];
  const blanks = [];
  for (let i = 0; i < Math.min(sentences.length, 10); i++) {
    const s = sentences[i];
    const kws = extractKeywords(s);
    if (!kws.length) continue;
    const word = kws[Math.floor(Math.random() * kws.length)];
    const bs = s.replace(new RegExp(`\\b${word}\\b`, 'i'), '______');
    if (bs !== s) blanks.push({ id: i, sentence: bs, answer: word.toLowerCase(), hint: `${word.length} letters, starts with "${word[0]}"`, originalSentence: s });
  }
  return blanks.length > 0 ? blanks : [{ id: 0, sentence: 'Please paste some ______ material first!', answer: 'study', hint: '5 letters', originalSentence: 'Please paste some study material first!' }];
}

export function generateMemoryPairs(text) {
  const sentences = splitIntoSentences(text);
  if (sentences.length < 3) return getDefaultMemoryPairs();
  const pairs = [], used = new Set();
  for (const s of sentences) {
    if (pairs.length >= 6) break;
    const kws = extractKeywords(s);
    if (!kws.length) continue;
    const term = kws[0];
    if (used.has(term.toLowerCase())) continue;
    used.add(term.toLowerCase());
    pairs.push({ id: pairs.length, term, definition: s.length > 60 ? s.slice(0, 57) + '...' : s });
  }
  return pairs.length >= 3 ? pairs : getDefaultMemoryPairs();
}

function getDefaultMemoryPairs() {
  return [
    { id: 0, term: 'Photosynthesis', definition: 'Plants convert sunlight into energy' },
    { id: 1, term: 'Mitosis', definition: 'Cell division creating identical copies' },
    { id: 2, term: 'Osmosis', definition: 'Water movement through a membrane' },
    { id: 3, term: 'Gravity', definition: 'Force attracting objects with mass' },
    { id: 4, term: 'Atom', definition: 'Smallest unit of a chemical element' },
    { id: 5, term: 'DNA', definition: 'Molecule carrying genetic instructions' },
  ];
}

/* ═══════════════════════════════════════════════════════════
   Improved Mind Map Generator (Hierarchical with Sub-branches)
   ═══════════════════════════════════════════════════════════ */

function extractCentralTopic(text) {
  const words = extractKeywords(text);
  // Count word frequency
  const freq = {};
  words.forEach(w => {
    const lower = w.toLowerCase();
    freq[lower] = (freq[lower] || 0) + 1;
  });

  // Sort by frequency, take top 2-3 most common meaningful words
  const sorted = Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([word]) => word.charAt(0).toUpperCase() + word.slice(1));

  return sorted.join(' & ') || 'Study Topic';
}

function extractBranchLabel(text) {
  const kws = extractKeywords(text);
  if (kws.length === 0) return null;

  // Take the first keyword and find neighboring words for context
  const words = text.split(/\s+/);
  const firstKwIndex = words.findIndex(
    w => w.replace(/[^a-zA-Z]/g, '').toLowerCase() === kws[0].toLowerCase()
  );

  if (firstKwIndex === -1) {
    return kws.slice(0, 3).map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
  }

  // Take a window of 2-4 words around the first keyword
  const start = Math.max(0, firstKwIndex);
  const end = Math.min(words.length, start + 4);
  const phrase = words.slice(start, end)
    .map(w => w.replace(/[^a-zA-Z\s\-]/g, ''))
    .filter(w => w.length > 0)
    .join(' ');

  // Capitalize first letter
  if (!phrase) return kws.slice(0, 3).join(' ');
  return phrase.charAt(0).toUpperCase() + phrase.slice(1);
}

export function generateMindmap(text) {
  // 1. Split into paragraphs (double-newline separated)
  const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim().length > 0);

  // 2. If no paragraphs found, fall back to grouping lines
  let sections;
  if (paragraphs.length >= 2) {
    sections = paragraphs;
  } else {
    const lines = text.split('\n').filter(l => l.trim().length > 0);
    if (lines.length < 2) {
      return getDefaultMindmap();
    }
    sections = [];
    for (let i = 0; i < lines.length; i += 2) {
      sections.push(lines.slice(i, i + 2).join('. '));
    }
  }

  // 3. Extract central topic using word frequency analysis
  const central = extractCentralTopic(text);

  // 4. Build hierarchical branches (main + sub-branches)
  const colors = ['#6C5CE7','#00CEC9','#FD79A8','#FDCB6E','#E17055','#74B9FF','#A29BFE','#55EFC4','#E056A0','#F0A04B'];
  const branches = [];

  for (let i = 0; i < Math.min(sections.length, 10); i++) {
    const section = sections[i];
    const sentences = section
      .split(/(?<=[.!?])\s+/)
      .map(s => s.trim())
      .filter(s => s.length > 10);

    // Main branch label: extract a concise phrase
    const mainLabel = extractBranchLabel(section);
    if (!mainLabel) continue;

    // Sub-branches: one per sentence within the paragraph (skip first as it's the main label source)
    const subBranches = [];
    const usedLabels = new Set([mainLabel.toLowerCase()]);

    for (let j = 0; j < Math.min(sentences.length, 5); j++) {
      const subLabel = extractBranchLabel(sentences[j]);
      if (subLabel && !usedLabels.has(subLabel.toLowerCase())) {
        usedLabels.add(subLabel.toLowerCase());
        subBranches.push({
          id: `${branches.length}-${j}`,
          label: subLabel,
          detail: sentences[j].length > 100 ? sentences[j].slice(0, 97) + '...' : sentences[j],
        });
      }
    }

    branches.push({
      id: branches.length,
      label: mainLabel,
      detail: section.length > 120 ? section.slice(0, 117) + '...' : section,
      color: colors[branches.length % colors.length],
      subBranches: subBranches,
    });
  }

  if (branches.length === 0) {
    return getDefaultMindmap();
  }

  return { central, branches };
}

function getDefaultMindmap() {
  return {
    central: 'Study Topic',
    branches: [
      { id: 0, label: 'Key Concept 1', detail: 'Add your study notes to generate a mind map', color: '#6C5CE7', subBranches: [] },
      { id: 1, label: 'Key Concept 2', detail: 'The mindmap will organize your content', color: '#00CEC9', subBranches: [] },
      { id: 2, label: 'Key Concept 3', detail: 'Break down complex topics into branches', color: '#FD79A8', subBranches: [] },
      { id: 3, label: 'Key Concept 4', detail: 'See connections between ideas', color: '#FDCB6E', subBranches: [] },
    ],
  };
}

export function generateVideoSlides(text) {
  const paragraphs = text.split('\n\n').filter(p => p.trim().length > 0);
  const defaultSlides = [
    { id: 0, title: 'Welcome to Creative AI', points: ['Paste your study material on the home page','Choose Video Creator mode','Watch your notes come alive!'] },
    { id: 1, title: 'How It Works', points: ['Your text is split into slides','Each section becomes a visual slide','Navigate through your content easily'] },
  ];
  if (paragraphs.length === 0) {
    const lines = text.split('\n').filter(l => l.trim().length > 0);
    if (lines.length < 2) return defaultSlides;
    const slides = [];
    for (let i = 0; i < lines.length; i += 3) {
      const chunk = lines.slice(i, i + 3);
      const kws = extractKeywords(chunk[0]);
      slides.push({ id: slides.length, title: kws.slice(0, 4).join(' ') || `Section ${slides.length + 1}`, points: chunk.map(l => l.trim()) });
    }
    return slides.length > 0 ? slides : defaultSlides;
  }
  return paragraphs.map((para, i) => {
    const lines = para.split('\n').filter(l => l.trim());
    const kws = extractKeywords(lines[0] || '');
    return { id: i, title: kws.slice(0, 4).join(' ') || `Section ${i + 1}`, points: lines.map(l => l.trim()).slice(0, 5) };
  });
}
