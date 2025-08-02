import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { generateQuestions, explainAnswer, chatWithTutor, analyzeWeaknesses, generateCanadianStudyPlan } from "./services/openai";
import { insertQuestionSchema, insertPracticeSessionSchema, insertQuestionAttemptSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });
  
  // Get exam types
  app.get("/api/exam-types", async (req, res) => {
    try {
      const examTypes = await storage.getExamTypes();
      res.json(examTypes);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch exam types" });
    }
  });

  // Generate practice questions
  app.post("/api/questions/generate", async (req, res) => {
    try {
      const { examType, section, difficulty, topic, count = 5 } = req.body;
      
      if (!examType || !section || !difficulty) {
        return res.status(400).json({ message: "Missing required fields: examType, section, difficulty" });
      }

      // Generate questions using AI
      const generatedQuestions = await generateQuestions({
        examType,
        section,
        difficulty,
        topic,
        count
      });

      // Store questions in database
      const questions = [];
      for (const q of generatedQuestions) {
        const question = await storage.createQuestion({
          examType,
          subject: section, // Map section to subject for storage
          section: section,
          difficulty,
          topic: topic || 'general',
          questionText: q.questionText,
          options: q.options || null,
          correctAnswer: q.correctAnswer,
          explanation: q.explanation,
          passage: q.passage || null,
          timeLimit: q.timeLimit || 60
        });
        questions.push(question);
      }

      res.json(questions);
    } catch (error) {
      console.error("Failed to generate questions:", error);
      res.status(500).json({ message: "Failed to generate questions" });
    }
  });

  // Get existing questions
  app.get("/api/questions", async (req, res) => {
    try {
      const { examType, section, difficulty, limit } = req.query;
      
      if (!examType || !section) {
        return res.status(400).json({ message: "Missing required query parameters: examType, section" });
      }

      const questions = await storage.getQuestionsByExamAndSection(
        examType as string,
        section as string,
        difficulty as string | undefined,
        limit ? parseInt(limit as string) : undefined
      );

      res.json(questions);
    } catch (error) {
      console.error("Failed to fetch questions:", error);
      res.status(500).json({ message: "Failed to fetch questions" });
    }
  });

  // Start practice session
  app.post("/api/practice/start", async (req: any, res) => {
    try {
      // Get user ID if authenticated
      let userId = null;
      if (req.user && req.user.claims) {
        userId = req.user.claims.sub;
      }
      
      console.log("Starting practice session - User:", userId ? "authenticated" : "not authenticated");
      console.log("Request body:", req.body);
      
      // If no authenticated user, return 401
      if (!userId) {
        console.log("❌ Authentication required for session creation");
        return res.status(401).json({ message: "Authentication required" });
      }
      
      const sessionData = {
        ...req.body,
        userId
      };
      
      console.log("📝 Creating session with data:", sessionData);
      
      const validatedData = insertPracticeSessionSchema.parse(sessionData);
      const session = await storage.createPracticeSession(validatedData);
      
      console.log("✅ Session created successfully:", session);
      res.json(session);
    } catch (error) {
      if (error instanceof z.ZodError) {
        console.error("❌ Validation error:", error.errors);
        return res.status(400).json({ message: "Invalid session data", errors: error.errors });
      }
      console.error("❌ Failed to start practice session:", error);
      res.status(500).json({ message: "Failed to start practice session" });
    }
  });

  // Submit answer
  app.post("/api/practice/answer", async (req, res) => {
    try {
      const attemptData = insertQuestionAttemptSchema.parse(req.body);
      const attempt = await storage.createQuestionAttempt(attemptData);
      
      // Update session progress
      if (attemptData.sessionId) {
        const session = await storage.getPracticeSession(attemptData.sessionId);
        if (session) {
          await storage.updatePracticeSession(attemptData.sessionId, {
            questionsAttempted: (session.questionsAttempted || 0) + 1,
            questionsCorrect: (session.questionsCorrect || 0) + (attemptData.isCorrect ? 1 : 0)
          });
        }
      }

      // Get question for explanation if answer is wrong
      let explanation = null;
      if (!attemptData.isCorrect && attemptData.questionId) {
        const question = await storage.getQuestion(attemptData.questionId);
        if (question) {
          explanation = await explainAnswer(
            question.questionText,
            attemptData.userAnswer || "",
            question.correctAnswer,
            question.options ? question.options as string[] : undefined
          );
        }
      }

      res.json({ attempt, explanation });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid attempt data", errors: error.errors });
      }
      console.error("Failed to submit answer:", error);
      res.status(500).json({ message: "Failed to submit answer" });
    }
  });

  // Get user progress
  app.get("/api/progress/:userId", async (req, res) => {
    try {
      const userId = req.params.userId;
      const progress = await storage.getUserProgress(userId);
      res.json(progress);
    } catch (error) {
      console.error("Failed to fetch progress:", error);
      res.status(500).json({ message: "Failed to fetch progress" });
    }
  });

  // Get user sessions
  app.get("/api/sessions/:userId", async (req, res) => {
    try {
      const userId = req.params.userId;
      const sessions = await storage.getUserPracticeSessions(userId);
      res.json(sessions);
    } catch (error) {
      console.error("Failed to fetch sessions:", error);
      res.status(500).json({ message: "Failed to fetch sessions" });
    }
  });

  // Update practice session (for logged-in users)
  app.patch("/api/practice/sessions/:sessionId", async (req: any, res) => {
    try {
      const sessionId = parseInt(req.params.sessionId);
      const updateData = req.body;
      
      console.log("📝 Updating session ID:", sessionId);
      console.log("📊 Update data:", updateData);
      
      // Verify session exists
      const session = await storage.getPracticeSession(sessionId);
      if (!session) {
        console.log("❌ Session not found:", sessionId);
        return res.status(404).json({ message: "Session not found" });
      }
      
      console.log("✅ Found session:", session);
      
      // Update session with final results
      const updatedSession = await storage.updatePracticeSession(sessionId, updateData);
      console.log("📝 Session updated:", updatedSession);
      
      // Update user progress if session is completed
      if (updateData.completed && session.userId) {
        console.log("🎯 Updating user progress for:", session.userId);
        await updateUserProgress(session.userId, updatedSession);
      }
      
      res.json(updatedSession);
    } catch (error) {
      console.error("❌ Failed to update session:", error);
      res.status(500).json({ message: "Failed to update session" });
    }
  });

  // Helper function to update user progress
  async function updateUserProgress(userId: string, session: any) {
    try {
      // Get existing progress for each subject
      for (const subject of session.subjects || []) {
        const existingProgress = await storage.getUserProgressBySubject(userId, session.examType, subject);
        
        const subjectScore = session.subjectScores?.[subject] || 0;
        const questionsInSubject = Math.ceil(session.questionsAttempted / session.subjects.length);
        const correctInSubject = Math.ceil((subjectScore / 100) * questionsInSubject);
        
        if (existingProgress) {
          // Update existing progress
          const newTotal = (existingProgress.totalQuestions || 0) + questionsInSubject;
          const newCorrect = (existingProgress.correctAnswers || 0) + correctInSubject;
          const newAccuracy = Math.round((newCorrect / newTotal) * 100);
          
          await storage.updateUserProgress(existingProgress.id, {
            accuracy: newAccuracy,
            totalQuestions: newTotal,
            correctAnswers: newCorrect,
            lastPracticed: new Date()
          });
        } else {
          // Create new progress entry
          await storage.createUserProgress({
            userId,
            examType: session.examType,
            subject,
            accuracy: subjectScore,
            totalQuestions: questionsInSubject,
            correctAnswers: correctInSubject,
            weakTopics: [],
            strongTopics: []
          });
        }
      }
      
      // Update user streak and overall accuracy
      const user = await storage.getUser(userId);
      if (user) {
        const overallAccuracy = session.scorePercentage;
        const newStreak = overallAccuracy >= 70 ? (user.streak || 0) + 1 : 0;
        
        await storage.updateUser(userId, {
          streak: newStreak,
          overallAccuracy,
          updatedAt: new Date()
        });
      }
      
      console.log(`Progress updated for user ${userId}: ${session.subjects?.length || 0} subjects, ${session.scorePercentage}% overall`);
    } catch (error) {
      console.error("Failed to update user progress:", error);
    }
  }

  // AI Tutor chat (public endpoint)
  app.post("/api/ai/chat", async (req, res) => {
    try {
      const { message, context } = req.body;
      
      if (!message) {
        return res.status(400).json({ message: "Missing message" });
      }

      // Simple conversation without session storage for anonymous users
      const conversationHistory = [
        { role: "user", content: message }
      ];

      // Get AI response
      const aiResponse = await chatWithTutor(conversationHistory);
      
      res.json({ message: aiResponse });
    } catch (error) {
      console.error("Failed to process chat:", error);
      res.status(500).json({ message: "Failed to process chat message" });
    }
  });

  // Get user chat sessions
  app.get("/api/tutor/sessions/:userId", async (req, res) => {
    try {
      const userId = req.params.userId;
      const sessions = await storage.getUserChatSessions(userId);
      res.json(sessions);
    } catch (error) {
      console.error("Failed to fetch chat sessions:", error);
      res.status(500).json({ message: "Failed to fetch chat sessions" });
    }
  });

  // Analyze weaknesses
  app.post("/api/analysis/weaknesses", async (req, res) => {
    try {
      const { userId } = req.body;
      
      if (!userId) {
        return res.status(400).json({ message: "Missing userId" });
      }

      const attempts = await storage.getUserQuestionAttempts(userId);
      const analysis = await analyzeWeaknesses(attempts.map(a => ({
        questionId: a.questionId,
        isCorrect: a.isCorrect,
        topic: undefined // We could enhance this by joining with questions
      })));

      res.json(analysis);
    } catch (error) {
      console.error("Failed to analyze weaknesses:", error);
      res.status(500).json({ message: "Failed to analyze weaknesses" });
    }
  });

  // Default user endpoint (for demo purposes)
  app.get("/api/user", async (req, res) => {
    try {
      // Return the default user
      const user = await storage.getUser("1");
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      console.error("Failed to fetch user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Get personalized study recommendations
  app.get("/api/study-plan/:userId", async (req, res) => {
    try {
      const userId = req.params.userId;
      const progress = await storage.getUserProgress(userId);
      
      if (progress.length === 0) {
        return res.json([]);
      }
      
      // Determine exam type and province from user's recent progress
      const recentProgress = progress[0];
      const examType = recentProgress.examType || 'CANADA_EXAM';
      const province = 'Canada'; // Could be extracted from session data if available
      
      // Generate AI-powered study recommendations
      const recommendations = await generateCanadianStudyPlan(progress, examType, province);
      
      res.json(recommendations);
    } catch (error) {
      console.error("Failed to generate study plan:", error);
      res.status(500).json({ message: "Failed to generate study plan" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
