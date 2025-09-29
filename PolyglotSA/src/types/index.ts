export interface Language {
  id: string;
  name: string;
  nativeName: string;
  flag: string;
  color: string;
  words: Word[];
}

export interface Word {
  id: string;
  english: string;
  translation: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}

export interface QuizQuestion {
  id: string;
  question: string;
  correctAnswer: string;
  options: string[];
  language: string;
}

export interface UserProgress {
  languageId: string;
  wordsLearned: number;
  totalWords: number;
  streak: number;
  lastPracticeDate: string;
}

export interface AppSettings {
  isDarkMode: boolean;
  selectedLanguage: string;
  dailyGoal: number;
}