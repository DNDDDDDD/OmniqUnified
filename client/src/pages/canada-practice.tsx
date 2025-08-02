import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Clock, BookOpen, Target, ArrowRight, MessageCircle, User, Bot } from "lucide-react";
import Header from "@/components/header";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useQuery } from "@tanstack/react-query";

interface Question {
  id: number;
  examType: string;
  countryCode: string;
  subject: string;
  section?: string;
  topic: string;
  difficulty: string;
  questionText: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
  passage?: string;
  timeLimit: number;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

const canadianProvinces = {
  "alberta-diploma": {
    name: "Alberta Diploma Exams",
    province: "Alberta",
    subjects: ["Math 30-1", "Math 30-2", "English 30-1", "Biology 30", "Chemistry 30", "Social Studies 30"],
    format: "Multiple choice + written responses (30% of final grade)",
    description: "Provincial standardized exams covering core Grade 12 subjects"
  },
  "ontario-osslt": {
    name: "Ontario Secondary School Literacy Test",
    province: "Ontario", 
    subjects: ["Reading Comprehension", "Writing Skills"],
    format: "Reading passages + short/long writing tasks",
    description: "Provincial literacy assessment for Grade 10 students"
  },
  "bc-literacy": {
    name: "BC Literacy Assessment & Numeracy 10",
    province: "British Columbia",
    subjects: ["Reading Analysis", "Written Communication", "Numeracy Skills"],
    format: "Scenario-based open-response tasks",
    description: "Provincial assessments for literacy and numeracy skills"
  }
};

export default function CanadaPractice() {
  const [, setLocation] = useLocation();
  const [sessionStarted, setSessionStarted] = useState(false);
  const [sessionCompleted, setSessionCompleted] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string>("");
  const [timeLeft, setTimeLeft] = useState(120);
  const [answers, setAnswers] = useState<string[]>([]);
  const [session, setSession] = useState<any>(null);
  const [selectedTest, setSelectedTest] = useState<any>(null);
  const [showAIChat, setShowAIChat] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [isAITyping, setIsAITyping] = useState(false);

  // Demo questions for Canadian exams
  const [questions] = useState<Question[]>([
    // Alberta Diploma - Math 30-1
    {
      id: 1,
      examType: "ALBERTA_DIPLOMA",
      countryCode: "CA",
      subject: "Math 30-1",
      topic: "quadratic_functions",
      difficulty: "Medium",
      questionText: "What is the vertex of the parabola y = 2(x - 3)² + 5?",
      options: ["(3, 5)", "(-3, 5)", "(3, -5)", "(-3, -5)"],
      correctAnswer: "(3, 5)",
      explanation: "For a parabola in vertex form y = a(x - h)² + k, the vertex is at point (h, k). Here h = 3 and k = 5.",
      timeLimit: 120
    },
    // Alberta Diploma - English 30-1
    {
      id: 2,
      examType: "ALBERTA_DIPLOMA", 
      countryCode: "CA",
      subject: "English 30-1",
      topic: "literary_analysis",
      difficulty: "Medium",
      questionText: "In Canadian literature, which theme is most commonly explored in works about the relationship between humans and the Canadian wilderness?",
      options: ["Urban development", "Survival and identity", "Economic prosperity", "Political reform"],
      correctAnswer: "Survival and identity",
      explanation: "Canadian literature frequently explores themes of survival and identity formation through encounters with the harsh yet beautiful Canadian wilderness, as seen in works by authors like Margaret Atwood and Mordecai Richler.",
      timeLimit: 180
    },
    // Ontario OSSLT - Reading Comprehension
    {
      id: 3,
      examType: "ONTARIO_OSSLT",
      countryCode: "CA", 
      subject: "Reading Comprehension",
      topic: "main_idea",
      difficulty: "Medium",
      questionText: "What is the main purpose of this passage about renewable energy in Ontario?",
      passage: "Ontario has made significant strides in renewable energy production over the past decade. Wind farms across the province now generate enough electricity to power over 3 million homes. Solar panels on residential and commercial buildings contribute an additional 2 million homes worth of power. This shift towards clean energy has reduced greenhouse gas emissions by 35% since 2010, making Ontario a leader in Canada's fight against climate change.",
      options: ["To criticize Ontario's energy policies", "To highlight Ontario's renewable energy achievements", "To promote solar panel installation", "To compare Ontario to other provinces"],
      correctAnswer: "To highlight Ontario's renewable energy achievements",
      explanation: "The passage focuses on presenting positive facts and statistics about Ontario's progress in renewable energy, highlighting achievements like powering millions of homes and reducing emissions.",
      timeLimit: 90
    },
    // BC Literacy - Written Communication
    {
      id: 4,
      examType: "BC_LITERACY",
      countryCode: "CA",
      subject: "Written Communication", 
      topic: "argumentation",
      difficulty: "Medium",
      questionText: "Which sentence provides the strongest evidence to support the argument that Indigenous knowledge should be integrated into BC's environmental policies?",
      options: [
        "Indigenous peoples have lived in BC for thousands of years.",
        "Traditional ecological knowledge has helped maintain biodiversity in areas managed by Indigenous communities for centuries.",
        "Many Indigenous communities live in remote areas of BC.",
        "Indigenous culture is an important part of Canadian heritage."
      ],
      correctAnswer: "Traditional ecological knowledge has helped maintain biodiversity in areas managed by Indigenous communities for centuries.",
      explanation: "This option provides concrete evidence of effectiveness - showing measurable results (maintaining biodiversity) over a significant time period (centuries), which directly supports the argument for policy integration.",
      timeLimit: 150
    },
    // BC Numeracy 10
    {
      id: 5,
      examType: "BC_LITERACY",
      countryCode: "CA",
      subject: "Numeracy Skills",
      topic: "data_analysis", 
      difficulty: "Medium",
      questionText: "A BC forestry company planted 15,000 trees in 2022. If the survival rate is 85%, approximately how many trees will still be alive after one year?",
      options: ["12,750", "13,500", "14,250", "15,850"],
      correctAnswer: "12,750",
      explanation: "To find 85% of 15,000: 15,000 × 0.85 = 12,750 trees. This represents practical problem-solving with percentages in a real-world BC context.",
      timeLimit: 120
    }
  ]);

  const totalQuestions = questions.length;
  const progress = ((currentQuestionIndex + 1) / totalQuestions) * 100;

  // Get user data for progress tracking
  const { data: user } = useQuery<any>({
    queryKey: ["/api/auth/user"],
    retry: false,
  });

  // Get selected test data
  useEffect(() => {
    const testDataStr = localStorage.getItem('selectedTestData');
    if (testDataStr) {
      const testData = JSON.parse(testDataStr);
      setSelectedTest(testData);
    }
  }, []);

  // Timer effect
  useEffect(() => {
    if (sessionStarted && !sessionCompleted && timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [sessionStarted, sessionCompleted, timeLeft]);

  // Auto-advance when time runs out
  useEffect(() => {
    if (timeLeft === 0 && sessionStarted && !sessionCompleted) {
      if (currentQuestionIndex < totalQuestions - 1) {
        handleNext();
      } else {
        handleFinishTest();
      }
    }
  }, [timeLeft]);

  const startSession = async () => {
    setSessionStarted(true);
    setTimeLeft(questions[0].timeLimit);
    
    const testInfo = canadianProvinces[selectedTest?.id as keyof typeof canadianProvinces];
    
    // Create session in database (if user is authenticated)
    if (user && 'id' in user) {
      try {
        const sessionData = {
          userId: user.id,
          examType: selectedTest?.id?.toUpperCase().replace('-', '_') || 'CANADA_EXAM',
          countryCode: 'CA',
          province: testInfo?.province || 'Canada',
          subjects: testInfo?.subjects.slice(0, 3) || ['General'],
          questionsAttempted: 0,
          questionsCorrect: 0,
          completed: false
        };
        
        console.log("Creating session for authenticated user:", user.id);
        const response = await apiRequest('/api/practice/start', 'POST', sessionData);
        setSession(response);
        console.log("✅ Session created successfully:", response);
      } catch (error) {
        console.error("❌ Session creation failed:", error);
        console.log("Starting practice without user session - progress won't be saved");
        // Continue without session - this is expected for unauthenticated users
      }
    } else {
      console.log("📝 No authenticated user - starting practice without session tracking");
    }
  };

  const handleAnswer = (answer: string) => {
    setSelectedAnswer(answer);
  };

  const handleNext = () => {
    const newAnswers = [...answers];
    newAnswers[currentQuestionIndex] = selectedAnswer;
    setAnswers(newAnswers);

    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedAnswer("");
      setTimeLeft(questions[currentQuestionIndex + 1].timeLimit);
    } else {
      handleFinishTest();
    }
  };

  const handleFinishTest = async () => {
    const finalAnswers = [...answers];
    finalAnswers[currentQuestionIndex] = selectedAnswer;
    setAnswers(finalAnswers);
    setSessionCompleted(true);

    // Calculate results
    let correctCount = 0;
    const subjectScores: { [key: string]: { correct: number; total: number } } = {};
    const topicBreakdown: { [key: string]: { correct: number; total: number } } = {};

    questions.forEach((question, index) => {
      const userAnswer = finalAnswers[index];
      const isCorrect = userAnswer === question.correctAnswer;
      
      if (isCorrect) correctCount++;

      // Track by subject
      if (!subjectScores[question.subject]) {
        subjectScores[question.subject] = { correct: 0, total: 0 };
      }
      subjectScores[question.subject].total++;
      if (isCorrect) subjectScores[question.subject].correct++;

      // Track by topic
      if (!topicBreakdown[question.topic]) {
        topicBreakdown[question.topic] = { correct: 0, total: 0 };
      }
      topicBreakdown[question.topic].total++;
      if (isCorrect) topicBreakdown[question.topic].correct++;
    });

    const scorePercentage = Math.round((correctCount / totalQuestions) * 100);

    // Store results for results page
    const results = {
      examType: selectedTest?.id?.toUpperCase().replace('-', '_') || 'CANADA_EXAM',
      countryCode: 'CA',
      province: canadianProvinces[selectedTest?.id as keyof typeof canadianProvinces]?.province || 'Canada',
      testName: selectedTest?.name || 'Canadian Provincial Exam',
      totalQuestions,
      correctAnswers: correctCount,
      scorePercentage,
      subjectScores,
      topicBreakdown,
      questions: questions.map((q, index) => ({
        ...q,
        userAnswer: finalAnswers[index],
        isCorrect: finalAnswers[index] === q.correctAnswer
      }))
    };

    localStorage.setItem('canadaResults', JSON.stringify(results));

    // Update session if exists and user is authenticated
    if (session?.id && user && 'id' in user) {
      try {
        console.log("🔄 Updating session:", session.id, "for user:", user.id);
        
        const updateData = {
          questionsAttempted: totalQuestions,
          questionsCorrect: correctCount,
          scorePercentage,
          subjectScores,
          topicBreakdown,
          completed: true
        };
        
        console.log("📊 Session update data:", updateData);
        
        const response = await apiRequest(`/api/practice/sessions/${session.id}`, 'PATCH', updateData);
        
        console.log("✅ Session updated successfully:", response);
        console.log("🎯 Progress will be tracked for user:", user.id);
        
        // Invalidate progress data to refresh it immediately
        await queryClient.invalidateQueries({ queryKey: [`/api/progress/${user.id}`] });
        await queryClient.invalidateQueries({ queryKey: [`/api/sessions/${user.id}`] });
        
        console.log("🔄 Progress cache invalidated - fresh data will be loaded");
      } catch (error) {
        console.error("❌ Session update failed:", error);
        console.log("⚠️ Progress won't be saved to database");
        // Continue anyway - results are stored in localStorage
      }
    } else {
      console.log("📝 No session or user - saving to localStorage only");
      
      // Get test info for localStorage saving
      const testInfo = canadianProvinces[selectedTest?.id as keyof typeof canadianProvinces];
      
      // Save progress to localStorage for demo purposes
      const progressData = {
        date: new Date().toISOString(),
        testType: selectedTest?.id || 'canada-exam',
        province: testInfo?.province || 'Canada',
        questionsAttempted: totalQuestions,
        questionsCorrect: correctCount,
        scorePercentage,
        subjectScores,
        topicBreakdown
      };
      
      const existingProgress = JSON.parse(localStorage.getItem('userProgress') || '[]');
      existingProgress.push(progressData);
      localStorage.setItem('userProgress', JSON.stringify(existingProgress));
      
      console.log("💾 Progress saved to localStorage (not authenticated)");
    }

    // Redirect to results
    setTimeout(() => {
      setLocation('/canada-results');
    }, 1000);
  };

  const handleQuestionChat = async () => {
    if (!chatInput.trim()) return;

    const currentQuestion = questions[currentQuestionIndex];
    const userMessage: ChatMessage = {
      role: 'user',
      content: chatInput,
      timestamp: new Date().toISOString()
    };

    setChatMessages(prev => [...prev, userMessage]);
    setChatInput("");
    setIsAITyping(true);

    try {
      const prompt = getCanadianTutorPrompt(selectedTest?.id || '', currentQuestion, chatInput);
      const response = await apiRequest('/api/ai/chat', 'POST', {
        message: prompt,
        context: `Canadian ${canadianProvinces[selectedTest?.id as keyof typeof canadianProvinces]?.province || 'Canada'} exam preparation`
      });

      // Parse response correctly - apiRequest returns the response body
      let content = 'I understand your question. Let me help you think through this step by step.';
      if (typeof response === 'string') {
        content = response;
      } else if (response && typeof response === 'object') {
        content = (response as any).message || (response as any).content || content;
      }

      const assistantMessage: ChatMessage = {
        role: 'assistant', 
        content,
        timestamp: new Date().toISOString()
      };

      setChatMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.log("AI chat failed, using fallback help");
      const errorMessage: ChatMessage = {
        role: 'assistant',
        content: "Sorry, I'm having trouble connecting right now. Let me help you with this question: " + getCanadianFallbackHelp(selectedTest?.id || '', currentQuestion),
        timestamp: new Date().toISOString()
      };
      setChatMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsAITyping(false);
    }
  };

  const getCanadianTutorPrompt = (testId: string, question: Question, userQuestion: string): string => {
    const provinceInfo = canadianProvinces[testId as keyof typeof canadianProvinces];
    
    if (testId?.includes('alberta')) {
      return `You are an AI exam coach helping a Grade 12 student prepare for Alberta Diploma Exams in ${provinceInfo?.province}.
      
Current question: "${question.questionText}"
Subject: ${question.subject}
Topic: ${question.topic}

Student asks: "${userQuestion}"

Provide helpful guidance using Canadian spelling (favour, analyse) and Grade 10-12 appropriate vocabulary. Reference Alberta curriculum standards when relevant. Give a clear, supportive explanation without revealing the answer directly.`;
    }
    
    if (testId?.includes('ontario')) {
      return `You are a literacy tutor preparing a student for the Ontario OSSLT exam.
      
Current question: "${question.questionText}"
${question.passage ? `Passage: "${question.passage}"` : ''}

Student asks: "${userQuestion}"

Focus on helping with reading comprehension or clear written responses. Use Canadian examples and spelling. Provide strategies for OSSLT success without giving away the answer.`;
    }
    
    if (testId?.includes('bc')) {
      return `Help a BC student prepare for ${question.subject} assessment.
      
Current question: "${question.questionText}"
Topic: ${question.topic}

Student asks: "${userQuestion}"

Guide them to build stronger arguments or interpretations using BC context. Explain concepts clearly with Canadian spelling and examples. Help them think through the problem without revealing the answer.`;
    }

    return `You are helping a Canadian student with their provincial exam preparation. Question: "${question.questionText}". Student asks: "${userQuestion}". Provide supportive guidance using Canadian context and spelling.`;
  };

  const getCanadianFallbackHelp = (testId: string, question: Question): string => {
    if (testId?.includes('alberta') && question.subject.includes('Math')) {
      return "For Alberta Math diploma exams, remember to show all your work clearly. Break down multi-step problems and double-check your calculations.";
    }
    if (testId?.includes('ontario')) {
      return "For OSSLT, focus on reading the passage carefully and looking for key details that support your answer. Think about the main idea and author's purpose.";
    }
    if (testId?.includes('bc') && question.topic === 'argumentation') {
      return "For BC literacy assessments, look for evidence that directly supports the argument. Consider cause and effect relationships and real-world applications.";
    }
    return "Take your time to read the question carefully and consider all the options before selecting your answer.";
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!sessionStarted) {
    const testInfo = canadianProvinces[selectedTest?.id as keyof typeof canadianProvinces];
    
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card className="shadow-lg">
            <CardHeader className="text-center">
              <div className="text-4xl mb-4">🇨🇦</div>
              <CardTitle className="text-3xl font-bold text-sky-600 mb-4">
                {testInfo?.name || selectedTest?.name}
              </CardTitle>
              <p className="text-gray-600 text-lg">
                {testInfo?.description || selectedTest?.description}
              </p>
              <Badge variant="secondary" className="mt-2">
                {testInfo?.province} • {selectedTest?.level}
              </Badge>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-3 gap-6">
                <div className="text-center p-4 bg-sky-50 rounded-lg">
                  <BookOpen className="w-8 h-8 text-sky-600 mx-auto mb-2" />
                  <h3 className="font-semibold">Subjects Covered</h3>
                  <p className="text-sm text-gray-600">{testInfo?.subjects.join(", ")}</p>
                </div>
                <div className="text-center p-4 bg-orange-50 rounded-lg">
                  <Clock className="w-8 h-8 text-orange-600 mx-auto mb-2" />
                  <h3 className="font-semibold">Exam Format</h3>
                  <p className="text-sm text-gray-600">{testInfo?.format}</p>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <Target className="w-8 h-8 text-green-600 mx-auto mb-2" />
                  <h3 className="font-semibold">Practice Questions</h3>
                  <p className="text-sm text-gray-600">{totalQuestions} Questions</p>
                </div>
              </div>

              {/* Authentication Status */}
              <div className={`p-4 rounded-lg ${user ? 'bg-green-50 border border-green-200' : 'bg-orange-50 border border-orange-200'}`}>
                <div className="flex items-center space-x-3">
                  <User className={user ? 'text-green-600' : 'text-orange-600'} size={20} />
                  <div>
                    {user ? (
                      <p className="text-green-800">
                        <span className="font-semibold">Logged in</span> - Your progress will be saved and tracked
                      </p>
                    ) : (
                      <div>
                        <p className="text-orange-800 mb-2">
                          <span className="font-semibold">Not logged in</span> - Progress won't be saved to database
                        </p>
                        <Button 
                          onClick={() => window.open('/api/login', '_blank')}
                          size="sm"
                          className="bg-sky-400 hover:bg-sky-500 text-white"
                        >
                          Login to Save Progress
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="font-semibold text-blue-800 mb-2">About This Practice Test</h3>
                <p className="text-blue-700 text-sm">
                  This practice test includes sample questions covering key topics from {testInfo?.province} curriculum standards. 
                  Each question includes detailed explanations and follows the format of actual provincial assessments.
                </p>
              </div>

              <div className="text-center">
                <Button 
                  onClick={startSession}
                  className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-8 py-3 rounded-lg shadow-lg transform hover:scale-105 transition-all duration-200"
                  size="lg"
                >
                  Start Practice Test
                  <ArrowRight className="ml-2" size={20} />
                </Button>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  if (sessionCompleted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md mx-auto text-center p-8">
          <CardHeader>
            <div className="text-6xl mb-4">🎉</div>
            <CardTitle className="text-2xl font-bold text-green-600">
              Practice Test Complete!
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-6">
              Analyzing your results and preparing personalized feedback...
            </p>
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500 mx-auto"></div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Progress Header */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center space-x-4">
              <Badge variant="outline">
                Question {currentQuestionIndex + 1} of {totalQuestions}
              </Badge>
              <Badge variant="secondary">
                {currentQuestion.subject}
              </Badge>
            </div>
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowAIChat(true)}
                className="flex items-center gap-2"
              >
                <MessageCircle size={16} />
                Ask AI Helper
              </Button>
              <div className="text-2xl font-mono text-orange-600 font-bold">
                {formatTime(timeLeft)}
              </div>
            </div>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Question Card */}
        <Card className="shadow-lg mb-6">
          <CardHeader>
            <div className="flex justify-between items-start">
              <CardTitle className="text-xl text-gray-900">
                {currentQuestion.questionText}
              </CardTitle>
            </div>
            {currentQuestion.passage && (
              <div className="bg-gray-50 p-4 rounded-lg mt-4">
                <h4 className="font-semibold mb-2">Reading Passage:</h4>
                <p className="text-gray-700 leading-relaxed">{currentQuestion.passage}</p>
              </div>
            )}
          </CardHeader>
          <CardContent className="space-y-3">
            {currentQuestion.options?.map((option, index) => (
              <Button
                key={index}
                variant={selectedAnswer === option ? "default" : "outline"}
                className={`w-full justify-start text-left h-auto py-3 px-4 ${
                  selectedAnswer === option 
                    ? "bg-sky-500 hover:bg-sky-600 text-white" 
                    : "hover:bg-gray-50"
                }`}
                onClick={() => handleAnswer(option)}
              >
                <span className="font-semibold mr-3">
                  {String.fromCharCode(65 + index)}.
                </span>
                {option}
              </Button>
            ))}
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between">
          <Button
            variant="outline"
            disabled={currentQuestionIndex === 0}
            onClick={() => {
              if (currentQuestionIndex > 0) {
                setCurrentQuestionIndex(prev => prev - 1);
                setSelectedAnswer(answers[currentQuestionIndex - 1] || "");
                setTimeLeft(questions[currentQuestionIndex - 1].timeLimit);
              }
            }}
          >
            Previous
          </Button>
          
          <Button
            onClick={handleNext}
            disabled={!selectedAnswer}
            className="bg-orange-500 hover:bg-orange-600 text-white"
          >
            {currentQuestionIndex === totalQuestions - 1 ? "Finish Test" : "Next Question"}
            <ArrowRight className="ml-2" size={16} />
          </Button>
        </div>
      </main>

      {/* AI Chat Dialog */}
      <Dialog open={showAIChat} onOpenChange={setShowAIChat}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Bot size={20} className="text-sky-500" />
              AI Study Helper
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* Chat Messages */}
            <div className="max-h-60 overflow-y-auto space-y-3">
              {chatMessages.length === 0 && (
                <div className="text-center text-gray-500 py-4">
                  <Bot size={32} className="mx-auto mb-2 text-gray-400" />
                  <p>Ask me anything about this question!</p>
                  <p className="text-sm">I can help explain concepts without giving away the answer.</p>
                </div>
              )}
              
              {chatMessages.map((message, index) => (
                <div
                  key={index}
                  className={`flex gap-2 ${
                    message.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  {message.role === 'assistant' && (
                    <Bot size={20} className="text-sky-500 mt-1 flex-shrink-0" />
                  )}
                  <div
                    className={`max-w-[80%] p-3 rounded-lg text-sm ${
                      message.role === 'user'
                        ? 'bg-sky-500 text-white'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {message.content}
                  </div>
                  {message.role === 'user' && (
                    <User size={20} className="text-gray-400 mt-1 flex-shrink-0" />
                  )}
                </div>
              ))}
              
              {isAITyping && (
                <div className="flex gap-2 justify-start">
                  <Bot size={20} className="text-sky-500 mt-1" />
                  <div className="bg-gray-100 p-3 rounded-lg">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Chat Input */}
            <div className="flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleQuestionChat()}
                placeholder="Ask about this question..."
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500"
                disabled={isAITyping}
              />
              <Button
                onClick={handleQuestionChat}
                disabled={!chatInput.trim() || isAITyping}
                size="sm"
              >
                Send
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}