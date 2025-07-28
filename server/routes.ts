import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { generateQuestions, explainAnswer, chatWithTutor, analyzeWeaknesses } from "./services/openai";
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
          section,
          difficulty,
          topic: topic || null,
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
  app.post("/api/practice/start", async (req, res) => {
    try {
      const sessionData = insertPracticeSessionSchema.parse(req.body);
      const session = await storage.createPracticeSession(sessionData);
      res.json(session);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid session data", errors: error.errors });
      }
      console.error("Failed to start practice session:", error);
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
      const userId = parseInt(req.params.userId);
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
      const userId = parseInt(req.params.userId);
      const sessions = await storage.getUserPracticeSessions(userId);
      res.json(sessions);
    } catch (error) {
      console.error("Failed to fetch sessions:", error);
      res.status(500).json({ message: "Failed to fetch sessions" });
    }
  });

  // AI Tutor chat
  app.post("/api/tutor/chat", async (req, res) => {
    try {
      const { userId, message, sessionId } = req.body;
      
      if (!userId || !message) {
        return res.status(400).json({ message: "Missing userId or message" });
      }

      // Get existing chat session or create new one
      let chatSession;
      if (sessionId) {
        const sessions = await storage.getUserChatSessions(userId);
        chatSession = sessions.find(s => s.id === sessionId);
      } else {
        chatSession = await storage.createChatSession({
          userId,
          messages: []
        });
      }

      if (!chatSession) {
        return res.status(404).json({ message: "Chat session not found" });
      }

      // Add user message
      const messages = [
        ...(chatSession.messages as any[] || []),
        { role: "user", content: message, timestamp: new Date().toISOString() }
      ];

      // Get AI response
      const aiResponse = await chatWithTutor(messages.map(m => ({ role: m.role, content: m.content })));
      
      // Add AI response
      messages.push({
        role: "assistant",
        content: aiResponse,
        timestamp: new Date().toISOString()
      });

      // Update session
      const updatedSession = await storage.updateChatSession(chatSession.id, messages);
      
      res.json({ session: updatedSession, response: aiResponse });
    } catch (error) {
      console.error("Failed to process chat:", error);
      res.status(500).json({ message: "Failed to process chat message" });
    }
  });

  // Get user chat sessions
  app.get("/api/tutor/sessions/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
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
      const user = await storage.getUser(1);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      console.error("Failed to fetch user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
