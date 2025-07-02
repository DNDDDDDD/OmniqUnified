import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Header from "@/components/header";
import QuestionDisplay from "@/components/question-display";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Loader2, CheckCircle, XCircle, RotateCcw } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { Question, PracticeSession } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";

export default function Practice() {
  const [location] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Parse URL parameters
  const params = new URLSearchParams(location.split("?")[1] || "");
  const [selectedExam, setSelectedExam] = useState(params.get("exam") || "IELTS");
  const [selectedSection, setSelectedSection] = useState(params.get("section") || "Reading");
  const [selectedDifficulty, setSelectedDifficulty] = useState("Medium");
  
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [currentSession, setCurrentSession] = useState<PracticeSession | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [sessionResults, setSessionResults] = useState<{
    correct: number;
    total: number;
    timeSpent: number;
  }>({ correct: 0, total: 0, timeSpent: 0 });

  // Get user data
  const { data: user } = useQuery({
    queryKey: ["/api/user"],
  });

  // Get exam types
  const { data: examTypes = [] } = useQuery({
    queryKey: ["/api/exam-types"],
  });

  // Generate questions mutation
  const generateQuestionsMutation = useMutation({
    mutationFn: async (data: {
      examType: string;
      section: string; 
      difficulty: string;
      count: number;
    }) => {
      const response = await apiRequest("POST", "/api/questions/generate", data);
      return response.json();
    },
    onSuccess: (newQuestions) => {
      setQuestions(newQuestions);
      setCurrentQuestionIndex(0);
      setShowResults(false);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to generate questions. Please try again.",
        variant: "destructive"
      });
    }
  });

  // Start practice session mutation
  const startSessionMutation = useMutation({
    mutationFn: async (data: {
      userId: number;
      examType: string;
      section: string;
    }) => {
      const response = await apiRequest("POST", "/api/practice/start", data);
      return response.json();
    },
    onSuccess: (session) => {
      setCurrentSession(session);
    }
  });

  // Submit answer mutation
  const submitAnswerMutation = useMutation({
    mutationFn: async (data: {
      userId: number;
      questionId: number;
      sessionId?: number;
      userAnswer: string;
      isCorrect: boolean;
      timeSpent: number;
    }) => {
      const response = await apiRequest("POST", "/api/practice/answer", data);
      return response.json();
    },
    onSuccess: (result) => {
      if (result.explanation) {
        toast({
          title: result.attempt.isCorrect ? "Correct!" : "Incorrect",
          description: result.explanation,
          variant: result.attempt.isCorrect ? "default" : "destructive"
        });
      }
      
      // Move to next question or show results
      if (currentQuestionIndex < questions.length - 1) {
        setCurrentQuestionIndex(prev => prev + 1);
      } else {
        finishSession();
      }
    }
  });

  const difficulties = ["Easy", "Medium", "Hard"];
  const currentExam = examTypes.find(e => e.name === selectedExam);
  const sections = currentExam?.sections || ["Reading", "Writing", "Listening", "Speaking"];

  const startPractice = async () => {
    if (!user) return;
    
    // Start session
    startSessionMutation.mutate({
      userId: user.id,
      examType: selectedExam,
      section: selectedSection
    });

    // Generate questions
    generateQuestionsMutation.mutate({
      examType: selectedExam,
      section: selectedSection,
      difficulty: selectedDifficulty,
      count: 5
    });
  };

  const handleAnswer = (answer: string, timeSpent: number) => {
    if (!user || !questions[currentQuestionIndex]) return;

    const currentQuestion = questions[currentQuestionIndex];
    const isCorrect = answer.toLowerCase().trim() === currentQuestion.correctAnswer.toLowerCase().trim();

    submitAnswerMutation.mutate({
      userId: user.id,
      questionId: currentQuestion.id,
      sessionId: currentSession?.id,
      userAnswer: answer,
      isCorrect,
      timeSpent
    });

    // Update local results tracking
    setSessionResults(prev => ({
      correct: prev.correct + (isCorrect ? 1 : 0),
      total: prev.total + 1,
      timeSpent: prev.timeSpent + timeSpent
    }));
  };

  const finishSession = () => {
    setShowResults(true);
    queryClient.invalidateQueries({ queryKey: [`/api/progress/${user?.id}`] });
  };

  const resetPractice = () => {
    setCurrentQuestionIndex(0);
    setCurrentSession(null);
    setQuestions([]);
    setShowResults(false);
    setSessionResults({ correct: 0, total: 0, timeSpent: 0 });
  };

  // Results view
  if (showResults) {
    const accuracy = sessionResults.total > 0 ? Math.round((sessionResults.correct / sessionResults.total) * 100) : 0;
    const avgTimePerQuestion = sessionResults.total > 0 ? Math.round(sessionResults.timeSpent / sessionResults.total) : 0;

    return (
      <div className="min-h-screen bg-background-gray">
        <Header />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Card className="text-center">
            <CardHeader>
              <CardTitle className="text-2xl font-bold text-primary">Practice Complete!</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <div className="text-3xl font-bold text-primary">{sessionResults.correct}/{sessionResults.total}</div>
                  <div className="text-sm text-textSecondary">Questions Correct</div>
                </div>
                <div className="space-y-2">
                  <div className="text-3xl font-bold text-secondary">{accuracy}%</div>
                  <div className="text-sm text-textSecondary">Accuracy</div>
                </div>
                <div className="space-y-2">
                  <div className="text-3xl font-bold text-accent">{avgTimePerQuestion}s</div>
                  <div className="text-sm text-textSecondary">Avg Time/Question</div>
                </div>
              </div>
              
              <div className="flex justify-center space-x-4">
                <Button onClick={resetPractice} className="bg-primary hover:bg-blue-700">
                  <RotateCcw size={16} className="mr-2" />
                  Practice Again
                </Button>
                <Button variant="outline" onClick={() => window.location.href = "/"}>
                  Back to Home
                </Button>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  // Practice session view
  if (questions.length > 0 && currentQuestionIndex < questions.length) {
    return (
      <div className="min-h-screen bg-background-gray">
        <Header />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Badge variant="outline">{selectedExam}</Badge>
              <Badge variant="outline">{selectedSection}</Badge>
              <Badge variant="outline">{selectedDifficulty}</Badge>
            </div>
            <div className="text-sm text-textSecondary">
              {sessionResults.correct} correct of {sessionResults.total} answered
            </div>
          </div>
          
          <QuestionDisplay
            question={questions[currentQuestionIndex]}
            onAnswer={handleAnswer}
            questionNumber={currentQuestionIndex + 1}
            totalQuestions={questions.length}
          />
        </main>
      </div>
    );
  }

  // Setup view
  return (
    <div className="min-h-screen bg-background-gray">
      <Header />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-center">Start Practice Session</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Exam Type</label>
                <Select value={selectedExam} onValueChange={setSelectedExam}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {examTypes.map(exam => (
                      <SelectItem key={exam.id} value={exam.name}>
                        {exam.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Section</label>
                <Select value={selectedSection} onValueChange={setSelectedSection}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {sections.map(section => (
                      <SelectItem key={section} value={section}>
                        {section}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Difficulty</label>
                <Select value={selectedDifficulty} onValueChange={setSelectedDifficulty}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {difficulties.map(difficulty => (
                      <SelectItem key={difficulty} value={difficulty}>
                        {difficulty}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="text-center">
              <Button
                onClick={startPractice}
                disabled={generateQuestionsMutation.isPending || startSessionMutation.isPending}
                className="bg-primary hover:bg-blue-700 text-white px-8 py-3"
              >
                {generateQuestionsMutation.isPending || startSessionMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating Questions...
                  </>
                ) : (
                  "Start Practice"
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
