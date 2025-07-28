import { 
  users, examTypes, questions, practiceSessions, questionAttempts, userProgress, chatSessions,
  type User, type InsertUser, type UpsertUser, type ExamType, type InsertExamType,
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

  // Exam Types
  getExamTypes(): Promise<ExamType[]>;
  createExamType(examType: InsertExamType): Promise<ExamType>;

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
  updateUserProgress(userId: string, examType: string, section: string, updates: Partial<UserProgress>): Promise<UserProgress>;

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

  // Exam Types - using in-memory for simplicity
  private defaultExamTypes: ExamType[] = [
    { id: 1, name: "IELTS", sections: ["Reading", "Writing", "Listening", "Speaking"] },
    { id: 2, name: "TOEFL", sections: ["Reading", "Writing", "Listening", "Speaking"] },
    { id: 3, name: "CELPIP", sections: ["Reading", "Writing", "Listening", "Speaking"] },
    { id: 4, name: "CAE", sections: ["Reading", "Writing", "Listening", "Speaking", "Grammar"] }
  ];

  async getExamTypes(): Promise<ExamType[]> {
    return this.defaultExamTypes;
  }

  async createExamType(insertExamType: InsertExamType): Promise<ExamType> {
    const id = this.defaultExamTypes.length + 1;
    const examType: ExamType = { id, ...insertExamType };
    this.defaultExamTypes.push(examType);
    return examType;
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
    const question: Question = { id: this.currentQuestionId++, ...insertQuestion };
    this.questions.push(question);
    return question;
  }

  async getQuestion(id: number): Promise<Question | undefined> {
    return this.questions.find(q => q.id === id);
  }

  // Practice Sessions - simplified implementation
  private sessions: PracticeSession[] = [];
  private currentSessionId = 1;

  async createPracticeSession(session: InsertPracticeSession): Promise<PracticeSession> {
    const newSession: PracticeSession = { id: this.currentSessionId++, ...session };
    this.sessions.push(newSession);
    return newSession;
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
    const newAttempt: QuestionAttempt = { id: this.currentAttemptId++, ...attempt };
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

  async updateUserProgress(userId: string, examType: string, section: string, updates: Partial<UserProgress>): Promise<UserProgress> {
    const existing = this.progress.find(p => 
      p.userId === userId && p.examType === examType && p.section === section
    );

    if (existing) {
      Object.assign(existing, updates);
      return existing;
    } else {
      const newProgress: UserProgress = {
        id: this.currentProgressId++,
        userId,
        examType,
        section,
        accuracy: 0,
        totalQuestions: 0,
        correctAnswers: 0,
        weakTopics: [],
        strongTopics: [],
        lastPracticed: null,
        ...updates
      };
      this.progress.push(newProgress);
      return newProgress;
    }
  }

  // Chat Sessions - simplified implementation
  private chatSessions: ChatSession[] = [];
  private currentChatId = 1;

  async createChatSession(session: InsertChatSession): Promise<ChatSession> {
    const newSession: ChatSession = { id: this.currentChatId++, ...session };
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