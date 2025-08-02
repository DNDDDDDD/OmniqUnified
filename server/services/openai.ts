import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || ""
});

export interface QuestionGenerationRequest {
  examType: string;
  section: string;
  difficulty: string;
  topic?: string;
  count?: number;
}

export interface GeneratedQuestion {
  questionText: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
  passage?: string;
  timeLimit: number;
}

export async function generateQuestions(request: QuestionGenerationRequest): Promise<GeneratedQuestion[]> {
  const { examType, section, difficulty, topic, count = 1 } = request;
  
  let prompt = `Generate ${count} ${difficulty.toLowerCase()} level ${section.toLowerCase()} question(s) for the ${examType} exam.`;
  
  if (topic) {
    prompt += ` Focus on the topic: ${topic}.`;
  }

  prompt += `
  
  For Reading questions: Include a passage (150-300 words) and comprehension questions.
  For Listening questions: Create a scenario description and questions (mention this is audio-based).
  For Writing questions: Provide essay prompts or task descriptions.
  For Speaking questions: Create discussion topics or situational prompts.
  
  Return the response as JSON with this exact structure:
  {
    "questions": [
      {
        "questionText": "The main question or prompt",
        "options": ["A) Option 1", "B) Option 2", "C) Option 3", "D) Option 4"] (for multiple choice only),
        "correctAnswer": "The correct answer",
        "explanation": "Detailed explanation of why this is correct",
        "passage": "Reading passage text (if applicable)",
        "timeLimit": 60
      }
    ]
  }
  
  Make questions authentic to real ${examType} exam format and difficulty level.`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are an expert exam question generator specializing in ${examType} and standardized tests including NMT, SAT, Matura, and Canadian provincial exams. Create authentic, well-structured questions that match real exam formats.`
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.7
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return result.questions || [];
  } catch (error) {
    console.error("Failed to generate questions:", error);
    throw new Error("Failed to generate questions with AI");
  }
}

export async function explainAnswer(question: string, userAnswer: string, correctAnswer: string, options?: string[]): Promise<string> {
  let prompt = `A student answered a question incorrectly. Please provide a clear, helpful explanation.

Question: ${question}
`;

  if (options) {
    prompt += `Options: ${options.join(", ")}
`;
  }

  prompt += `Student's answer: ${userAnswer}
Correct answer: ${correctAnswer}

Explain why the correct answer is right and why the student's answer is wrong. Be encouraging and educational.`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a patient, encouraging English tutor who explains answers clearly and helps students learn from their mistakes."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.3
    });

    return response.choices[0].message.content || "Unable to generate explanation.";
  } catch (error) {
    console.error("Failed to generate explanation:", error);
    throw new Error("Failed to generate explanation with AI");
  }
}

export async function chatWithTutor(messages: Array<{role: string, content: string}>): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert exam tutor specializing in NMT, SAT, Matura, and Canadian provincial exams. You help students with subject-specific content, exam strategies, and practice questions. Be encouraging, clear, and provide specific examples. Keep responses concise but helpful."
        },
        ...messages.map(msg => ({
          role: msg.role as "user" | "assistant",
          content: msg.content
        }))
      ],
      temperature: 0.7,
      max_tokens: 500
    });

    return response.choices[0].message.content || "I'm sorry, I couldn't generate a response right now.";
  } catch (error) {
    console.error("Failed to chat with tutor:", error);
    throw new Error("Failed to get tutor response");
  }
}

