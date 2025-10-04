import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface CurriculumSuggestion {
  programName: string;
  ageGroup: string;
  curriculum: {
    week: number;
    focus: string;
    techniques: string[];
    drills: string[];
    objectives: string[];
  }[];
  assessmentCriteria: string[];
}

export interface RevenueSuggestion {
  strategy: string;
  description: string;
  estimatedImpact: string;
  implementation: string[];
  timeframe: string;
  difficulty: string;
}

export async function generateCurriculumSuggestions(
  programName: string,
  ageGroup: string,
  skillLevel: string,
  weeks: number = 4
): Promise<CurriculumSuggestion> {
  const response = await openai.chat.completions.create({
    model: "gpt-5",
    messages: [
      {
        role: "system",
        content: `You are an expert martial arts instructor and curriculum designer. Create detailed, age-appropriate training curricula for martial arts programs. Respond with JSON in this format: { "programName": string, "ageGroup": string, "curriculum": [{ "week": number, "focus": string, "techniques": string[], "drills": string[], "objectives": string[] }], "assessmentCriteria": string[] }`,
      },
      {
        role: "user",
        content: `Create a ${weeks}-week curriculum for ${programName} targeting ${ageGroup} at ${skillLevel} skill level. Include specific techniques, drills, and learning objectives for each week.`,
      },
    ],
    response_format: { type: "json_object" },
  });

  return JSON.parse(response.choices[0].message.content || "{}");
}

export async function generateRevenueSuggestions(
  schoolData: {
    studentCount: number;
    programs: string[];
    avgMonthlyRevenue?: number;
    location?: string;
  }
): Promise<RevenueSuggestion[]> {
  const response = await openai.chat.completions.create({
    model: "gpt-5",
    messages: [
      {
        role: "system",
        content: `You are a martial arts business consultant specializing in revenue optimization. Provide practical, actionable revenue-generating strategies for martial arts schools. Respond with JSON in this format: { "suggestions": [{ "strategy": string, "description": string, "estimatedImpact": string, "implementation": string[], "timeframe": string, "difficulty": string }] }`,
      },
      {
        role: "user",
        content: `Suggest revenue-generating strategies for a martial arts school with ${schoolData.studentCount} students, offering ${schoolData.programs.join(", ")}. ${schoolData.avgMonthlyRevenue ? `Current monthly revenue: $${schoolData.avgMonthlyRevenue}.` : ""} ${schoolData.location ? `Location: ${schoolData.location}.` : ""} Provide 5-7 specific, actionable strategies.`,
      },
    ],
    response_format: { type: "json_object" },
  });

  const result = JSON.parse(response.choices[0].message.content || "{}");
  return result.suggestions || [];
}

export async function generatePersonalizedAdvice(
  query: string,
  context: {
    schoolName?: string;
    studentCount?: number;
    programs?: string[];
  }
): Promise<string> {
  const response = await openai.chat.completions.create({
    model: "gpt-5",
    messages: [
      {
        role: "system",
        content: `You are an expert martial arts business advisor and curriculum specialist. Provide helpful, actionable advice for martial arts school owners and instructors. Be specific, practical, and considerate of the unique challenges of running a martial arts school.`,
      },
      {
        role: "user",
        content: `Context: ${context.schoolName || "Martial arts school"} with ${context.studentCount || "several"} students offering ${context.programs?.join(", ") || "various programs"}.\n\nQuestion: ${query}`,
      },
    ],
  });

  return response.choices[0].message.content || "I apologize, but I couldn't generate a response. Please try again.";
}

export async function processUploadedCurriculum(
  curriculumText: string
): Promise<{ organizedContent: string; improvements: string }> {
  const response = await openai.chat.completions.create({
    model: "gpt-5",
    messages: [
      {
        role: "system",
        content: `You are an expert martial arts curriculum designer. Your task is to take raw curriculum text and:
1. Clean up formatting and structure
2. Organize content logically by skill level, technique categories, or progression
3. Ensure consistency in terminology and presentation
4. Add proper headings and sections where appropriate
5. Identify any gaps or areas for improvement

Provide your response in JSON format: { "organizedContent": string, "improvements": string }
- organizedContent: The cleaned and organized curriculum with proper formatting
- improvements: Specific suggestions for enhancing the curriculum`,
      },
      {
        role: "user",
        content: `Please clean up and organize this curriculum text:\n\n${curriculumText}`,
      },
    ],
    response_format: { type: "json_object" },
  });

  return JSON.parse(response.choices[0].message.content || '{"organizedContent": "", "improvements": ""}');
}
