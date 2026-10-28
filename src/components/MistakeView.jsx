import React from 'react';
import { 
  AlertTriangle, 
  RotateCcw, 
  Trash2, 
  Volume2, 
  CheckCircle,
  Play
} from 'lucide-react';
import { audioManager } from '../utils/audio';

export default function MistakeView({ 
  mistakes, 
  allVocabList, 
  onRemoveMistake, 
  onClearAllMistakes,
  onStartQuizWithMistakes 
}) {
  const mistakeIds = Object.keys(mistakes).map(id => parseInt(id, 10));
  const mistakeWords = allVocabList.filter(w => mistakeIds.includes(w.globalId));

  if (mistakeWords.length === 0) {
    return (
      <div className="quiz-question-card text-center" style={{ padding: 48 }}>
        <CheckCircle size={54} color="var(--accent-emerald)" style={{ margin: '0 auto 16px' }} />
        <h2>Sổ tay từ sai đang trống!</h2>
        <p style={{ color: 'var(--text-muted)', margin: '12px 0 24px' }}>
          Tuyệt vời! Bạn chưa làm sai từ nào hoặc đã hoàn thành ôn tập tất cả các từ khó.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="scope-banner">
        <div className="scope-info">
          <div className="scope-badge" style={{ background: 'var(--accent-vermilion-light)', color: 'var(--accent-vermilion)' }}>
            <AlertTriangle size={16} />
            <span>Sổ tay từ sai</span>
          </div>
          <div>
            <div className="scope-text">
              Bạn đang có <strong>{mistakeWords.length}</strong> từ vựng cần củng cố lại
            </div>
            <div className="scope-details">
              Hãy luyện tập đều đặn cho đến khi không còn từ nào trong danh sách
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button 
            className="btn-scope-change" 
            style={{ background: 'linear-gradient(135deg, var(--accent-vermilion), #f43f5e)' }}
            onClick={() => onStartQuizWithMistakes(mistakeWords)}
          >
            <Play size={16} fill="white" />
            <span>Luyện trắc nghiệm {mistakeWords.length} từ sai</span>
          </button>

          <button 
            className="nav-pill"
            style={{ border: '1px solid var(--border-light)', color: 'var(--accent-vermilion)' }}
            onClick={() => {
              if (window.confirm('Bạn có chắc chắn muốn xóa tất cả từ trong sổ từ sai?')) {
                onClearAllMistakes();
              }
            }}
          >
            <Trash2 size={16} />
            <span>Xóa hết</span>
          </button>
        </div>
      </div>

      <div className="vocab-grid">
        {mistakeWords.map(word => {
          const info = mistakes[word.globalId];
          return (
            <div key={word.globalId} className="vocab-card" style={{ borderColor: 'rgba(225, 29, 72, 0.25)' }}>
              <div className="vocab-card-header">
                <div>
                  <ruby className="jp-text" style={{ fontSize: '1.4rem', fontWeight: 700 }}>
                    <rb>{word.word}</rb>
                    <rt style={{ fontSize: '0.72rem', color: 'var(--accent-primary)' }}>
                      {word.hasKanji ? word.furigana : ''}
                    </rt>
                  </ruby>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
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
                    className="btn-icon" 
                    style={{ width: 34, height: 34, color: 'var(--accent-vermilion)' }}
                    onClick={() => onRemoveMistake(word.globalId)}
                    title="Xóa từ này khỏi sổ từ sai"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div className="vocab-card-meaning" style={{ color: 'var(--text-primary)' }}>
                {word.meaning}
              </div>

              {word.examples && word.examples.length > 0 && (
                <div className="feedback-example-box" style={{ margin: 0, padding: 8, fontSize: '0.85rem' }}>
                  <div 
                    className="jp-text"
                    dangerouslySetInnerHTML={{ __html: word.examples[0].jaHtml || word.examples[0].ja }} 
                  />
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                    {word.examples[0].vi}
                  </div>
                </div>
              )}

              <div className="vocab-card-footer">
                <span style={{ color: 'var(--accent-vermilion)', fontWeight: 600 }}>
                  Đã làm sai: {info?.count || 1} lần
                </span>
                <button 
                  style={{ 
                    border: 'none', 
                    background: 'none', 
                    color: 'var(--accent-primary)', 
                    cursor: 'pointer',
                    fontWeight: 600
                  }}
                  onClick={() => onRemoveMistake(word.globalId)}
                >
                  ✓ Đã nhớ rồi
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