export async function analyzeWeaknesses(attempts: Array<{questionId: number, isCorrect: boolean, topic?: string}>): Promise<{weakTopics: string[], recommendations: string[]}> {
  const incorrectAttempts = attempts.filter(a => !a.isCorrect);
  const topics = incorrectAttempts.map(a => a.topic).filter(Boolean);
  
  if (topics.length === 0) {
    return { weakTopics: [], recommendations: [] };
  }

  const prompt = `Analyze these topics where a student made mistakes: ${topics.join(", ")}
  
  Identify the main weakness patterns and provide 5-7 detailed, actionable study recommendations with specific skills to improve.
  Each recommendation should include:
  - Specific skill area to focus on
  - Concrete practice methods
  - Measurable improvement targets
  - Study timeline suggestions
  
  Return as JSON:
  {
    "weakTopics": ["topic1", "topic2"],
    "recommendations": [
      {
        "skill": "specific skill name",
        "description": "detailed explanation of what to practice",
        "methods": ["method1", "method2", "method3"],
        "target": "measurable goal",
        "timeline": "suggested timeframe"
      }
    ]
  }`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an English exam analysis expert. Identify learning patterns and provide actionable study recommendations."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.3
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return {
      weakTopics: result.weakTopics || [],
      recommendations: result.recommendations || [
        {
          skill: "Problem-solving strategies",
          description: "Develop systematic approaches to breaking down complex problems",
          methods: ["Practice with sample questions", "Study solution patterns", "Time management exercises"],
          target: "Improve accuracy by 15% in 2 weeks",
          timeline: "Practice 30 minutes daily"
        }
      ]
    };
  } catch (error) {
    console.error("Failed to analyze weaknesses:", error);
    return { 
      weakTopics: [], 
      recommendations: [
        {
          skill: "General study skills",
          description: "Build consistent study habits and effective learning strategies",
          methods: ["Create daily study schedule", "Use active recall techniques", "Practice regularly"],
          target: "Establish 90% study consistency over 2 weeks",
          timeline: "Start with 20 minutes daily, increase gradually"
        }
      ]
    };
  }
}

export async function generateCanadianStudyPlan(
  userProgress: any[], 
  examType: string, 
  province: string = 'Canada'
): Promise<any[]> {
  try {
    const weakAreas = userProgress.filter(p => p.accuracy < 75);
    
    if (weakAreas.length === 0) {
      return [{
        skill: "Maintain Excellence",
        description: "Continue practicing to maintain your strong performance across all areas",
        methods: ["Review challenging questions weekly", "Take timed practice tests", "Focus on speed and accuracy"],
        target: "Maintain 80%+ accuracy across all subjects",
        timeline: "Practice 15-20 minutes daily"
      }];
    }

    const prompt = `Create a personalized study plan for a ${province} student preparing for ${examType} provincial exam.

Current performance:
${weakAreas.map(area => `- ${area.subject}: ${area.accuracy}% accuracy (needs improvement)`).join('\n')}

Provide 3-5 specific study recommendations tailored to Canadian curriculum standards. Each should include:
1. Subject-specific skill focus
2. Daily practice activities (15-30 minutes)
3. Canadian educational resources and methods
4. Realistic improvement timeline
5. Measurable targets

Use Canadian spelling (favour, analyse, centre) and reference provincial curriculum expectations.

Return as JSON array:
[
  {
    "skill": "Subject/skill area",
    "description": "What to focus on and why it matters for provincial success", 
    "methods": ["Specific daily activity 1", "Canadian resource 2", "Practice technique 3"],
    "target": "Measurable goal (e.g., reach 80% accuracy)",
    "timeline": "Realistic timeframe (e.g., 2-3 weeks)"
  }
]`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are a Canadian education specialist focusing on ${province} provincial curriculum standards. Provide practical study advice aligned with Canadian educational expectations and spelling conventions.`
        },
        {
          role: "user", 
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.6
    });

    const result = JSON.parse(response.choices[0].message.content || "[]");
    return result.recommendations || result || [];
  } catch (error) {
    console.error("Error generating Canadian study plan:", error);
    return [{
      skill: "General Study Skills",
      description: "Build strong foundation across all subject areas",
      methods: ["Practice 20 minutes daily", "Review provincial curriculum expectations", "Focus on weak topics first"],
      target: "Improve overall accuracy by 15%",
      timeline: "4 weeks with consistent practice"
    }];
  }
}
