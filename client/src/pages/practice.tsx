import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Clock, CheckCircle, X, MessageCircle } from "lucide-react";
import Header from "@/components/header";
import { t } from "@/lib/translations";

interface Question {
  id: number;
  examType: string;
  countryCode: string;
  subject: string;
  topic: string;
  difficulty: string;
  questionText: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  timeLimit: number;
}

export default function Practice() {
  const [, setLocation] = useLocation();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string>("");
  const [timeRemaining, setTimeRemaining] = useState(120);
  const [showResult, setShowResult] = useState(false);
  const [answers, setAnswers] = useState<string[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [selectedTest, setSelectedTest] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get selected test data from localStorage
    const testDataStr = localStorage.getItem('selectedTestData');
    const countryCode = localStorage.getItem('selectedCountry');
    
    if (!testDataStr || !countryCode) {
      console.log('Missing test data, redirecting to country selection');
      setLocation('/select-country');
      return;
    }

    const testData = JSON.parse(testDataStr);
    console.log('Practice page loaded with test data:', testData);
    setSelectedTest(testData);

    // Generate mock questions based on selected test
    const mockQuestions = generateMockQuestions(testData);
    console.log('Generated questions for test:', testData.id, 'Questions count:', mockQuestions.length);
    setQuestions(mockQuestions);
    setAnswers(new Array(mockQuestions.length).fill(""));
    setLoading(false);
  }, [setLocation]);

  const generateMockQuestions = (testData: any): Question[] => {
    const questionTemplates = {
      US: [
        {
          subject: "Reading & Writing",
          topic: "reading_comprehension",
          questionText: "Based on the passage, which choice best describes the author's main argument?",
          options: [
            "Technology has fundamentally changed human communication",
            "Social media platforms need better regulation",
            "Digital literacy is essential for modern education", 
            "Online communities can replace traditional relationships"
          ],
          correctAnswer: "Technology has fundamentally changed human communication"
        },
        {
          subject: "Mathematics",
          topic: "algebra",
          questionText: "If 3x + 7 = 22, what is the value of x?",
          options: ["3", "5", "7", "15"],
          correctAnswer: "5"
        },
        {
          subject: "Reading & Writing",
          topic: "grammar",
          questionText: "Which sentence correctly uses parallel structure?",
          options: [
            "She likes reading, writing, and to dance",
            "She likes reading, writing, and dancing",
            "She likes to read, writing, and dancing",
            "She likes reading, to write, and dancing"
          ],
          correctAnswer: "She likes reading, writing, and dancing"
        },
        {
          subject: "Mathematics",
          topic: "geometry",
          questionText: "What is the area of a circle with radius 4?",
          options: ["8π", "16π", "32π", "4π"],
          correctAnswer: "16π"
        }
      ],
      PL: [
        {
          subject: "Polish Language",
          topic: "literature",
          questionText: "Które z wymienionych dzieł należy do literatury romantyzmu?",
          options: ["Pan Tadeusz", "Lalka", "Wesele", "Chłopi"],
          correctAnswer: "Pan Tadeusz"
        },
        {
          subject: "Mathematics", 
          topic: "geometry",
          questionText: "Oblicz pole koła o promieniu 5 cm.",
          options: ["25π cm²", "10π cm²", "50π cm²", "15π cm²"],
          correctAnswer: "25π cm²"
        },
        {
          subject: "Polish Language",
          topic: "grammar",
          questionText: "Które zdanie zawiera błąd gramatyczny?",
          options: [
            "Poszedłem do sklepu",
            "Kupiłem chleb i mleko", 
            "Spotkałem się z kolegą",
            "Poszedłem na zakupy"
          ],
          correctAnswer: "Poszedłem na zakupy"
        },
        {
          subject: "Mathematics",
          topic: "algebra", 
          questionText: "Rozwiąż równanie: 2x + 5 = 15",
          options: ["x = 5", "x = 10", "x = 7.5", "x = 2.5"],
          correctAnswer: "x = 5"
        }
      ],
      UA: [
        {
          subject: "Ukrainian Language",
          topic: "grammar",
          questionText: "Оберіть правильний варіант написання:",
          options: ["не хто", "ніхто", "не-хто", "ні хто"],
          correctAnswer: "ніхто"
        },
        {
          subject: "Mathematics",
          topic: "algebra",
          questionText: "Розв'яжіть рівняння: 3x - 7 = 14",
          options: ["x = 7", "x = 21", "x = 5", "x = 3"],
          correctAnswer: "x = 7"
        }
      ]
    };

    const templates = questionTemplates[testData.countryCode as keyof typeof questionTemplates] || questionTemplates.US;
    
    if (!templates || templates.length === 0) {
      console.error('No question templates found for:', testData);
      return [];
    }
    
    return templates.map((template, index) => ({
      id: index + 1,
      examType: testData.id.toUpperCase(),
      countryCode: testData.countryCode,
      subject: template.subject,
      topic: template.topic,
      difficulty: "Medium",
      questionText: template.questionText,
      options: template.options,
      correctAnswer: template.correctAnswer,
      explanation: `This tests your understanding of ${template.topic} in ${template.subject}.`,
      timeLimit: 120
    }));
  };

  useEffect(() => {
    if (timeRemaining > 0 && !showResult) {
      const timer = setTimeout(() => setTimeRemaining(timeRemaining - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [timeRemaining, showResult]);

  const handleAnswerSelect = (answer: string) => {
    setSelectedAnswer(answer);
    const newAnswers = [...answers];
    newAnswers[currentQuestionIndex] = answer;
    setAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setSelectedAnswer(answers[currentQuestionIndex + 1] || "");
      setTimeRemaining(120);
      setShowResult(false);
    }
  };

  const handleSubmitAnswer = () => {
    setShowResult(true);
  };

  const handleFinishTest = () => {
    // Calculate results and navigate to results page
    const correctAnswers = answers.filter((answer, index) => 
      answer === questions[index]?.correctAnswer
    ).length;
    
    const results = {
      examType: selectedTest?.id,
      countryCode: selectedTest?.countryCode,
      totalQuestions: questions.length,
      correctAnswers,
      scorePercentage: Math.round((correctAnswers / questions.length) * 100),
      answers,
      questions
    };
    
    localStorage.setItem('practiceResults', JSON.stringify(results));
    
    if (selectedTest?.countryCode === 'UA') {
      setLocation('/nmt-results');
    } else {
      setLocation('/results');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-sky-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your practice test...</p>
        </div>
      </div>
    );
  }

  if (!questions.length) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-4xl mx-auto px-4 py-8 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">No questions available</h1>
          <Button onClick={() => setLocation('/select-country')}>
            Go back to country selection
          </Button>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {selectedTest?.name}
            </h1>
            <p className="text-gray-600">
              Question {currentQuestionIndex + 1} of {questions.length}
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center bg-white rounded-lg px-3 py-2 shadow">
              <Clock className="text-orange-500 mr-2" size={20} />
              <span className="font-semibold">
                {Math.floor(timeRemaining / 60)}:{(timeRemaining % 60).toString().padStart(2, '0')}
              </span>
            </div>
          </div>
        </div>

        {/* Progress */}
        <div className="mb-6">
          <Progress value={progress} className="h-2" />
        </div>

        {/* Question Card */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-xl">{currentQuestion.questionText}</CardTitle>
                <div className="flex gap-2 mt-2">
                  <Badge variant="secondary">{currentQuestion.subject}</Badge>
                  <Badge variant="outline">{currentQuestion.difficulty}</Badge>
                </div>
              </div>
              <Button 
                variant="ghost" 
                size="sm"
                className="text-sky-600 hover:text-sky-700"
              >
                <MessageCircle size={16} className="mr-1" />
                Chat with AI
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {currentQuestion.options.map((option, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                    selectedAnswer === option
                      ? 'border-sky-500 bg-sky-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => handleAnswerSelect(option)}
                >
                  <div className="flex items-center">
                    <div className={`w-6 h-6 rounded-full border-2 mr-3 flex items-center justify-center ${
                      selectedAnswer === option
                        ? 'border-sky-500 bg-sky-500'
                        : 'border-gray-300'
                    }`}>
                      {selectedAnswer === option && (
                        <div className="w-2 h-2 bg-white rounded-full"></div>
                      )}
                    </div>
                    <span className="text-lg">{option}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Result Display */}
            {showResult && (
              <div className="mt-6 p-4 rounded-lg bg-gray-50">
                <div className="flex items-center mb-3">
                  {selectedAnswer === currentQuestion.correctAnswer ? (
                    <CheckCircle className="text-green-500 mr-2" size={24} />
                  ) : (
                    <X className="text-red-500 mr-2" size={24} />
                  )}
                  <span className={`font-semibold ${
                    selectedAnswer === currentQuestion.correctAnswer 
                      ? 'text-green-600' 
                      : 'text-red-600'
                  }`}>
                    {selectedAnswer === currentQuestion.correctAnswer ? 'Correct!' : 'Incorrect'}
                  </span>
                </div>
                {selectedAnswer !== currentQuestion.correctAnswer && (
                  <p className="text-gray-700 mb-2">
                    Correct answer: <strong>{currentQuestion.correctAnswer}</strong>
                  </p>
                )}
                <p className="text-gray-600">{currentQuestion.explanation}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex justify-between">
          <Button 
            variant="outline"
            onClick={() => setLocation('/select-country')}
          >
            Exit Test
          </Button>
          
          <div className="space-x-3">
            {!showResult ? (
              <Button 
                onClick={handleSubmitAnswer}
                disabled={!selectedAnswer}
                className="bg-sky-500 hover:bg-sky-600"
              >
                Submit Answer
              </Button>
            ) : (
              <>
                {currentQuestionIndex < questions.length - 1 ? (
                  <Button 
                    onClick={handleNext}
                    className="bg-sky-500 hover:bg-sky-600"
                  >
                    Next Question
                  </Button>
                ) : (
                  <Button 
                    onClick={handleFinishTest}
                    className="bg-orange-500 hover:bg-orange-600"
                  >
                    Finish Test
                  </Button>
                )}
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}