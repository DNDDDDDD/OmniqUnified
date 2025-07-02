import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Clock, CheckCircle, XCircle } from "lucide-react";
import { Question } from "@/lib/types";

interface QuestionDisplayProps {
  question: Question;
  onAnswer: (answer: string, timeSpent: number) => void;
  questionNumber: number;
  totalQuestions: number;
}

export default function QuestionDisplay({ 
  question, 
  onAnswer, 
  questionNumber, 
  totalQuestions 
}: QuestionDisplayProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<string>("");
  const [textAnswer, setTextAnswer] = useState<string>("");
  const [timeSpent, setTimeSpent] = useState<number>(0);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);

  // Timer effect
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeSpent(prev => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Reset state when question changes
  useEffect(() => {
    setSelectedAnswer("");
    setTextAnswer("");
    setTimeSpent(0);
    setIsSubmitted(false);
  }, [question.id]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSubmit = () => {
    const answer = question.options ? selectedAnswer : textAnswer;
    if (!answer.trim()) return;
    
    setIsSubmitted(true);
    onAnswer(answer, timeSpent);
  };

  const isMultipleChoice = question.options && question.options.length > 0;
  const canSubmit = isMultipleChoice ? selectedAnswer : textAnswer.trim();

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardContent className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <span className="bg-primary bg-opacity-10 text-primary px-3 py-1 rounded-full text-sm font-medium">
              {question.examType} {question.section}
            </span>
            <span className="text-textSecondary text-sm">
              Question {questionNumber} of {totalQuestions}
            </span>
          </div>
          <div className="flex items-center space-x-2 text-sm text-textSecondary">
            <Clock size={16} />
            <span>{formatTime(timeSpent)}</span>
          </div>
        </div>

        {/* Passage (if applicable) */}
        {question.passage && (
          <div className="mb-6">
            <h4 className="font-semibold text-lg mb-4">Reading Passage</h4>
            <div className="bg-gray-50 rounded-lg p-4 mb-4 max-h-48 overflow-y-auto">
              <p className="text-sm leading-relaxed text-textPrimary whitespace-pre-wrap">
                {question.passage}
              </p>
            </div>
          </div>
        )}

        {/* Question */}
        <div className="mb-6">
          <h5 className="font-semibold mb-4 text-lg">{question.questionText}</h5>
          
          {/* Multiple Choice Options */}
          {isMultipleChoice && (
            <RadioGroup 
              value={selectedAnswer} 
              onValueChange={setSelectedAnswer}
              disabled={isSubmitted}
            >
              <div className="space-y-3">
                {question.options!.map((option, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <RadioGroupItem 
                      value={option} 
                      id={`option-${index}`}
                      className="mt-1"
                    />
                    <Label 
                      htmlFor={`option-${index}`} 
                      className="text-sm cursor-pointer flex-1"
                    >
                      {option}
                    </Label>
                  </div>
                ))}
              </div>
            </RadioGroup>
          )}

          {/* Text Input for Writing/Speaking */}
          {!isMultipleChoice && (
            <Textarea
              value={textAnswer}
              onChange={(e) => setTextAnswer(e.target.value)}
              placeholder={
                question.section === "Writing" 
                  ? "Write your essay response here..." 
                  : "Describe your response here..."
              }
              disabled={isSubmitted}
              rows={8}
              className="w-full"
            />
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex justify-between items-center">
          <div className="text-sm text-textSecondary">
            {question.timeLimit && (
              <span>Recommended time: {Math.floor(question.timeLimit / 60)}:{(question.timeLimit % 60).toString().padStart(2, '0')}</span>
            )}
          </div>
          
          <div className="flex space-x-3">
            <Button
              onClick={handleSubmit}
              disabled={!canSubmit || isSubmitted}
              className="bg-primary hover:bg-blue-700 text-white"
            >
              {isSubmitted ? (
                <>
                  <CheckCircle size={16} className="mr-2" />
                  Submitted
                </>
              ) : (
                "Submit Answer"
              )}
            </Button>
            
            <Button
              variant="outline"
              onClick={() => onAnswer("", timeSpent)}
              disabled={isSubmitted}
            >
              Skip Question
            </Button>
          </div>
        </div>

        {/* Time warning */}
        {question.timeLimit && timeSpent > question.timeLimit && !isSubmitted && (
          <div className="mt-4 p-3 bg-warning bg-opacity-10 border border-warning rounded-lg flex items-center space-x-2">
            <XCircle size={16} className="text-warning" />
            <span className="text-sm text-warning font-medium">
              You've exceeded the recommended time for this question.
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
