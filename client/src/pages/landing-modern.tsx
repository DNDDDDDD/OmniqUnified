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
  Play,
  GraduationCap,
  Globe,
  Zap,
  Award
} from "lucide-react";

export default function ModernLanding() {
  const features = [
    {
      icon: Brain,
      title: "Complete Exam Practice",
      description: "Full-length AI-powered tests built to simulate real NMT, SAT, Matura, and Canadian Provincial exams.",
      color: "bg-blue-500"
    },
    {
      icon: TrendingUp,
      title: "Smart Progress Tracking",
      description: "Track your improvement with deep analytics, topic breakdowns, and personalized study plans.",
      color: "bg-green-500"
    },
    {
      icon: Zap,
      title: "AI-Powered Tutoring",
      description: "Get instant help and explanations from our advanced AI tutor, available 24/7.",
      color: "bg-purple-500"
    },
    {
      icon: Globe,
      title: "Multi-Country Support",
      description: "Practice for exams from Ukraine, USA, Poland, and Canada with localized content.",
      color: "bg-orange-500"
    }
  ];

  const countries = [
    { name: "Ukraine", exam: "NMT", color: "bg-blue-100 text-blue-700" },
    { name: "USA", exam: "SAT", color: "bg-red-100 text-red-700" },
    { name: "Poland", exam: "Matura", color: "bg-green-100 text-green-700" },
    { name: "Canada", exam: "Provincial", color: "bg-purple-100 text-purple-700" }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-blue-400 rounded-lg flex items-center justify-center">
                <GraduationCap className="text-white" size={24} />
              </div>
              <span className="text-2xl font-bold text-gray-900">
                Omniq
              </span>
            </div>
            <button 
              onClick={() => window.location.href = '/country-selection'}
              className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 py-3 rounded-lg"
            >
              Get Started
              <ArrowRight className="ml-2 w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main>
        <section className="py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="mb-12">
              <div className="inline-flex items-center gap-2 bg-white/90 backdrop-blur-sm border border-gray-200/50 rounded-full px-6 py-3 mb-8 shadow-sm">
                <Award className="w-4 h-4 text-blue-400" />
                <span className="text-sm font-medium text-gray-700">Transform Your Exam Preparation</span>
              </div>
              
              <h1 className="text-5xl md:text-6xl font-bold mb-8 max-w-5xl mx-auto">
                <span className="text-gray-900">Average Gets You Nowhere.</span>
                <br />
                <span className="text-blue-400">Omniq Gets You Ready.</span>
              </h1>
              
              <p className="text-xl text-gray-600 mb-12 max-w-4xl mx-auto">
                Prepare for standardized tests from multiple countries with AI-powered practice, 
                personalized tutoring, and intelligent progress tracking — all in one platform.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
              <button 
                onClick={() => window.location.href = '/country-selection'}
                className="bg-orange-500 hover:bg-orange-600 text-white font-semibold text-lg px-10 py-4 rounded-lg inline-flex items-center gap-3"
              >
                <Play className="w-5 h-5" />
                Start Practice Test
              </button>
              <button className="bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 rounded-2xl px-8 py-4 font-medium transition-all duration-300 inline-flex items-center gap-2">
                View Demo
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Country Pills */}
            <div className="flex flex-wrap gap-3 justify-center mb-20">
              {countries.map((country) => (
                <div key={country.name} className={`${country.color} px-4 py-2 rounded-full text-sm font-medium`}>
                  {country.name} • {country.exam}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="pb-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Everything you need to excel</h2>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Our comprehensive platform provides all the tools and resources you need 
                to achieve your target scores and reach your academic goals.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feature, index) => (
                <div key={index} className="bg-white p-6 rounded-lg border border-gray-200 hover:shadow-lg transition-all duration-200 group">
                  <div className={`w-12 h-12 ${feature.color} rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                    <feature.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">{feature.title}</h3>
                  <p className="text-gray-600 text-sm">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="pb-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-white p-8 rounded-lg border border-gray-200 text-center">
              <div className="flex justify-center mb-6">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-6 h-6 text-yellow-400 fill-current" />
                ))}
              </div>
              <h3 className="text-3xl font-bold text-gray-900 mb-4">
                Trusted by Exam Success Stories
              </h3>
              <p className="text-gray-600 mb-12 max-w-3xl mx-auto">
                Join thousands of students who've improved their scores and achieved 
                their dreams with Omniq's personalized approach.
              </p>
              <div className="grid grid-cols-3 gap-8">
                <div>
                  <div className="text-3xl font-bold text-blue-400 mb-2">94%</div>
                  <div className="text-sm text-gray-600">Score Improvement</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-orange-500 mb-2">50K+</div>
                  <div className="text-sm text-gray-600">Questions Generated</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-blue-400 mb-2">24/7</div>
                  <div className="text-sm text-gray-600">AI Tutor Support</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="pb-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-white p-8 rounded-lg border border-gray-200 text-center">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Ready to Excel?</h2>
              <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
                Don't settle for average. Start your journey to exam success today 
                with personalized AI-powered preparation.
              </p>
              <button 
                onClick={() => window.location.href = '/country-selection'}
                className="bg-orange-500 hover:bg-orange-600 text-white font-semibold text-lg px-10 py-4 rounded-lg inline-flex items-center gap-3"
              >
                Start Your Journey
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}