import { useQuery } from "@tanstack/react-query";
import Header from "@/components/header";
import ProgressChart from "@/components/progress-chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, TrendingUp, Target, Award } from "lucide-react";

export default function Progress() {
  // Get user data
  const { data: user } = useQuery<any>({
    queryKey: ["/api/auth/user"],
    retry: false,
  });

  // Get user progress
  const { data: progress = [] } = useQuery<any[]>({
    queryKey: [`/api/progress/${user?.id}`],
    enabled: !!user?.id
  });

  // Get user sessions
  const { data: sessions = [] } = useQuery<any[]>({
    queryKey: [`/api/sessions/${user?.id}`],
    enabled: !!user?.id
  });

  const recentSessions = sessions.slice(0, 5);
  const totalSessions = sessions.length;
  const totalQuestions = sessions.reduce((acc, session) => acc + (session.questionsAttempted || 0), 0);
  const totalCorrect = sessions.reduce((acc, session) => acc + (session.questionsCorrect || 0), 0);
  const overallAccuracy = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;

  const stats = [
    {
      title: "Total Sessions",
      value: totalSessions,
      icon: Target,
      color: "text-primary"
    },
    {
      title: "Questions Answered",
      value: totalQuestions,
      icon: Award,
      color: "text-secondary"
    },
    {
      title: "Overall Accuracy",
      value: `${overallAccuracy}%`,
      icon: TrendingUp,
      color: "text-accent"
    },
    {
      title: "Current Streak",
      value: `${user?.streak || 0} days`,
      icon: Calendar,
      color: "text-purple-600"
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 mobile-bottom-safe">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-textPrimary mb-2">Your Progress</h1>
          <p className="text-textSecondary">
            {user ? "Track your exam preparation journey" : "Login to see your personalized progress"}
          </p>
          {!user && (
            <Button 
              onClick={() => window.location.href = '/api/login'}
              className="bg-orange-500 hover:bg-orange-600 text-white mt-4"
            >
              Login to View Progress
            </Button>
          )}
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((stat) => (
            <Card key={stat.title}>
              <CardContent className="p-6 text-center">
                <div className={`w-12 h-12 ${stat.color} bg-opacity-10 rounded-lg flex items-center justify-center mx-auto mb-3`}>
                  <stat.icon className={stat.color} size={24} />
                </div>
                <div className={`text-2xl font-bold ${stat.color} mb-1`}>
                  {stat.value}
                </div>
                <p className="text-sm text-textSecondary">{stat.title}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Progress Charts */}
        <div className="mb-8">
          <ProgressChart progress={progress} />
        </div>

        {/* Recent Sessions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Calendar size={20} />
              <span>Recent Practice Sessions</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentSessions.length === 0 ? (
              <div className="text-center py-8 text-textSecondary">
                <Target size={48} className="mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium mb-2">No practice sessions yet</p>
                <p className="mb-4">Complete a Canadian provincial exam practice test to see your detailed progress and personalized recommendations here!</p>
                <Button 
                  onClick={() => window.location.href = '/'}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  Start Your First Practice Test
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {recentSessions.map((session) => {
                  const accuracy = session.questionsAttempted > 0 
                    ? Math.round((session.questionsCorrect / session.questionsAttempted) * 100)
                    : 0;
                  
                  const date = session.createdAt 
                    ? new Date(session.createdAt).toLocaleDateString()
                    : 'Recent';

                  return (
                    <div
                      key={session.id}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-primary bg-opacity-10 rounded-lg flex items-center justify-center">
                          <Target className="text-primary" size={20} />
                        </div>
                        <div>
                          <h4 className="font-semibold text-textPrimary">
                            {session.examType} {session.subjects ? `- ${session.subjects.join(', ')}` : ''}
                          </h4>
                          <p className="text-sm text-textSecondary">
                            {session.questionsCorrect}/{session.questionsAttempted} correct • {date}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-3">
                        <div className="text-right">
                          <div className="text-lg font-bold text-primary">
                            {accuracy}%
                          </div>
                          <div className="text-xs text-textSecondary">
                            Accuracy
                          </div>
                        </div>
                        <Badge 
                          variant={session.completed ? "default" : "secondary"}
                          className={session.completed ? "bg-secondary" : ""}
                        >
                          {session.completed ? "Completed" : "In Progress"}
                        </Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Study Recommendations */}
        {user && progress.length > 0 && (
          <Card className="mt-8">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp size={20} />
                <span>AI Recommendations</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {progress
                  .filter((p: any) => {
                    // Handle accuracy that might be an object {correct, total} or a number
                    let accuracyPercentage = 0;
                    if (typeof p.accuracy === 'object' && p.accuracy && 'correct' in p.accuracy && 'total' in p.accuracy) {
                      accuracyPercentage = p.accuracy.total > 0 ? Math.round((p.accuracy.correct / p.accuracy.total) * 100) : 0;
                    } else if (typeof p.accuracy === 'number') {
                      accuracyPercentage = p.accuracy;
                    }
                    return accuracyPercentage < 75;
                  })
                  .slice(0, 3)
                  .map((item: any) => {
                    // Calculate display accuracy
                    let displayAccuracy = 0;
                    if (typeof item.accuracy === 'object' && item.accuracy && 'correct' in item.accuracy && 'total' in item.accuracy) {
                      displayAccuracy = item.accuracy.total > 0 ? Math.round((item.accuracy.correct / item.accuracy.total) * 100) : 0;
                    } else if (typeof item.accuracy === 'number') {
                      displayAccuracy = item.accuracy;
                    }
                    
                    return (
                    <div
                      key={`${item.examType}-${item.subject}`}
                      className="flex items-center justify-between p-4 bg-orange-50 border border-orange-200 rounded-lg"
                    >
                      <div>
                        <h5 className="font-semibold text-textPrimary">
                          Focus on {item.subject} Skills
                        </h5>
                        <p className="text-sm text-textSecondary mb-2">
                          Your {item.subject} accuracy is {displayAccuracy}% in {item.examType}. Here's how to improve:
                        </p>
                        <div className="text-xs text-gray-600 space-y-1">
                          <div className="flex items-center">
                            <span className="w-1 h-1 bg-orange-400 rounded-full mr-2"></span>
                            Practice {item.subject.toLowerCase()} fundamentals for 20 minutes daily
                          </div>
                          <div className="flex items-center">
                            <span className="w-1 h-1 bg-orange-400 rounded-full mr-2"></span>
                            Complete 5-10 practice questions per session
                          </div>
                          <div className="flex items-center">
                            <span className="w-1 h-1 bg-orange-400 rounded-full mr-2"></span>
                            Review mistakes and understand solution patterns
                          </div>
                          <div className="flex items-center">
                            <span className="w-1 h-1 bg-orange-400 rounded-full mr-2"></span>
                            Target: Reach 75%+ accuracy within 2 weeks
                          </div>
                        </div>
                        <div className="flex space-x-2 mt-2">
                          <Button 
                            size="sm" 
                            className="bg-orange-500 hover:bg-orange-600 text-white"
                            onClick={() => window.location.href = '/select-country'}
                          >
                            Start Practice
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="border-orange-300 text-orange-600"
                            onClick={() => window.location.href = '/ai-tutor'}
                          >
                            Get AI Help
                          </Button>
                        </div>
                      </div>
                      <Badge variant="outline" className="text-orange-600 border-orange-300">
                        Focus Area
                      </Badge>
                    </div>
                    );
                  })}
                
                {progress.filter((p: any) => {
                  let accuracyPercentage = 0;
                  if (typeof p.accuracy === 'object' && p.accuracy && 'correct' in p.accuracy && 'total' in p.accuracy) {
                    accuracyPercentage = p.accuracy.total > 0 ? Math.round((p.accuracy.correct / p.accuracy.total) * 100) : 0;
                  } else if (typeof p.accuracy === 'number') {
                    accuracyPercentage = p.accuracy;
                  }
                  return accuracyPercentage < 75;
                }).length === 0 && (
                  <div className="text-center py-8 text-textSecondary">
                    <Award size={48} className="mx-auto mb-4 text-green-500" />
                    <h3 className="text-lg font-semibold text-textPrimary mb-2">Excellent Progress! 🎉</h3>
                    <p>All your skills are above 75% accuracy. Keep up the great work!</p>
                    <Button 
                      className="bg-green-500 hover:bg-green-600 text-white mt-4"
                      onClick={() => window.location.href = '/select-country'}
                    >
                      Continue Practicing
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Get Started Section for Users Without Progress */}
        {user && progress.length === 0 && (
          <Card className="mt-8">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Target size={20} />
                <span>Start Your Journey</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center py-8">
              <div className="mb-6">
                <div className="w-16 h-16 bg-sky-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Target className="text-sky-600" size={32} />
                </div>
                <h3 className="text-xl font-semibold text-textPrimary mb-2">Ready to Begin?</h3>
                <p className="text-textSecondary max-w-md mx-auto">
                  Choose your exam type and start practicing. Track your progress, identify weak areas, and get AI-powered recommendations.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button 
                  className="bg-sky-500 hover:bg-sky-600 text-white"
                  onClick={() => window.location.href = '/select-country'}
                >
                  Start Practice Test
                </Button>
                <Button 
                  variant="outline" 
                  className="border-sky-300 text-sky-600"
                  onClick={() => window.location.href = '/ai-tutor'}
                >
                  Chat with AI Tutor
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
