import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Clock, BookOpen, ArrowRight, MessageCircle, Send, X } from "lucide-react";
import Header from "@/components/header";
import { cn } from "@/lib/utils";

interface Question {
  id: number;
  section: string;
  questionText: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
  passage?: string;
  timeLimit: number;
}

interface SATSection {
  name: string;
  description: string;
  duration: string;
  questions: number;
}

const satSections: SATSection[] = [
  {
    name: "Evidence-Based Reading & Writing",
    description: "Reading comprehension, grammar, and language usage",
    duration: "64 minutes",
    questions: 54
  },
  {
    name: "Math (No Calculator)",
    description: "Heart of algebra, problem solving, advanced math",
    duration: "25 minutes", 
    questions: 20
  },
  {
    name: "Math (Calculator)",
    description: "Advanced math, geometry, data analysis",
    duration: "55 minutes",
    questions: 38
  }
];

export default function SATPractice() {
  const [, setLocation] = useLocation();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<string>("");
  const [answers, setAnswers] = useState<{ [key: number]: string }>({});
  const [timeLeft, setTimeLeft] = useState(120);
  const [isLoading, setIsLoading] = useState(false);
  const [showAIChat, setShowAIChat] = useState(false);
  const [chatMessage, setChatMessage] = useState("");
  const [chatHistory, setChatHistory] = useState<Array<{role: string, content: string}>>([]);
  const [sessionStarted, setSessionStarted] = useState(false);

  // Timer effect
  useEffect(() => {
    if (!sessionStarted || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          handleNext(); // Auto-advance when time runs out
          return 120; // Reset timer for next question
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [sessionStarted, timeLeft]);

  const generateSATQuestions = async () => {
    setIsLoading(true);
    try {
      const allQuestions: Question[] = [];
      
      // Try to generate questions for each SAT section
      for (const section of satSections) {
        try {
          const response = await fetch("/api/questions/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              examType: "SAT",
              section: section.name,
              difficulty: "Medium",
              count: 4 // 4 questions per section for demo
            })
          });
          
          if (response.ok) {
            const sectionQuestions = await response.json();
            allQuestions.push(...sectionQuestions);
          } else {
            // Fallback to demo questions if API fails
            console.log(`Failed to generate ${section.name} questions, using demo questions`);
          }
        } catch (error) {
          console.log(`Error generating ${section.name} questions, using demo questions`);
        }
      }
      
      // If no questions were generated or very few, use demo questions
      if (allQuestions.length === 0) {
        const demoQuestions = generateDemoSATQuestions();
        setQuestions(demoQuestions);
      } else {
        setQuestions(allQuestions);
      }
      
      setSessionStarted(true);
    } catch (error) {
      console.error("Failed to generate SAT questions:", error);
      // Fallback to demo questions
      const demoQuestions = generateDemoSATQuestions();
      setQuestions(demoQuestions);
      setSessionStarted(true);
    }
    setIsLoading(false);
  };

  const generateDemoSATQuestions = (): Question[] => {
    return [
      {
        id: 1,
        section: "Evidence-Based Reading & Writing",
        questionText: "The research scientist's hypothesis was _______ by the experimental data, which showed a clear correlation between the variables under investigation.",
        options: ["A) contradicted", "B) substantiated", "C) overlooked", "D) dismissed"],
        correctAnswer: "B) substantiated",
        explanation: "The word 'substantiated' means to provide evidence to support or prove the truth of something. Since the data showed a clear correlation supporting the hypothesis, this is the correct choice.",
        timeLimit: 120
      },
      {
        id: 2,
        section: "Evidence-Based Reading & Writing",
        questionText: "Which choice best combines the following two sentences? 'The museum's new exhibit opened last month. It features artifacts from ancient civilizations.'",
        options: [
          "A) The museum's new exhibit opened last month, it features artifacts from ancient civilizations.",
          "B) The museum's new exhibit, which opened last month, features artifacts from ancient civilizations.",
          "C) The museum's new exhibit opened last month; featuring artifacts from ancient civilizations.",
          "D) Opening last month, the museum's new exhibit featured artifacts from ancient civilizations."
        ],
        correctAnswer: "B) The museum's new exhibit, which opened last month, features artifacts from ancient civilizations.",
        explanation: "Option B correctly uses a relative clause to combine the sentences while maintaining proper grammar and clarity.",
        timeLimit: 120
      },
      {
        id: 3,
        section: "Math (No Calculator)",
        questionText: "If 3x + 7 = 22, what is the value of x?",
        options: ["A) 3", "B) 5", "C) 7", "D) 15"],
        correctAnswer: "B) 5",
        explanation: "Solving: 3x + 7 = 22. Subtract 7 from both sides: 3x = 15. Divide by 3: x = 5.",
        timeLimit: 120
      },
      {
        id: 4,
        section: "Math (No Calculator)", 
        questionText: "What is the slope of the line that passes through the points (2, 5) and (6, 13)?",
        options: ["A) 2", "B) 3", "C) 4", "D) 8"],
        correctAnswer: "A) 2",
        explanation: "Slope = (y₂ - y₁)/(x₂ - x₁) = (13 - 5)/(6 - 2) = 8/4 = 2",
        timeLimit: 120
      },
      {
        id: 5,
        section: "Math (Calculator)",
        questionText: "A survey of 200 students found that 120 students like pizza, 80 students like burgers, and 50 students like both. How many students like neither pizza nor burgers?",
        options: ["A) 30", "B) 40", "C) 50", "D) 60"],
        correctAnswer: "C) 50",
        explanation: "Using the inclusion-exclusion principle: Students who like at least one = 120 + 80 - 50 = 150. Students who like neither = 200 - 150 = 50.",
        timeLimit: 120
      },
      {
        id: 6,
        section: "Math (Calculator)",
        questionText: "The function f(x) = 2x² - 8x + 6. What is the vertex of this parabola?",
        options: ["A) (2, -2)", "B) (2, 2)", "C) (4, -2)", "D) (-2, 2)"],
        correctAnswer: "A) (2, -2)",
        explanation: "For f(x) = ax² + bx + c, the x-coordinate of the vertex is -b/(2a) = -(-8)/(2×2) = 2. The y-coordinate is f(2) = 2(4) - 8(2) + 6 = -2.",
        timeLimit: 120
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
      setTimeLeft(120);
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

    // SAT scaling (simplified - normally much more complex)
    const percentage = (correct / questions.length) * 100;
    const scaledScore = Math.round(400 + (percentage / 100) * 1200); // Scale to 400-1600

    // Navigate to SAT results
    setLocation(`/sat-results?score=${scaledScore}&correct=${correct}&total=${questions.length}&sections=${encodeURIComponent(JSON.stringify(sectionScores))}`);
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
          message: `I need help with this SAT question: ${currentQuestion.questionText}. ${chatMessage}`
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
              <span className="text-4xl">🇺🇸</span>
              <h1 className="text-4xl font-bold text-blue-600">SAT Practice Journey</h1>
            </div>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Complete a full SAT practice test covering all sections with College Board structure
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-8">
            {satSections.map((section, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="text-lg font-semibold text-blue-700">
                    {section.name}
                  </CardTitle>
                  <CardDescription>{section.description}</CardDescription>
                </CardHeader>
                <CardContent>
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
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center">
            <Button
              onClick={generateSATQuestions}
              disabled={isLoading}
              className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-12 py-4 rounded-xl shadow-xl transform hover:scale-105 transition-all duration-200 text-lg"
            >
              {isLoading ? "Generating SAT Questions..." : "Start SAT Practice Test"}
              <ArrowRight className="ml-2 w-5 h-5" />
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
          <p className="text-lg text-gray-600">Generating your SAT practice test...</p>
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
        {/* Progress bar */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-blue-600">
              Question {currentQuestionIndex + 1} of {questions.length}
            </span>
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-gray-600">
                Time: {formatTime(timeLeft)}
              </span>
              <Badge variant="outline" className="text-blue-600 border-blue-600">
                {currentQuestion.section}
              </Badge>
            </div>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <div className="flex justify-between items-start">
              <CardTitle className="text-lg font-semibold">
                {currentQuestion.section}
              </CardTitle>
              <Dialog open={showAIChat} onOpenChange={setShowAIChat}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm" className="gap-2">
                    <MessageCircle className="w-4 h-4" />
                    Chat with AI
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>AI Tutor - Question Help</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="max-h-60 overflow-y-auto space-y-2">
                      {chatHistory.map((msg, idx) => (
                        <div key={idx} className={cn(
                          "p-3 rounded-lg text-sm",
                          msg.role === "user" 
                            ? "bg-blue-100 ml-8" 
                            : "bg-gray-100 mr-8"
                        )}>
                          {msg.content}
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <Input
                        value={chatMessage}
                        onChange={(e) => setChatMessage(e.target.value)}
                        placeholder="Ask about this question..."
                        onKeyPress={(e) => e.key === 'Enter' && handleAIChat()}
                      />
                      <Button onClick={handleAIChat} size="sm">
                        <Send className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            {currentQuestion.passage && (
              <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                <p className="text-sm leading-relaxed">{currentQuestion.passage}</p>
              </div>
            )}
            
            <div className="mb-6">
              <p className="text-lg leading-relaxed">{currentQuestion.questionText}</p>
            </div>

            {currentQuestion.options && (
              <div className="space-y-3">
                {currentQuestion.options.map((option, index) => {
                  const letter = String.fromCharCode(65 + index);
                  return (
                    <label
                      key={index}
                      className={cn(
                        "flex items-center p-4 rounded-lg border-2 cursor-pointer transition-colors",
                        selectedAnswer === option
                          ? "border-blue-500 bg-blue-50"
                          : "border-gray-200 hover:border-gray-300"
                      )}
                    >
                      <input
                        type="radio"
                        name="answer"
                        value={option}
                        checked={selectedAnswer === option}
                        onChange={(e) => setSelectedAnswer(e.target.value)}
                        className="sr-only"
                      />
                      <span className="font-semibold text-blue-600 mr-3">{letter}.</span>
                      <span>{option}</span>
                    </label>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex justify-between">
          <Button
            variant="outline"
            onClick={() => setCurrentQuestionIndex(prev => Math.max(0, prev - 1))}
            disabled={currentQuestionIndex === 0}
          >
            Previous
          </Button>
          
          <Button
            onClick={handleNext}
            className="bg-blue-600 hover:bg-blue-700 text-white"
            disabled={!selectedAnswer}
          >
            {currentQuestionIndex === questions.length - 1 ? "Finish Test" : "Next Question"}
            <ArrowRight className="ml-2 w-4 h-4" />
          </Button>
        </div>
      </main>
    </div>
  );
}