import { GoogleGenAI, Type } from "@google/genai";
import { Job, UserProfile } from '../types';

const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.error("API_KEY is missing from environment variables");
  }
  return new GoogleGenAI({ apiKey: apiKey || '' });
};

// Analyze raw resume text to extract skills and improve suggestions
export const analyzeProfile = async (resumeText: string, perfNotes: string): Promise<{ skills: string[], seniority: string, suggestions: string }> => {
  try {
    const ai = getAiClient();
    const prompt = `
      Analyze this resume text and performance notes. 
      Return a JSON object with:
      - skills (array of strings)
      - seniority (string, e.g., Junior, Senior, Staff)
      - suggestions (string, a brief paragraph on how to improve for better roles)
      
      Resume: ${resumeText.substring(0, 5000)}
      Performance Notes: ${perfNotes.substring(0, 1000)}
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            skills: { type: Type.ARRAY, items: { type: Type.STRING } },
            seniority: { type: Type.STRING },
            suggestions: { type: Type.STRING }
          }
        }
      }
    });

    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Error analyzing profile:", error);
    return { skills: [], seniority: 'Unknown', suggestions: 'Could not analyze profile.' };
  }
};

// Find matching roles using Google Search Grounding
export const findMatchingRoles = async (profile: UserProfile): Promise<Job[]> => {
  try {
    const ai = getAiClient();
    
    // Determine the primary search terms
    const rolesToSearch = profile.targetRoles && profile.targetRoles.trim() !== '' 
        ? profile.targetRoles 
        : profile.currentRole;

    const prompt = `
      Find active job openings in India for the following specific roles: ${rolesToSearch}.
      The candidate has experience in: ${profile.skills.slice(0, 5).join(', ')}.
      
      The user is targeting a package of approx ${profile.targetPackage}.
      Note: Do NOT filter strictly by salary visibility, as most jobs in India do not list it.
      Instead, prioritize roles at companies and seniority levels that typically pay this range.
      
      Return a list of at least 5 real, active job listings found via search.
      For each job, estimate a match score (0-100) based on the user's profile and the explicit target roles.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash', // Using flash with tools is cost effective
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        // responseMimeType: "application/json" // Cannot use JSON schema with Google Search tool easily in all regions, parsing text manually is safer or asking for specific format
      }
    });

    // Since we used Search, we need to parse the natural language response or grounding chunks.
    // For this app, we will ask Gemini to structure the found data in a second pass or attempt to parse the text if it follows instructions well.
    // A better approach with Search is to let it return text, then use a second call to format it to JSON if needed, 
    // but let's try to extract from the text directly or use the grounding chunks.
    
    // Fallback: We will ask it to format as JSON in the text prompt strictly.
    
    const formattingPrompt = `
      Based on the following search results, create a JSON array of job objects.
      Each object must have: id (random string), title, company, location, salaryRange (if available), matchScore (number), url (from the source).
      
      Search Results: ${response.text}
      Grounding Metadata: ${JSON.stringify(response.candidates?.[0]?.groundingMetadata?.groundingChunks)}
    `;

    const formattedResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: formattingPrompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    id: { type: Type.STRING },
                    title: { type: Type.STRING },
                    company: { type: Type.STRING },
                    location: { type: Type.STRING },
                    salaryRange: { type: Type.STRING },
                    matchScore: { type: Type.NUMBER },
                    url: { type: Type.STRING }
                }
            }
        }
      }
    });

    const jobs = JSON.parse(formattedResponse.text || '[]');
    return jobs.map((j: any) => ({ ...j, source: 'Search' }));

  } catch (error) {
    console.error("Error finding jobs:", error);
    return [];
  }
};

// Tailor resume for a specific job
export const tailorResume = async (originalResume: string, jobDescription: string): Promise<string> => {
  try {
    const ai = getAiClient();
    const prompt = `
      Rewrite the following resume to better match the provided job description. 
      - Highlight skills mentioned in the JD.
      - Use keywords from the JD.
      - Keep the factual history true, but adjust the framing.
      - Output markdown format.
      
      Original Resume:
      ${originalResume}
      
      Job Description:
      ${jobDescription}
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt
    });

    return response.text || "Failed to generate resume.";
  } catch (error) {
    console.error("Error tailoring resume:", error);
    return originalResume;
  }
};

// Generate Cover Letter
export const generateCoverLetter = async (resume: string, job: Job): Promise<string> => {
  try {
    const ai = getAiClient();
    const prompt = `
      Write a professional cover letter for the role of ${job.title} at ${job.company}.
      Use the candidate's background provided below.
      Keep it concise, enthusiastic, and professional.
      
      Candidate Background:
      ${resume}
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt
    });

    return response.text || "Failed to generate cover letter.";
  } catch (error) {
    return "Error generating cover letter.";
  }
};