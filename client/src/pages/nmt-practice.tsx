import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import Header from "@/components/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  BookOpen, 
  Brain,
  Target,
  ArrowRight,
  MessageCircle,
  Bot,
  User,
  Send
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { t, interpolate } from "@/lib/translations";

interface NMTQuestion {
  id: number;
  subject: string;
  topic: string;
  questionText: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  timeLimit: number;
}

interface PracticeSession {
  id: number;
  subjects: string[];
  questionsAttempted: number;
  questionsCorrect: number;
  totalTime: number;
  scorePercentage: number;
  subjectScores: Record<string, number>;
  topicBreakdown: Record<string, { correct: number; total: number }>;
  completed: boolean;
}

export default function NMTPractice() {
  const { user } = useAuth(); // Optional - works without auth
  const { toast } = useToast();
  
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [sessionStarted, setSessionStarted] = useState(false);
  const [sessionCompleted, setSessionCompleted] = useState(false);
  const [currentSession, setCurrentSession] = useState<PracticeSession | null>(null);
  
  // Chat popup state
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessage, setChatMessage] = useState("");
  const [chatMessages, setChatMessages] = useState<Array<{role: string, content: string, timestamp: string}>>([]);
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>(["Ukrainian", "Mathematics", "History"]);

  // Chat functionality
  const chatMutation = useMutation({
    mutationFn: async (userMessage: string) => {
      const response = await apiRequest("POST", "/api/tutor/chat", { 
        message: userMessage,
        context: `Current question: ${questions[currentQuestionIndex]?.questionText}`,
        userId: (user as any)?.id || null 
      });
      return response.json();
    },
    onSuccess: (data) => {
      setChatMessages(prev => [...prev, 
        { role: "user", content: chatMessage, timestamp: new Date().toISOString() },
        { role: "assistant", content: data.response, timestamp: new Date().toISOString() }
      ]);
      setChatMessage("");
    }
  });

  const handleSendChatMessage = () => {
    if (!chatMessage.trim()) return;
    chatMutation.mutate(chatMessage);
  };

  const openChatForQuestion = () => {
    const currentQuestion = questions[currentQuestionIndex];
    setChatMessages([
      {
        role: "assistant",
        content: `Hello! I can see you're working on this ${t(`subjects.${currentQuestion.subject}`) || currentQuestion.subject} question:

"${currentQuestion.questionText}"

How can I help? I can:
- Explain concepts related to this question
- Give you hints for solving it
- Explain the correct answer
- Provide additional examples on the topic

What would you like to know?`,
        timestamp: new Date().toISOString()
      }
    ]);
    setChatOpen(true);
  };

  // Sample NMT questions for demo
  const [questions] = useState<NMTQuestion[]>([
    {
      id: 1,
      subject: "Ukrainian",
      topic: "punctuation",
      questionText: "Оберіть речення з правильною пунктуацією:",
      options: [
        "Мама, тато і син пішли до магазину.",
        "Мама тато, і син пішли до магазину.",
        "Мама, тато, і син пішли до магазину.",
        "Мама тато і син, пішли до магазину."
      ],
      correctAnswer: "Мама, тато і син пішли до магазину.",
      explanation: "У переліку однорідних членів кома ставиться між усіма членами, крім останнього перед сполучником 'і'.",
      timeLimit: 120
    },
    {
      id: 2,
      subject: "Mathematics",
      topic: "algebra",
      questionText: "Розв'яжіть рівняння: 2x + 5 = 13",
      options: ["x = 3", "x = 4", "x = 5", "x = 6"],
      correctAnswer: "x = 4",
      explanation: "2x + 5 = 13 → 2x = 13 - 5 → 2x = 8 → x = 4",
      timeLimit: 120
    },
    {
      id: 3,
      subject: "History",
      topic: "medieval_period",
      questionText: "Хто був першим князем Київської Русі?",
      options: ["Олег", "Ігор", "Святослав", "Володимир"],
      correctAnswer: "Олег",
      explanation: "Князь Олег (879-912) об'єднав Новгород і Київ, створивши державу Київська Русь.",
      timeLimit: 120
    },
    {
      id: 4,
      subject: "Ukrainian",
      topic: "vocabulary",
      questionText: "Яке значення має слово 'довгастий'?",
      options: [
        "Дуже довгий",
        "Трохи довгий, подовжений",
        "Короткий",
        "Широкий"
      ],
      correctAnswer: "Трохи довгий, подовжений",
      explanation: "Суфікс -аст- надає значення неповної міри ознаки.",
      timeLimit: 120
    },
    {
      id: 5,
      subject: "Mathematics",
      topic: "geometry",
      questionText: "Площа квадрата зі стороною 6 см дорівнює:",
      options: ["24 см²", "36 см²", "12 см²", "48 см²"],
      correctAnswer: "36 см²",
      explanation: "Площа квадрата = сторона × сторона = 6 × 6 = 36 см²",
      timeLimit: 120
    }
  ]);

  const totalQuestions = questions.length;
  const progress = ((currentQuestionIndex + 1) / totalQuestions) * 100;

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
    try {
      setSessionStarted(true);
      setTimeLeft(questions[0].timeLimit);
      
      if (user && 'id' in user) {
        // Create session in database
        const sessionData = {
          userId: user.id as string,
          subjects: selectedSubjects,
          questionsAttempted: 0,
          questionsCorrect: 0,
          totalTime: 0,
          completed: false
        };
        
        const response = await apiRequest("POST", "/api/practice/start", sessionData);
        const session = await response.json();
        setCurrentSession(session as PracticeSession);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to start practice session",
        variant: "destructive"
      });
    }
  };

  const handleAnswerSelect = (value: string) => {
    setAnswers(prev => ({
      ...prev,
      [questions[currentQuestionIndex].id]: value
    }));
  };

  const handleNext = () => {
    const currentQuestion = questions[currentQuestionIndex];
    const userAnswer = answers[currentQuestion.id];
    
    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setTimeLeft(questions[currentQuestionIndex + 1].timeLimit);
    } else {
      handleFinishTest();
    }
  };

  const handleFinishTest = async () => {
    setSessionCompleted(true);
    
    // Calculate results
    let correctCount = 0;
    const subjectScores: Record<string, { correct: number; total: number }> = {};
    const topicBreakdown: Record<string, { correct: number; total: number }> = {};
    
    questions.forEach(question => {
      const userAnswer = answers[question.id];
      const isCorrect = userAnswer === question.correctAnswer;
      
      if (isCorrect) correctCount++;
      
      // Subject scores
      if (!subjectScores[question.subject]) {
        subjectScores[question.subject] = { correct: 0, total: 0 };
      }
      subjectScores[question.subject].total++;
      if (isCorrect) subjectScores[question.subject].correct++;
      
      // Topic breakdown
      if (!topicBreakdown[question.topic]) {
        topicBreakdown[question.topic] = { correct: 0, total: 0 };
      }
      topicBreakdown[question.topic].total++;
      if (isCorrect) topicBreakdown[question.topic].correct++;
    });
    
    const scorePercentage = Math.round((correctCount / totalQuestions) * 100);
    const finalSubjectScores: Record<string, number> = {};
    
    Object.entries(subjectScores).forEach(([subject, data]) => {
      finalSubjectScores[subject] = Math.round((data.correct / data.total) * 100);
    });
    
    const sessionResult = {
      id: currentSession?.id || Date.now(),
      subjects: selectedSubjects,
      questionsAttempted: totalQuestions,
      questionsCorrect: correctCount,
      totalTime: totalQuestions * 120, // Total time allocated
      scorePercentage,
      subjectScores: finalSubjectScores,
      topicBreakdown,
      completed: true
    };
    
    setCurrentSession(sessionResult);
    
    if (user && currentSession?.id) {
      try {
        await apiRequest("PATCH", `/api/practice/sessions/${currentSession.id}`, {
          questionsAttempted: totalQuestions,
          questionsCorrect: correctCount,
          scorePercentage,
          subjectScores: finalSubjectScores,
          topicBreakdown,
          completed: true
        });
      } catch (error) {
        console.error("Failed to update session:", error);
      }
    }
  };

  const redirectToResults = () => {
    window.location.href = "/nmt-results";
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!sessionStarted) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card className="shadow-lg">
            <CardHeader className="text-center">
              <CardTitle className="text-3xl font-bold text-sky-600 mb-4">
                {t('practice.title')}
              </CardTitle>
              <p className="text-gray-600 text-lg">
                {t('practice.description')}
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-3 gap-6">
                <div className="text-center p-4 bg-sky-50 rounded-lg">
                  <BookOpen className="w-8 h-8 text-sky-600 mx-auto mb-2" />
                  <h3 className="font-semibold">{t('practice.info.subjects')}</h3>
                  <p className="text-sm text-gray-600">{t('practice.info.subjectsDesc')}</p>
                </div>
                <div className="text-center p-4 bg-orange-50 rounded-lg">
                  <Clock className="w-8 h-8 text-orange-600 mx-auto mb-2" />
                  <h3 className="font-semibold">{t('practice.info.timePerQuestion')}</h3>
                  <p className="text-sm text-gray-600">{t('practice.info.timeDesc')}</p>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <Target className="w-8 h-8 text-green-600 mx-auto mb-2" />
                  <h3 className="font-semibold">{t('practice.info.totalQuestions')}</h3>
                  <p className="text-sm text-gray-600">{t('practice.info.questionsDesc')}</p>
                </div>
              </div>
              
              <div className="text-center">
                <Button 
                  onClick={startSession}
                  className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-8 py-4 rounded-lg text-lg"
                >
                  {t('practice.startButton')}
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  if (sessionCompleted && currentSession) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card className="shadow-lg">
            <CardHeader className="text-center">
              <CardTitle className="text-3xl font-bold text-sky-600 mb-4">
                {t('practice.completed.title')}
              </CardTitle>
              <div className="text-4xl font-bold text-orange-500 mb-2">
                {currentSession.scorePercentage}%
              </div>
              <p className="text-gray-600">
                {interpolate(t('practice.completed.description'), {
                  correct: currentSession.questionsCorrect.toString(),
                  total: currentSession.questionsAttempted.toString()
                })}
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-3 gap-4">
                {Object.entries(currentSession.subjectScores).map(([subject, score]) => (
                  <div key={subject} className="text-center p-4 bg-gray-50 rounded-lg">
                    <h3 className="font-semibold text-gray-800">{subject}</h3>
                    <div className={`text-2xl font-bold ${
                      score >= 80 ? 'text-green-600' : 
                      score >= 60 ? 'text-orange-500' : 'text-red-500'
                    }`}>
                      {score}%
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="text-center space-y-4">
                <Button 
                  onClick={redirectToResults}
                  className="bg-sky-500 hover:bg-sky-600 text-white font-semibold px-8 py-3 rounded-lg mr-4"
                >
                  {t('practice.completed.aiTutorButton')}
                </Button>
                <Button 
                  onClick={() => window.location.reload()}
                  variant="outline"
                  className="px-8 py-3 rounded-lg"
                >
                  {t('practice.completed.retakeButton')}
                </Button>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const userAnswer = answers[currentQuestion.id];

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center space-x-4">
              <Badge variant="outline" className="px-3 py-1">
                {currentQuestion.subject}
              </Badge>
              <Badge variant="outline" className="px-3 py-1 capitalize">
                {currentQuestion.topic.replace('_', ' ')}
              </Badge>
            </div>
            <div className="flex items-center space-x-2 text-lg font-semibold">
              <Clock className="w-5 h-5 text-orange-500" />
              <span className={timeLeft <= 30 ? "text-red-500" : "text-gray-700"}>
                {formatTime(timeLeft)}
              </span>
            </div>
          </div>
          
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-gray-600">
              {interpolate(t('practice.question'), {
                current: (currentQuestionIndex + 1).toString(),
                total: totalQuestions.toString()
              })}
            </span>
            <span className="text-sm text-gray-600">{Math.round(progress)}% {t('practice.progress')}</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl text-gray-800">
              {currentQuestion.questionText}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <RadioGroup value={userAnswer || ""} onValueChange={handleAnswerSelect}>
              <div className="space-y-3">
                {currentQuestion.options.map((option, index) => (
                  <div key={index} className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 cursor-pointer">
                    <RadioGroupItem value={option} id={`option-${index}`} />
                    <Label 
                      htmlFor={`option-${index}`} 
                      className="flex-1 cursor-pointer text-gray-700"
                    >
                      {option}
                    </Label>
                  </div>
                ))}
              </div>
            </RadioGroup>
            
            <div className="mt-6 flex justify-between items-center">
              <Dialog open={chatOpen} onOpenChange={setChatOpen}>
                <DialogTrigger asChild>
                  <Button 
                    onClick={openChatForQuestion}
                    variant="outline"
                    className="border-sky-500 text-sky-600 hover:bg-sky-50"
                  >
                    <MessageCircle className="mr-2 w-4 h-4" />
                    {t('practice.chatWithAI')}
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl h-[600px] flex flex-col">
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                      <Bot className="w-5 h-5 text-sky-600" />
                      {t('practice.aiHelp')}
                    </DialogTitle>
                  </DialogHeader>
                  
                  <ScrollArea className="flex-1 pr-4">
                    <div className="space-y-4">
                      {chatMessages.map((msg, index) => (
                        <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                          <div className={`flex max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} gap-2`}>
                            <Avatar className="w-8 h-8">
                              <AvatarFallback className={msg.role === 'user' ? 'bg-orange-500 text-white' : 'bg-sky-500 text-white'}>
                                {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                              </AvatarFallback>
                            </Avatar>
                            <div className={`p-3 rounded-lg ${
                              msg.role === 'user' 
                                ? 'bg-orange-500 text-white rounded-br-none' 
                                : 'bg-gray-100 text-gray-900 rounded-bl-none'
                            }`}>
                              <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                  
                  <div className="flex gap-2 pt-4 border-t">
                    <Input
                      value={chatMessage}
                      onChange={(e) => setChatMessage(e.target.value)}
                      placeholder={t('aiTutor.placeholder')}
                      onKeyDown={(e) => e.key === 'Enter' && handleSendChatMessage()}
                      className="flex-1"
                    />
                    <Button 
                      onClick={handleSendChatMessage}
                      disabled={!chatMessage.trim() || chatMutation.isPending}
                      className="bg-sky-500 hover:bg-sky-600"
                    >
                      <Send className="w-4 h-4" />
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
              
              <Button 
                onClick={handleNext}
                disabled={!userAnswer}
                className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 py-2 rounded-lg"
              >
                {currentQuestionIndex === totalQuestions - 1 ? t('practice.finishButton') : t('practice.nextButton')}
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}