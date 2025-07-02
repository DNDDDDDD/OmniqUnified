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
    Reading: "text-primary",
    Listening: "text-secondary", 
    Writing: "text-accent",
    Speaking: "text-purple-600",
    Grammar: "text-green-600"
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
            progress.map((item) => {
              const color = sectionColors[item.section as keyof typeof sectionColors] || "text-gray-600";
              const improvement = getWeeklyImprovement(item.section);
              
              return (
                <div key={`${item.examType}-${item.section}`} className="text-center">
                  <div className="flex justify-center mb-3">
                    <CircularProgress 
                      percentage={item.accuracy} 
                      color={color}
                    />
                  </div>
                  <p className="font-medium">{item.section}</p>
                  <p className="text-xs text-textSecondary">
                    {improvement > 0 ? '+' : ''}{improvement}% this week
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
