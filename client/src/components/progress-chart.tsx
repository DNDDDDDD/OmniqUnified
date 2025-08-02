import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UserProgress } from "@/lib/types";

interface ProgressChartProps {
  progress: UserProgress[];
}

interface CircularProgressProps {
  percentage: number;
  color: string;
  size?: number;
}

function CircularProgress({ percentage, color, size = 64 }: CircularProgressProps) {
  const radius = (size - 8) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDasharray = `${(percentage / 100) * circumference}, ${circumference}`;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg
        className="transform -rotate-90"
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth="3"
          fill="none"
          className="text-gray-200"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth="3"
          fill="none"
          strokeDasharray={strokeDasharray}
          className={color}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className={`text-lg font-bold ${color.replace('text-', 'text-')}`}>
          {percentage}%
        </span>
      </div>
    </div>
  );
}

export default function ProgressChart({ progress }: ProgressChartProps) {
  const sectionColors = {
    "Math 30-1": "text-orange-600",
    "Math 30-2": "text-orange-500", 
    "English 30-1": "text-sky-600",
    "English 30-2": "text-sky-500",
    "Reading Comprehension": "text-green-600",
    "Written Communication": "text-purple-600",
    "Numeracy Skills": "text-blue-600",
    "Reading": "text-green-600",
    "Listening": "text-blue-600", 
    "Writing": "text-purple-600",
    "Speaking": "text-orange-600",
    "Grammar": "text-sky-600"
  };

  const getWeeklyImprovement = (section: string) => {
    // Mock weekly improvement - in a real app this would be calculated from historical data
    const improvements: Record<string, number> = {
      Reading: 5,
      Listening: 8,
      Writing: 3,
      Speaking: 12,
      Grammar: 7
    };
    return improvements[section] || 0;
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold">Your Progress</CardTitle>
          <button className="text-primary text-sm font-medium hover:underline">
            View Details
          </button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {progress.length === 0 ? (
            <div className="col-span-full text-center py-8 text-textSecondary">
              <p>No progress data available yet.</p>
              <p className="text-sm mt-1">Start practicing to see your progress!</p>
            </div>
          ) : (
            progress.map((item: any) => {
              const color = sectionColors[item.subject as keyof typeof sectionColors] || "text-sky-600";
              
              // Handle accuracy that might be an object {correct, total} or a number
              let accuracyPercentage = 0;
              if (typeof item.accuracy === 'object' && item.accuracy && 'correct' in item.accuracy && 'total' in item.accuracy) {
                accuracyPercentage = item.accuracy.total > 0 ? Math.round((item.accuracy.correct / item.accuracy.total) * 100) : 0;
              } else if (typeof item.accuracy === 'number') {
                accuracyPercentage = item.accuracy;
              }
              
              return (
                <div key={`${item.examType}-${item.subject}`} className="text-center">
                  <div className="flex justify-center mb-3">
                    <CircularProgress 
                      percentage={accuracyPercentage} 
                      color={color}
                    />
                  </div>
                  <p className="font-medium">{item.subject}</p>
                  <p className="text-xs text-textSecondary">
                    {item.totalQuestions} questions practiced
                  </p>
                </div>
              );
            })
          )}
        </div>
      </CardContent>
    </Card>
  );
}
