import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  BookOpen, 
  Brain, 
  Target, 
  TrendingUp, 
  CheckCircle, 
  Star,
  ArrowRight,
  Play
} from "lucide-react";

export default function Landing() {
  const features = [
    {
      icon: Brain,
      title: "Complete NMT Practice Tests",
      description: "Full-length practice tests covering Ukrainian, Mathematics, and History with instant AI feedback."
    },
    {
      icon: Target,
      title: "Smart Progress Tracking",
      description: "Monitor your improvement with detailed analytics and weakness analysis."
    },
    {
      icon: BookOpen,
      title: "AI Tutor with Test Analysis",
      description: "Get personalized study guidance based on your practice test results and weak topics."
    },
    {
      icon: TrendingUp,
      title: "Performance Analytics",
      description: "Understand your strengths and focus on areas that need improvement."
    }
  ];

  const subjects = ["Ukrainian Language", "Mathematics", "History of Ukraine"];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-sky-400 rounded-lg flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-lg">O</span>
              </div>
              <span className="text-2xl font-bold text-sky-600">
                Omniq
              </span>
            </div>
            <Button 
              onClick={() => window.location.href = '/api/login'}
              className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 py-2 rounded-lg shadow-lg transform hover:scale-105 transition-all duration-200"
            >
              Get Started
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-16">
          <div className="mb-8">
            <Badge variant="secondary" className="mb-4 px-4 py-2 text-sm font-medium bg-sky-100 text-sky-800 border-sky-200">
              🚀 Transform Your Exam Preparation
            </Badge>
            <h1 className="text-5xl md:text-6xl font-extrabold mb-6">
              <span className="text-gray-900">
                Average Gets You Nowhere.
              </span>
              <br />
              <span className="text-sky-600">
                Omniq Gets You Ready.
              </span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
              Master your NMT (National Multidisciplinary Test) with AI-powered practice tests, 
              personalized tutoring, and intelligent progress tracking. Join thousands 
              who've achieved their target scores and university dreams with Omniq.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Button 
              onClick={() => window.location.href = '/nmt-practice'}
              className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-8 py-4 rounded-xl shadow-xl transform hover:scale-105 transition-all duration-200 text-lg"
            >
              <Play className="mr-2 w-5 h-5" />
              Start NMT Practice Test
            </Button>
          </div>

          <div className="flex flex-wrap justify-center gap-3 mb-16">
            {subjects.map((subject) => (
              <Badge key={subject} variant="outline" className="px-4 py-2 text-sm font-medium border-sky-300 text-sky-700 bg-sky-50">
                {subject}
              </Badge>
            ))}
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          {features.map((feature) => (
            <Card key={feature.title} className="border-0 shadow-lg bg-white hover:shadow-xl transition-all duration-300 hover:scale-105">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <feature.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold mb-3 text-gray-900">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Social Proof */}
        <div className="bg-white rounded-3xl p-12 shadow-xl border border-gray-200 text-center">
          <div className="flex justify-center mb-6">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-8 h-8 text-yellow-400 fill-current" />
            ))}
          </div>
          <h3 className="text-3xl font-bold mb-4 text-sky-600">
            Trusted by Exam Success Stories
          </h3>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Join thousands of students who've improved their scores and achieved their dreams with Omniq's personalized approach.
          </p>
          <div className="flex justify-center items-center gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-sky-500">94%</div>
              <div className="text-sm text-gray-600">Score Improvement</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-orange-500">50K+</div>
              <div className="text-sm text-gray-600">Questions Generated</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-sky-500">24/7</div>
              <div className="text-sm text-gray-600">AI Tutor Support</div>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center mt-16">
          <h2 className="text-4xl font-bold mb-6 text-sky-600">
            Ready to Excel?
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Don't settle for average. Start your journey to exam success today.
          </p>
          <Button 
            onClick={() => window.location.href = '/nmt-practice'}
            className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-12 py-4 rounded-xl shadow-xl transform hover:scale-105 transition-all duration-200 text-lg"
          >
            Start Your NMT Journey
            <ArrowRight className="ml-2 w-5 h-5" />
          </Button>
        </div>
      </main>
    </div>
  );
}