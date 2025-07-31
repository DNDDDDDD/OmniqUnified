import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Calendar, 
  TrendingUp, 
  Target, 
  Award,
  MessageCircle,
  BookOpen,
  Clock,
  CheckCircle
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { t, interpolate } from "@/lib/translations";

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
  createdAt: string;
}

export default function NMTResults() {
  const { user } = useAuth(); // Optional - works without auth
  const [selectedSession, setSelectedSession] = useState<PracticeSession | null>(null);

  // Mock data for demo - in real app this would come from API
  const practiceSessionsData: PracticeSession[] = [
    {
      id: 1,
      subjects: ["Ukrainian", "Mathematics", "History"],
      questionsAttempted: 5,
      questionsCorrect: 4,
      totalTime: 600,
      scorePercentage: 80,
      subjectScores: {
        "Ukrainian": 75,
        "Mathematics": 100,
        "History": 67
      },
      topicBreakdown: {
        "punctuation": { correct: 1, total: 2 },
        "vocabulary": { correct: 1, total: 1 },
        "algebra": { correct: 2, total: 2 },
        "geometry": { correct: 1, total: 1 },
        "medieval_period": { correct: 1, total: 1 }
      },
      completed: true,
      createdAt: "2025-01-31T10:30:00Z"
    },
    {
      id: 2,
      subjects: ["Ukrainian", "Mathematics"],
      questionsAttempted: 3,
      questionsCorrect: 2,
      totalTime: 360,
      scorePercentage: 67,
      subjectScores: {
        "Ukrainian": 50,
        "Mathematics": 100
      },
      topicBreakdown: {
        "grammar": { correct: 1, total: 2 },
        "algebra": { correct: 1, total: 1 }
      },
      completed: true,
      createdAt: "2025-01-30T14:15:00Z"
    }
  ];

  const openAITutor = (session: PracticeSession) => {
    // Store session data for AI tutor
    sessionStorage.setItem('selectedSession', JSON.stringify(session));
    window.location.href = `/ai-tutor?session=${session.id}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('uk-UA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600 bg-green-50 border-green-200";
    if (score >= 60) return "text-orange-600 bg-orange-50 border-orange-200";
    return "text-red-600 bg-red-50 border-red-200";
  };

  const getWeakTopics = (session: PracticeSession) => {
    return Object.entries(session.topicBreakdown)
      .filter(([_, data]) => (data.correct / data.total) < 0.7)
      .map(([topic, _]) => topic);
  };

  const getStrongTopics = (session: PracticeSession) => {
    return Object.entries(session.topicBreakdown)
      .filter(([_, data]) => (data.correct / data.total) >= 0.8)
      .map(([topic, _]) => topic);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">NMT Practice Results</h1>
          <p className="text-gray-600">
            {user ? "Review your practice test results and get personalized AI tutoring" : "Practice test results - login to save your progress"}
          </p>
        </div>

        {/* Results Grid */}
        <div className="grid gap-6">
          {practiceSessionsData.map((session) => (
            <Card key={session.id} className="shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-xl text-gray-900 mb-2">
                      NMT Practice Test #{session.id}
                    </CardTitle>
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-4 h-4" />
                        <span>{formatDate(session.createdAt)}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Clock className="w-4 h-4" />
                        <span>{Math.round(session.totalTime / 60)} min</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <CheckCircle className="w-4 h-4" />
                        <span>{session.questionsCorrect}/{session.questionsAttempted} correct</span>
                      </div>
                    </div>
                  </div>
                  <div className={`text-3xl font-bold px-4 py-2 rounded-lg border ${getScoreColor(session.scorePercentage)}`}>
                    {session.scorePercentage}%
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                  {/* Subjects */}
                  <div className="space-y-2">
                    <h4 className="font-semibold text-gray-700 flex items-center">
                      <BookOpen className="w-4 h-4 mr-2" />
                      Subjects
                    </h4>
                    <div className="space-y-1">
                      {Object.entries(session.subjectScores).map(([subject, score]) => (
                        <div key={subject} className="flex justify-between items-center text-sm">
                          <span className="text-gray-600">{subject}</span>
                          <span className={`font-semibold ${
                            score >= 80 ? 'text-green-600' : 
                            score >= 60 ? 'text-orange-500' : 'text-red-500'
                          }`}>
                            {score}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Strong Topics */}
                  <div className="space-y-2">
                    <h4 className="font-semibold text-gray-700 flex items-center">
                      <Target className="w-4 h-4 mr-2 text-green-600" />
                      Strong Areas
                    </h4>
                    <div className="space-y-1">
                      {getStrongTopics(session).length > 0 ? (
                        getStrongTopics(session).map((topic) => (
                          <Badge key={topic} variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200 capitalize">
                            {topic.replace('_', ' ')}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-sm text-gray-500">None identified</span>
                      )}
                    </div>
                  </div>

                  {/* Weak Topics */}
                  <div className="space-y-2">
                    <h4 className="font-semibold text-gray-700 flex items-center">
                      <TrendingUp className="w-4 h-4 mr-2 text-orange-500" />
                      Needs Improvement
                    </h4>
                    <div className="space-y-1">
                      {getWeakTopics(session).length > 0 ? (
                        getWeakTopics(session).map((topic) => (
                          <Badge key={topic} variant="outline" className="text-xs bg-orange-50 text-orange-700 border-orange-200 capitalize">
                            {topic.replace('_', ' ')}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-sm text-gray-500">Great job!</span>
                      )}
                    </div>
                  </div>

                  {/* AI Tutor Button */}
                  <div className="flex flex-col justify-center">
                    <Button 
                      onClick={() => openAITutor(session)}
                      className="bg-sky-500 hover:bg-sky-600 text-white font-semibold px-6 py-3 rounded-lg flex items-center justify-center space-x-2 w-full"
                    >
                      <MessageCircle className="w-5 h-5" />
                      <span>💬 Learn with AI Tutor</span>
                    </Button>
                    <p className="text-xs text-gray-500 mt-2 text-center">
                      Get personalized help based on these results
                    </p>
                  </div>
                </div>

                {/* Topic Breakdown Details */}
                {selectedSession?.id === session.id && (
                  <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                    <h4 className="font-semibold text-gray-700 mb-3">Detailed Topic Breakdown</h4>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {Object.entries(session.topicBreakdown).map(([topic, data]) => (
                        <div key={topic} className="text-sm">
                          <div className="flex justify-between items-center">
                            <span className="capitalize text-gray-600">{topic.replace('_', ' ')}</span>
                            <span className={`font-semibold ${
                              (data.correct / data.total) >= 0.8 ? 'text-green-600' : 
                              (data.correct / data.total) >= 0.6 ? 'text-orange-500' : 'text-red-500'
                            }`}>
                              {data.correct}/{data.total}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-4 flex justify-between items-center">
                  <Button 
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedSession(selectedSession?.id === session.id ? null : session)}
                  >
                    {selectedSession?.id === session.id ? "Hide Details" : "Show Details"}
                  </Button>
                  
                  <div className="text-sm text-gray-500">
                    Session ID: {session.id}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Call to Action */}
        <div className="mt-8 text-center">
          <Card className="bg-sky-50 border-sky-200">
            <CardContent className="p-8">
              <h3 className="text-2xl font-bold text-sky-700 mb-4">Ready for another practice test?</h3>
              <p className="text-gray-600 mb-6">
                Keep practicing to improve your NMT scores and track your progress over time.
              </p>
              <Button 
                onClick={() => window.location.href = '/nmt-practice'}
                className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-8 py-3 rounded-lg"
              >
                Take Another Practice Test
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}