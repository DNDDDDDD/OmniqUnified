import { useState } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/header";
import ProgressChart from "@/components/progress-chart";
import WeaknessAnalysis from "@/components/weakness-analysis";
import AiTutorModal from "@/components/ai-tutor-modal";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  BookOpen, 
  Headphones, 
  PenTool, 
  Mic, 
  Target, 
  Flame, 
  TrendingUp,
  Bot,
  Lightbulb,
  Trophy,
  X
} from "lucide-react";

export default function Home() {
  const [selectedExam, setSelectedExam] = useState<string>("IELTS");
  const [aiTutorOpen, setAiTutorOpen] = useState(false);
  
  // Get user data
  const { data: user } = useQuery({
    queryKey: ["/api/user"],
  });

  // Get exam types
  const { data: examTypes = [] } = useQuery({
    queryKey: ["/api/exam-types"],
  });

  // Get user progress
  const { data: progress = [] } = useQuery({
    queryKey: [`/api/progress/${user?.id}`],
    enabled: !!user?.id
  });

  const quickActions = [
    {
      title: "Reading",
      description: "Passages & Questions",
      icon: BookOpen,
      duration: "15 min",
      color: "bg-blue-100 text-primary",
      section: "Reading"
    },
    {
      title: "Listening", 
      description: "Audio Comprehension",
      icon: Headphones,
      duration: "20 min",
      color: "bg-green-100 text-secondary",
      section: "Listening"
    },
    {
      title: "Writing",
      description: "Essays & Tasks", 
      icon: PenTool,
      duration: "45 min",
      color: "bg-orange-100 text-accent",
      section: "Writing"
    },
    {
      title: "Speaking",
      description: "Practice & Record",
      icon: Mic,
      duration: "12 min", 
      color: "bg-purple-100 text-purple-600",
      section: "Speaking"
    }
  ];

  const recommendations = [
    {
      id: 1,
      type: "warning",
      icon: Lightbulb,
      title: "Focus on Listening Skills",
      description: "Your listening accuracy has dropped 5% this week. Practice with news broadcasts and academic lectures.",
      actions: ["Start Practice", "View Tips"]
    },
    {
      id: 2,
      type: "success", 
      icon: Trophy,
      title: "Great Writing Progress!",
      description: "You've improved your task response skills. Try practicing more complex argument structures.",
      actions: ["Advanced Writing", "View Progress"]
    }
  ];

  return (
    <div className="min-h-screen bg-background-gray">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 mobile-bottom-safe">
        {/* Welcome Section */}
        <div className="mb-8">
          <div className="bg-gradient-to-r from-primary to-blue-600 rounded-2xl p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold mb-2">Ready to ace your exam?</h2>
                <p className="text-blue-100 mb-4">Continue your {selectedExam} preparation journey</p>
                <div className="flex items-center space-x-4 text-sm">
                  <div className="flex items-center space-x-1">
                    <Flame className="text-accent" size={16} />
                    <span>{user?.streak || 0} day streak</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Target className="text-secondary" size={16} />
                    <span>{user?.overallAccuracy || 0}% accuracy</span>
                  </div>
                </div>
              </div>
              <div className="hidden sm:block">
                <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                  <TrendingUp size={32} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Exam Selector */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold mb-4">Choose Your Exam</h3>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {examTypes.map((exam) => (
              <Card
                key={exam.id}
                className={`cursor-pointer transition-all hover:shadow-md ${
                  selectedExam === exam.name
                    ? "border-2 border-primary shadow-sm"
                    : "border border-gray-200"
                }`}
                onClick={() => setSelectedExam(exam.name)}
              >
                <CardContent className="p-4 text-center">
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-3 ${
                    selectedExam === exam.name 
                      ? "bg-primary bg-opacity-10" 
                      : "bg-gray-100"
                  }`}>
                    <BookOpen className={selectedExam === exam.name ? "text-primary" : "text-textSecondary"} size={20} />
                  </div>
                  <h4 className={`font-semibold mb-1 ${
                    selectedExam === exam.name ? "text-primary" : "text-textPrimary"
                  }`}>
                    {exam.name}
                  </h4>
                  <p className="text-xs text-textSecondary">
                    {exam.name === "IELTS" ? "Most Popular" : 
                     exam.name === "TOEFL" ? "Academic" :
                     exam.name === "CELPIP" ? "Canadian" : "Advanced"}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold mb-4">Quick Practice</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map((action) => (
              <Link
                key={action.section}
                href={`/practice?exam=${selectedExam}&section=${action.section}`}
              >
                <Card className="hover:shadow-md transition-all cursor-pointer">
                  <CardContent className="p-5">
                    <div className="flex items-center space-x-3 mb-3">
                      <div className={`w-10 h-10 ${action.color} rounded-lg flex items-center justify-center`}>
                        <action.icon size={20} />
                      </div>
                      <div>
                        <h4 className="font-semibold">{action.title}</h4>
                        <p className="text-xs text-textSecondary">{action.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-textSecondary">{action.duration}</span>
                      <Badge variant="secondary" className="text-xs">
                        Ready
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>

        {/* Progress Overview */}
        <div className="mb-8">
          <ProgressChart progress={progress} />
        </div>

        {/* AI Recommendations */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold mb-4">AI Recommendations</h3>
          <div className="space-y-4">
            {recommendations.map((rec) => (
              <Card key={rec.id}>
                <CardContent className="p-5">
                  <div className="flex items-start space-x-4">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                      rec.type === "warning" ? "bg-accent bg-opacity-10" : "bg-secondary bg-opacity-10"
                    }`}>
                      <rec.icon className={rec.type === "warning" ? "text-accent" : "text-secondary"} size={20} />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold mb-2">{rec.title}</h4>
                      <p className="text-textSecondary text-sm mb-3">{rec.description}</p>
                      <div className="flex flex-wrap gap-2">
                        {rec.actions.map((action, idx) => (
                          <Button
                            key={idx}
                            size="sm"
                            variant={idx === 0 ? "default" : "outline"}
                            className={idx === 0 ? 
                              (rec.type === "warning" ? "bg-accent hover:bg-orange-600" : "bg-secondary hover:bg-green-700") :
                              (rec.type === "warning" ? "text-accent border-accent hover:bg-orange-50" : "text-secondary border-secondary hover:bg-green-50")
                            }
                          >
                            {action}
                          </Button>
                        ))}
                      </div>
                    </div>
                    <Button variant="ghost" size="icon" className="flex-shrink-0">
                      <X size={16} />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Weakness Analysis */}
        {user && <WeaknessAnalysis userId={user.id} />}
      </main>

      {/* Floating AI Tutor Button */}
      <div className="fixed bottom-4 right-4 z-40 mb-16 md:mb-0">
        <Button
          onClick={() => setAiTutorOpen(true)}
          size="icon"
          className="w-14 h-14 bg-accent hover:bg-orange-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-105"
        >
          <Bot size={24} />
        </Button>
      </div>

      {/* AI Tutor Modal */}
      {user && (
        <AiTutorModal
          isOpen={aiTutorOpen}
          onClose={() => setAiTutorOpen(false)}
          userId={user.id}
        />
      )}

      {/* Mobile Bottom Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-40">
        <div className="flex items-center justify-around py-2">
          <Link href="/">
            <Button variant="ghost" className="flex flex-col items-center py-1 px-2 text-primary">
              <BookOpen size={16} className="mb-1" />
              <span className="text-xs font-medium">Home</span>
            </Button>
          </Link>
          <Link href="/questions">
            <Button variant="ghost" className="flex flex-col items-center py-1 px-2 text-textSecondary">
              <Target size={16} className="mb-1" />
              <span className="text-xs">Questions</span>
            </Button>
          </Link>
          <Link href="/progress">
            <Button variant="ghost" className="flex flex-col items-center py-1 px-2 text-textSecondary">
              <TrendingUp size={16} className="mb-1" />
              <span className="text-xs">Progress</span>
            </Button>
          </Link>
          <Link href="/ai-tutor">
            <Button variant="ghost" className="flex flex-col items-center py-1 px-2 text-textSecondary">
              <Bot size={16} className="mb-1" />
              <span className="text-xs">AI Tutor</span>
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
