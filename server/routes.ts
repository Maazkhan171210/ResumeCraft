import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  personalInfoSchema, 
  resumeDataSchema, 
  aiGenerationRequestSchema,
  type ResumeData 
} from "@shared/schema";
import { 
  generateResumeContent, 
  generateSummary, 
  generateBulletPoints, 
  suggestSkills 
} from "./services/openai";
import { generatePDF, wrapHtmlForPDF } from "./services/pdf";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Get available templates
  app.get("/api/templates", async (req, res) => {
    try {
      const templates = [
        { id: "classic-professional", name: "Classic Professional", description: "Traditional, ATS-friendly" },
        { id: "modern-compact", name: "Modern Compact", description: "Two-column, space-efficient" },
        { id: "creative-portfolio", name: "Creative Portfolio", description: "Design-focused, colorful" }
      ];
      res.json(templates);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch templates" });
    }
  });

  // Auto-save resume data
  app.post("/api/autosave", async (req, res) => {
    try {
      const { sessionId, data } = req.body;
      if (!sessionId) {
        return res.status(400).json({ error: "Session ID is required" });
      }

      await storage.saveResumeData(sessionId, data);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to auto-save data" });
    }
  });

  // Get auto-saved data
  app.get("/api/autosave/:sessionId", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const data = await storage.getResumeData(sessionId);
      res.json(data || {});
    } catch (error) {
      res.status(500).json({ error: "Failed to retrieve saved data" });
    }
  });

  // Generate complete resume using AI
  app.post("/api/generate", async (req, res) => {
    try {
      const validatedData = aiGenerationRequestSchema.parse(req.body);
      const generatedContent = await generateResumeContent(validatedData);
      res.json(generatedContent);
    } catch (error) {
      console.error("AI generation error:", error);
      res.status(500).json({ 
        error: "Failed to generate resume content",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Generate summary options
  app.post("/api/generate/summary", async (req, res) => {
    try {
      const { personalInfo, experience, targetJob } = req.body;
      const validatedPersonalInfo = personalInfoSchema.parse(personalInfo);
      
      const summaryOptions = await generateSummary(validatedPersonalInfo, experience, targetJob);
      res.json(summaryOptions);
    } catch (error) {
      console.error("Summary generation error:", error);
      res.status(500).json({ 
        error: "Failed to generate summary",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Generate bullet points for experience
  app.post("/api/generate/bullets", async (req, res) => {
    try {
      const { jobTitle, company, description } = req.body;
      
      if (!jobTitle || !company) {
        return res.status(400).json({ error: "Job title and company are required" });
      }

      const bullets = await generateBulletPoints(jobTitle, company, description);
      res.json(bullets);
    } catch (error) {
      console.error("Bullet generation error:", error);
      res.status(500).json({ 
        error: "Failed to generate bullet points",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Suggest skills
  app.post("/api/generate/skills", async (req, res) => {
    try {
      const { personalInfo, experience, targetJob } = req.body;
      const validatedPersonalInfo = personalInfoSchema.parse(personalInfo);
      
      const skillSuggestions = await suggestSkills(validatedPersonalInfo, experience, targetJob);
      res.json(skillSuggestions);
    } catch (error) {
      console.error("Skills suggestion error:", error);
      res.status(500).json({ 
        error: "Failed to suggest skills",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Render HTML for template
  app.post("/api/render-html", async (req, res) => {
    try {
      const { resumeData, templateName } = req.body;
      
      if (!resumeData || !templateName) {
        return res.status(400).json({ error: "Resume data and template name are required" });
      }

      // This would typically render the template with the data
      // For now, return a basic HTML structure that matches the preview
      const html = generateTemplateHTML(resumeData, templateName);
      res.json({ html });
    } catch (error) {
      console.error("HTML rendering error:", error);
      res.status(500).json({ 
        error: "Failed to render HTML",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Export PDF
  app.post("/api/export-pdf", async (req, res) => {
    try {
      const { html } = req.body;
      
      if (!html) {
        return res.status(400).json({ error: "HTML content is required" });
      }

      const wrappedHtml = wrapHtmlForPDF(html);
      const pdfBuffer = await generatePDF(wrappedHtml);
      
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'attachment; filename=resume.pdf');
      res.send(pdfBuffer);
    } catch (error) {
      console.error("PDF export error:", error);
      res.status(500).json({ 
        error: "Failed to export PDF",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Save complete resume
  app.post("/api/resume", async (req, res) => {
    try {
      const validatedData = resumeDataSchema.parse(req.body);
      const resume = await storage.createResume({
        userId: req.body.userId || 'anonymous',
        ...validatedData
      });
      res.json(resume);
    } catch (error) {
      console.error("Resume save error:", error);
      res.status(500).json({ 
        error: "Failed to save resume",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

function generateTemplateHTML(resumeData: ResumeData, templateName: string): string {
  const { personalInfo, summary, experience, education, skills, projects } = resumeData;
  
  return `
    <div class="resume-content" style="max-width: 800px; font-family: 'Lora', serif; color: #333;">
      <!-- Header -->
      <div style="text-align: center; border-bottom: 2px solid #ccc; padding-bottom: 1.5rem; margin-bottom: 1.5rem;">
        <h1 style="font-size: 2rem; font-weight: bold; margin-bottom: 0.5rem;">
          ${personalInfo.firstName} ${personalInfo.lastName}
        </h1>
        <h2 style="font-size: 1.25rem; color: #666; margin-bottom: 1rem;">
          ${personalInfo.title}
        </h2>
        <div style="display: flex; justify-content: center; gap: 1.5rem; flex-wrap: wrap; font-size: 0.875rem; color: #666;">
          <span>${personalInfo.contact.email}</span>
          <span>${personalInfo.contact.phone}</span>
          ${personalInfo.contact.location ? `<span>${personalInfo.contact.location}</span>` : ''}
          ${personalInfo.contact.linkedin ? `<span>${personalInfo.contact.linkedin}</span>` : ''}
          ${personalInfo.contact.portfolio ? `<span>${personalInfo.contact.portfolio}</span>` : ''}
        </div>
      </div>

      ${summary ? `
      <!-- Summary -->
      <div style="margin-bottom: 1.5rem;">
        <h3 style="font-size: 1.125rem; font-weight: 600; border-bottom: 1px solid #ddd; padding-bottom: 0.5rem; margin-bottom: 0.75rem;">
          Professional Summary
        </h3>
        <p style="line-height: 1.6;">${summary}</p>
      </div>
      ` : ''}

      ${experience && experience.length > 0 ? `
      <!-- Experience -->
      <div style="margin-bottom: 1.5rem;">
        <h3 style="font-size: 1.125rem; font-weight: 600; border-bottom: 1px solid #ddd; padding-bottom: 0.5rem; margin-bottom: 0.75rem;">
          Work Experience
        </h3>
        ${experience.map(exp => `
          <div style="margin-bottom: 1rem;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.25rem;">
              <div>
                <h4 style="font-weight: 600; margin-bottom: 0.25rem;">${exp.title}</h4>
                <p style="font-weight: 500; color: #666;">${exp.company}</p>
              </div>
              <div style="text-align: right; font-size: 0.875rem; color: #666;">
                <p>${exp.start} - ${exp.end || 'Present'}</p>
                ${exp.location ? `<p>${exp.location}</p>` : ''}
              </div>
            </div>
            <ul style="margin-left: 1rem; margin-top: 0.5rem;">
              ${exp.bullets.map(bullet => `<li style="margin-bottom: 0.25rem;">${bullet}</li>`).join('')}
            </ul>
          </div>
        `).join('')}
      </div>
      ` : ''}

      ${education && education.length > 0 ? `
      <!-- Education -->
      <div style="margin-bottom: 1.5rem;">
        <h3 style="font-size: 1.125rem; font-weight: 600; border-bottom: 1px solid #ddd; padding-bottom: 0.5rem; margin-bottom: 0.75rem;">
          Education
        </h3>
        ${education.map(edu => `
          <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
            <div>
              <h4 style="font-weight: 600;">${edu.degree}${edu.field ? ` in ${edu.field}` : ''}</h4>
              <p style="color: #666;">${edu.institution}</p>
            </div>
            <div style="text-align: right; font-size: 0.875rem; color: #666;">
              ${edu.end ? `<p>${edu.end}</p>` : ''}
              ${edu.location ? `<p>${edu.location}</p>` : ''}
            </div>
          </div>
        `).join('')}
      </div>
      ` : ''}

      ${skills && skills.length > 0 ? `
      <!-- Skills -->
      <div style="margin-bottom: 1.5rem;">
        <h3 style="font-size: 1.125rem; font-weight: 600; border-bottom: 1px solid #ddd; padding-bottom: 0.5rem; margin-bottom: 0.75rem;">
          Technical Skills
        </h3>
        <p style="line-height: 1.6;">${skills.join(', ')}</p>
      </div>
      ` : ''}

      ${projects && projects.length > 0 ? `
      <!-- Projects -->
      <div style="margin-bottom: 1.5rem;">
        <h3 style="font-size: 1.125rem; font-weight: 600; border-bottom: 1px solid #ddd; padding-bottom: 0.5rem; margin-bottom: 0.75rem;">
          Projects
        </h3>
        ${projects.map(project => `
          <div style="margin-bottom: 1rem;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.25rem;">
              <h4 style="font-weight: 600;">${project.name}</h4>
              ${project.link ? `<a href="${project.link}" style="color: #4F46E5; text-decoration: none;">View Project</a>` : ''}
            </div>
            <p style="margin-bottom: 0.5rem; color: #666;">${project.description}</p>
            ${project.bullets && project.bullets.length > 0 ? `
              <ul style="margin-left: 1rem;">
                ${project.bullets.map(bullet => `<li style="margin-bottom: 0.25rem;">${bullet}</li>`).join('')}
              </ul>
            ` : ''}
          </div>
        `).join('')}
      </div>
      ` : ''}
    </div>
  `;
}
