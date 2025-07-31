import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  BookOpen, 
  TrendingUp, 
  MessageCircle,
  RotateCcw,
  Award,
  Clock,
  Calendar
} from "lucide-react";
import Header from "@/components/header";

export default function MaturaResults() {
  const [, setLocation] = useLocation();
  const [score, setScore] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [total, setTotal] = useState(0);
  const [level, setLevel] = useState<"Basic" | "Extended">("Basic");
  const [sectionScores, setSectionScores] = useState<Record<string, { correct: number; total: number }>>({});

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const scoreParam = urlParams.get('score');
    const correctParam = urlParams.get('correct');
    const totalParam = urlParams.get('total');
    const levelParam = urlParams.get('level') as "Basic" | "Extended";
    const sectionsParam = urlParams.get('sections');

    if (scoreParam) setScore(parseInt(scoreParam));
    if (correctParam) setCorrect(parseInt(correctParam));
    if (totalParam) setTotal(parseInt(totalParam));
    if (levelParam) setLevel(levelParam);
    if (sectionsParam) {
      try {
        setSectionScores(JSON.parse(decodeURIComponent(sectionsParam)));
      } catch (error) {
        console.error('Failed to parse section scores:', error);
      }
    }
  }, []);

  const getGrade = (percentage: number) => {
    if (percentage >= 90) return { grade: "5", name: "Celujący", color: "bg-green-600" };
    if (percentage >= 75) return { grade: "4", name: "Dobry", color: "bg-blue-600" };
    if (percentage >= 50) return { grade: "3", name: "Dostateczny", color: "bg-orange-500" };
    if (percentage >= 30) return { grade: "2", name: "Dopuszczający", color: "bg-yellow-500" };
    return { grade: "1", name: "Niedostateczny", color: "bg-red-500" };
  };

  const getPassStatus = (percentage: number) => {
    return percentage >= 30 ? "ZDANY" : "NIEZDANY";
  };

  const maturaGrade = getGrade(score);
  const passStatus = getPassStatus(score);
  const currentDate = new Date().toLocaleDateString('pl-PL');

  const handleAITutor = () => {
    const params = new URLSearchParams({
      examType: 'Matura',
      score: score.toString(),
      level: level,
      sections: encodeURIComponent(JSON.stringify(sectionScores))
    });
    setLocation(`/ai-tutor?${params}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-orange-50">
      <Header />
      <main className="container mx-auto px-6 py-12 max-w-4xl">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <span className="text-4xl">🇵🇱</span>
            <h1 className="text-4xl font-bold text-blue-600">Matura Results</h1>
          </div>
          <p className="text-xl text-gray-600">
            Your Polish Matura Practice Test Results
          </p>
        </div>

        {/* Overall Results Card */}
        <Card className="mb-8 bg-gradient-to-r from-blue-500 to-orange-500 text-white">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold">Wynik Matury</CardTitle>
            <CardDescription className="text-blue-100">
              {level} Level • {currentDate}
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div>
                <div className="text-4xl font-bold mb-2">{score}%</div>
                <div className="text-blue-100">Percentage Score</div>
              </div>
              <div>
                <div className="text-4xl font-bold mb-2">{maturaGrade.grade}</div>
                <div className="text-blue-100">{maturaGrade.name}</div>
              </div>
              <div>
                <div className={`text-2xl font-bold mb-2 px-4 py-2 rounded-lg ${
                  passStatus === "ZDANY" ? "bg-green-600" : "bg-red-600"
                }`}>
                  {passStatus}
                </div>
                <div className="text-blue-100">Status</div>
              </div>
            </div>
            <div className="flex justify-center items-center gap-4 text-sm">
              <span>{correct}/{total} questions correct</span>
              <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                {level} Level
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Subject Breakdown */}
        <div className="grid gap-6 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 text-center">Subject Analysis</h2>
          
          {Object.entries(sectionScores).map(([subject, scores]) => {
            const subjectPercentage = Math.round((scores.correct / scores.total) * 100);
            const subjectGrade = getGrade(subjectPercentage);
            
            return (
              <Card key={subject} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <BookOpen className="w-5 h-5 text-blue-600" />
                        {subject}
                      </CardTitle>
                      <CardDescription>{level} Level</CardDescription>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-blue-600">{subjectPercentage}%</div>
                      <Badge className={`${subjectGrade.color} text-white`}>
                        {subjectGrade.grade} - {subjectGrade.name}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <Progress value={subjectPercentage} className="mb-3" />
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>{scores.correct} / {scores.total} correct answers</span>
                    <span>{subjectPercentage >= 30 ? "PASSED" : "FAILED"}</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Performance Summary */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-orange-600" />
              Performance Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold mb-2 text-green-600">Strong Areas:</h4>
                <ul className="space-y-1 text-sm">
                  {Object.entries(sectionScores)
                    .filter(([_, scores]) => (scores.correct / scores.total) >= 0.7)
                    .map(([subject, _]) => (
                      <li key={subject} className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        {subject}
                      </li>
                    ))}
                  {Object.entries(sectionScores).filter(([_, scores]) => (scores.correct / scores.total) >= 0.7).length === 0 && (
                    <li className="text-gray-500 italic">Focus on improving all areas</li>
                  )}
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-2 text-red-600">Areas for Improvement:</h4>
                <ul className="space-y-1 text-sm">
                  {Object.entries(sectionScores)
                    .filter(([_, scores]) => (scores.correct / scores.total) < 0.6)
                    .map(([subject, _]) => (
                      <li key={subject} className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                        {subject}
                      </li>
                    ))}
                  {Object.entries(sectionScores).filter(([_, scores]) => (scores.correct / scores.total) < 0.6).length === 0 && (
                    <li className="text-gray-500 italic">Great performance across all subjects!</li>
                  )}
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            onClick={handleAITutor}
            size="lg"
            className="flex items-center gap-2 px-8 py-3"
          >
            <MessageCircle className="w-5 h-5" />
            Learn with AI Tutor
          </Button>
          
          <Button
            variant="outline"
            size="lg"
            onClick={() => setLocation('/select-country')}
            className="flex items-center gap-2 px-8 py-3"
          >
            <RotateCcw className="w-5 h-5" />
            Take Another Test
          </Button>
        </div>

        {/* Next Steps Recommendation */}
        <Card className="mt-8 border-l-4 border-l-blue-500">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <Award className="w-6 h-6 text-blue-600 mt-1" />
              <div>
                <h3 className="font-semibold text-lg mb-2">Recommended Next Steps</h3>
                {score >= 75 ? (
                  <p className="text-gray-600">
                    Excellent work! Consider practicing Extended level topics or focusing on your target university requirements.
                  </p>
                ) : score >= 50 ? (
                  <p className="text-gray-600">
                    Good foundation! Focus on improving weaker subjects and practice more challenging questions to boost your score.
                  </p>
                ) : score >= 30 ? (
                  <p className="text-gray-600">
                    You passed! Work on strengthening fundamental concepts in all subjects to improve your overall performance.
                  </p>
                ) : (
                  <p className="text-gray-600">
                    Focus on building strong fundamentals. Consider additional study materials and regular practice to reach the passing threshold.
                  </p>
                )}
                <div className="mt-3 flex items-center gap-2 text-sm text-blue-600">
                  <Clock className="w-4 h-4" />
                  <span>Practice regularly for best results</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}