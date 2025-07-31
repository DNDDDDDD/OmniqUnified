import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, X, TrendingUp, Target, Clock, MessageSquare } from "lucide-react";
import Header from "@/components/header";

interface ResultsData {
  examType: string;
  countryCode: string;
  totalQuestions: number;
  correctAnswers: number;
  scorePercentage: number;
  answers: string[];
  questions: any[];
}

export default function Results() {
  const [, setLocation] = useLocation();
  const [results, setResults] = useState<ResultsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const resultsData = localStorage.getItem('practiceResults');
    if (!resultsData) {
      setLocation('/select-country');
      return;
    }

    setResults(JSON.parse(resultsData));
    setLoading(false);
  }, [setLocation]);

  const getScoreColor = (percentage: number) => {
    if (percentage >= 80) return "text-green-600";
    if (percentage >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreBadgeColor = (percentage: number) => {
    if (percentage >= 80) return "bg-green-100 text-green-800";
    if (percentage >= 60) return "bg-yellow-100 text-yellow-800";
    return "bg-red-100 text-red-800";
  };

  const getPerformanceMessage = (percentage: number, examType: string) => {
    if (percentage >= 80) {
      return `Excellent work! You're well-prepared for the ${examType}.`;
    } else if (percentage >= 60) {
      return `Good progress! A bit more practice will help you excel in the ${examType}.`;
    } else {
      return `Keep practicing! Focus on your weak areas to improve your ${examType} performance.`;
    }
  };

  const handleStartAITutor = () => {
    // Pass results context to AI tutor
    localStorage.setItem('tutorContext', JSON.stringify({
      examType: results?.examType,
      countryCode: results?.countryCode,
      scorePercentage: results?.scorePercentage,
      weakAreas: getWeakAreas()
    }));
    setLocation('/ai-tutor');
  };

  const getWeakAreas = () => {
    if (!results) return [];
    
    const subjectPerformance: { [key: string]: { correct: number, total: number } } = {};
    
    results.questions.forEach((question, index) => {
      const subject = question.subject;
      if (!subjectPerformance[subject]) {
        subjectPerformance[subject] = { correct: 0, total: 0 };
      }
      
      subjectPerformance[subject].total++;
      if (results.answers[index] === question.correctAnswer) {
        subjectPerformance[subject].correct++;
      }
    });

    return Object.entries(subjectPerformance)
      .filter(([_, performance]) => (performance.correct / performance.total) < 0.7)
      .map(([subject]) => subject);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-sky-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your results...</p>
        </div>
      </div>
    );
  }

  if (!results) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-4xl mx-auto px-4 py-8 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">No results found</h1>
          <Button onClick={() => setLocation('/select-country')}>
            Start a new practice test
          </Button>
        </div>
      </div>
    );
  }

  const weakAreas = getWeakAreas();

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            {results.examType.toUpperCase()} Practice Results
          </h1>
          <p className="text-xl text-gray-600">
            {getPerformanceMessage(results.scorePercentage, results.examType.toUpperCase())}
          </p>
        </div>

        {/* Score Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="text-center">
            <CardHeader>
              <CardTitle className="text-lg text-gray-700">Overall Score</CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`text-5xl font-bold mb-2 ${getScoreColor(results.scorePercentage)}`}>
                {results.scorePercentage}%
              </div>
              <Badge className={getScoreBadgeColor(results.scorePercentage)}>
                {results.correctAnswers}/{results.totalQuestions} Correct
              </Badge>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <CardTitle className="text-lg text-gray-700">Questions Answered</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-5xl font-bold mb-2 text-sky-600">
                {results.totalQuestions}
              </div>
              <Progress value={100} className="h-2" />
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <CardTitle className="text-lg text-gray-700">Accuracy Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`text-5xl font-bold mb-2 ${getScoreColor(results.scorePercentage)}`}>
                {results.scorePercentage}%
              </div>
              <Progress value={results.scorePercentage} className="h-2" />
            </CardContent>
          </Card>
        </div>

        {/* Subject Breakdown */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Target className="mr-2" size={24} />
              Subject Performance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(
                results.questions.reduce((acc: any, question, index) => {
                  const subject = question.subject;
                  if (!acc[subject]) {
                    acc[subject] = { correct: 0, total: 0 };
                  }
                  acc[subject].total++;
                  if (results.answers[index] === question.correctAnswer) {
                    acc[subject].correct++;
                  }
                  return acc;
                }, {})
              ).map(([subject, performance]: [string, any]) => {
                const percentage = Math.round((performance.correct / performance.total) * 100);
                return (
                  <div key={subject} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <span className="font-medium text-gray-900">{subject}</span>
                      <Badge variant="outline">
                        {performance.correct}/{performance.total}
                      </Badge>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Progress value={percentage} className="w-32 h-2" />
                      <span className={`font-semibold ${getScoreColor(percentage)}`}>
                        {percentage}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Question Review */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Question Review</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {results.questions.map((question, index) => {
                const isCorrect = results.answers[index] === question.correctAnswer;
                return (
                  <div
                    key={index}
                    className={`p-4 rounded-lg border-2 ${
                      isCorrect ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <span className="font-medium text-gray-900">
                        Question {index + 1}
                      </span>
                      {isCorrect ? (
                        <CheckCircle className="text-green-500" size={20} />
                      ) : (
                        <X className="text-red-500" size={20} />
                      )}
                    </div>
                    <div className="text-sm text-gray-600 mb-2">
                      {question.subject} • {question.difficulty}
                    </div>
                    <div className="text-sm">
                      <p className="mb-2">{question.questionText}</p>
                      {!isCorrect && (
                        <div>
                          <p className="text-red-600">
                            Your answer: {results.answers[index]}
                          </p>
                          <p className="text-green-600">
                            Correct answer: {question.correctAnswer}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Recommendations */}
        {weakAreas.length > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="mr-2" size={24} />
                Areas for Improvement
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {weakAreas.map((area, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <Badge variant="secondary">{area}</Badge>
                    <span className="text-gray-600">
                      Focus on this subject to improve your overall score
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button 
            onClick={handleStartAITutor}
            className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-8 py-3 rounded-lg shadow-lg transform hover:scale-105 transition-all duration-200"
          >
            <MessageSquare className="mr-2" size={20} />
            Learn with AI Tutor
          </Button>
          
          <Button 
            onClick={() => setLocation('/select-country')}
            variant="outline"
            className="font-semibold px-8 py-3 rounded-lg shadow-lg hover:shadow-xl transition-all duration-200"
          >
            Take Another Practice Test
          </Button>
        </div>
      </main>
    </div>
  );
}