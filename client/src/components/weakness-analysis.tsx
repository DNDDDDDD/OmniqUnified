import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, AlertCircle, CheckCircle } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

interface WeaknessAnalysisProps {
  userId: number;
}

export default function WeaknessAnalysis({ userId }: WeaknessAnalysisProps) {
  const { data: analysis, isLoading } = useQuery({
    queryKey: [`/api/analysis/weaknesses`],
    queryFn: async () => {
      const response = await fetch("/api/analysis/weaknesses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
        credentials: "include"
      });
      if (!response.ok) throw new Error("Failed to fetch analysis");
      return response.json();
    },
    enabled: !!userId
  });

  // Mock data for demonstration while analysis loads
  const mockWeaknesses = [
    {
      topic: "Grammar: Conditionals",
      accuracy: 45,
      level: "error",
      description: "Needs improvement"
    },
    {
      topic: "Vocabulary: Academic Words", 
      accuracy: 62,
      level: "warning",
      description: "Could be better"
    },
    {
      topic: "Reading: Main Ideas",
      accuracy: 88,
      level: "success", 
      description: "Great job!"
    }
  ];

  const getIconAndColors = (level: string, accuracy: number) => {
    if (level === "error" || accuracy < 50) {
      return {
        icon: AlertTriangle,
        bgColor: "bg-red-50",
        iconColor: "text-error",
        textColor: "text-error",
        borderColor: "border-error"
      };
    } else if (level === "warning" || accuracy < 75) {
      return {
        icon: AlertCircle,
        bgColor: "bg-yellow-50", 
        iconColor: "text-warning",
        textColor: "text-warning",
        borderColor: "border-warning"
      };
    } else {
      return {
        icon: CheckCircle,
        bgColor: "bg-green-50",
        iconColor: "text-success", 
        textColor: "text-success",
        borderColor: "border-success"
      };
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Weakness Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="flex items-center justify-between p-4 bg-gray-100 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-gray-300 rounded-lg"></div>
                    <div>
                      <div className="w-32 h-4 bg-gray-300 rounded mb-1"></div>
                      <div className="w-24 h-3 bg-gray-200 rounded"></div>
                    </div>
                  </div>
                  <div className="w-16 h-6 bg-gray-300 rounded-full"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Weakness Analysis</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {mockWeaknesses.map((weakness, index) => {
            const { icon: Icon, bgColor, iconColor, textColor, borderColor } = 
              getIconAndColors(weakness.level, weakness.accuracy);
            
            return (
              <div
                key={index}
                className={`flex items-center justify-between p-4 ${bgColor} rounded-lg border ${borderColor}`}
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-8 h-8 ${bgColor} rounded-lg flex items-center justify-center`}>
                    <Icon className={iconColor} size={16} />
                  </div>
                  <div>
                    <h5 className={`font-semibold ${textColor}`}>{weakness.topic}</h5>
                    <p className="text-sm text-textSecondary">
                      {weakness.accuracy}% accuracy - {weakness.description}
                    </p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className={`${borderColor} ${textColor} hover:${bgColor}`}
                >
                  {weakness.accuracy > 75 ? "Advanced" : "Practice"}
                </Button>
              </div>
            );
          })}

          {analysis?.recommendations && analysis.recommendations.length > 0 && (
            <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <h6 className="font-semibold text-primary mb-2">AI Recommendations</h6>
              <ul className="space-y-1">
                {analysis.recommendations.map((rec: string, index: number) => (
                  <li key={index} className="text-sm text-textSecondary">
                    • {rec}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
