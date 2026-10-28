// Audio playback utility with Web Speech API fallback

class AudioManager {
  constructor() {
    this.currentAudio = null;
  }

  playWord(audioUrl, japaneseWord) {
    // Stop any ongoing playback
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
    }

    if (audioUrl) {
      const audio = new Audio(audioUrl);
      this.currentAudio = audio;

      audio.play().catch(err => {
        console.warn('Audio play failed, falling back to Web Speech API:', err);
        this.speakFallback(japaneseWord);
      });
      return;
    }

    // Fallback if no audio URL
    this.speakFallback(japaneseWord);
  }

  speakFallback(text) {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ja-JP';
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  }

  stop() {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }
}

export const audioManager = new AudioManager();
