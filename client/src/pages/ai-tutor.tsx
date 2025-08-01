import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import Header from "@/components/header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  Bot, 
  User,
  Send, 
  Paperclip, 
  Mic, 
  MoreHorizontal,
  Phone,
  Video
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { ChatMessage } from "@/lib/types";
import { t } from "@/lib/translations";

export default function AiTutor() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  
  // Check for session data from NMT results
  const sessionData = sessionStorage.getItem('selectedSession');
  const selectedSession = sessionData ? JSON.parse(sessionData) : null;

  // Get user data (optional - works without auth)
  const { data: user } = useQuery({
    queryKey: ["/api/auth/user"],
    retry: false,
  });

  // Initialize with session data if available
  useEffect(() => {
    // Check URL params for test results
    const urlParams = new URLSearchParams(window.location.search);
    const examType = urlParams.get('examType');
    const score = urlParams.get('score');
    const level = urlParams.get('level');
    const sections = urlParams.get('sections');
    const province = urlParams.get('province');
    const subjects = urlParams.get('subjects');
    const weakAreas = urlParams.get('weakAreas');
    
    if (examType === 'SAT' && score && sections) {
      try {
        const sectionScores = JSON.parse(decodeURIComponent(sections));
        const scaledScore = parseInt(score);
        
        const mathScore = Math.round(200 + (((sectionScores["Math (Calculator)"]?.correct || 0) + (sectionScores["Math (No Calculator)"]?.correct || 0)) / ((sectionScores["Math (Calculator)"]?.total || 0) + (sectionScores["Math (No Calculator)"]?.total || 0))) * 600);
        const readingScore = Math.round(200 + (sectionScores["Evidence-Based Reading & Writing"]?.correct / sectionScores["Evidence-Based Reading & Writing"]?.total || 0) * 600);
        
        let analysisText = `🇺🇸 **SAT Practice Test Analysis**\n\n`;
        analysisText += `**Overall Score:** ${scaledScore}/1600\n`;
        analysisText += `**Reading & Writing:** ${readingScore}/800\n`;
        analysisText += `**Mathematics:** ${mathScore}/800\n\n`;
        
        if (scaledScore >= 1400) {
          analysisText += `🎉 **Excellent Performance!** You're in the top tier of SAT scores.\n\n`;
        } else if (scaledScore >= 1200) {
          analysisText += `✅ **Good Performance!** You're above average and on track for competitive colleges.\n\n`;
        } else if (scaledScore >= 1000) {
          analysisText += `📈 **Average Performance.** There's room for improvement to reach your target schools.\n\n`;
        } else {
          analysisText += `📚 **Needs Improvement.** Focus on foundational skills to boost your score significantly.\n\n`;
        }
        
        if (mathScore < readingScore - 50) {
          analysisText += `**Focus Area: Mathematics**\n• Review algebra and geometry fundamentals\n• Practice multi-step problem solving\n• Work on calculator and no-calculator sections\n\n`;
        } else if (readingScore < mathScore - 50) {
          analysisText += `**Focus Area: Reading & Writing**\n• Improve reading comprehension strategies\n• Practice grammar and usage rules\n• Work on evidence-based questions\n\n`;
        }
        
        analysisText += `**🎯 Personalized Study Plan:**\n• Daily practice with College Board questions\n• Focus on your weaker section\n• Take full-length practice tests weekly\n• Review mistakes thoroughly\n\nWhat specific area would you like to work on first?`;
        
        setMessages([{
          role: "assistant",
          content: analysisText,
          timestamp: new Date().toISOString()
        }]);
        return;
      } catch (error) {
        console.error('Failed to parse SAT data:', error);
      }
    } else if (examType === 'CANADA' && province && score && subjects) {
      try {
        const subjectScores = JSON.parse(decodeURIComponent(subjects));
        const weakAreasData = weakAreas ? JSON.parse(decodeURIComponent(weakAreas)) : [];
        const scorePercent = parseInt(score);
        
        let analysisText = `🇨🇦 **${province} Provincial Exam Results**\n\n`;
        analysisText += `**Overall Score:** ${scorePercent}% `;
        
        // Canadian grading scale
        if (scorePercent >= 90) {
          analysisText += `(A+ - Excellent)\n\n🎉 **Outstanding Performance!** You exceed provincial standards.`;
        } else if (scorePercent >= 85) {
          analysisText += `(A - Excellent)\n\n✅ **Strong Performance!** You meet the highest provincial standards.`;
        } else if (scorePercent >= 80) {
          analysisText += `(A- - Proficient)\n\n👍 **Good Performance!** You fully meet provincial standards.`;
        } else if (scorePercent >= 75) {
          analysisText += `(B+ - Proficient)\n\n📈 **Satisfactory Performance.** You meet most standards with room for growth.`;
        } else if (scorePercent >= 70) {
          analysisText += `(B - Proficient)\n\n📚 **Adequate Performance.** You meet basic standards - keep building skills.`;
        } else {
          analysisText += `(Below B - Needs Improvement)\n\n🔄 **Focus on Growth.** Let's work together to strengthen your foundation.`;
        }
        
        analysisText += `\n\n**Subject Breakdown:**\n`;
        Object.entries(subjectScores).forEach(([subject, stats]: [string, any]) => {
          const subjectPercent = Math.round((stats.correct / stats.total) * 100);
          analysisText += `• ${subject}: ${stats.correct}/${stats.total} (${subjectPercent}%)\n`;
        });
        
        if (weakAreasData.length > 0) {
          analysisText += `\n**🎯 Priority Areas for ${province}:**\n`;
          weakAreasData.slice(0, 3).forEach((area: any) => {
            analysisText += `• ${area.topic} - currently ${area.accuracy}% (aim for 75%+)\n`;
          });
        }
        
        // Province-specific advice
        if (province === 'Alberta') {
          analysisText += `\n**📚 Alberta Study Tips:**\n• Review Alberta Learning curriculum standards\n• Practice with past Diploma Exam questions\n• Focus on show-your-work for math problems\n• Use Canadian examples in essays`;
        } else if (province === 'Ontario') {
          analysisText += `\n**📚 Ontario Study Tips:**\n• Practice OSSLT reading strategies\n• Focus on clear, concise writing\n• Use Ontario curriculum expectations\n• Practice with EQAO materials`;
        } else if (province === 'British Columbia') {
          analysisText += `\n**📚 BC Study Tips:**\n• Focus on critical thinking skills\n• Practice with BC Assessment scenarios\n• Work on written communication\n• Use BC curriculum competencies`;
        }
        
        analysisText += `\n\nI'm here to help you improve! What specific topic would you like to work on first?`;
        
        setMessages([{
          role: "assistant",
          content: analysisText,
          timestamp: new Date().toISOString()
        }]);
        return;
      } catch (error) {
        console.error('Failed to parse Canada data:', error);
      }
    } else if (examType === 'Matura' && score && sections) {
      // Matura-specific analysis
      try {
        const sectionScores = JSON.parse(decodeURIComponent(sections));
        const percentage = parseInt(score);
        
        const getGrade = (perc: number) => {
          if (perc >= 90) return "5 (Celujący)";
          if (perc >= 75) return "4 (Dobry)";
          if (perc >= 50) return "3 (Dostateczny)";
          if (perc >= 30) return "2 (Dopuszczający)";
          return "1 (Niedostateczny)";
        };
        
        let analysisText = `🇵🇱 **Analiza Egzaminu Maturalnego**\n\n`;
        analysisText += `**Wynik:** ${percentage}% - Ocena: ${getGrade(percentage)}\n`;
        analysisText += `**Poziom:** ${level || 'Basic'}\n`;
        analysisText += `**Status:** ${percentage >= 30 ? 'ZDANY ✅' : 'NIEZDANY ❌'}\n\n`;
        
        // Subject breakdown
        analysisText += `**Wyniki przedmiotowe:**\n`;
        Object.entries(sectionScores).forEach(([subject, data]: [string, any]) => {
          const subjectPerc = Math.round((data.correct / data.total) * 100);
          analysisText += `• ${subject}: ${subjectPerc}% (${data.correct}/${data.total})\n`;
        });
        
        // Performance analysis
        if (percentage >= 75) {
          analysisText += `\n🎉 **Bardzo dobry wynik!** Jesteś gotowy na studia.\n\n`;
        } else if (percentage >= 50) {
          analysisText += `\n✅ **Dobry wynik!** Solidne podstawy, ale można poprawić.\n\n`;
        } else if (percentage >= 30) {
          analysisText += `\n📈 **Egzamin zdany.** Skoncentruj się na poprawie słabszych obszarów.\n\n`;
        } else {
          analysisText += `\n📚 **Potrzebna poprawa.** Skup się na podstawach we wszystkich przedmiotach.\n\n`;
        }
        
        // Study recommendations
        const weakSubjects = Object.entries(sectionScores)
          .filter(([_, data]: [string, any]) => (data.correct / data.total) < 0.6)
          .map(([subject, _]) => subject);
          
        if (weakSubjects.length > 0) {
          analysisText += `**Obszary do poprawy:**\n`;
          weakSubjects.forEach(subject => {
            if (subject === 'Polish Language') {
              analysisText += `• **Polski:** Ćwicz interpretację tekstów, pisanie rozprawek i znajomość ortografii\n`;
            } else if (subject === 'Mathematics') {
              analysisText += `• **Matematyka:** Powtórz algebrę, geometrię i funkcje. Rozwiązuj więcej zadań\n`;
            } else if (subject === 'English Language') {
              analysisText += `• **Angielski:** Ćwicz słownictwo, gramatykę i rozumienie ze słuchu\n`;
            }
          });
        }
        
        analysisText += `\n**🎯 Plan nauki:**\n• Codzienne powtórki słabszych przedmiotów\n• Rozwiązywanie arkuszy maturalnych\n• Skupienie na analizie błędów\n• Regularne sprawdziany postępów\n\nW jakim obszarze chcesz popracować jako pierwszy?`;
        
        setMessages([{
          role: "assistant",
          content: analysisText,
          timestamp: new Date().toISOString()
        }]);
        return;
      } catch (error) {
        console.error('Failed to parse Matura data:', error);
      }
    }
    
    if (selectedSession && messages.length === 0) {
      const weakTopics = Object.entries(selectedSession.topicBreakdown)
        .filter(([_, data]: [string, any]) => (data.correct / data.total) < 0.7)
        .map(([topic, _]) => topic.replace('_', ' '));
      
      const strongTopics = Object.entries(selectedSession.topicBreakdown)
        .filter(([_, data]: [string, any]) => (data.correct / data.total) >= 0.8)
        .map(([topic, _]) => topic.replace('_', ' '));

      const analysisMessage = `${t('aiTutor.analysisIntro')}

**${t('aiTutor.overallScore')}: ${selectedSession.scorePercentage}%**

**${t('aiTutor.subjectBreakdown')}:**
${Object.entries(selectedSession.subjectScores).map(([subject, score]) => 
  `• ${t(`subjects.${subject}`) || subject}: ${score}%`
).join('\n')}

**${t('aiTutor.areasNeedingImprovement')}:**
${weakTopics.length > 0 ? weakTopics.map(topic => `• ${t(`topics.${topic}`) || topic}`).join('\n') : `• ${t('aiTutor.noWeakAreas')}`}

**${t('aiTutor.strongAreas')}:**
${strongTopics.length > 0 ? strongTopics.map(topic => `• ${t(`topics.${topic}`) || topic}`).join('\n') : `• ${t('aiTutor.noStrongAreas')}`}

${t('aiTutor.helpOptions')}
${t('aiTutor.helpList').map(item => `- ${item}`).join('\n')}

${t('aiTutor.whatToWorkOn')}`;

      setMessages([{
        role: "assistant",
        content: analysisMessage,
        timestamp: new Date().toISOString()
      }]);
    } else if (!selectedSession && messages.length === 0) {
      setMessages([{
        role: "assistant",
        content: t('aiTutor.defaultMessage'),
        timestamp: new Date().toISOString()
      }]);
    }
  }, [selectedSession]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollContainer = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight;
      }
    }
  }, [messages]);

  const chatMutation = useMutation({
    mutationFn: async (userMessage: string) => {
      const response = await apiRequest("POST", "/api/tutor/chat", { 
        message: userMessage, 
        userId: user?.id || null 
      });
      return response.json();
    },
    onSuccess: (data) => {
      setMessages(prev => [...prev, 
        { role: "user", content: message, timestamp: new Date().toISOString() },
        { role: "assistant", content: data.response, timestamp: new Date().toISOString() }
      ]);
      setMessage("");
    },
    onError: (error: any) => {
      setMessages(prev => [...prev, 
        { role: "user", content: message, timestamp: new Date().toISOString() },
        { role: "assistant", content: "I apologize, but I'm currently experiencing some issues. This could be due to API quota limits or connectivity problems. Please try again in a moment, or contact support if the issue persists.", timestamp: new Date().toISOString() }
      ]);
      setMessage("");
    },
  });

  const handleSendMessage = () => {
    if (!message.trim()) return;
    chatMutation.mutate(message);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Get current exam context for quick messages
  const selectedTestData = localStorage.getItem('selectedTestData') 
    ? JSON.parse(localStorage.getItem('selectedTestData')!) 
    : null;
  
  const quickMessages = selectedTestData ? [
    `How can I improve my ${selectedTestData.subjects[0]} skills?`,
    `What study strategies work best for ${selectedTestData.name}?`,
    `How should I manage time during ${selectedTestData.name}?`,
    `What are the key topics in ${selectedTestData.subjects[1] || selectedTestData.subjects[0]}?`,
    `Can you give me practice tips for this exam?`,
    `How can I reduce exam anxiety?`
  ] : [
    "How can I improve my math problem-solving skills?",
    "What study strategies work best for standardized tests?", 
    "How should I manage time during exams?",
    "What are effective note-taking techniques?",
    "Can you give me practice tips for multiple choice questions?",
    "How can I reduce exam anxiety?"
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-blue-50 to-purple-50">
      <Header />
      
      <main className="max-w-4xl mx-auto px-4 py-6 mobile-bottom-safe">
        {/* Chat Container */}
        <div className="bg-white rounded-3xl shadow-2xl border border-emerald-100 overflow-hidden">
          {/* Chat Header */}
          <div className="bg-gradient-to-r from-emerald-600 via-blue-600 to-indigo-600 px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Avatar className="w-10 h-10 border-2 border-white/20">
                    <AvatarFallback className="bg-white/10 text-white">
                      <Bot className="w-5 h-5" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white"></div>
                </div>
                <div>
                  <h2 className="text-white font-semibold text-lg">Omniq AI Tutor</h2>
                  <p className="text-emerald-100 text-sm">Your personal exam coach • Online</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" className="text-white hover:bg-white/10 rounded-full p-2">
                  <Phone className="w-5 h-5" />
                </Button>
                <Button variant="ghost" size="sm" className="text-white hover:bg-white/10 rounded-full p-2">
                  <Video className="w-5 h-5" />
                </Button>
                <Button variant="ghost" size="sm" className="text-white hover:bg-white/10 rounded-full p-2">
                  <MoreHorizontal className="w-5 h-5" />
                </Button>
              </div>
            </div>
          </div>

          {/* Messages Area */}
          <div className="h-[500px] flex flex-col">
            <ScrollArea className="flex-1 px-6 py-4" ref={scrollAreaRef}>
              {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center py-12">
                  <div className="w-20 h-20 bg-gradient-to-br from-emerald-500 to-blue-600 rounded-full flex items-center justify-center mb-4 shadow-lg">
                    <Bot className="w-10 h-10 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Welcome to Omniq AI Tutor!</h3>
                  <p className="text-gray-600 mb-6 max-w-md">
                    I'm your personal exam preparation coach. Ask me anything about strategies, tips, and skills to master your exam.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-md">
                    {quickMessages.slice(0, 4).map((msg, index) => (
                      <Button
                        key={index}
                        variant="outline"
                        size="sm"
                        className="text-xs h-9 px-3 text-left justify-start hover:bg-blue-50 hover:border-blue-200 transition-colors"
                        onClick={() => setMessage(msg)}
                      >
                        {msg}
                      </Button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {messages.map((msg, index) => (
                    <div key={index} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      {msg.role === 'assistant' && (
                        <Avatar className="w-8 h-8 flex-shrink-0">
                          <AvatarFallback className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
                            <Bot className="w-4 h-4" />
                          </AvatarFallback>
                        </Avatar>
                      )}
                      <div className={`max-w-[75%] rounded-2xl px-4 py-3 shadow-sm ${
                        msg.role === 'user' 
                          ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-br-md' 
                          : 'bg-gray-100 text-gray-900 rounded-bl-md border border-gray-200'
                      }`}>
                        <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                        <span className={`text-xs mt-1 block ${
                          msg.role === 'user' ? 'text-blue-100' : 'text-gray-500'
                        }`}>
                          {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      {msg.role === 'user' && (
                        <Avatar className="w-8 h-8 flex-shrink-0">
                          <AvatarFallback className="bg-gray-600 text-white">
                            <User className="w-4 h-4" />
                          </AvatarFallback>
                        </Avatar>
                      )}
                    </div>
                  ))}
                  {chatMutation.isPending && (
                    <div className="flex gap-3">
                      <Avatar className="w-8 h-8">
                        <AvatarFallback className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
                          <Bot className="w-4 h-4" />
                        </AvatarFallback>
                      </Avatar>
                      <div className="bg-gray-100 rounded-2xl rounded-bl-md px-4 py-3 border border-gray-200">
                        <div className="flex items-center gap-1">
                          <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
                          <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                          <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </ScrollArea>

            {/* Message Input */}
            <div className="border-t border-indigo-100 p-4 bg-gradient-to-r from-indigo-50 to-purple-50">
              <div className="flex items-end gap-3">
                <div className="flex-1 relative">
                  <Input
                    placeholder="Type your message..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    disabled={chatMutation.isPending}
                    className="pr-20 py-3 rounded-3xl border-indigo-200 focus:border-indigo-500 focus:ring-indigo-500 bg-white shadow-sm"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-8 h-8 p-0 text-indigo-400 hover:text-indigo-600 hover:bg-indigo-100 rounded-full"
                    >
                      <Paperclip className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-8 h-8 p-0 text-indigo-400 hover:text-indigo-600 hover:bg-indigo-100 rounded-full"
                    >
                      <Mic className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <Button
                  onClick={handleSendMessage}
                  disabled={!message.trim() || chatMutation.isPending}
                  className="w-12 h-12 p-0 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:bg-gray-300 shadow-lg transform hover:scale-105 transition-all"
                >
                  <Send className="w-5 h-5" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        {messages.length > 0 && (
          <div className="mt-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Quick Questions</h3>
            <div className="flex flex-wrap gap-2">
              {quickMessages.map((msg, index) => (
                <Button
                  key={index}
                  variant="outline"
                  size="sm"
                  className="text-sm h-9 px-4 rounded-full hover:bg-blue-50 hover:border-blue-200 transition-colors"
                  onClick={() => setMessage(msg)}
                >
                  {msg}
                </Button>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
