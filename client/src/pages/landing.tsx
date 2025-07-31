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
  GraduationCap
} from "lucide-react";
import { t } from "@/lib/translations";

export default function Landing() {
  const features = [
    {
      icon: Brain,
      title: "🧠 Complete Exam Practice Tests",
      description: "Full-length AI-powered tests built to simulate real NMT, SAT, or Matura exams. Choose your country, select a subject, and get started instantly."
    },
    {
      icon: TrendingUp,
      title: "📈 Smart Progress Tracking",
      description: "Track your improvement with deep analytics, topic breakdowns, and personalized study plans based on your test results."
    },
    {
      icon: BookOpen,
      title: t('landing.features.aiTutor.title'),
      description: t('landing.features.aiTutor.description')
    },
    {
      icon: Target,
      title: t('landing.features.analytics.title'),
      description: t('landing.features.analytics.description')
    }
  ];

  const subjects = [t('landing.subjects.ukrainian'), t('landing.subjects.mathematics'), t('landing.subjects.history')];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-sky-500 rounded-lg flex items-center justify-center shadow-lg">
                <GraduationCap className="text-white" size={24} />
              </div>
              <span className="text-2xl font-bold text-sky-600">
                Omniq
              </span>
            </div>
            <Button 
              onClick={() => window.location.href = '/select-country'}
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
              Prepare for the NMT (Ukraine), SAT (USA), or Matura (Poland) with AI-powered practice, personalized tutoring, and intelligent progress tracking — all in one platform. More countries coming soon.
            </p>
          </div>

          <div className="flex flex-col items-center gap-6 justify-center mb-12">
            <Button 
              onClick={() => window.location.href = '/select-country'}
              className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-8 py-4 rounded-xl shadow-xl transform hover:scale-105 transition-all duration-200 text-lg"
            >
              <Play className="mr-2 w-5 h-5" />
              Start Practice Test
            </Button>
            
            <div className="flex flex-col items-center gap-4">
              <span className="text-lg font-medium text-gray-600">Choose your country to begin:</span>
              <div className="flex gap-3">
                <Button
                  onClick={() => {
                    localStorage.setItem('selectedCountry', 'UA');
                    window.location.href = '/select-country';
                  }}
                  variant="outline"
                  className="flex items-center gap-2 px-4 py-2 hover:bg-sky-50 hover:border-sky-300"
                >
                  <span className="text-xl">🇺🇦</span>
                  <span>Ukraine</span>
                </Button>
                <Button
                  onClick={() => {
                    localStorage.setItem('selectedCountry', 'US');
                    window.location.href = '/select-country';
                  }}
                  variant="outline"
                  className="flex items-center gap-2 px-4 py-2 hover:bg-sky-50 hover:border-sky-300"
                >
                  <span className="text-xl">🇺🇸</span>
                  <span>USA</span>
                </Button>
                <Button
                  onClick={() => {
                    localStorage.setItem('selectedCountry', 'PL');
                    window.location.href = '/select-country';
                  }}
                  variant="outline"
                  className="flex items-center gap-2 px-4 py-2 hover:bg-sky-50 hover:border-sky-300"
                >
                  <span className="text-xl">🇵🇱</span>
                  <span>Poland</span>
                </Button>
              </div>
            </div>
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
            {t('landing.socialProof.title')}
          </h3>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            {t('landing.socialProof.description')}
          </p>
          <div className="flex justify-center items-center gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-sky-500">94%</div>
              <div className="text-sm text-gray-600">{t('landing.socialProof.stats.improvement')}</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-orange-500">50K+</div>
              <div className="text-sm text-gray-600">{t('landing.socialProof.stats.questionsGenerated')}</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-sky-500">24/7</div>
              <div className="text-sm text-gray-600">{t('landing.socialProof.stats.support')}</div>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center mt-16">
          <h2 className="text-4xl font-bold mb-6 text-sky-600">
            {t('landing.cta.title')}
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            {t('landing.cta.description')}
          </p>
          <Button 
            onClick={() => window.location.href = '/nmt-practice'}
            className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-12 py-4 rounded-xl shadow-xl transform hover:scale-105 transition-all duration-200 text-lg"
          >
            {t('landing.cta.button')}
            <ArrowRight className="ml-2 w-5 h-5" />
          </Button>
        </div>
      </main>
    </div>
  );
}