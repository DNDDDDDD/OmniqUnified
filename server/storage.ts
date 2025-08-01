import { 
  users, questions, practiceSessions, questionAttempts, userProgress, chatSessions,
  type User, type InsertUser, type UpsertUser,
  type Question, type InsertQuestion, type PracticeSession, type InsertPracticeSession,
  type QuestionAttempt, type InsertQuestionAttempt, type UserProgress, type InsertUserProgress,
  type ChatSession, type InsertChatSession
} from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  // Users (updated for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;

  // Exam Types (simplified)
  getExamTypes(): Promise<any[]>;

  // Questions
  getQuestionsByExamAndSection(examType: string, section: string, difficulty?: string, limit?: number): Promise<Question[]>;
  createQuestion(question: InsertQuestion): Promise<Question>;
  getQuestion(id: number): Promise<Question | undefined>;

  // Practice Sessions
  createPracticeSession(session: InsertPracticeSession): Promise<PracticeSession>;
  updatePracticeSession(id: number, updates: Partial<PracticeSession>): Promise<PracticeSession | undefined>;
  getPracticeSession(id: number): Promise<PracticeSession | undefined>;
  getUserPracticeSessions(userId: string): Promise<PracticeSession[]>;

  // Question Attempts
  createQuestionAttempt(attempt: InsertQuestionAttempt): Promise<QuestionAttempt>;
  getUserQuestionAttempts(userId: string): Promise<QuestionAttempt[]>;

  // User Progress
  getUserProgress(userId: string): Promise<UserProgress[]>;
  getUserProgressBySubject(userId: string, examType: string, subject: string): Promise<UserProgress | undefined>;
  createUserProgress(progress: InsertUserProgress): Promise<UserProgress>;
  updateUserProgress(id: number, updates: Partial<UserProgress>): Promise<UserProgress | undefined>;

  // Chat Sessions
  createChatSession(session: InsertChatSession): Promise<ChatSession>;
  updateChatSession(id: number, messages: any[]): Promise<ChatSession | undefined>;
  getUserChatSessions(userId: string): Promise<ChatSession[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations (required for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(userData: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(userData).returning();
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set(updates)
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  // Exam Types - current supported exams
  private defaultExamTypes: any[] = [
    { id: 1, name: "NMT", displayName: "NMT", sections: ["Ukrainian", "Mathematics", "History"], country: "Ukraine", countryCode: "UA" },
    { id: 2, name: "SAT", displayName: "SAT", sections: ["Reading & Writing", "Math"], country: "USA", countryCode: "US" },
    { id: 3, name: "MATURA", displayName: "Matura", sections: ["Polish", "Mathematics", "English"], country: "Poland", countryCode: "PL" },
    { id: 4, name: "ALBERTA_DIPLOMA", displayName: "Alberta Diploma", sections: ["Math 30-1", "English 30-1", "Biology 30"], country: "Canada", countryCode: "CA" },
    { id: 5, name: "ONTARIO_OSSLT", displayName: "Ontario OSSLT", sections: ["Reading", "Writing"], country: "Canada", countryCode: "CA" },
    { id: 6, name: "BC_LITERACY", displayName: "BC Assessment", sections: ["Reading", "Writing", "Numeracy"], country: "Canada", countryCode: "CA" }
  ];

  async getExamTypes(): Promise<any[]> {
    return this.defaultExamTypes;
  }

  // Questions - simplified in-memory implementation for now
  private questions: Question[] = [];
  private currentQuestionId = 1;

  async getQuestionsByExamAndSection(examType: string, section: string, difficulty?: string, limit = 10): Promise<Question[]> {
    let filtered = this.questions.filter(q => q.examType === examType && q.section === section);
    
    if (difficulty) {
      filtered = filtered.filter(q => q.difficulty === difficulty);
    }
    
    return filtered.slice(0, limit);
  }

  async createQuestion(insertQuestion: InsertQuestion): Promise<Question> {
    const question: Question = { 
      id: this.currentQuestionId++, 
      examType: insertQuestion.examType || "NMT",
      countryCode: insertQuestion.countryCode || "UA",
      province: insertQuestion.province || null,
      subject: insertQuestion.subject,
      section: insertQuestion.section || null,
      topic: insertQuestion.topic,
      difficulty: insertQuestion.difficulty,
      questionText: insertQuestion.questionText,
      options: insertQuestion.options || null,
      correctAnswer: insertQuestion.correctAnswer,
      explanation: insertQuestion.explanation,
      passage: insertQuestion.passage || null,
      timeLimit: insertQuestion.timeLimit || 120
    };
    this.questions.push(question);
    return question;
  }

  async getQuestion(id: number): Promise<Question | undefined> {
    return this.questions.find(q => q.id === id);
  }

  // Practice Sessions - simplified implementation
  private sessions: PracticeSession[] = [];
  private currentSessionId = 1;

  async createPracticeSession(insertSession: InsertPracticeSession): Promise<PracticeSession> {
    const session: PracticeSession = { 
      id: this.currentSessionId++,
      userId: insertSession.userId,
      examType: insertSession.examType || "NMT",
      countryCode: insertSession.countryCode || "UA",
      province: insertSession.province || null,
      testLevel: insertSession.testLevel || null,
      subjects: insertSession.subjects,
      sections: insertSession.sections || null,
      questionsAttempted: insertSession.questionsAttempted || 0,
      questionsCorrect: insertSession.questionsCorrect || 0,
      totalTime: insertSession.totalTime || 0,
      scorePercentage: insertSession.scorePercentage || 0,
      scaledScore: insertSession.scaledScore || null,
      provincialGrade: insertSession.provincialGrade || null,
      subjectScores: insertSession.subjectScores || null,
      sectionScores: insertSession.sectionScores || null,
      topicBreakdown: insertSession.topicBreakdown || null,
      completed: insertSession.completed || false,
      createdAt: new Date()
    };
    this.sessions.push(session);
    return session;
  }

  async updatePracticeSession(id: number, updates: Partial<PracticeSession>): Promise<PracticeSession | undefined> {
    const index = this.sessions.findIndex(s => s.id === id);
    if (index === -1) return undefined;
    
    this.sessions[index] = { ...this.sessions[index], ...updates };
    return this.sessions[index];
  }

  async getPracticeSession(id: number): Promise<PracticeSession | undefined> {
    return this.sessions.find(s => s.id === id);
  }

  async getUserPracticeSessions(userId: string): Promise<PracticeSession[]> {
    return this.sessions.filter(s => s.userId === userId);
  }

  // Question Attempts - simplified implementation
  private attempts: QuestionAttempt[] = [];
  private currentAttemptId = 1;

  async createQuestionAttempt(attempt: InsertQuestionAttempt): Promise<QuestionAttempt> {
    const newAttempt: QuestionAttempt = { 
      id: this.currentAttemptId++,
      userId: attempt.userId,
      questionId: attempt.questionId,
      sessionId: attempt.sessionId || null,
      userAnswer: attempt.userAnswer || null,
      isCorrect: attempt.isCorrect,
      timeSpent: attempt.timeSpent || 0,
      createdAt: attempt.createdAt || new Date()
    };
    this.attempts.push(newAttempt);
    return newAttempt;
  }

  async getUserQuestionAttempts(userId: string): Promise<QuestionAttempt[]> {
    return this.attempts.filter(a => a.userId === userId);
  }

  // User Progress - simplified implementation
  private progress: UserProgress[] = [];
  private currentProgressId = 1;

  async getUserProgress(userId: string): Promise<UserProgress[]> {
    return this.progress.filter(p => p.userId === userId);
  }

  async getUserProgressBySubject(userId: string, examType: string, subject: string): Promise<UserProgress | undefined> {
    return this.progress.find(p => 
      p.userId === userId && p.examType === examType && p.subject === subject
    );
  }

  async createUserProgress(progressData: InsertUserProgress): Promise<UserProgress> {
    const newProgress: UserProgress = {
      id: this.currentProgressId++,
      userId: progressData.userId,
      examType: progressData.examType || "NMT",
      subject: progressData.subject,
      accuracy: progressData.accuracy || 0,
      totalQuestions: progressData.totalQuestions || 0,
      correctAnswers: progressData.correctAnswers || 0,
      weakTopics: progressData.weakTopics || [],
      strongTopics: progressData.strongTopics || [],
      lastPracticed: progressData.lastPracticed ? new Date(progressData.lastPracticed) : null
    };
    this.progress.push(newProgress);
    return newProgress;
  }

  async updateUserProgress(id: number, updates: Partial<UserProgress>): Promise<UserProgress | undefined> {
    const existing = this.progress.find(p => p.id === id);
    if (existing) {
      Object.assign(existing, updates);
      return existing;
    }
    return undefined;
  }

  // Chat Sessions - simplified implementation
  private chatSessions: ChatSession[] = [];
  private currentChatId = 1;

  async createChatSession(session: InsertChatSession): Promise<ChatSession> {
    const newSession: ChatSession = { 
      id: this.currentChatId++,
      userId: session.userId,
      sessionId: session.sessionId || null,
      messages: session.messages,
      focusTopics: session.focusTopics || null,
      createdAt: session.createdAt || new Date(),
      updatedAt: session.updatedAt || new Date()
    };
    this.chatSessions.push(newSession);
    return newSession;
  }

  async updateChatSession(id: number, messages: any[]): Promise<ChatSession | undefined> {
    const session = this.chatSessions.find(s => s.id === id);
    if (!session) return undefined;
    
    session.messages = messages;
    session.updatedAt = new Date();
    return session;
  }

  async getUserChatSessions(userId: string): Promise<ChatSession[]> {
    return this.chatSessions.filter(s => s.userId === userId);
  }
}

export const storage = new DatabaseStorage();