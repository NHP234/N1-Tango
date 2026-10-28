import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Volume2, 
  Star, 
  ChevronDown, 
  ChevronUp, 
  BookOpen, 
  Filter,
  CheckCircle2
} from 'lucide-react';
import { audioManager } from '../utils/audio';

export default function DictionaryView({ 
  allVocabList, 
  chapters,
  onToggleStar, 
  isStarred, 
  mistakes 
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedChapter, setSelectedChapter] = useState('all');
  const [selectedFilterType, setSelectedFilterType] = useState('all'); // 'all' | 'starred' | 'mistake'
  const [expandedWordIds, setExpandedWordIds] = useState(new Set());
  const [displayLimit, setDisplayLimit] = useState(60);

  // Filtered list
  const filteredVocab = useMemo(() => {
    let list = allVocabList;

    // Filter by Chapter
    if (selectedChapter !== 'all') {
      const chId = parseInt(selectedChapter, 10);
      list = list.filter(w => w.chapterId === chId);
    }

    // Filter by Type (Starred / Mistake)
    if (selectedFilterType === 'starred') {
      list = list.filter(w => isStarred(w.globalId));
    } else if (selectedFilterType === 'mistake') {
      list = list.filter(w => !!mistakes[w.globalId]);
    }

    // Filter by Search Term
    if (searchTerm.trim()) {
      const q = searchTerm.trim().toLowerCase();
      list = list.filter(w => 
        w.word.toLowerCase().includes(q) ||
        w.furigana.toLowerCase().includes(q) ||
        w.meaning.toLowerCase().includes(q)
      );
    }

    return list;
  }, [allVocabList, selectedChapter, selectedFilterType, searchTerm, isStarred, mistakes]);

  const toggleExpand = (wordId) => {
    const next = new Set(expandedWordIds);
    if (next.has(wordId)) {
      next.delete(wordId);
    } else {
      next.add(wordId);
    }
    setExpandedWordIds(next);
  };

  const visibleItems = filteredVocab.slice(0, displayLimit);

  return (
    <div>
      {/* Search & Filter Bar */}
      <div className="search-filter-bar">
        <div className="search-input-wrapper">
          <Search size={18} />
          <input 
            type="text"
            className="search-input"
            placeholder="Tìm kiếm theo Kanji, Furigana hoặc nghĩa tiếng Việt..."
            value={searchTerm}
            onChange={e => { setSearchTerm(e.target.value); setDisplayLimit(60); }}
          />
        </div>

        <select 
          className="filter-select"
          value={selectedChapter}
          onChange={e => { setSelectedChapter(e.target.value); setDisplayLimit(60); }}
        >
          <option value="all">Tất cả Chapter ({chapters.length})</option>
          {chapters.map(ch => (
            <option key={ch.id} value={ch.id}>
              Chapter {ch.id}: {ch.titleVi}
            </option>
          ))}
        </select>

        <select 
          className="filter-select"
          value={selectedFilterType}
          onChange={e => { setSelectedFilterType(e.target.value); setDisplayLimit(60); }}
        >
          <option value="all">Tất cả trạng thái</option>
          <option value="starred">⭐ Từ đã đánh dấu sao</option>
          <option value="mistake">⚠️ Từ hay làm sai</option>
        </select>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
          Hiển thị <strong>{visibleItems.length}</strong> / <strong>{filteredVocab.length}</strong> từ vựng phù hợp
        </div>
      </div>

      {/* Vocabulary Cards Grid */}
      <div className="vocab-grid">
        {visibleItems.map(word => {
          const isExpanded = expandedWordIds.has(word.globalId);
          const starred = isStarred(word.globalId);
          const mistakeInfo = mistakes[word.globalId];

          return (
            <div key={word.globalId} className="vocab-card">
              <div className="vocab-card-header">
                <div>
                  <ruby className="jp-text" style={{ fontSize: '1.45rem', fontWeight: 700 }}>
                    <rb>{word.word}</rb>
                    <rt style={{ fontSize: '0.72rem', color: 'var(--accent-primary)' }}>
                      {word.hasKanji ? word.furigana : ''}
                    </rt>
                  </ruby>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>
                    Ch.{word.chapterId} • {word.sectionTitle}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 6 }}>
                  <button 
                    className="btn-icon" 
                    style={{ width: 34, height: 34 }}
                    onClick={() => audioManager.playWord(word.audio, word.word)}
                    title="Nghe phát âm"
                  >
                    <Volume2 size={16} color="var(--accent-primary)" />
                  </button>

                  <button 
                    className={`btn-star ${starred ? 'starred' : ''}`}
                    onClick={() => onToggleStar(word.globalId)}
                    title="Đánh dấu sao"
                  >
                    <Star size={18} fill={starred ? 'var(--accent-amber)' : 'none'} color={starred ? 'var(--accent-amber)' : 'var(--text-muted)'} />
                  </button>
                </div>
              </div>

              <div className="vocab-card-meaning">
                {word.meaning}
              </div>

              {/* Related words badges if available */}
              {word.related && word.related.length > 0 && (
                <div style={{ marginBottom: 10, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                  {word.related.slice(0, 2).map((rel, rIdx) => (
                    <span 
                      key={rIdx} 
                      style={{ 
                        fontSize: '0.72rem', 
                        background: 'var(--bg-tertiary)', 
                        padding: '2px 6px', 
                        borderRadius: 4,
                        color: 'var(--text-secondary)'
                      }}
                    >
                      <strong>{rel.type}:</strong> {rel.content}
                    </span>
                  ))}
                </div>
              )}

              {/* Examples section */}
              {word.examples && word.examples.length > 0 && (
                <div style={{ marginTop: 'auto' }}>
                  <div 
                    style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                      padding: '6px 0',
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      color: 'var(--accent-primary)'
                    }}
                    onClick={() => toggleExpand(word.globalId)}
                  >
                    <span>{word.examples.length} câu ví dụ</span>
                    {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </div>

                  {isExpanded && (
                    <div style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {word.examples.map((ex, exIdx) => (
                        <div key={exIdx} className="feedback-example-box" style={{ margin: 0, padding: 8 }}>
                          <div 
                            className="jp-text" 
                            style={{ fontSize: '0.88rem' }}
                            dangerouslySetInnerHTML={{ __html: ex.jaHtml || ex.ja }}
                          />
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                            {ex.vi}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {mistakeInfo && (
                <div style={{ fontSize: '0.72rem', color: 'var(--accent-vermilion)', marginTop: 8, fontWeight: 600 }}>
                  ⚠️ Đã làm sai {mistakeInfo.count} lần
                </div>
              )}
            </div>
          );
        })}
      </div>

      {visibleItems.length < filteredVocab.length && (
        <div style={{ textAlign: 'center', marginTop: 32 }}>
          <button 
            className="btn-scope-change"
            onClick={() => setDisplayLimit(prev => prev + 60)}
          >
            Tải thêm 60 từ vựng nữa
          </button>
        </div>
      )}
    </div>
  );
}
