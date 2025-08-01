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
  X,
  GraduationCap
} from "lucide-react";

export default function Home() {
  const [aiTutorOpen, setAiTutorOpen] = useState(false);
  
  // Get user data
  const { data: user } = useQuery({
    queryKey: ["/api/auth/user"],
    retry: false,
  });

  // Get exam types - filter to only Canadian exams for logged-in users
  const { data: allExamTypes = [] } = useQuery({
    queryKey: ["/api/exam-types"],
  });
  
  const examTypes = user 
    ? allExamTypes.filter((exam: any) => exam.countryCode === "CA")
    : allExamTypes;
    
  // Default to first available exam type based on user status
  const defaultExam = examTypes.length > 0 ? examTypes[0].name : (user ? "Canadian Diploma" : "NMT");
  const [selectedExam, setSelectedExam] = useState<string>(defaultExam);

  // Get user progress
  const { data: progress = [] } = useQuery({
    queryKey: [`/api/progress/${user?.id}`],
    enabled: !!user?.id
  });

  // Get current exam from localStorage or default to first available
  const selectedCountry = localStorage.getItem('selectedCountry') || 'UA';
  const selectedTest = localStorage.getItem('selectedTest') || 'nmt';
  const selectedTestData = localStorage.getItem('selectedTestData') 
    ? JSON.parse(localStorage.getItem('selectedTestData')!) 
    : null;

  // Generate quick actions based on selected exam
  const quickActions = selectedTestData ? selectedTestData.subjects.map((subject: string, index: number) => {
    const icons = [BookOpen, Target, PenTool, Mic, Headphones];
    const colors = [
      "bg-blue-100 text-blue-600",
      "bg-green-100 text-green-600", 
      "bg-orange-100 text-orange-600",
      "bg-purple-100 text-purple-600",
      "bg-red-100 text-red-600"
    ];
    
    return {
      title: subject,
      description: "Quick Practice",
      icon: icons[index % icons.length],
      duration: "30 min",
      color: colors[index % colors.length],
      section: subject
    };
  }) : [
    {
      title: "Mathematics",
      description: "Problem Solving",
      icon: Target,
      duration: "30 min",
      color: "bg-green-100 text-green-600",
      section: "Mathematics"
    },
    {
      title: "Language",
      description: "Reading & Writing",
      icon: BookOpen,
      duration: "45 min",
      color: "bg-blue-100 text-blue-600",
      section: "Language"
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
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 mobile-bottom-safe">
        {/* Welcome Section */}
        <div className="mb-8">
          <div className="bg-gradient-to-r from-emerald-600 via-blue-600 to-indigo-600 rounded-3xl p-8 text-white shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-4xl font-bold mb-1">Average Gets You Nowhere.</h2>
                <h2 className="text-4xl font-bold mb-4 text-emerald-200">Omniq Gets You Ready.</h2>
                <p className="text-blue-100 mb-4 text-lg">
                  {user ? "Master your Canadian Diploma preparation with AI-powered practice" : `Master your ${examTypes.find(e => e.name === selectedExam)?.displayName || selectedExam} preparation with AI-powered practice`}
                </p>
                <div className="flex items-center space-x-6 text-sm">
                  <div className="flex items-center space-x-2 bg-white bg-opacity-20 px-3 py-1 rounded-full">
                    <Flame className="text-orange-300" size={16} />
                    <span className="font-medium">{user?.streak || 0} day streak</span>
                  </div>
                  <div className="flex items-center space-x-2 bg-white bg-opacity-20 px-3 py-1 rounded-full">
                    <Target className="text-emerald-300" size={16} />
                    <span className="font-medium">{user?.overallAccuracy || 0}% mastery</span>
                  </div>
                </div>
              </div>
              <div className="hidden sm:block">
                <div className="w-24 h-24 bg-gradient-to-br from-white/20 to-white/10 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                  <GraduationCap size={36} className="text-white" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Exam Selector - Only show for non-authenticated users */}
        {!user && (
          <div className="mb-8">
            <h3 className="text-lg font-semibold mb-4">Choose Your Exam</h3>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {examTypes.map((exam) => (
                <Card
                  key={exam.id}
                  className={`cursor-pointer transition-all duration-300 hover:shadow-xl hover:scale-105 ${
                    selectedExam === exam.name
                      ? "border-2 border-emerald-500 shadow-lg bg-gradient-to-br from-emerald-50 to-blue-50"
                      : "border border-gray-200 hover:border-emerald-200"
                  }`}
                  onClick={() => setSelectedExam(exam.name)}
                >
                  <CardContent className="p-6 text-center">
                    <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 ${
                      selectedExam === exam.name 
                        ? "bg-gradient-to-r from-emerald-500 to-blue-600 shadow-lg" 
                        : "bg-gradient-to-br from-gray-100 to-gray-200"
                    }`}>
                      <BookOpen className={selectedExam === exam.name ? "text-white" : "text-textSecondary"} size={24} />
                    </div>
                    <h4 className={`font-bold mb-2 ${
                      selectedExam === exam.name ? "text-emerald-600" : "text-textPrimary"
                    }`}>
                      {exam.displayName || exam.name}
                    </h4>
                    <p className="text-sm text-textSecondary">
                      {exam.name === "NMT" ? "Ukraine" : 
                       exam.name === "SAT" ? "USA" :
                       exam.name === "MATURA" ? "Poland" : "Canada"}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="mb-8">
          <h3 className="text-2xl font-bold mb-6 text-textPrimary">Quick Practice</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {quickActions.map((action) => (
              <Link
                key={action.section}
                href={`/select-country`}
              >
                <Card className="learning-card hover:shadow-xl transition-all duration-300 cursor-pointer group">
                  <CardContent className="p-6">
                    <div className="flex items-center space-x-4 mb-4">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform ${
                        action.section === "Reading" ? "bg-gradient-to-r from-blue-500 to-indigo-500" :
                        action.section === "Listening" ? "bg-gradient-to-r from-green-500 to-emerald-500" :
                        action.section === "Writing" ? "bg-gradient-to-r from-purple-500 to-pink-500" :
                        "bg-gradient-to-r from-orange-500 to-red-500"
                      }`}>
                        <action.icon size={24} className="text-white" />
                      </div>
                      <div>
                        <h4 className="font-bold text-textPrimary">{action.title}</h4>
                        <p className="text-sm text-textSecondary">{action.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-textSecondary font-medium">{action.duration}</span>
                      <Badge className="bg-gradient-to-r from-green-400 to-emerald-500 text-white border-none">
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
