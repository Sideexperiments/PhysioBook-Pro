import { GoogleGenAI } from "@google/genai";
import { Appointment, Staff } from "../types";

// Initialize Gemini
// Note: In a real app, strict error handling for missing keys is needed.
// Here we assume process.env.API_KEY is available as per instructions.
const apiKey = process.env.API_KEY || '';
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({ apiKey });
}

export const generateDailyBriefing = async (
  dateStr: string,
  appointments: Appointment[],
  staffMembers: Staff[]
): Promise<string> => {
  if (!ai) return "AI Service Unavailable: API Key missing.";

  const relevantAppts = appointments.filter(a => a.startDateTime.startsWith(dateStr));
  
  const promptData = {
    date: dateStr,
    staff: staffMembers.map(s => s.name),
    stats: {
      total: relevantAppts.length,
      cancelled: relevantAppts.filter(a => a.status === 'cancelled').length,
      completed: relevantAppts.filter(a => a.status === 'completed').length,
    },
    schedule: relevantAppts.map(a => ({
      time: new Date(a.startDateTime).toLocaleTimeString(),
      patient: a.patientName, // Anonymize in real production
      staffId: a.staffId,
      status: a.status
    }))
  };

  const prompt = `
    You are an intelligent clinic manager assistant.
    Analyze the following schedule data for ${dateStr} and provide a concise, professional briefing for the reception team.
    
    Data: ${JSON.stringify(promptData, null, 2)}
    
    Your briefing should include:
    1. A quick summary of the day's load.
    2. Any gaps or staff members with light schedules.
    3. Potential "busy hours" alerts.
    4. A friendly opening and closing remark.
    
    Keep it under 150 words. Format as plain text or Markdown.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "No analysis generated.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Unable to generate briefing at this time. Please check network or API limits.";
  }
};