import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import Header from "@/components/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, BookOpen, Clock, Target, Plus, Search } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { Question, ExamType } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";

export default function Questions() {
  const { toast } = useToast();
  
  // Get user data first to set proper default exam
  const { data: user } = useQuery({
    queryKey: ["/api/auth/user"],
    retry: false,
  });

  // Get exam types - filter to only Canadian exams for logged-in users
  const { data: allExamTypes = [] } = useQuery<ExamType[]>({
    queryKey: ["/api/exam-types"],
  });
  
  const examTypes = user 
    ? allExamTypes.filter((exam: any) => exam.countryCode === "CA")
    : allExamTypes;
    
  // Default to first available Canadian exam for logged-in users
  const defaultExam = examTypes.length > 0 ? examTypes[0].name : (user ? "Canadian Diploma" : "NMT");
  const [selectedExam, setSelectedExam] = useState(defaultExam);
  const [selectedSection, setSelectedSection] = useState(user ? "Math" : "Ukrainian");
  const [selectedDifficulty, setSelectedDifficulty] = useState("Medium");
  const [selectedTopic, setSelectedTopic] = useState("");
  const [questionCount, setQuestionCount] = useState(5);
  const [generatedQuestions, setGeneratedQuestions] = useState<Question[]>([]);
  const [expandedQuestion, setExpandedQuestion] = useState<number | null>(null);

  // Get existing questions
  const { data: existingQuestions = [], isLoading: loadingExisting } = useQuery<Question[]>({
    queryKey: ["/api/questions", selectedExam, selectedSection, selectedDifficulty],
    queryFn: async () => {
      const response = await fetch(
        `/api/questions?examType=${selectedExam}&section=${selectedSection}&difficulty=${selectedDifficulty}&limit=10`
      );
      if (!response.ok) throw new Error("Failed to fetch questions");
      return response.json();
    }
  });

  // Generate questions mutation
  const generateQuestionsMutation = useMutation({
    mutationFn: async (data: {
      examType: string;
      section: string;
      difficulty: string;
      topic?: string;
      count: number;
    }) => {
      const response = await apiRequest("POST", "/api/questions/generate", data);
      return response.json();
    },
    onSuccess: (newQuestions) => {
      setGeneratedQuestions(newQuestions);
      toast({
        title: "Success!",
        description: `Generated ${newQuestions.length} new questions.`
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to generate questions. Please try again.",
        variant: "destructive"
      });
    }
  });

  const difficulties = ["Easy", "Medium", "Hard"];
  const currentExam = examTypes.find(e => e.name === selectedExam);
  const sections = currentExam?.sections || ["Ukrainian", "Mathematics", "History"];

  const commonTopics = {
    Ukrainian: ["Grammar", "Punctuation", "Vocabulary", "Literature", "Essay Writing"],
    Mathematics: ["Algebra", "Geometry", "Trigonometry", "Statistics", "Calculus"],
    History: ["Medieval Period", "Modern History", "World Wars", "Ukrainian History"],
    "Reading & Writing": ["Reading Comprehension", "Essay Writing", "Grammar", "Critical Analysis"],
    Math: ["Algebra", "Geometry", "Statistics", "Problem Solving"],
    Polish: ["Grammar", "Literature", "Essay Writing", "Reading Comprehension"],
    English: ["Grammar", "Vocabulary", "Reading Comprehension", "Writing Skills"],
    Reading: ["Reading Comprehension", "Critical Analysis", "Information Synthesis"],
    Writing: ["Essay Writing", "Business Communication", "Creative Writing"],
    Numeracy: ["Basic Math", "Problem Solving", "Data Analysis"],
    Biology: ["Cell Biology", "Genetics", "Ecology", "Human Biology"],
    "Math 30-1": ["Functions", "Calculus", "Statistics", "Trigonometry"],
    "English 30-1": ["Literature Analysis", "Essay Writing", "Critical Thinking"]
  };

  const handleGenerateQuestions = () => {
    generateQuestionsMutation.mutate({
      examType: selectedExam,
      section: selectedSection,
      difficulty: selectedDifficulty,
      topic: selectedTopic || undefined,
      count: questionCount
    });
  };

  const toggleQuestion = (questionId: number) => {
    setExpandedQuestion(expandedQuestion === questionId ? null : questionId);
  };

  const renderQuestionCard = (question: Question, isGenerated = false) => {
    const isExpanded = expandedQuestion === question.id;
    
    return (
      <Card key={question.id} className="mb-4">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2">
                <Badge variant="outline">{question.examType}</Badge>
                <Badge variant="outline">{question.section}</Badge>
                <Badge variant={question.difficulty === "Easy" ? "secondary" : question.difficulty === "Hard" ? "destructive" : "default"}>
                  {question.difficulty}
                </Badge>
              </div>
              {question.topic && (
                <Badge variant="outline" className="bg-blue-50 text-blue-700">
                  {question.topic}
                </Badge>
              )}
              {isGenerated && (
                <Badge className="bg-green-100 text-green-700">New</Badge>
              )}
            </div>
            <div className="flex items-center space-x-2 text-sm text-textSecondary">
              <Clock size={14} />
              <span>{Math.floor((question.timeLimit || 60) / 60)}m</span>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {question.passage && (
              <div>
                <h5 className="font-medium text-sm text-textSecondary mb-2">Reading Passage</h5>
                <div className="bg-gray-50 rounded-lg p-3 max-h-32 overflow-y-auto">
                  <p className="text-sm text-textPrimary">
                    {question.passage.length > 200 && !isExpanded
                      ? `${question.passage.substring(0, 200)}...`
                      : question.passage
                    }
                  </p>
                </div>
              </div>
            )}
            
            <div>
              <h5 className="font-medium mb-2">{question.questionText}</h5>
              
              {question.options && question.options.length > 0 && (
                <div className="space-y-2 mb-3">
                  {question.options.map((option, index) => (
                    <div key={index} className="text-sm text-textSecondary">
                      {option}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {isExpanded && (
              <div className="border-t pt-4 space-y-3">
                <div>
                  <h6 className="font-medium text-sm text-green-700 mb-1">Correct Answer</h6>
                  <p className="text-sm bg-green-50 p-2 rounded">{question.correctAnswer}</p>
                </div>
                
                <div>
                  <h6 className="font-medium text-sm text-blue-700 mb-1">Explanation</h6>
                  <p className="text-sm bg-blue-50 p-2 rounded">{question.explanation}</p>
                </div>
              </div>
            )}

            <div className="flex justify-between items-center pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => toggleQuestion(question.id)}
              >
                {isExpanded ? "Hide Details" : "View Answer & Explanation"}
              </Button>
              
              <Button
                size="sm"
                className="bg-primary hover:bg-blue-700"
                onClick={() => window.location.href = `/practice?exam=${question.examType}&section=${question.section}`}
              >
                <Target size={14} className="mr-1" />
                Practice This
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-blue-50 to-purple-50">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 mobile-bottom-safe">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-textPrimary mb-2">Question Bank</h1>
          <p className="text-textSecondary">Browse and generate practice questions for your exam preparation</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Question Generator */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Plus size={20} />
                  <span>Generate New Questions</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Exam Type</Label>
                  <Select value={selectedExam} onValueChange={setSelectedExam}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {examTypes.map(exam => (
                        <SelectItem key={exam.id} value={exam.name}>
                          {exam.displayName || exam.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Section</Label>
                  <Select value={selectedSection} onValueChange={setSelectedSection}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {sections.map(section => (
                        <SelectItem key={section} value={section}>
                          {section}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Difficulty</Label>
                  <Select value={selectedDifficulty} onValueChange={setSelectedDifficulty}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {difficulties.map(difficulty => (
                        <SelectItem key={difficulty} value={difficulty}>
                          {difficulty}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Topic (Optional)</Label>
                  <Select value={selectedTopic} onValueChange={setSelectedTopic}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select topic..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Any Topic</SelectItem>
                      {(commonTopics[selectedSection as keyof typeof commonTopics] || []).map(topic => (
                        <SelectItem key={topic} value={topic}>
                          {topic}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Number of Questions</Label>
                  <Select value={questionCount.toString()} onValueChange={(value) => setQuestionCount(parseInt(value))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[1, 2, 3, 5, 10].map(count => (
                        <SelectItem key={count} value={count.toString()}>
                          {count} Questions
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Button
                  onClick={handleGenerateQuestions}
                  disabled={generateQuestionsMutation.isPending}
                  className="w-full bg-primary hover:bg-blue-700"
                >
                  {generateQuestionsMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Plus size={16} className="mr-2" />
                      Generate Questions
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Questions Display */}
          <div className="lg:col-span-2">
            {/* Generated Questions */}
            {generatedQuestions.length > 0 && (
              <div className="mb-8">
                <h3 className="text-xl font-semibold mb-4 text-primary">
                  Newly Generated Questions
                </h3>
                {generatedQuestions.map(question => renderQuestionCard(question, true))}
              </div>
            )}

            {/* Existing Questions */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold">
                  Existing Questions
                </h3>
                <div className="flex items-center space-x-2 text-sm text-textSecondary">
                  <Search size={16} />
                  <span>{selectedExam} • {selectedSection} • {selectedDifficulty}</span>
                </div>
              </div>

              {loadingExisting ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <Card key={i} className="animate-pulse">
                      <CardContent className="p-6">
                        <div className="space-y-3">
                          <div className="flex space-x-2">
                            <div className="w-16 h-6 bg-gray-200 rounded"></div>
                            <div className="w-20 h-6 bg-gray-200 rounded"></div>
                            <div className="w-16 h-6 bg-gray-200 rounded"></div>
                          </div>
                          <div className="w-full h-4 bg-gray-200 rounded"></div>
                          <div className="w-3/4 h-4 bg-gray-200 rounded"></div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : existingQuestions.length === 0 ? (
                <Card>
                  <CardContent className="p-8 text-center">
                    <BookOpen size={48} className="mx-auto mb-4 opacity-50 text-textSecondary" />
                    <p className="text-lg font-medium mb-2">No questions found</p>
                    <p className="text-textSecondary mb-4">
                      Try generating some questions using the form on the left, or change your filter criteria.
                    </p>
                    <Button onClick={handleGenerateQuestions} className="bg-primary hover:bg-blue-700">
                      Generate Questions
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                existingQuestions.map(question => renderQuestionCard(question))
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}