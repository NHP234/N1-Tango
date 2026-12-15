import React, { useState, useEffect, useMemo } from 'react';
import Header from './components/Header';
import ScopeModal from './components/ScopeModal';
import QuizMode from './components/QuizMode';
import WrittenMode from './components/WrittenMode';
import DictionaryView from './components/DictionaryView';
import MistakeView from './components/MistakeView';
import { 
  getMistakes, 
  recordMistake, 
  removeMistake, 
  clearAllMistakes,
  getStarred,
  toggleStarWord,
  getSettings,
  saveSettings,
  getSavedScope,
  saveSavedScope 
} from './utils/storage';
import { SlidersHorizontal, BookOpen } from 'lucide-react';

export default function App() {
  const [allVocab, setAllVocab] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // User state
  const [currentTab, setCurrentTab] = useState('quiz'); // 'quiz' | 'written' | 'dictionary' | 'mistakes'
  const [settings, setSettings] = useState(getSettings());
  const [mistakes, setMistakes] = useState(getMistakes());
  const [starredSet, setStarredSet] = useState(getStarred());

  // Scope selection
  const [isScopeModalOpen, setIsScopeModalOpen] = useState(false);
  const [selectedSections, setSelectedSections] = useState([]); // array of 'chId_secId'
  const [quizCustomPool, setQuizCustomPool] = useState(null);

  // Apply theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme);
  }, [settings.theme]);

  // Load database on mount
  useEffect(() => {
    async function loadData() {
      try {
        const [vocabRes, metaRes] = await Promise.all([
          fetch('/data/n1_vocab.json'),
          fetch('/data/chapters_meta.json')
        ]);
        const vocabData = await vocabRes.json();
        const metaData = await metaRes.json();

        setAllVocab(vocabData);
        setChapters(metaData);

        // Load saved scope or default to Chapter 1
        const savedScope = getSavedScope();
        if (savedScope && savedScope.length > 0) {
          setSelectedSections(savedScope);
        } else {
          // Default to Chapter 1 all sections
          const ch1 = metaData.find(c => c.id === 1);
          if (ch1) {
            const defaultSecs = ch1.sections.map(s => `1_${s.id}`);
            setSelectedSections(defaultSecs);
          }
        }
      } catch (err) {
        console.error('Failed to load vocabulary database:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  // Filtered vocab based on selected scope
  const scopedVocab = useMemo(() => {
    if (!selectedSections || selectedSections.length === 0) return [];
    const secSet = new Set(selectedSections);
    return allVocab.filter(w => secSet.has(`${w.chapterId}_${w.sectionId}`));
  }, [allVocab, selectedSections]);

  // Handle scope update
  const handleSaveScope = (newSelected) => {
    setSelectedSections(newSelected);
    saveSavedScope(newSelected);
    setQuizCustomPool(null); // Reset any temporary custom pool
  };

  // Mistake actions
  const handleRecordMistake = (wordId) => {
    const next = recordMistake(wordId);
    setMistakes({ ...next });
  };

  const handleRemoveMistake = (wordId) => {
    const next = removeMistake(wordId);
    setMistakes({ ...next });
  };

  const handleClearAllMistakes = () => {
    const next = clearAllMistakes();
    setMistakes({ ...next });
  };

  // Star action
  const handleToggleStar = (wordId) => {
    const next = toggleStarWord(wordId);
    setStarredSet(new Set(next));
  };

  const isStarred = (wordId) => starredSet.has(wordId);

  // Settings
  const handleToggleTheme = () => {
    const nextTheme = settings.theme === 'dark' ? 'light' : 'dark';
    const next = { ...settings, theme: nextTheme };
    setSettings(next);
    saveSettings(next);
  };

  const handleToggleAudio = () => {
    const next = { ...settings, autoPlayAudio: !settings.autoPlayAudio };
    setSettings(next);
    saveSettings(next);
  };

  // Launch quiz with custom list (e.g. from mistakes)
  const handleStartQuizWithCustomPool = (pool) => {
    setQuizCustomPool(pool);
    setCurrentTab('quiz');
  };

  // Scope summary text
  const scopeSummaryText = useMemo(() => {
    if (!chapters.length || !selectedSections.length) return 'Chưa chọn phạm vi';
    if (selectedSections.length === chapters.reduce((acc, c) => acc + c.sections.length, 0)) {
      return `Toàn bộ 14 Chapter (${scopedVocab.length} từ)`;
    }
    // Check if exactly one chapter is selected
    const chIds = new Set(selectedSections.map(k => parseInt(k.split('_')[0], 10)));
    if (chIds.size === 1) {
      const chId = Array.from(chIds)[0];
      const ch = chapters.find(c => c.id === chId);
      return `Chapter ${chId}: ${ch?.titleVi || ''} (${selectedSections.length} bài • ${scopedVocab.length} từ)`;
    }
    return `Đã chọn: ${selectedSections.length} bài • ${scopedVocab.length} từ`;
  }, [chapters, selectedSections, scopedVocab]);

  if (isLoading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div className="logo-badge" style={{ display: 'inline-block', fontSize: '1.5rem', marginBottom: 12 }}>
            N1
          </div>
          <h2 style={{ fontSize: '1.25rem', color: 'var(--text-secondary)' }}>
            Đang tải dữ liệu 3000 từ vựng N1...
          </h2>
        </div>
      </div>
    );
  }

  const activeVocabPool = quizCustomPool || scopedVocab;

  return (
    <div className="app-container">
      {/* Header with Navigation & Controls */}
      <Header 
        currentTab={currentTab}
        setCurrentTab={(tab) => {
          setCurrentTab(tab);
          if (tab !== 'quiz') setQuizCustomPool(null);
        }}
        mistakeCount={Object.keys(mistakes).length}
        settings={settings}
        onToggleTheme={handleToggleTheme}
        onToggleAudio={handleToggleAudio}
      />

      {/* Scope Banner (Shown in Quiz & Written modes) */}
      {(currentTab === 'quiz' || currentTab === 'written') && (
        <div className="scope-banner">
          <div className="scope-info">
            <div className="scope-badge">
              <SlidersHorizontal size={15} />
              <span>Phạm vi</span>
            </div>
            <div>
              <div className="scope-text">
                {quizCustomPool ? `Đang ôn tập nhóm riêng: ${quizCustomPool.length} từ vựng` : scopeSummaryText}
              </div>
              <div className="scope-details">
                {quizCustomPool ? 'Chế độ ôn tập theo danh sách đặc biệt' : 'Tùy chỉnh chọn theo từng Chapter & Section'}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            {quizCustomPool && (
              <button 
                className="nav-pill" 
                style={{ border: '1px solid var(--border-light)' }}
                onClick={() => setQuizCustomPool(null)}
              >
                Quay lại phạm vi chính
              </button>
            )}
            <button 
              className="btn-scope-change"
              onClick={() => setIsScopeModalOpen(true)}
            >
              <SlidersHorizontal size={15} />
              <span>Đổi phạm vi</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Tab Views */}
      <main>
        {currentTab === 'quiz' && (
          <QuizMode 
            vocabList={activeVocabPool}
            allVocabList={allVocab}
            onRecordMistake={handleRecordMistake}
            onToggleStar={handleToggleStar}
            isStarred={isStarred}
            onOpenScopeModal={() => setIsScopeModalOpen(true)}
            scopeTitle={scopeSummaryText}
            isModalOpen={isScopeModalOpen}
          />
        )}

        {currentTab === 'written' && (
          <WrittenMode 
            vocabList={activeVocabPool}
            onRecordMistake={handleRecordMistake}
            onToggleStar={handleToggleStar}
            isStarred={isStarred}
            onOpenScopeModal={() => setIsScopeModalOpen(true)}
          />
        )}

        {currentTab === 'dictionary' && (
          <DictionaryView 
            allVocabList={allVocab}
            chapters={chapters}
            onToggleStar={handleToggleStar}
            isStarred={isStarred}
            mistakes={mistakes}
          />
        )}

        {currentTab === 'mistakes' && (
          <MistakeView 
            mistakes={mistakes}
            allVocabList={allVocab}
            onRemoveMistake={handleRemoveMistake}
            onClearAllMistakes={handleClearAllMistakes}
            onStartQuizWithMistakes={handleStartQuizWithCustomPool}
          />
        )}
      </main>

      {/* Scope Selection Modal */}
      <ScopeModal 
        chapters={chapters}
        selectedSections={selectedSections}
        onSaveScope={handleSaveScope}
        isOpen={isScopeModalOpen}
        onClose={() => setIsScopeModalOpen(false)}
        totalSelectedWords={scopedVocab.length}
      />
    </div>
  );
}
