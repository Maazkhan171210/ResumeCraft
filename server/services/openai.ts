import OpenAI from "openai";
import { type PersonalInfo, type ExperienceItem, type AIGenerationRequest } from "@shared/schema";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "your-api-key"
});

const SYSTEM_PROMPT = `You are ResumeCraft — an expert resume writer. Always produce concise, achievement-focused, ATS-friendly content.

Rules:
- Bullets must be results-focused, ≤ 140 chars, with metrics where possible
- If data missing, output placeholders like "<fill this>" and suggest improvements
- Always output valid JSON
- Focus on achievements and quantifiable results
- Use action verbs and industry-appropriate terminology
- Ensure content is relevant to the target role when specified`;

export async function generateResumeContent(request: AIGenerationRequest) {
  const { personalInfo, targetJob, experience, existingData } = request;
  
  const userPrompt = `
Candidate Profile:
- Name: ${personalInfo.firstName} ${personalInfo.lastName}
- Title: ${personalInfo.title}
- Target Job: ${targetJob || "General position in their field"}
- Existing Experience: ${experience ? JSON.stringify(experience) : "None provided"}
- Additional Context: ${existingData ? JSON.stringify(existingData) : "None"}

Please generate comprehensive resume content in this exact JSON format:
{
  "name": "${personalInfo.firstName} ${personalInfo.lastName}",
  "title": "optimized professional title",
  "contact": {
    "email": "${personalInfo.contact.email}",
    "phone": "${personalInfo.contact.phone}",
    "location": "${personalInfo.contact.location || '<fill this>'}",
    "linkedin": "${personalInfo.contact.linkedin || '<fill this>'}",
    "portfolio": "${personalInfo.contact.portfolio || '<fill this>'}"
  },
  "summary_options": [
    {"type": "professional", "text": "3-4 sentence professional summary"},
    {"type": "creative", "text": "3-4 sentence creative summary"}
  ],
  "skills": ["skill1", "skill2", "skill3"],
  "experience": [
    {
      "company": "Company Name",
      "title": "Job Title", 
      "start": "MM/YYYY",
      "end": "MM/YYYY or Present",
      "location": "City, State",
      "bullets": ["Achievement 1 with metrics", "Achievement 2 with impact", "Achievement 3 with results"]
    }
  ],
  "education": [
    {
      "institution": "School Name",
      "degree": "Degree Type",
      "field": "Field of Study",
      "start": "YYYY",
      "end": "YYYY",
      "location": "City, State"
    }
  ],
  "certifications": ["Certification 1", "Certification 2"],
  "projects": [
    {
      "name": "Project Name",
      "description": "Brief project description",
      "link": "project-url or <fill this>",
      "bullets": ["Key achievement 1", "Key achievement 2"]
    }
  ],
  "cover_openings": [
    {"type": "formal", "text": "Formal cover letter opening paragraph"},
    {"type": "conversational", "text": "Conversational cover letter opening"}
  ],
  "recommended_template": "classic-professional"
}`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userPrompt }
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
      max_tokens: 2000
    });

    const content = response.choices[0].message.content;
    if (!content) {
      throw new Error("No content generated from OpenAI");
    }

    return JSON.parse(content);
  } catch (error) {
    console.error("OpenAI API Error:", error);
    throw new Error(`Failed to generate resume content: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function generateSummary(personalInfo: PersonalInfo, experience?: ExperienceItem[], targetJob?: string) {
  const userPrompt = `
Generate 2 professional summary options for:
- Name: ${personalInfo.firstName} ${personalInfo.lastName}
- Title: ${personalInfo.title}
- Target Job: ${targetJob || "General position"}
- Experience: ${experience ? JSON.stringify(experience) : "Entry level"}

Return JSON: {"summaries": [{"type": "professional", "text": "..."}, {"type": "creative", "text": "..."}]}`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userPrompt }
      ],
      response_format: { type: "json_object" },
      temperature: 0.7
    });

    const content = response.choices[0].message.content;
    return JSON.parse(content || "{}");
  } catch (error) {
    console.error("Summary generation error:", error);
    throw new Error("Failed to generate summary options");
  }
}

export async function generateBulletPoints(jobTitle: string, company: string, description?: string) {
  const userPrompt = `
Generate 3-5 achievement-focused bullet points for:
- Job Title: ${jobTitle}
- Company: ${company}
- Context: ${description || "Standard role responsibilities"}

Each bullet should be ≤ 140 characters, start with action verb, include metrics when possible.
Return JSON: {"bullets": ["bullet1", "bullet2", "bullet3"]}`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userPrompt }
      ],
      response_format: { type: "json_object" },
      temperature: 0.8
    });

    const content = response.choices[0].message.content;
    return JSON.parse(content || "{}");
  } catch (error) {
    console.error("Bullet points generation error:", error);
    throw new Error("Failed to generate bullet points");
  }
}

export async function suggestSkills(personalInfo: PersonalInfo, experience?: ExperienceItem[], targetJob?: string) {
  const userPrompt = `
Suggest 8-12 relevant technical and soft skills for:
- Title: ${personalInfo.title}
- Target Job: ${targetJob || "General position"}
- Experience: ${experience ? JSON.stringify(experience) : "Entry level"}

Return JSON: {"skills": ["skill1", "skill2", "skill3"]}`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userPrompt }
      ],
      response_format: { type: "json_object" },
      temperature: 0.6
    });

    const content = response.choices[0].message.content;
    return JSON.parse(content || "{}");
  } catch (error) {
    console.error("Skills suggestion error:", error);
    throw new Error("Failed to suggest skills");
  }
}
