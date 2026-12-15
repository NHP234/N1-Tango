import React, { useState, useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { 
  Volume2, 
  RotateCcw, 
  ArrowRight, 
  CheckCircle, 
  XCircle, 
  Sparkles, 
  AlertCircle,
  Star
} from 'lucide-react';
import { audioManager } from '../utils/audio';

// Helper to shuffle array
function shuffleArray(array) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export default function QuizMode({ 
  vocabList, 
  allVocabList,
  onRecordMistake, 
  onToggleStar, 
  isStarred,
  onOpenScopeModal,
  scopeTitle,
  isModalOpen = false
}) {
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [sessionMistakes, setSessionMistakes] = useState([]);
  const [score, setScore] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  // Initialize quiz whenever vocabList changes
  const startQuiz = (customList = null) => {
    const pool = customList || vocabList;
    if (!pool || pool.length === 0) {
      setQuestions([]);
      return;
    }

    const shuffled = shuffleArray(pool);
    // Build question items with 4 distinct options
    const questionItems = shuffled.map(targetWord => {
      // Find 3 distractors
      const candidateDistractors = (allVocabList.length > 10 ? allVocabList : pool)
        .filter(w => w.word !== targetWord.word);
      const randomDistractors = shuffleArray(candidateDistractors).slice(0, 3);
      
      const options = shuffleArray([targetWord, ...randomDistractors]);
      return {
        target: targetWord,
        options
      };
    });

    setQuestions(questionItems);
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setSessionMistakes([]);
    setScore(0);
    setIsCompleted(false);
  };

  useEffect(() => {
    startQuiz();
  }, [vocabList]);

  const currentQ = questions[currentIndex];

  const handleSelectOption = useCallback((opt) => {
    if (isAnswered || !currentQ) return;

    const { target } = currentQ;
    setSelectedOption(opt);
    setIsAnswered(true);

    const isCorrect = opt.word === target.word;

    // Play pronunciation of the chosen word (or target word)
    audioManager.playWord(opt.audio || target.audio, opt.word);

    if (isCorrect) {
      setScore(prev => prev + 1);
    } else {
      // Record mistake
      onRecordMistake(target.globalId);
      setSessionMistakes(prev => [...prev, target]);
    }

    // Trigger confetti on perfect streak or high score
    if (isCorrect && (currentIndex + 1) === questions.length && score + 1 >= questions.length * 0.8) {
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
    }
  }, [isAnswered, currentQ, currentIndex, questions.length, score, onRecordMistake]);

  const handleNext = useCallback(() => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setIsCompleted(true);
      if (score >= questions.length * 0.8) {
        confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } });
      }
    }
  }, [currentIndex, questions.length, score]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (isModalOpen || isCompleted || !questions.length || !currentQ || e.repeat) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const targetEl = e.target;
      if (
        targetEl &&
        (targetEl.tagName === 'INPUT' ||
          targetEl.tagName === 'TEXTAREA' ||
          targetEl.tagName === 'SELECT' ||
          targetEl.isContentEditable)
      ) {
        return;
      }

      if (!isAnswered && ['1', '2', '3', '4'].includes(e.key)) {
        const optionIdx = Number(e.key) - 1;
        const opt = currentQ.options[optionIdx];
        if (opt) {
          e.preventDefault();
          handleSelectOption(opt);
        }
        return;
      }

      if (isAnswered && e.key === 'Enter') {
        e.preventDefault();
        handleNext();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isModalOpen, isCompleted, questions.length, currentQ, isAnswered, handleSelectOption, handleNext]);

  if (!vocabList || vocabList.length === 0) {
    return (
      <div className="quiz-question-card text-center" style={{ padding: 48 }}>
        <AlertCircle size={48} color="var(--accent-amber)" style={{ margin: '0 auto 16px' }} />
        <h2>Chưa có từ vựng nào trong phạm vi đã chọn!</h2>
        <p style={{ color: 'var(--text-muted)', margin: '12px 0 24px' }}>
          Vui lòng chọn ít nhất 1 bài học (section) để bắt đầu ôn tập trắc nghiệm.
        </p>
        <button className="btn-scope-change" onClick={onOpenScopeModal} style={{ margin: '0 auto' }}>
          Mở bộ chọn phạm vi
        </button>
      </div>
    );
  }

  if (isCompleted) {
    const percentage = questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;
    const hasMistakes = sessionMistakes.length > 0;

    return (
      <div className="result-card">
        <div className="result-score-circle">
          {percentage}%
        </div>
        <h2 style={{ fontSize: '1.6rem', marginBottom: 8 }}>
          {percentage >= 80 ? '🎉 Xuất sắc! Bạn làm rất tốt!' : percentage >= 50 ? '👏 Khá tốt! Cố gắng thêm nhé!' : '💪 Hãy tiếp tục luyện tập thêm!'}
        </h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>
          Bạn đã trả lời đúng <strong>{score}</strong> / <strong>{questions.length}</strong> từ vựng.
        </p>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button 
            className="btn-next-question" 
            onClick={() => startQuiz()}
            style={{ width: 'auto', padding: '12px 24px' }}
          >
            <RotateCcw size={18} />
            <span>Làm lại từ đầu</span>
          </button>

          {hasMistakes && (
            <button 
              className="btn-next-question" 
              onClick={() => startQuiz(sessionMistakes)}
              style={{ 
                width: 'auto', 
                padding: '12px 24px', 
                background: 'linear-gradient(135deg, var(--accent-vermilion), #f43f5e)' 
              }}
            >
              <AlertCircle size={18} />
              <span>Ôn tập lại {sessionMistakes.length} câu sai</span>
            </button>
          )}
        </div>

        {hasMistakes && (
          <div className="mistake-list-card">
            <h3 style={{ fontSize: '1.1rem', marginBottom: 12, color: 'var(--accent-vermilion)' }}>
              Danh sách từ cần ôn lại ({sessionMistakes.length} từ):
            </h3>
            <div className="vocab-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))' }}>
              {sessionMistakes.map(word => (
                <div key={word.globalId} className="vocab-card" style={{ padding: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <ruby className="jp-text" style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                        <rb>{word.word}</rb>
                        <rt>{word.hasKanji ? word.furigana : ''}</rt>
                      </ruby>
                    </div>
                    <button 
                      className="btn-icon" 
                      style={{ width: 32, height: 32 }}
                      onClick={() => audioManager.playWord(word.audio, word.word)}
                    >
                      <Volume2 size={16} />
                    </button>
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 6 }}>
                    {word.meaning}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (!currentQ) return null;

  const { target, options } = currentQ;
  const progressPercent = ((currentIndex + 1) / questions.length) * 100;

  return (
    <div className="quiz-container">
      {/* Progress & Status */}
      <div className="quiz-status-row">
        <span>
          Câu <strong>{currentIndex + 1}</strong> / {questions.length}
        </span>
        <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
          {target.chapterTitle} • {target.sectionTitle}
        </span>
        <span>
          Đúng: <strong style={{ color: 'var(--accent-emerald)' }}>{score}</strong>
        </span>
      </div>

      <div className="quiz-progress-bar">
        <div className="quiz-progress-fill" style={{ width: `${progressPercent}%` }} />
      </div>

      {/* Question Card: Vietnamese Meaning */}
      <div className="quiz-question-card">
        <div className="question-badge">
          Tìm từ tiếng Nhật tương ứng
        </div>
        <div className="question-meaning">
          "{target.meaning}"
        </div>
        {target.related && target.related.length > 0 && (
          <div className="question-hint">
            Gợi ý: {target.related[0].type} - {target.related[0].content}
          </div>
        )}
      </div>

      {/* 4 Multiple Choice Options (Kanji + Furigana on top) */}
      <div className="quiz-options-grid">
        {options.map((opt, idx) => {
          let btnClass = 'quiz-option-btn';
          if (isAnswered) {
            if (opt.word === target.word) {
              btnClass += ' correct';
            } else if (selectedOption && opt.word === selectedOption.word) {
              btnClass += ' wrong';
            } else {
              btnClass += ' dimmed';
            }
          }

          return (
            <button
              key={idx}
              className={btnClass}
              onClick={() => handleSelectOption(opt)}
              disabled={isAnswered}
            >
              <kbd className="option-key-badge">{idx + 1}</kbd>
              <div className="option-word-container">
                {/* Furigana on top */}
                <span className="option-furigana">
                  {opt.hasKanji ? opt.furigana : '　'}
                </span>
                {/* Kanji below */}
                <span className="option-kanji">
                  {opt.word}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Feedback Card shown after user answers */}
      {isAnswered && (
        <div className="quiz-feedback-card">
          <div className="feedback-audio-row">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {selectedOption.word === target.word ? (
                <CheckCircle size={24} color="var(--accent-emerald)" />
              ) : (
                <XCircle size={24} color="var(--accent-vermilion)" />
              )}
              <div>
                <strong style={{ fontSize: '1.25rem', color: 'var(--text-primary)' }} className="jp-text">
                  {target.word}
                </strong>
                {target.hasKanji && (
                  <span style={{ marginLeft: 8, color: 'var(--accent-primary)', fontWeight: 600 }}>
                    [{target.furigana}]
                  </span>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <button 
                className="btn-play-audio"
                onClick={() => audioManager.playWord(target.audio, target.word)}
                title="Nghe lại phát âm"
              >
                <Volume2 size={16} />
                <span>Phát âm</span>
              </button>

              <button 
                className={`btn-icon ${isStarred(target.globalId) ? 'starred' : ''}`}
                onClick={() => onToggleStar(target.globalId)}
                title="Đánh dấu sao từ vựng này"
              >
                <Star size={18} fill={isStarred(target.globalId) ? 'var(--accent-amber)' : 'none'} color="var(--accent-amber)" />
              </button>
            </div>
          </div>

          {/* Example Sentence with Furigana */}
          {target.examples && target.examples.length > 0 && (
            <div className="feedback-example-box">
              <div 
                className="jp-text" 
                style={{ fontSize: '1rem', fontWeight: 500, marginBottom: 4 }}
                dangerouslySetInnerHTML={{ __html: target.examples[0].jaHtml || target.examples[0].ja }}
              />
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                {target.examples[0].vi}
              </div>
            </div>
          )}

          <div style={{ marginTop: 18 }}>
            <button className="btn-next-question" onClick={handleNext}>
              <span>{currentIndex + 1 === questions.length ? 'Xem kết quả' : 'Câu tiếp theo'}</span>
              <ArrowRight size={18} />
              <kbd className="next-key-hint">Enter ↵</kbd>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
