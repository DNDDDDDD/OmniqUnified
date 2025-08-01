import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Trophy, 
  Target, 
  BookOpen, 
  TrendingUp, 
  MessageCircle, 
  ArrowRight,
  CheckCircle,
  XCircle,
  Clock
} from "lucide-react";
import Header from "@/components/header";

interface Question {
  id: number;
  subject: string;
  topic: string;
  questionText: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
  userAnswer: string;
  isCorrect: boolean;
  passage?: string;
}

interface Results {
  examType: string;
  countryCode: string;
  province: string;
  testName: string;
  totalQuestions: number;
  correctAnswers: number;
  scorePercentage: number;
  subjectScores: { [key: string]: { correct: number; total: number } };
  topicBreakdown: { [key: string]: { correct: number; total: number } };
  questions: Question[];
}

const canadianGradingScale = {
  90: { grade: "A+", level: "Excellent", description: "Exceptional performance - exceeds provincial standards" },
  85: { grade: "A", level: "Excellent", description: "Strong performance - meets highest provincial standards" },
  80: { grade: "A-", level: "Proficient", description: "Good performance - fully meets provincial standards" },
  75: { grade: "B+", level: "Proficient", description: "Satisfactory performance - meets most standards" },
  70: { grade: "B", level: "Proficient", description: "Adequate performance - meets basic standards" },
  65: { grade: "B-", level: "Approaching", description: "Approaching proficiency - some gaps remain" },
  60: { grade: "C+", level: "Approaching", description: "Developing - significant support needed" },
  55: { grade: "C", level: "Developing", description: "Below standards - considerable improvement needed" },
  50: { grade: "C-", level: "Developing", description: "Well below standards - intensive support required" },
  0: { grade: "F", level: "Not Meeting", description: "Not meeting standards - requires significant intervention" }
};

