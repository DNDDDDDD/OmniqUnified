import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/header";
import AiTutorModal from "@/components/ai-tutor-modal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Bot, 
  MessageSquare, 
  BookOpen, 
  HelpCircle, 
  Lightbulb,
  Clock,
  Plus
} from "lucide-react";

export default function AiTutor() {
  const [modalOpen, setModalOpen] = useState(false);

  // Get user data
  const { data: user } = useQuery({
    queryKey: ["/api/user"],
  });

  // Get chat sessions
  const { data: sessions = [] } = useQuery({
    queryKey: [`/api/tutor/sessions/${user?.id}`],
    enabled: !!user?.id
  });

  const quickPrompts = [
    {
      title: "Grammar Help",
      prompt: "Can you explain the difference between present perfect and past simple?",
      icon: BookOpen,
      category: "Grammar"
    },
    {
      title: "Essay Structure",
      prompt: "How should I structure an IELTS Task 2 essay?",
      icon: HelpCircle,
      category: "Writing"
    },
    {
      title: "Vocabulary Tips",
      prompt: "What are some advanced vocabulary words for academic writing?",
      icon: Lightbulb,
      category: "Vocabulary"
    },
    {
      title: "Speaking Practice",
      prompt: "Give me some common IELTS Speaking Part 2 topics to practice.",
      icon: MessageSquare,
      category: "Speaking"
    },
    {
      title: "Reading Strategies",
      prompt: "What are the best strategies for IELTS reading comprehension?",
      icon: BookOpen,
      category: "Reading"
    },
    {
      title: "Time Management",
      prompt: "How can I manage my time better during the actual exam?",
      icon: Clock,
      category: "Strategy"
    }
  ];

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getLastMessage = (messages: any[]) => {
    if (!messages || messages.length === 0) return "No messages yet";
    const lastMessage = messages[messages.length - 1];
    return lastMessage.content.length > 60 
      ? lastMessage.content.substring(0, 60) + "..."
      : lastMessage.content;
  };

  return (
    <div className="min-h-screen bg-background-gray">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 mobile-bottom-safe">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-accent rounded-lg flex items-center justify-center">
              <Bot className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-textPrimary">AI Tutor</h1>
              <p className="text-textSecondary">Get personalized help with your exam preparation</p>
            </div>
          </div>
          
          <Button 
            onClick={() => setModalOpen(true)}
            className="bg-accent hover:bg-orange-600 text-white"
          >
            <Plus size={16} className="mr-2" />
            Start New Chat
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Quick Prompts */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Lightbulb size={20} />
                  <span>Quick Help Topics</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {quickPrompts.map((prompt, index) => (
                    <div
                      key={index}
                      onClick={() => setModalOpen(true)}
                      className="p-4 border border-gray-200 rounded-lg hover:border-accent hover:bg-orange-50 cursor-pointer transition-all"
                    >
                      <div className="flex items-start space-x-3">
                        <div className="w-10 h-10 bg-accent bg-opacity-10 rounded-lg flex items-center justify-center flex-shrink-0">
                          <prompt.icon className="text-accent" size={16} />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <h4 className="font-semibold text-textPrimary">{prompt.title}</h4>
                            <Badge variant="secondary" className="text-xs">
                              {prompt.category}
                            </Badge>
                          </div>
                          <p className="text-sm text-textSecondary">{prompt.prompt}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Chats */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <MessageSquare size={20} />
                  <span>Recent Chats</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {sessions.length === 0 ? (
                  <div className="text-center py-8 text-textSecondary">
                    <Bot size={48} className="mx-auto mb-4 opacity-50" />
                    <p className="font-medium mb-2">No chat history yet</p>
                    <p className="text-sm">Start a conversation to get personalized help!</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {sessions.slice(0, 5).map((session) => (
                      <div
                        key={session.id}
                        onClick={() => setModalOpen(true)}
                        className="p-3 border border-gray-200 rounded-lg hover:border-accent hover:bg-orange-50 cursor-pointer transition-all"
                      >
                        <div className="flex items-start space-x-3">
                          <div className="w-8 h-8 bg-accent bg-opacity-10 rounded-full flex items-center justify-center flex-shrink-0">
                            <Bot className="text-accent" size={14} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-textPrimary font-medium mb-1">
                              Chat Session
                            </p>
                            <p className="text-xs text-textSecondary truncate">
                              {getLastMessage(session.messages)}
                            </p>
                            <p className="text-xs text-textSecondary mt-1">
                              {session.updatedAt && formatDate(session.updatedAt)}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Features Section */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>What can the AI Tutor help you with?</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="w-16 h-16 bg-primary bg-opacity-10 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <BookOpen className="text-primary" size={24} />
                </div>
                <h4 className="font-semibold mb-2">Grammar & Vocabulary</h4>
                <p className="text-sm text-textSecondary">
                  Get explanations of grammar rules, vocabulary usage, and common mistakes.
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-secondary bg-opacity-10 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <MessageSquare className="text-secondary" size={24} />
                </div>
                <h4 className="font-semibold mb-2">Writing Feedback</h4>
                <p className="text-sm text-textSecondary">
                  Improve your essays with structure tips, vocabulary suggestions, and style advice.
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-accent bg-opacity-10 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <HelpCircle className="text-accent" size={24} />
                </div>
                <h4 className="font-semibold mb-2">Exam Strategies</h4>
                <p className="text-sm text-textSecondary">
                  Learn time management, question types, and test-taking strategies.
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <Clock className="text-purple-600" size={24} />
                </div>
                <h4 className="font-semibold mb-2">24/7 Support</h4>
                <p className="text-sm text-textSecondary">
                  Get instant answers anytime you need help with your preparation.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>

      {/* AI Tutor Modal */}
      {user && (
        <AiTutorModal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          userId={user.id}
        />
      )}
    </div>
  );
}
