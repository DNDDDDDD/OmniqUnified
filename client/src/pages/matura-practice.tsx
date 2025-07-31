import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Clock, 
  BookOpen, 
  CheckCircle, 
  MessageCircle,
  Send,
  Bot,
  User,
  GraduationCap
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import Header from "@/components/header";

interface Question {
  id: number;
  section: string;
  level: "Basic" | "Extended";
  questionText: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
  passage?: string;
  timeLimit: number;
}

interface MaturaSection {
  name: string;
  description: string;
  duration: string;
  questions: number;
  level: "Basic" | "Extended";
}

const maturaSections: MaturaSection[] = [
  {
    name: "Polish Language",
    description: "Reading comprehension, essay writing, grammar",
    duration: "170 minutes",
    questions: 25,
    level: "Basic"
  },
  {
    name: "Mathematics",
    description: "Algebra, geometry, functions, statistics",
    duration: "170 minutes", 
    questions: 30,
    level: "Basic"
  },
  {
    name: "English Language",
    description: "Reading, listening, grammar, vocabulary",
    duration: "120 minutes",
    questions: 40,
    level: "Basic"
  }
];

export default function MaturaPractice() {
  const [, setLocation] = useLocation();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<string>("");
  const [answers, setAnswers] = useState<{ [key: number]: string }>({});
  const [timeLeft, setTimeLeft] = useState(180);
  const [isLoading, setIsLoading] = useState(false);
  const [showAIChat, setShowAIChat] = useState(false);
  const [chatMessage, setChatMessage] = useState("");
  const [chatHistory, setChatHistory] = useState<Array<{role: string, content: string}>>([]);
  const [sessionStarted, setSessionStarted] = useState(false);
  const [selectedLevel, setSelectedLevel] = useState<"Basic" | "Extended">("Basic");

  // Timer effect
  useEffect(() => {
    if (!sessionStarted || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          handleNext(); // Auto-advance when time runs out
          return 180; // Reset timer for next question
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [sessionStarted, timeLeft]);

  const generateMaturaQuestions = async () => {
    setIsLoading(true);
    try {
      const allQuestions: Question[] = [];
      
      // Try to generate questions for each Matura section
      for (const section of maturaSections) {
        try {
          const response = await fetch("/api/questions/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              examType: "Matura",
              section: section.name,
              difficulty: selectedLevel,
              count: 4 // 4 questions per section for demo
            })
          });
          
          if (response.ok) {
            const sectionQuestions = await response.json();
            allQuestions.push(...sectionQuestions);
          } else {
            console.log(`Failed to generate ${section.name} questions, using demo questions`);
          }
        } catch (error) {
          console.log(`Error generating ${section.name} questions, using demo questions`);
        }
      }
      
      // If no questions were generated, use demo questions
      if (allQuestions.length === 0) {
        const demoQuestions = generateDemoMaturaQuestions();
        setQuestions(demoQuestions);
      } else {
        setQuestions(allQuestions);
      }
      
      setSessionStarted(true);
    } catch (error) {
      console.error("Failed to generate Matura questions:", error);
      // Fallback to demo questions
      const demoQuestions = generateDemoMaturaQuestions();
      setQuestions(demoQuestions);
      setSessionStarted(true);
    }
    setIsLoading(false);
  };

  const generateDemoMaturaQuestions = (): Question[] => {
    return [
      {
        id: 1,
        section: "Polish Language",
        level: selectedLevel,
        questionText: "Które z poniższych zdań zawiera błąd interpunkcyjny?",
        options: [
          "A) Przyszedł wcześnie, żeby zdążyć na spotkanie.",
          "B) Kiedy przyszedł do domu zastał pustą lodówkę.",
          "C) Mama mówiła, że jutro będzie padać.",
          "D) Wszyscy uczniowie, którzy zdali egzamin, dostali dyplomy."
        ],
        correctAnswer: "B) Kiedy przyszedł do domu zastał pustą lodówkę.",
        explanation: "Brakuje przecinka po 'domu'. Poprawnie: 'Kiedy przyszedł do domu, zastał pustą lodówkę.'",
        timeLimit: 180
      },
      {
        id: 2,
        section: "Polish Language",
        level: selectedLevel,
        questionText: "Jaką funkcję pełni epitет w utworze literackim?",
        options: [
          "A) Określa czas akcji",
          "B) Charakteryzuje bohaterów i przedmioty",
          "C) Wprowadza dialog",
          "D) Kończy utwór"
        ],
        correctAnswer: "B) Charakteryzuje bohaterów i przedmioty",
        explanation: "Epitet to środek stylistyczny służący do charakteryzowania i wartościowania opisywanych osób, przedmiotów czy zjawisk.",
        timeLimit: 180
      },
      {
        id: 3,
        section: "Mathematics",
        level: selectedLevel,
        questionText: "Rozwiąż równanie: 2x² - 8x + 6 = 0",
        options: ["A) x = 1, x = 3", "B) x = 2, x = 4", "C) x = 1, x = 6", "D) x = 3, x = 2"],
        correctAnswer: "A) x = 1, x = 3",
        explanation: "Używając wzoru na deltę: Δ = 64 - 48 = 16, √Δ = 4. x₁ = (8-4)/4 = 1, x₂ = (8+4)/4 = 3",
        timeLimit: 180
      },
      {
        id: 4,
        section: "Mathematics", 
        level: selectedLevel,
        questionText: "Jakie jest pole koła o promieniu 5 cm?",
        options: ["A) 25π cm²", "B) 10π cm²", "C) 50π cm²", "D) 15π cm²"],
        correctAnswer: "A) 25π cm²",
        explanation: "Pole koła = πr² = π × 5² = 25π cm²",
        timeLimit: 180
      },
      {
        id: 5,
        section: "English Language",
        level: selectedLevel,
        questionText: "Choose the correct form: I _____ to London three times this year.",
        options: ["A) went", "B) have been", "C) was going", "D) go"],
        correctAnswer: "B) have been",
        explanation: "Present Perfect jest używany dla czynności rozpoczętych w przeszłości i mających związek z teraźniejszością.",
        timeLimit: 180
      },
      {
        id: 6,
        section: "English Language",
        level: selectedLevel,
        questionText: "What does 'procrastinate' mean?",
        options: [
          "A) To finish tasks quickly",
          "B) To delay or postpone tasks", 
          "C) To organize efficiently",
          "D) To work very hard"
        ],
        correctAnswer: "B) To delay or postpone tasks",
        explanation: "'Procrastinate' oznacza odkładanie lub zwlekanie z wykonaniem zadań.",
        timeLimit: 180
      }
    ];
  };

  const handleNext = () => {
    if (selectedAnswer) {
      setAnswers(prev => ({
        ...prev,
        [currentQuestionIndex]: selectedAnswer
      }));
    }

    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedAnswer(answers[currentQuestionIndex + 1] || "");
      setTimeLeft(180);
    } else {
      finishTest();
    }
  };

  const finishTest = async () => {
    // Calculate results
    let correct = 0;
    const sectionScores: { [key: string]: { correct: number, total: number } } = {};
    
    questions.forEach((question, index) => {
      const userAnswer = answers[index];
      const isCorrect = userAnswer === question.correctAnswer;
      
      if (isCorrect) correct++;
      
      const section = question.section;
      if (!sectionScores[section]) {
        sectionScores[section] = { correct: 0, total: 0 };
      }
      sectionScores[section].total++;
      if (isCorrect) sectionScores[section].correct++;
    });

    // Matura percentage scoring
    const percentage = Math.round((correct / questions.length) * 100);

    // Navigate to Matura results
    setLocation(`/matura-results?score=${percentage}&correct=${correct}&total=${questions.length}&level=${selectedLevel}&sections=${encodeURIComponent(JSON.stringify(sectionScores))}`);
  };

  const handleAIChat = async () => {
    if (!chatMessage.trim()) return;

    const currentQuestion = questions[currentQuestionIndex];
    setChatHistory(prev => [...prev, { role: "user", content: chatMessage }]);
    setChatMessage("");

    try {
      const response = await fetch("/api/tutor/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `I need help with this Matura question: ${currentQuestion.questionText}. ${chatMessage}`
        })
      });

      if (response.ok) {
        const data = await response.json();
        setChatHistory(prev => [...prev, { role: "assistant", content: data.response }]);
      }
    } catch (error) {
      console.error("Failed to get AI response:", error);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!sessionStarted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-orange-50">
        <Header />
        <main className="container mx-auto px-6 py-12 max-w-4xl">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-3 mb-4">
              <span className="text-4xl">🇵🇱</span>
              <h1 className="text-4xl font-bold text-blue-600">Matura Practice Journey</h1>
            </div>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Complete a Polish Matura practice test following official CKE exam standards
            </p>
          </div>

          {/* Level Selection */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="text-center">Choose Your Level</CardTitle>
              <CardDescription className="text-center">
                Select the difficulty level for your Matura practice
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex justify-center gap-4">
                <Button
                  variant={selectedLevel === "Basic" ? "default" : "outline"}
                  onClick={() => setSelectedLevel("Basic")}
                  className="px-8 py-3"
                >
                  Basic Level
                </Button>
                <Button
                  variant={selectedLevel === "Extended" ? "default" : "outline"}
                  onClick={() => setSelectedLevel("Extended")}
                  className="px-8 py-3"
                >
                  Extended Level
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-3 gap-6 mb-8">
            {maturaSections.map((section, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="text-lg font-semibold text-blue-700">
                    {section.name}
                  </CardTitle>
                  <CardDescription>{section.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center text-sm">
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        <span>{section.duration}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <BookOpen className="w-4 h-4" />
                        <span>{section.questions} questions</span>
                      </div>
                    </div>
                    <Badge variant="secondary">{selectedLevel} Level</Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center">
            <Button 
              onClick={generateMaturaQuestions}
              disabled={isLoading}
              size="lg"
              className="px-8 py-3 text-lg"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Generating Questions...
                </>
              ) : (
                <>
                  <GraduationCap className="mr-2" size={20} />
                  Start Matura Practice Test
                </>
              )}
            </Button>
          </div>
        </main>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-orange-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-lg text-gray-600">Loading practice questions...</p>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-orange-50">
      <Header />
      
      <main className="container mx-auto px-6 py-8 max-w-4xl">
        {/* Progress Header */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-2">
              <span className="text-2xl">🇵🇱</span>
              <h1 className="text-2xl font-bold text-blue-600">Matura Practice</h1>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant="outline">{selectedLevel} Level</Badge>
              <div className="flex items-center gap-2 text-lg font-semibold">
                <Clock className="w-5 h-5 text-blue-600" />
                <span className={timeLeft <= 30 ? "text-red-500" : "text-blue-600"}>
                  {formatTime(timeLeft)}
                </span>
              </div>
            </div>
          </div>
          <Progress value={progress} className="h-2" />
          <div className="flex justify-between text-sm text-gray-600 mt-1">
            <span>Question {currentQuestionIndex + 1} of {questions.length}</span>
            <span>{Math.round(progress)}% Complete</span>
          </div>
        </div>

        {/* Question Card */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-xl mb-2">{currentQuestion.section}</CardTitle>
                <Badge variant="secondary">{currentQuestion.level} Level</Badge>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowAIChat(true)}
                className="flex items-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                Ask AI
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-lg leading-relaxed">{currentQuestion.questionText}</p>
              
              {currentQuestion.options && (
                <div className="space-y-3">
                  {currentQuestion.options.map((option, index) => (
                    <label
                      key={index}
                      className={`flex items-center p-4 rounded-lg border cursor-pointer transition-colors ${
                        selectedAnswer === option
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="answer"
                        value={option}
                        checked={selectedAnswer === option}
                        onChange={(e) => setSelectedAnswer(e.target.value)}
                        className="mr-3"
                      />
                      <span className="text-base">{option}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between">
          <Button
            variant="outline"
            onClick={() => {
              if (currentQuestionIndex > 0) {
                setCurrentQuestionIndex(prev => prev - 1);
                setSelectedAnswer(answers[currentQuestionIndex - 1] || "");
              }
            }}
            disabled={currentQuestionIndex === 0}
          >
            Previous
          </Button>
          
          <Button
            onClick={handleNext}
            disabled={!selectedAnswer}
            className="px-8"
          >
            {currentQuestionIndex === questions.length - 1 ? "Finish Test" : "Next Question"}
            {currentQuestionIndex === questions.length - 1 && <CheckCircle className="ml-2 w-4 h-4" />}
          </Button>
        </div>
      </main>

      {/* AI Chat Dialog */}
      <Dialog open={showAIChat} onOpenChange={setShowAIChat}>
        <DialogContent className="max-w-2xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-blue-600" />
              AI Tutor - Question Help
            </DialogTitle>
          </DialogHeader>
          <div className="flex flex-col h-[500px]">
            <ScrollArea className="flex-1 p-4 border rounded-lg mb-4">
              <div className="space-y-4">
                {chatHistory.map((msg, index) => (
                  <div key={index} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`flex gap-2 max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        msg.role === 'user' ? 'bg-blue-500' : 'bg-gray-500'
                      }`}>
                        {msg.role === 'user' ? <User className="w-4 h-4 text-white" /> : <Bot className="w-4 h-4 text-white" />}
                      </div>
                      <div className={`p-3 rounded-lg ${
                        msg.role === 'user' 
                          ? 'bg-blue-500 text-white' 
                          : 'bg-gray-100 text-gray-900'
                      }`}>
                        <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
            <div className="flex gap-2">
              <Input
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                placeholder="Ask for help with this question..."
                onKeyPress={(e) => e.key === 'Enter' && handleAIChat()}
                className="flex-1"
              />
              <Button onClick={handleAIChat} disabled={!chatMessage.trim()}>
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}