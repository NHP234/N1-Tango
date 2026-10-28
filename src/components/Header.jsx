import React from 'react';
import { 
  CheckCircle2, 
  Layers, 
  BookOpen, 
  AlertTriangle, 
  Moon, 
  Sun,
  Volume2,
  VolumeX
} from 'lucide-react';

export default function Header({ 
  currentTab, 
  setCurrentTab, 
  mistakeCount, 
  settings, 
  onToggleTheme, 
  onToggleAudio 
}) {
  return (
    <header className="app-header">
      <div className="logo-area" onClick={() => setCurrentTab('quiz')}>
        <div className="logo-badge">N1</div>
        <div>
          <div className="brand-title">Tango Master</div>
          <div className="brand-subtitle">はじめての日本語能力試験 3000</div>
        </div>
      </div>

      <nav className="nav-pills">
        <button 
          className={`nav-pill ${currentTab === 'quiz' ? 'active' : ''}`}
          onClick={() => setCurrentTab('quiz')}
          title="Ôn tập trắc nghiệm 4 đáp án có Furigana & Audio"
        >
          <CheckCircle2 size={16} />
          <span>Trắc nghiệm</span>
        </button>

        <button 
          className={`nav-pill ${currentTab === 'written' ? 'active' : ''}`}
          onClick={() => setCurrentTab('written')}
          title="Ôn tập tự luận và Flashcard"
        >
          <Layers size={16} />
          <span>Tự luận</span>
        </button>

        <button 
          className={`nav-pill ${currentTab === 'dictionary' ? 'active' : ''}`}
          onClick={() => setCurrentTab('dictionary')}
          title="Xem danh sách tất cả từ vựng kèm ví dụ"
        >
          <BookOpen size={16} />
          <span>Thư viện</span>
        </button>

        <button 
          className={`nav-pill ${currentTab === 'mistakes' ? 'active' : ''}`}
          onClick={() => setCurrentTab('mistakes')}
          title="Ôn tập lại các từ đã làm sai"
        >
          <AlertTriangle size={16} />
          <span>Từ sai</span>
          {mistakeCount > 0 && (
            <span className="badge-counter">{mistakeCount}</span>
          )}
        </button>
      </nav>

      <div className="header-actions">
        <button 
          className="btn-icon" 
          onClick={onToggleAudio}
          title={settings.autoPlayAudio ? 'Đang bật tự động phát âm thanh' : 'Đang tắt tự động phát âm thanh'}
        >
          {settings.autoPlayAudio ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>

        <button 
          className="btn-icon" 
          onClick={onToggleTheme}
          title="Chuyển chế độ Sáng / Tối"
        >
          {settings.theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  );
}
