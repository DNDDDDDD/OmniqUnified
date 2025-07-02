export interface User {
  id: number;
  username: string;
  email: string;
  streak?: number;
  overallAccuracy?: number;
}

export interface ExamType {
  id: number;
  name: string;
  sections: string[];
}

export interface Question {
  id: number;
  examType: string;
  section: string;
  difficulty: string;
  topic?: string;
  questionText: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
  passage?: string;
  timeLimit: number;
}

export interface PracticeSession {
  id: number;
  userId: number;
  examType: string;
  section: string;
  questionsAttempted: number;
  questionsCorrect: number;
  totalTime: number;
  completed: boolean;
  createdAt?: Date;
}

export interface QuestionAttempt {
  id: number;
  userId: number;
  questionId: number;
  sessionId?: number;
  userAnswer?: string;
  isCorrect: boolean;
  timeSpent: number;
  createdAt?: Date;
}

export interface UserProgress {
  id: number;
  userId: number;
  examType: string;
  section: string;
  accuracy: number;
  totalQuestions: number;
  correctAnswers: number;
  weakTopics: string[];
  strongTopics: string[];
  lastPracticed?: Date;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface ChatSession {
  id: number;
  userId: number;
  messages: ChatMessage[];
  createdAt?: Date;
  updatedAt?: Date;
}
