import React, { useState, useEffect } from 'react';
import { 
  Volume2, 
  RotateCcw, 
  Check, 
  X, 
  Sparkles, 
  Eye, 
  Keyboard, 
  CreditCard,
  Star,
  ArrowRight
} from 'lucide-react';
import { audioManager } from '../utils/audio';

export default function WrittenMode({ 
  vocabList, 
  onRecordMistake, 
  onToggleStar, 
  isStarred, 
  onOpenScopeModal 
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [modeType, setModeType] = useState('flashcard'); // 'flashcard' or 'typing'
  const [userTyped, setUserTyped] = useState('');
  const [typingResult, setTypingResult] = useState(null); // 'correct' | 'wrong' | null
  const [learnedCount, setLearnedCount] = useState(0);

  useEffect(() => {
    setCurrentIndex(0);
    setIsFlipped(false);
    setUserTyped('');
    setTypingResult(null);
  }, [vocabList]);

  if (!vocabList || vocabList.length === 0) {
    return (
      <div className="quiz-question-card text-center" style={{ padding: 48 }}>
        <h2>Chưa có từ vựng nào trong phạm vi đã chọn!</h2>
        <button className="btn-scope-change" onClick={onOpenScopeModal} style={{ margin: '16px auto 0' }}>
          Mở bộ chọn phạm vi
        </button>
      </div>
    );
  }

  const currentWord = vocabList[currentIndex];
  if (!currentWord) return null;

  const handleFlip = () => {
    const nextFlipped = !isFlipped;
    setIsFlipped(nextFlipped);
    if (nextFlipped) {
      audioManager.playWord(currentWord.audio, currentWord.word);
    }
  };

  const handleNextWord = (remembered) => {
    if (!remembered) {
      onRecordMistake(currentWord.globalId);
    } else {
      setLearnedCount(prev => prev + 1);
    }

    if (currentIndex + 1 < vocabList.length) {
      setCurrentIndex(prev => prev + 1);
      setIsFlipped(false);
      setUserTyped('');
      setTypingResult(null);
    } else {
      alert(`🎉 Hoàn thành phiên học! Bạn đã nhớ ${learnedCount + (remembered ? 1 : 0)} / ${vocabList.length} từ.`);
      setCurrentIndex(0);
      setIsFlipped(false);
      setUserTyped('');
      setTypingResult(null);
    }
  };

  const handleCheckTyping = (e) => {
    e.preventDefault();
    const cleanTyped = userTyped.trim().toLowerCase();
    const isMatch = cleanTyped === currentWord.word.toLowerCase() || 
                    cleanTyped === currentWord.furigana.toLowerCase();

    setIsFlipped(true);
    setTypingResult(isMatch ? 'correct' : 'wrong');
    audioManager.playWord(currentWord.audio, currentWord.word);

    if (!isMatch) {
      onRecordMistake(currentWord.globalId);
    } else {
      setLearnedCount(prev => prev + 1);
    }
  };

  return (
    <div className="quiz-container">
      {/* Sub-header / Mode switch */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 6 }}>
          <button 
            className={`nav-pill ${modeType === 'flashcard' ? 'active' : ''}`}
            onClick={() => { setModeType('flashcard'); setIsFlipped(false); }}
          >
            <CreditCard size={15} />
            <span>Thẻ Flashcard</span>
          </button>
          <button 
            className={`nav-pill ${modeType === 'typing' ? 'active' : ''}`}
            onClick={() => { setModeType('typing'); setIsFlipped(false); }}
          >
            <Keyboard size={15} />
            <span>Gõ từ tự luận</span>
          </button>
        </div>

        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          Từ <strong>{currentIndex + 1}</strong> / {vocabList.length}
        </div>
      </div>

      {/* 3D Flashcard */}
      <div className="flashcard-wrapper" onClick={modeType === 'flashcard' ? handleFlip : undefined}>
        <div className={`flashcard-inner ${isFlipped ? 'flipped' : ''}`}>
          {/* FRONT: Vietnamese Meaning */}
          <div className="flashcard-front">
            <div className="question-badge">
              {currentWord.chapterTitle} • {currentWord.sectionTitle}
            </div>
            <div style={{ fontSize: '1.6rem', fontWeight: 700, margin: '20px 0 10px', color: 'var(--text-primary)' }}>
              {currentWord.meaning}
            </div>
            {currentWord.related && currentWord.related.length > 0 && (
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 10 }}>
                {currentWord.related[0].type}: {currentWord.related[0].content}
              </div>
            )}
            <div className="flashcard-hint-click">
              <Eye size={14} />
              <span>{modeType === 'flashcard' ? 'Nhấn để lật thẻ xem từ & phát âm' : 'Nhập từ vựng bên dưới và nhấn Enter'}</span>
            </div>
          </div>

          {/* BACK: Kanji + Furigana + Audio + Examples */}
          <div className="flashcard-back">
            <div style={{ position: 'absolute', top: 16, right: 16, display: 'flex', gap: 8 }}>
              <button 
                className="btn-icon"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleStar(currentWord.globalId);
                }}
              >
                <Star size={18} fill={isStarred(currentWord.globalId) ? 'var(--accent-amber)' : 'none'} color="var(--accent-amber)" />
              </button>
              <button 
                className="btn-icon"
                onClick={(e) => {
                  e.stopPropagation();
                  audioManager.playWord(currentWord.audio, currentWord.word);
                }}
              >
                <Volume2 size={18} color="var(--accent-primary)" />
              </button>
            </div>

            {/* Furigana on top of Kanji */}
            <ruby className="jp-text" style={{ fontSize: '2.5rem', fontWeight: 800, margin: '10px 0' }}>
              <rb>{currentWord.word}</rb>
              <rt style={{ fontSize: '0.9rem', color: 'var(--accent-primary)' }}>
                {currentWord.hasKanji ? currentWord.furigana : ''}
              </rt>
            </ruby>

            <div style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 16 }}>
              {currentWord.meaning}
            </div>

            {/* Example sentence */}
            {currentWord.examples && currentWord.examples.length > 0 && (
              <div className="feedback-example-box" style={{ width: '100%', textAlign: 'left', maxHeight: 110, overflowY: 'auto' }}>
                <div 
                  className="jp-text" 
                  style={{ fontSize: '0.95rem', fontWeight: 500 }}
                  dangerouslySetInnerHTML={{ __html: currentWord.examples[0].jaHtml || currentWord.examples[0].ja }}
                />
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                  {currentWord.examples[0].vi}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Typing Form if typing mode */}
      {modeType === 'typing' && !isFlipped && (
        <form onSubmit={handleCheckTyping} className="typing-box-container">
          <input 
            type="text"
            className="typing-input"
            placeholder="Gõ Kanji hoặc Hiragana..."
            value={userTyped}
            onChange={e => setUserTyped(e.target.value)}
            autoFocus
          />
          <button type="submit" className="btn-scope-change" style={{ borderRadius: 'var(--radius-md)' }}>
            Kiểm tra
          </button>
        </form>
      )}

      {/* Bottom Action buttons */}
      {isFlipped && (
        <div className="flashcard-actions" style={{ marginTop: 20 }}>
          <button 
            className="btn-flashcard-action btn-again"
            onClick={() => handleNextWord(false)}
          >
            <X size={18} />
            <span>Chưa nhớ (Ôn lại)</span>
          </button>
          <button 
            className="btn-flashcard-action btn-good"
            onClick={() => handleNextWord(true)}
          >
            <Check size={18} />
            <span>Đã nhớ</span>
          </button>
        </div>
      )}
    </div>
  );
}
