import { 
  users, examTypes, questions, practiceSessions, questionAttempts, userProgress, chatSessions,
  type User, type InsertUser, type ExamType, type InsertExamType,
  type Question, type InsertQuestion, type PracticeSession, type InsertPracticeSession,
  type QuestionAttempt, type InsertQuestionAttempt, type UserProgress, type InsertUserProgress,
  type ChatSession, type InsertChatSession
} from "@shared/schema";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, updates: Partial<User>): Promise<User | undefined>;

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
  getUserPracticeSessions(userId: number): Promise<PracticeSession[]>;

  // Question Attempts
  createQuestionAttempt(attempt: InsertQuestionAttempt): Promise<QuestionAttempt>;
  getUserQuestionAttempts(userId: number): Promise<QuestionAttempt[]>;

  // User Progress
  getUserProgress(userId: number): Promise<UserProgress[]>;
  updateUserProgress(userId: number, examType: string, section: string, updates: Partial<UserProgress>): Promise<UserProgress>;

  // Chat Sessions
  createChatSession(session: InsertChatSession): Promise<ChatSession>;
  updateChatSession(id: number, messages: any[]): Promise<ChatSession | undefined>;
  getUserChatSessions(userId: number): Promise<ChatSession[]>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User> = new Map();
  private examTypes: Map<number, ExamType> = new Map();
  private questions: Map<number, Question> = new Map();
  private practiceSessions: Map<number, PracticeSession> = new Map();
  private questionAttempts: Map<number, QuestionAttempt> = new Map();
  private userProgress: Map<string, UserProgress> = new Map(); // key: userId-examType-section
  private chatSessions: Map<number, ChatSession> = new Map();
  
  private currentUserId = 1;
  private currentExamTypeId = 1;
  private currentQuestionId = 1;
  private currentSessionId = 1;
  private currentAttemptId = 1;
  private currentProgressId = 1;
  private currentChatId = 1;

  constructor() {
    // Initialize with default exam types
    this.initializeExamTypes();
    // Create a default user
    this.createUser({
      username: "Sarah M.",
      email: "sarah@example.com",
      streak: 7,
      overallAccuracy: 89
    });
  }

  private initializeExamTypes() {
    const defaultExamTypes = [
      { name: "IELTS", sections: ["Reading", "Writing", "Listening", "Speaking"] },
      { name: "TOEFL", sections: ["Reading", "Writing", "Listening", "Speaking"] },
      { name: "CELPIP", sections: ["Reading", "Writing", "Listening", "Speaking"] },
      { name: "CAE", sections: ["Reading", "Writing", "Listening", "Speaking", "Grammar"] }
    ];

    defaultExamTypes.forEach(examType => {
      this.createExamType(examType);
    });
  }

  // Users
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { id, ...insertUser };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: number, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  // Exam Types
  async getExamTypes(): Promise<ExamType[]> {
    return Array.from(this.examTypes.values());
  }

  async createExamType(insertExamType: InsertExamType): Promise<ExamType> {
    const id = this.currentExamTypeId++;
    const examType: ExamType = { id, ...insertExamType };
    this.examTypes.set(id, examType);
    return examType;
  }

  // Questions
  async getQuestionsByExamAndSection(examType: string, section: string, difficulty?: string, limit = 10): Promise<Question[]> {
    let questions = Array.from(this.questions.values())
      .filter(q => q.examType === examType && q.section === section);
    
    if (difficulty) {
      questions = questions.filter(q => q.difficulty === difficulty);
    }
    
    return questions.slice(0, limit);
  }

  async createQuestion(insertQuestion: InsertQuestion): Promise<Question> {
    const id = this.currentQuestionId++;
    const question: Question = { id, ...insertQuestion };
    this.questions.set(id, question);
    return question;
  }

  async getQuestion(id: number): Promise<Question | undefined> {
    return this.questions.get(id);
  }

  // Practice Sessions
  async createPracticeSession(insertSession: InsertPracticeSession): Promise<PracticeSession> {
    const id = this.currentSessionId++;
    const session: PracticeSession = { id, ...insertSession };
    this.practiceSessions.set(id, session);
    return session;
  }

  async updatePracticeSession(id: number, updates: Partial<PracticeSession>): Promise<PracticeSession | undefined> {
    const session = this.practiceSessions.get(id);
    if (!session) return undefined;
    
    const updatedSession = { ...session, ...updates };
    this.practiceSessions.set(id, updatedSession);
    return updatedSession;
  }

  async getPracticeSession(id: number): Promise<PracticeSession | undefined> {
    return this.practiceSessions.get(id);
  }

  async getUserPracticeSessions(userId: number): Promise<PracticeSession[]> {
    return Array.from(this.practiceSessions.values())
      .filter(session => session.userId === userId);
  }

  // Question Attempts
  async createQuestionAttempt(insertAttempt: InsertQuestionAttempt): Promise<QuestionAttempt> {
    const id = this.currentAttemptId++;
    const attempt: QuestionAttempt = { id, ...insertAttempt };
    this.questionAttempts.set(id, attempt);
    return attempt;
  }

  async getUserQuestionAttempts(userId: number): Promise<QuestionAttempt[]> {
    return Array.from(this.questionAttempts.values())
      .filter(attempt => attempt.userId === userId);
  }

  // User Progress
  async getUserProgress(userId: number): Promise<UserProgress[]> {
    return Array.from(this.userProgress.values())
      .filter(progress => progress.userId === userId);
  }

  async updateUserProgress(userId: number, examType: string, section: string, updates: Partial<UserProgress>): Promise<UserProgress> {
    const key = `${userId}-${examType}-${section}`;
    const existing = this.userProgress.get(key);
    
    const progress: UserProgress = {
      id: existing?.id || this.currentProgressId++,
      userId,
      examType,
      section,
      accuracy: 0,
      totalQuestions: 0,
      correctAnswers: 0,
      weakTopics: [],
      strongTopics: [],
      lastPracticed: null,
      ...existing,
      ...updates
    };
    
    this.userProgress.set(key, progress);
    return progress;
  }

  // Chat Sessions
  async createChatSession(insertSession: InsertChatSession): Promise<ChatSession> {
    const id = this.currentChatId++;
    const session: ChatSession = { id, ...insertSession };
    this.chatSessions.set(id, session);
    return session;
  }

  async updateChatSession(id: number, messages: any[]): Promise<ChatSession | undefined> {
    const session = this.chatSessions.get(id);
    if (!session) return undefined;
    
    const updatedSession = { 
      ...session, 
      messages,
      updatedAt: new Date()
    };
    this.chatSessions.set(id, updatedSession);
    return updatedSession;
  }

  async getUserChatSessions(userId: number): Promise<ChatSession[]> {
    return Array.from(this.chatSessions.values())
      .filter(session => session.userId === userId);
  }
}

export const storage = new MemStorage();
