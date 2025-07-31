import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { ArrowRight, BookOpen, TrendingUp, MessageCircle, RotateCcw, Star } from "lucide-react";
import Header from "@/components/header";

interface SectionScore {
  correct: number;
  total: number;
}

export default function SATResults() {
  const [, setLocation] = useLocation();
  const [queryParams, setQueryParams] = useState<URLSearchParams | null>(null);

  useEffect(() => {
    setQueryParams(new URLSearchParams(window.location.search));
  }, []);

  if (!queryParams) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-orange-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-lg text-gray-600">Loading your SAT results...</p>
        </div>
      </div>
    );
  }

  const scaledScore = parseInt(queryParams.get("score") || "0");
  const correct = parseInt(queryParams.get("correct") || "0");
  const total = parseInt(queryParams.get("total") || "0");
  const sectionsData = queryParams.get("sections");
  const sectionScores: { [key: string]: SectionScore } = sectionsData 
    ? JSON.parse(decodeURIComponent(sectionsData))
    : {};

  const percentage = Math.round((correct / total) * 100);

  // Convert to SAT section scores (simplified)
  const mathScore = Math.round(200 + (sectionScores["Math (Calculator)"]?.correct / sectionScores["Math (Calculator)"]?.total || 0) * 600);
  const readingScore = Math.round(200 + (sectionScores["Evidence-Based Reading & Writing"]?.correct / sectionScores["Evidence-Based Reading & Writing"]?.total || 0) * 600);

  const getScoreColor = (score: number) => {
    if (score >= 1400) return "text-green-600";
    if (score >= 1200) return "text-blue-600";
    if (score >= 1000) return "text-orange-600";
    return "text-red-600";
  };

  const getPerformanceLevel = (score: number) => {
    if (score >= 1400) return { level: "Excellent", color: "bg-green-500" };
    if (score >= 1200) return { level: "Good", color: "bg-blue-500" };
    if (score >= 1000) return { level: "Average", color: "bg-orange-500" };
    return { level: "Needs Improvement", color: "bg-red-500" };
  };

  const performance = getPerformanceLevel(scaledScore);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-orange-50">
      <Header />
      <main className="container mx-auto px-6 py-12 max-w-4xl">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <span className="text-4xl">🇺🇸</span>
            <h1 className="text-4xl font-bold text-blue-600">SAT Results</h1>
          </div>
          <p className="text-xl text-gray-600">
            Your College Board SAT Practice Test Results
          </p>
        </div>

        {/* Overall Score Card */}
        <Card className="mb-8 bg-gradient-to-r from-blue-500 to-orange-500 text-white">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold">Overall SAT Score</CardTitle>
            <CardDescription className="text-blue-100">
              Total Score (400-1600 scale)
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <div className="text-6xl font-bold mb-4">{scaledScore}</div>
            <div className="flex justify-center items-center gap-4 text-sm">
              <Badge variant="secondary" className={`${performance.color} text-white`}>
                {performance.level}
              </Badge>
              <span>{correct}/{total} questions correct ({percentage}%)</span>
            </div>
          </CardContent>
        </Card>

        {/* Section Breakdown */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-blue-600" />
                Evidence-Based Reading & Writing
              </CardTitle>
              <CardDescription>Section Score: 200-800</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600 mb-2">{readingScore}</div>
              <Progress 
                value={(sectionScores["Evidence-Based Reading & Writing"]?.correct / sectionScores["Evidence-Based Reading & Writing"]?.total || 0) * 100} 
                className="mb-2" 
              />
              <p className="text-sm text-gray-600">
                {sectionScores["Evidence-Based Reading & Writing"]?.correct || 0} / {sectionScores["Evidence-Based Reading & Writing"]?.total || 0} correct
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-orange-600" />
                Mathematics
              </CardTitle>
              <CardDescription>Section Score: 200-800</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-orange-600 mb-2">{mathScore}</div>
              <Progress 
                value={(
                  ((sectionScores["Math (Calculator)"]?.correct || 0) + (sectionScores["Math (No Calculator)"]?.correct || 0)) /
                  ((sectionScores["Math (Calculator)"]?.total || 0) + (sectionScores["Math (No Calculator)"]?.total || 0))
                ) * 100} 
                className="mb-2" 
              />
              <p className="text-sm text-gray-600">
                {(sectionScores["Math (Calculator)"]?.correct || 0) + (sectionScores["Math (No Calculator)"]?.correct || 0)} / {(sectionScores["Math (Calculator)"]?.total || 0) + (sectionScores["Math (No Calculator)"]?.total || 0)} correct
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Section Analysis */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>📊 Detailed Section Breakdown</CardTitle>
            <CardDescription>Performance by SAT test section</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(sectionScores).map(([section, scores]) => {
                const sectionPercentage = Math.round((scores.correct / scores.total) * 100);
                return (
                  <div key={section}>
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium">{section}</span>
                      <span className="text-sm text-gray-600">
                        {scores.correct}/{scores.total} ({sectionPercentage}%)
                      </span>
                    </div>
                    <Progress value={sectionPercentage} className="h-2" />
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* AI Tutor Integration */}
        <Card className="mb-8 border-orange-200 bg-orange-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-700">
              <MessageCircle className="w-5 h-5" />
              💬 Learn with AI Tutor
            </CardTitle>
            <CardDescription>
              Get personalized study guidance based on your SAT test results
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-4 bg-white rounded-lg border">
                <h4 className="font-semibold mb-2">🧠 Smart Summary:</h4>
                <p className="text-gray-700 mb-3">
                  You scored {scaledScore} total ({readingScore} Reading & Writing, {mathScore} Math). 
                  {scaledScore < 1200 && " Focus on improving your weakest areas with targeted practice."}
                  {scaledScore >= 1200 && scaledScore < 1400 && " You're performing well! Fine-tune specific topics to reach your target score."}
                  {scaledScore >= 1400 && " Excellent work! Maintain your performance with regular practice."}
                </p>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 text-yellow-500" />
                    <span>Practice priorities: {mathScore < readingScore ? "Math concepts and problem-solving" : "Reading comprehension and grammar"}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 text-yellow-500" />
                    <span>Adaptive lessons: Personalized based on your mistakes</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 text-yellow-500" />
                    <span>Timed drills: Build speed and accuracy</span>
                  </div>
                </div>
              </div>
              
              <Button 
                onClick={() => setLocation(`/ai-tutor?examType=SAT&score=${scaledScore}&sections=${encodeURIComponent(JSON.stringify(sectionScores))}`)}
                className="w-full bg-orange-500 hover:bg-orange-600 text-white"
              >
                <MessageCircle className="mr-2 w-4 h-4" />
                Start AI Tutoring Session
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            onClick={() => setLocation("/sat-practice")}
            variant="outline"
            className="flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            Take Another SAT Practice Test
          </Button>
          
          <Button
            onClick={() => setLocation("/select-country")}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            Try Different Exam Types
            <ArrowRight className="ml-2 w-4 h-4" />
          </Button>
        </div>
      </main>
    </div>
  );
}