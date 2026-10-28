// LocalStorage persistence for user learning progress

const STORAGE_KEYS = {
  MISTAKES: 'n1_tango_mistakes',
  STARRED: 'n1_tango_starred',
  MASTERED: 'n1_tango_mastered',
  SETTINGS: 'n1_tango_settings',
  SCOPE: 'n1_tango_scope'
};

export const getMistakes = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.MISTAKES) || '{}');
  } catch {
    return {};
  }
};

export const recordMistake = (wordId) => {
  const mistakes = getMistakes();
  const current = mistakes[wordId] || { count: 0, lastDate: Date.now() };
  mistakes[wordId] = {
    count: current.count + 1,
    lastDate: Date.now()
  };
  localStorage.setItem(STORAGE_KEYS.MISTAKES, JSON.stringify(mistakes));
  return mistakes;
};

export const removeMistake = (wordId) => {
  const mistakes = getMistakes();
  delete mistakes[wordId];
  localStorage.setItem(STORAGE_KEYS.MISTAKES, JSON.stringify(mistakes));
  return mistakes;
};

export const clearAllMistakes = () => {
  localStorage.removeItem(STORAGE_KEYS.MISTAKES);
  return {};
};

export const getStarred = () => {
  try {
    return new Set(JSON.parse(localStorage.getItem(STORAGE_KEYS.STARRED) || '[]'));
  } catch {
    return new Set();
  }
};

export const toggleStarWord = (wordId) => {
  const starred = getStarred();
  if (starred.has(wordId)) {
    starred.delete(wordId);
  } else {
    starred.add(wordId);
  }
  localStorage.setItem(STORAGE_KEYS.STARRED, JSON.stringify(Array.from(starred)));
  return starred;
};

export const getMastered = () => {
  try {
    return new Set(JSON.parse(localStorage.getItem(STORAGE_KEYS.MASTERED) || '[]'));
  } catch {
    return new Set();
  }
};

export const markWordMastered = (wordId, isMastered = true) => {
  const mastered = getMastered();
  if (isMastered) {
    mastered.add(wordId);
  } else {
    mastered.delete(wordId);
  }
  localStorage.setItem(STORAGE_KEYS.MASTERED, JSON.stringify(Array.from(mastered)));
  return mastered;
};

export const getSettings = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.SETTINGS) || JSON.stringify({
      autoPlayAudio: true,
      showFurigana: true,
      theme: 'light'
    }));
  } catch {
    return { autoPlayAudio: true, showFurigana: true, theme: 'light' };
  }
};

export const saveSettings = (settings) => {
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
};

export const getSavedScope = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.SCOPE) || 'null');
  } catch {
    return null;
  }
};

export const saveSavedScope = (scope) => {
  localStorage.setItem(STORAGE_KEYS.SCOPE, JSON.stringify(scope));
};
