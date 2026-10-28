import React, { useState } from 'react';
import { 
  SlidersHorizontal, 
  CheckSquare, 
  Square, 
  ChevronDown, 
  ChevronRight, 
  X, 
  Check 
} from 'lucide-react';

export default function ScopeModal({ 
  chapters, 
  selectedSections, 
  onSaveScope, 
  isOpen, 
  onClose,
  totalSelectedWords
}) {
  const [tempSelected, setTempSelected] = useState(new Set(selectedSections));
  const [expandedChapters, setExpandedChapters] = useState(new Set([1])); // default expand chapter 1

  if (!isOpen) return null;

  const toggleChapterExpand = (chapterId) => {
    const next = new Set(expandedChapters);
    if (next.has(chapterId)) {
      next.delete(chapterId);
    } else {
      next.add(chapterId);
    }
    setExpandedChapters(next);
  };

  const getSectionKey = (chId, secId) => `${chId}_${secId}`;

  const toggleSection = (chId, secId) => {
    const key = getSectionKey(chId, secId);
    const next = new Set(tempSelected);
    if (next.has(key)) {
      next.delete(key);
    } else {
      next.add(key);
    }
    setTempSelected(next);
  };

  const toggleAllInChapter = (chapter) => {
    const next = new Set(tempSelected);
    const allSecKeys = chapter.sections.map(s => getSectionKey(chapter.id, s.id));
    const isAllSelected = allSecKeys.every(k => next.has(k));

    if (isAllSelected) {
      allSecKeys.forEach(k => next.delete(k));
    } else {
      allSecKeys.forEach(k => next.add(k));
    }
    setTempSelected(next);
  };

  const selectAll = () => {
    const all = new Set();
    chapters.forEach(ch => {
      ch.sections.forEach(s => {
        all.add(getSectionKey(ch.id, s.id));
      });
    });
    setTempSelected(all);
  };

  const deselectAll = () => {
    setTempSelected(new Set());
  };

  const selectOnlyChapter = (chapterId) => {
    const next = new Set();
    const target = chapters.find(c => c.id === chapterId);
    if (target) {
      target.sections.forEach(s => next.add(getSectionKey(target.id, s.id)));
    }
    setTempSelected(next);
    setExpandedChapters(new Set([chapterId]));
  };

  const handleApply = () => {
    onSaveScope(Array.from(tempSelected));
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <SlidersHorizontal size={20} color="var(--accent-primary)" />
            <h2 className="modal-title">Chọn Phạm Vi Ôn Tập</h2>
          </div>
          <button className="btn-icon" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
            <button 
              className="nav-pill" 
              style={{ border: '1px solid var(--border-light)' }}
              onClick={selectAll}
            >
              Chọn tất cả ({chapters.length} Chapter)
            </button>
            <button 
              className="nav-pill" 
              style={{ border: '1px solid var(--border-light)' }}
              onClick={() => selectOnlyChapter(1)}
            >
              Chỉ Chapter 1
            </button>
            <button 
              className="nav-pill" 
              style={{ border: '1px solid var(--border-light)', color: 'var(--accent-vermilion)' }}
              onClick={deselectAll}
            >
              Bỏ chọn tất cả
            </button>
          </div>

          <div className="chapters-list">
            {chapters.map(ch => {
              const secKeys = ch.sections.map(s => getSectionKey(ch.id, s.id));
              const selectedCount = secKeys.filter(k => tempSelected.has(k)).length;
              const isAll = selectedCount === ch.sections.length && ch.sections.length > 0;
              const isPartial = selectedCount > 0 && !isAll;
              const isExpanded = expandedChapters.has(ch.id);

              return (
                <div key={ch.id} className="chapter-accordion-item">
                  <div 
                    className="chapter-header-row"
                    onClick={() => toggleChapterExpand(ch.id)}
                  >
                    <div className="chapter-header-left">
                      <span 
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleAllInChapter(ch);
                        }}
                        style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                      >
                        {isAll ? (
                          <CheckSquare size={19} color="var(--accent-primary)" />
                        ) : isPartial ? (
                          <div style={{ width: 18, height: 18, border: '2px solid var(--accent-primary)', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <div style={{ width: 8, height: 8, background: 'var(--accent-primary)', borderRadius: 2 }} />
                          </div>
                        ) : (
                          <Square size={19} color="var(--text-muted)" />
                        )}
                      </span>

                      <div>
                        <strong style={{ fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                          Chapter {ch.id}: {ch.titleVi}
                        </strong>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          {ch.titleJa} • {selectedCount}/{ch.sections.length} bài đã chọn
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      {isExpanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="sections-list-container">
                      {ch.sections.map(sec => {
                        const key = getSectionKey(ch.id, sec.id);
                        const isChecked = tempSelected.has(key);

                        return (
                          <label 
                            key={sec.id} 
                            className="section-checkbox-label"
                            style={{ 
                              borderColor: isChecked ? 'var(--border-focus)' : 'var(--border-light)',
                              background: isChecked ? 'var(--accent-primary-light)' : 'transparent'
                            }}
                          >
                            <input 
                              type="checkbox" 
                              checked={isChecked} 
                              onChange={() => toggleSection(ch.id, sec.id)}
                              style={{ display: 'none' }}
                            />
                            {isChecked ? (
                              <CheckSquare size={16} color="var(--accent-primary)" />
                            ) : (
                              <Square size={16} color="var(--text-muted)" />
                            )}
                            <div>
                              <span style={{ fontWeight: 600 }}>Bài {sec.id}: {sec.titleVi}</span>
                              <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                                {sec.wordCount ? `${sec.wordCount} từ` : sec.subtitle}
                              </div>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="modal-footer">
          <button className="nav-pill" onClick={onClose}>
            Hủy
          </button>
          <button 
            className="btn-scope-change" 
            onClick={handleApply}
            disabled={tempSelected.size === 0}
            style={{ opacity: tempSelected.size === 0 ? 0.5 : 1 }}
          >
            <Check size={16} />
            <span>Áp dụng ({tempSelected.size} bài đã chọn)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