export default function CanadaResults() {
  const [, setLocation] = useLocation();
  const [results, setResults] = useState<Results | null>(null);
  const [selectedTab, setSelectedTab] = useState("overview");

  useEffect(() => {
    const resultsData = localStorage.getItem('canadaResults');
    if (resultsData) {
      setResults(JSON.parse(resultsData));
    }
  }, []);

  const getGradeInfo = (percentage: number) => {
    for (const threshold in canadianGradingScale) {
      if (percentage >= parseInt(threshold)) {
        return canadianGradingScale[parseInt(threshold) as keyof typeof canadianGradingScale];
      }
    }
    return canadianGradingScale[0];
  };

  const getPerformanceMessage = (percentage: number, province: string) => {
    const gradeInfo = getGradeInfo(percentage);
    
    if (percentage >= 85) {
      return `Outstanding work! You're well-prepared for ${province} provincial assessments.`;
    } else if (percentage >= 75) {
      return `Good job! You're on track to meet ${province} graduation requirements.`;
    } else if (percentage >= 65) {
      return `You're making progress. Focus on your weaker areas to improve your ${province} assessment scores.`;
    } else {
      return `Keep practicing! There's room for improvement to meet ${province} provincial standards.`;
    }
  };

  const getWeakAreas = () => {
    if (!results) return [];
    
    return Object.entries(results.topicBreakdown)
      .filter(([_, stats]) => (stats.correct / stats.total) < 0.7)
      .map(([topic, stats]) => ({
        topic: topic.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
        accuracy: Math.round((stats.correct / stats.total) * 100),
        questionsWrong: stats.total - stats.correct
      }))
      .sort((a, b) => a.accuracy - b.accuracy);
  };

  const getStrongAreas = () => {
    if (!results) return [];
    
    return Object.entries(results.topicBreakdown)
      .filter(([_, stats]) => (stats.correct / stats.total) >= 0.8)
      .map(([topic, stats]) => ({
        topic: topic.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
        accuracy: Math.round((stats.correct / stats.total) * 100)
      }))
      .sort((a, b) => b.accuracy - a.accuracy);
  };

  const startAITutor = () => {
    const params = new URLSearchParams({
      examType: 'CANADA',
      province: results?.province || 'Canada',
      score: results?.scorePercentage.toString() || '0',
      subjects: JSON.stringify(results?.subjectScores || {}),
      weakAreas: JSON.stringify(getWeakAreas())
    });
    setLocation(`/ai-tutor?${params.toString()}`);
  };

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

  const gradeInfo = getGradeInfo(results.scorePercentage);
  const weakAreas = getWeakAreas();
  const strongAreas = getStrongAreas();

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="text-5xl mb-4">🇨🇦</div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            {results.testName} Results
          </h1>
          <p className="text-xl text-gray-600">
            {getPerformanceMessage(results.scorePercentage, results.province)}
          </p>
        </div>

        {/* Score Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="text-center">
            <CardContent className="p-6">
              <Trophy className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
              <div className="text-3xl font-bold text-gray-900 mb-1">
                {results.scorePercentage}%
              </div>
              <p className="text-gray-600">Overall Score</p>
              <Badge variant="secondary" className="mt-2">
                Grade: {gradeInfo.grade}
              </Badge>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardContent className="p-6">
              <Target className="w-8 h-8 text-green-500 mx-auto mb-2" />
              <div className="text-3xl font-bold text-gray-900 mb-1">
                {results.correctAnswers}/{results.totalQuestions}
              </div>
              <p className="text-gray-600">Questions Correct</p>
              <Badge 
                variant={results.correctAnswers >= results.totalQuestions * 0.75 ? "default" : "secondary"}
                className="mt-2"
              >
                {gradeInfo.level}
              </Badge>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardContent className="p-6">
              <BookOpen className="w-8 h-8 text-blue-500 mx-auto mb-2" />
              <div className="text-3xl font-bold text-gray-900 mb-1">
                {Object.keys(results.subjectScores).length}
              </div>
              <p className="text-gray-600">Subjects Tested</p>
              <Badge variant="outline" className="mt-2">
                {results.province}
              </Badge>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardContent className="p-6">
              <TrendingUp className="w-8 h-8 text-purple-500 mx-auto mb-2" />
              <div className="text-3xl font-bold text-gray-900 mb-1">
                {strongAreas.length}
              </div>
              <p className="text-gray-600">Strong Areas</p>
              <Badge variant="default" className="mt-2">
                Ready for Assessment
              </Badge>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Analysis */}
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="subjects">By Subject</TabsTrigger>
            <TabsTrigger value="analysis">Analysis</TabsTrigger>
            <TabsTrigger value="questions">Questions</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Performance Level */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="text-yellow-500" size={24} />
                  Performance Level: {gradeInfo.level}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">Provincial Grade:</span>
                    <Badge variant="default" className="text-lg px-3 py-1">
                      {gradeInfo.grade}
                    </Badge>
                  </div>
                  <p className="text-gray-600">{gradeInfo.description}</p>
                  <Progress value={results.scorePercentage} className="h-3" />
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-green-600">Strong Performance</CardTitle>
                </CardHeader>
                <CardContent>
                  {strongAreas.length > 0 ? (
                    <div className="space-y-2">
                      {strongAreas.slice(0, 3).map((area, index) => (
                        <div key={index} className="flex justify-between items-center">
                          <span className="text-sm">{area.topic}</span>
                          <Badge variant="default">{area.accuracy}%</Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500">Focus on building stronger foundations across all topics.</p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-orange-600">Areas for Improvement</CardTitle>
                </CardHeader>
                <CardContent>
                  {weakAreas.length > 0 ? (
                    <div className="space-y-2">
                      {weakAreas.slice(0, 3).map((area, index) => (
                        <div key={index} className="flex justify-between items-center">
                          <span className="text-sm">{area.topic}</span>
                          <Badge variant="secondary">{area.accuracy}%</Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-green-600">Great job! No significant weak areas identified.</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="subjects" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {Object.entries(results.subjectScores).map(([subject, stats]) => {
                const percentage = Math.round((stats.correct / stats.total) * 100);
                const subjectGrade = getGradeInfo(percentage);
                
                return (
                  <Card key={subject}>
                    <CardHeader>
                      <CardTitle className="flex justify-between items-center">
                        <span>{subject}</span>
                        <Badge variant={percentage >= 75 ? "default" : "secondary"}>
                          {subjectGrade.grade}
                        </Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                          <span>Score:</span>
                          <span className="font-semibold">{stats.correct}/{stats.total} ({percentage}%)</span>
                        </div>
                        <Progress value={percentage} className="h-2" />
                        <p className="text-xs text-gray-600">{subjectGrade.description}</p>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="analysis" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Personalized Study Recommendations</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-blue-800 mb-2">
                    🎯 Focus Areas for {results.province} Provincial Success
                  </h3>
                  {weakAreas.length > 0 ? (
                    <ul className="text-blue-700 text-sm space-y-1">
                      {weakAreas.map((area, index) => (
                        <li key={index}>
                          • Review {area.topic} - currently at {area.accuracy}% (aim for 75%+)
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-blue-700 text-sm">
                      Excellent! Continue practicing to maintain your strong performance across all areas.
                    </p>
                  )}
                </div>

                <div className="bg-green-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-green-800 mb-2">✅ Your Strengths</h3>
                  {strongAreas.length > 0 ? (
                    <ul className="text-green-700 text-sm space-y-1">
                      {strongAreas.map((area, index) => (
                        <li key={index}>
                          • {area.topic} - {area.accuracy}% (excellent mastery)
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-green-700 text-sm">
                      Keep working on building stronger foundations. You're making progress!
                    </p>
                  )}
                </div>

                <div className="bg-yellow-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-yellow-800 mb-2">📚 Next Steps</h3>
                  <ul className="text-yellow-700 text-sm space-y-1">
                    <li>• Review {results.province} curriculum standards for your weaker topics</li>
                    <li>• Practice with official provincial assessment materials</li>
                    <li>• Use Canadian examples and context in your studying</li>
                    <li>• Focus on both content knowledge and test-taking strategies</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="questions" className="space-y-4">
            {results.questions.map((question, index) => (
              <Card key={question.id} className={`${question.isCorrect ? 'border-green-200' : 'border-red-200'}`}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg flex items-center gap-2">
                      {question.isCorrect ? (
                        <CheckCircle className="text-green-500" size={20} />
                      ) : (
                        <XCircle className="text-red-500" size={20} />
                      )}
                      Question {index + 1} - {question.subject}
                    </CardTitle>
                    <Badge variant={question.isCorrect ? "default" : "destructive"}>
                      {question.isCorrect ? "Correct" : "Incorrect"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="font-medium">{question.questionText}</p>
                  
                  {question.passage && (
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <h4 className="font-semibold text-sm mb-2">Reading Passage:</h4>
                      <p className="text-sm text-gray-700">{question.passage}</p>
                    </div>
                  )}

                  {question.options && (
                    <div className="grid grid-cols-1 gap-2">
                      {question.options.map((option, optIndex) => (
                        <div
                          key={optIndex}
                          className={`p-2 rounded text-sm ${
                            option === question.correctAnswer
                              ? 'bg-green-100 border border-green-300'
                              : option === question.userAnswer && !question.isCorrect
                              ? 'bg-red-100 border border-red-300'
                              : 'bg-gray-50'
                          }`}
                        >
                          <span className="font-semibold mr-2">
                            {String.fromCharCode(65 + optIndex)}.
                          </span>
                          {option}
                          {option === question.correctAnswer && (
                            <span className="ml-2 text-green-600 font-semibold">✓ Correct</span>
                          )}
                          {option === question.userAnswer && !question.isCorrect && (
                            <span className="ml-2 text-red-600 font-semibold">✗ Your Answer</span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="bg-blue-50 p-3 rounded-lg">
                    <h4 className="font-semibold text-blue-800 text-sm mb-2">Explanation:</h4>
                    <p className="text-blue-700 text-sm">{question.explanation}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>
        </Tabs>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mt-8">
          <Button
            onClick={startAITutor}
            className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-3"
            size="lg"
          >
            <MessageCircle className="mr-2" size={20} />
            Get AI Tutoring Based on Results
            <ArrowRight className="ml-2" size={20} />
          </Button>
          
          <Button
            variant="outline"
            onClick={() => setLocation('/select-country')}
            size="lg"
          >
            <Clock className="mr-2" size={20} />
            Take Another Practice Test
          </Button>
        </div>
      </main>
    </div>
  );
}