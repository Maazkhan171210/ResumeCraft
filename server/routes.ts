import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  personalInfoSchema, 
  resumeDataSchema,
  type ResumeData 
} from "@shared/schema";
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


  // Render HTML for template
  app.post("/api/render-html", async (req, res) => {
    try {
      const { resumeData, templateName } = req.body;
      
      if (!resumeData || !templateName) {
        return res.status(400).json({ error: "Resume data and template name are required" });
      }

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

// Icon SVGs as inline strings for PDF compatibility
const ICON_SVGS = {
  mail: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>',
  phone: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
  mapPin: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
  globe: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
  linkedin: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>'
};

function generateTemplateHTML(resumeData: ResumeData, templateName: string): string {
  const { personalInfo, summary, experience, education, skills, projects } = resumeData;
  
  switch (templateName) {
    case 'modern-compact':
      return generateModernCompactHTML(resumeData);
    case 'creative-portfolio':
      return generateCreativePortfolioHTML(resumeData);
    case 'classic-professional':
    default:
      return generateClassicProfessionalHTML(resumeData);
  }
}

function generateClassicProfessionalHTML(resumeData: ResumeData): string {
  const { personalInfo, summary, experience, education, skills, projects } = resumeData;
  
  return `
    <div style="max-width: 800px; font-family: 'Lora', serif; color: #333; line-height: 1.6;">
      <!-- Header -->
      <div style="text-align: center; border-bottom: 2px solid #ccc; padding-bottom: 1.5rem; margin-bottom: 1.5rem;">
        <h1 style="font-size: 2rem; font-weight: bold; margin-bottom: 0.5rem; margin-top: 0;">
          ${personalInfo.firstName} ${personalInfo.lastName}
        </h1>
        <h2 style="font-size: 1.25rem; color: #666; margin-bottom: 1rem; margin-top: 0;">
          ${personalInfo.title}
        </h2>
        <div style="display: flex; justify-content: center; gap: 1.5rem; flex-wrap: wrap; font-size: 0.875rem; color: #666;">
          ${personalInfo.contact.email ? `<span style="display: flex; align-items: center; gap: 0.5rem;">${ICON_SVGS.mail} ${personalInfo.contact.email}</span>` : ''}
          ${personalInfo.contact.phone ? `<span style="display: flex; align-items: center; gap: 0.5rem;">${ICON_SVGS.phone} ${personalInfo.contact.phone}</span>` : ''}
          ${personalInfo.contact.location ? `<span style="display: flex; align-items: center; gap: 0.5rem;">${ICON_SVGS.mapPin} ${personalInfo.contact.location}</span>` : ''}
        </div>
        <div style="display: flex; justify-content: center; gap: 1.5rem; flex-wrap: wrap; font-size: 0.875rem; color: #666; margin-top: 0.5rem;">
          ${personalInfo.contact.linkedin ? `<span style="display: flex; align-items: center; gap: 0.5rem;">${ICON_SVGS.linkedin} ${personalInfo.contact.linkedin}</span>` : ''}
          ${personalInfo.contact.portfolio ? `<span style="display: flex; align-items: center; gap: 0.5rem;">${ICON_SVGS.globe} ${personalInfo.contact.portfolio}</span>` : ''}
        </div>
      </div>

      ${summary ? `
      <!-- Summary -->
      <div style="margin-bottom: 1.5rem;">
        <h3 style="font-size: 1.125rem; font-weight: 600; border-bottom: 1px solid #ddd; padding-bottom: 0.5rem; margin-bottom: 0.75rem; margin-top: 0;">
          Professional Summary
        </h3>
        <p style="line-height: 1.6; margin: 0;">${summary}</p>
      </div>
      ` : ''}

      ${experience && experience.length > 0 ? `
      <!-- Experience -->
      <div style="margin-bottom: 1.5rem;">
        <h3 style="font-size: 1.125rem; font-weight: 600; border-bottom: 1px solid #ddd; padding-bottom: 0.5rem; margin-bottom: 0.75rem; margin-top: 0;">
          Work Experience
        </h3>
        ${experience.map(exp => `
          <div style="margin-bottom: 1rem;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.25rem;">
              <div>
                <h4 style="font-weight: 600; margin-bottom: 0.25rem; margin-top: 0;">${exp.title}</h4>
                <p style="font-weight: 500; color: #666; margin: 0;">${exp.company}</p>
              </div>
              <div style="text-align: right; font-size: 0.875rem; color: #666;">
                <p style="margin: 0;">${exp.start} - ${exp.current ? 'Present' : exp.end}</p>
                ${exp.location ? `<p style="margin: 0;">${exp.location}</p>` : ''}
              </div>
            </div>
            <ul style="margin-left: 1rem; margin-top: 0.5rem; margin-bottom: 0; padding-left: 0;">
              ${exp.bullets.map(bullet => `<li style="margin-bottom: 0.25rem; list-style-type: disc;">${bullet}</li>`).join('')}
            </ul>
          </div>
        `).join('')}
      </div>
      ` : ''}

      ${education && education.length > 0 ? `
      <!-- Education -->
      <div style="margin-bottom: 1.5rem;">
        <h3 style="font-size: 1.125rem; font-weight: 600; border-bottom: 1px solid #ddd; padding-bottom: 0.5rem; margin-bottom: 0.75rem; margin-top: 0;">
          Education
        </h3>
        ${education.map(edu => `
          <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
            <div>
              <h4 style="font-weight: 600; margin: 0;">${edu.degree}${edu.field ? ` in ${edu.field}` : ''}</h4>
              <p style="color: #666; margin: 0;">${edu.institution}</p>
            </div>
            <div style="text-align: right; font-size: 0.875rem; color: #666;">
              ${edu.end ? `<p style="margin: 0;">${edu.end}</p>` : ''}
              ${edu.location ? `<p style="margin: 0;">${edu.location}</p>` : ''}
            </div>
          </div>
        `).join('')}
      </div>
      ` : ''}

      ${skills && skills.length > 0 ? `
      <!-- Skills -->
      <div style="margin-bottom: 1.5rem;">
        <h3 style="font-size: 1.125rem; font-weight: 600; border-bottom: 1px solid #ddd; padding-bottom: 0.5rem; margin-bottom: 0.75rem; margin-top: 0;">
          Technical Skills
        </h3>
        <p style="line-height: 1.6; margin: 0;">${skills.join(', ')}</p>
      </div>
      ` : ''}

      ${projects && projects.length > 0 ? `
      <!-- Projects -->
      <div style="margin-bottom: 1.5rem;">
        <h3 style="font-size: 1.125rem; font-weight: 600; border-bottom: 1px solid #ddd; padding-bottom: 0.5rem; margin-bottom: 0.75rem; margin-top: 0;">
          Projects
        </h3>
        ${projects.map(project => `
          <div style="margin-bottom: 1rem;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.25rem;">
              <h4 style="font-weight: 600; margin: 0;">${project.name}</h4>
              ${project.link ? `<a href="${project.link}" style="color: #4F46E5; text-decoration: none;">View Project</a>` : ''}
            </div>
            <p style="margin-bottom: 0.5rem; color: #666; margin-top: 0;">${project.description}</p>
            ${project.bullets && project.bullets.length > 0 ? `
              <ul style="margin-left: 1rem; margin-top: 0; margin-bottom: 0; padding-left: 0;">
                ${project.bullets.map(bullet => `<li style="margin-bottom: 0.25rem; list-style-type: disc;">${bullet}</li>`).join('')}
              </ul>
            ` : ''}
          </div>
        `).join('')}
      </div>
      ` : ''}
    </div>
  `;
}

function generateModernCompactHTML(resumeData: ResumeData): string {
  const { personalInfo, summary, experience, education, skills, projects } = resumeData;
  
  return `
    <div style="max-width: 800px; font-family: 'Inter', sans-serif; color: #333; display: grid; grid-template-columns: 1fr 2fr; gap: 2rem;">
      <!-- Left Column -->
      <div style="space-y: 1.5rem;">
        <!-- Contact -->
        <div style="background: #eff6ff; padding: 1rem; border-radius: 0.5rem; margin-bottom: 1.5rem;">
          <h3 style="font-weight: bold; color: #1e3a8a; margin-bottom: 0.75rem; font-size: 0.875rem; text-transform: uppercase; letter-spacing: 0.05em; margin-top: 0;">Contact</h3>
          <div style="font-size: 0.875rem;">
            ${personalInfo.contact.email ? `<div style="display: flex; align-items: center; margin-bottom: 0.5rem; color: #374151;"><span style="color: #2563eb; margin-right: 0.5rem;">${ICON_SVGS.mail}</span>${personalInfo.contact.email}</div>` : ''}
            ${personalInfo.contact.phone ? `<div style="display: flex; align-items: center; margin-bottom: 0.5rem; color: #374151;"><span style="color: #2563eb; margin-right: 0.5rem;">${ICON_SVGS.phone}</span>${personalInfo.contact.phone}</div>` : ''}
            ${personalInfo.contact.location ? `<div style="display: flex; align-items: center; margin-bottom: 0.5rem; color: #374151;"><span style="color: #2563eb; margin-right: 0.5rem;">${ICON_SVGS.mapPin}</span>${personalInfo.contact.location}</div>` : ''}
            ${personalInfo.contact.linkedin ? `<div style="display: flex; align-items: center; margin-bottom: 0.5rem; color: #374151;"><span style="color: #2563eb; margin-right: 0.5rem;">${ICON_SVGS.linkedin}</span>${personalInfo.contact.linkedin}</div>` : ''}
            ${personalInfo.contact.portfolio ? `<div style="display: flex; align-items: center; margin-bottom: 0.5rem; color: #374151;"><span style="color: #2563eb; margin-right: 0.5rem;">${ICON_SVGS.globe}</span>${personalInfo.contact.portfolio}</div>` : ''}
          </div>
        </div>

        <!-- Skills -->
        <div style="margin-bottom: 1.5rem;">
          <h3 style="font-weight: bold; color: #1e3a8a; margin-bottom: 0.75rem; font-size: 0.875rem; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 2px solid #2563eb; padding-bottom: 0.25rem; margin-top: 0;">Skills</h3>
          ${skills && skills.length > 0 ? `
            <div>
              ${skills.map(skill => `<div style="background: #f3f4f6; padding: 0.25rem 0.75rem; border-radius: 0.25rem; font-size: 0.875rem; font-weight: 500; margin-bottom: 0.25rem; display: inline-block; margin-right: 0.5rem;">${skill}</div>`).join('')}
            </div>
          ` : ''}
        </div>

        <!-- Education -->
        <div>
          <h3 style="font-weight: bold; color: #1e3a8a; margin-bottom: 0.75rem; font-size: 0.875rem; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 2px solid #2563eb; padding-bottom: 0.25rem; margin-top: 0;">Education</h3>
          ${education && education.length > 0 ? `
            ${education.map(edu => `
              <div style="font-size: 0.875rem; margin-bottom: 0.75rem;">
                <h4 style="font-weight: 600; color: #111827; margin: 0;">${edu.degree}</h4>
                ${edu.field ? `<p style="color: #6b7280; margin: 0;">${edu.field}</p>` : ''}
                <p style="color: #6b7280; margin: 0;">${edu.institution}</p>
                ${edu.end ? `<p style="color: #9ca3af; font-size: 0.75rem; margin: 0;">${edu.end}</p>` : ''}
              </div>
            `).join('')}
          ` : ''}
        </div>
      </div>

      <!-- Right Column -->
      <div>
        <!-- Header -->
        <div style="border-bottom: 2px solid #2563eb; padding-bottom: 1rem; margin-bottom: 1.5rem;">
          <h1 style="font-size: 1.5rem; font-weight: bold; color: #111827; margin-bottom: 0.25rem; margin-top: 0;">
            ${personalInfo.firstName} ${personalInfo.lastName}
          </h1>
          <h2 style="font-size: 1.125rem; color: #2563eb; font-weight: 600; margin: 0;">
            ${personalInfo.title}
          </h2>
        </div>

        ${summary ? `
        <!-- Summary -->
        <div style="margin-bottom: 1.5rem;">
          <h3 style="font-weight: bold; color: #1e3a8a; margin-bottom: 0.5rem; font-size: 0.875rem; text-transform: uppercase; letter-spacing: 0.05em; margin-top: 0;">
            Professional Summary
          </h3>
          <p style="color: #374151; font-size: 0.875rem; line-height: 1.6; margin: 0;">${summary}</p>
        </div>
        ` : ''}

        <!-- Experience -->
        <div style="margin-bottom: 1.5rem;">
          <h3 style="font-weight: bold; color: #1e3a8a; margin-bottom: 0.75rem; font-size: 0.875rem; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 2px solid #2563eb; padding-bottom: 0.25rem; margin-top: 0;">Work Experience</h3>
          ${experience && experience.length > 0 ? `
            ${experience.map(exp => `
              <div style="margin-bottom: 1rem;">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.25rem;">
                  <div>
                    <h4 style="font-weight: 600; color: #111827; margin: 0;">${exp.title}</h4>
                    <p style="color: #2563eb; font-weight: 500; margin: 0;">${exp.company}</p>
                  </div>
                  <div style="text-align: right; font-size: 0.75rem; color: #6b7280;">
                    <p style="margin: 0;">${exp.start} - ${exp.current ? 'Present' : exp.end}</p>
                    ${exp.location ? `<p style="margin: 0;">${exp.location}</p>` : ''}
                  </div>
                </div>
                <ul style="margin-left: 0.5rem; margin-top: 0.5rem; margin-bottom: 0; padding-left: 0; font-size: 0.875rem; color: #374151;">
                  ${exp.bullets.map(bullet => `<li style="margin-bottom: 0.25rem; list-style-type: disc;">${bullet}</li>`).join('')}
                </ul>
              </div>
            `).join('')}
          ` : ''}
        </div>

        ${projects && projects.length > 0 ? `
        <!-- Projects -->
        <div>
          <h3 style="font-weight: bold; color: #1e3a8a; margin-bottom: 0.75rem; font-size: 0.875rem; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 2px solid #2563eb; padding-bottom: 0.25rem; margin-top: 0;">Projects</h3>
          ${projects.map(project => `
            <div style="margin-bottom: 0.75rem;">
              <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.25rem;">
                <h4 style="font-weight: 600; color: #111827; margin: 0;">${project.name}</h4>
                ${project.link ? `<a href="${project.link}" style="color: #2563eb; font-size: 0.75rem; text-decoration: none;">View</a>` : ''}
              </div>
              <p style="color: #6b7280; font-size: 0.875rem; margin-bottom: 0.25rem; margin-top: 0;">${project.description}</p>
              ${project.bullets && project.bullets.length > 0 ? `
                <ul style="margin-left: 0.5rem; margin-top: 0; margin-bottom: 0; padding-left: 0; font-size: 0.875rem; color: #374151;">
                  ${project.bullets.map(bullet => `<li style="margin-bottom: 0.25rem; list-style-type: disc;">${bullet}</li>`).join('')}
                </ul>
              ` : ''}
            </div>
          `).join('')}
        </div>
        ` : ''}
      </div>
    </div>
  `;
}

function generateCreativePortfolioHTML(resumeData: ResumeData): string {
  const { personalInfo, summary, experience, education, skills, projects } = resumeData;
  
  return `
    <div style="max-width: 800px; font-family: 'Inter', sans-serif; color: #111827;">
      <!-- Header with Gradient -->
      <div style="background: linear-gradient(135deg, #10b981 0%, #0d9488 100%); color: white; padding: 1.5rem; border-radius: 0.5rem 0.5rem 0 0;">
        <h1 style="font-size: 2rem; font-weight: bold; margin-bottom: 0.5rem; margin-top: 0;">
          ${personalInfo.firstName} ${personalInfo.lastName}
        </h1>
        <h2 style="font-size: 1.25rem; opacity: 0.9; margin-bottom: 1rem; margin-top: 0;">
          ${personalInfo.title}
        </h2>
        <div style="display: flex; flex-wrap: wrap; gap: 1rem; font-size: 0.875rem;">
          ${personalInfo.contact.email ? `<span style="display: flex; align-items: center; gap: 0.5rem;">${ICON_SVGS.mail} ${personalInfo.contact.email}</span>` : ''}
          ${personalInfo.contact.phone ? `<span style="display: flex; align-items: center; gap: 0.5rem;">${ICON_SVGS.phone} ${personalInfo.contact.phone}</span>` : ''}
          ${personalInfo.contact.location ? `<span style="display: flex; align-items: center; gap: 0.5rem;">${ICON_SVGS.mapPin} ${personalInfo.contact.location}</span>` : ''}
          ${personalInfo.contact.linkedin ? `<span style="display: flex; align-items: center; gap: 0.5rem;">${ICON_SVGS.linkedin} ${personalInfo.contact.linkedin}</span>` : ''}
          ${personalInfo.contact.portfolio ? `<span style="display: flex; align-items: center; gap: 0.5rem;">${ICON_SVGS.globe} ${personalInfo.contact.portfolio}</span>` : ''}
        </div>
      </div>

      <div style="padding: 1.5rem; background: white; border-radius: 0 0 0.5rem 0.5rem;">
        ${summary ? `
        <!-- Summary -->
        <div style="background: #ecfdf5; padding: 1rem; border-radius: 0.5rem; border-left: 4px solid #10b981; margin-bottom: 1.5rem;">
          <h3 style="font-weight: bold; color: #047857; margin-bottom: 0.5rem; display: flex; align-items: center; margin-top: 0;">
            <div style="width: 0.5rem; height: 0.5rem; background: #10b981; border-radius: 50%; margin-right: 0.5rem;"></div>
            Professional Summary
          </h3>
          <p style="color: #374151; line-height: 1.6; margin: 0;">${summary}</p>
        </div>
        ` : ''}

        <!-- Skills -->
        <div style="margin-bottom: 1.5rem;">
          <h3 style="font-weight: bold; color: #047857; margin-bottom: 0.75rem; display: flex; align-items: center; font-size: 1.125rem; margin-top: 0;">
            <div style="width: 0.5rem; height: 0.5rem; background: #10b981; border-radius: 50%; margin-right: 0.5rem;"></div>
            Technical Skills
          </h3>
          ${skills && skills.length > 0 ? `
            <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
              ${skills.map(skill => `<span style="background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%); color: #047857; padding: 0.25rem 0.75rem; border-radius: 1rem; font-size: 0.875rem; font-weight: 500; border: 1px solid #a7f3d0;">${skill}</span>`).join('')}
            </div>
          ` : ''}
        </div>

        <!-- Experience -->
        <div style="margin-bottom: 1.5rem;">
          <h3 style="font-weight: bold; color: #047857; margin-bottom: 1rem; display: flex; align-items: center; font-size: 1.125rem; margin-top: 0;">
            <div style="width: 0.5rem; height: 0.5rem; background: #10b981; border-radius: 50%; margin-right: 0.5rem;"></div>
            Work Experience
          </h3>
          ${experience && experience.length > 0 ? `
            ${experience.map(exp => `
              <div style="position: relative; padding-left: 2rem; margin-bottom: 1.5rem;">
                <div style="position: absolute; left: 0; top: 0.5rem; width: 1rem; height: 1rem; background: #10b981; border-radius: 50%;"></div>
                <div style="position: absolute; left: 0.5rem; top: 1.5rem; width: 1px; height: calc(100% - 1rem); background: #a7f3d0;"></div>
                
                <div style="background: white; border: 1px solid #a7f3d0; padding: 1rem; border-radius: 0.5rem; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
                  <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.5rem;">
                    <div>
                      <h4 style="font-weight: 600; color: #111827; margin: 0;">${exp.title}</h4>
                      <p style="color: #059669; font-weight: 500; margin: 0;">${exp.company}</p>
                    </div>
                    <div style="text-align: right; font-size: 0.875rem; color: #6b7280;">
                      <p style="background: #d1fae5; padding: 0.25rem 0.5rem; border-radius: 0.25rem; color: #047857; margin: 0;">
                        ${exp.start} - ${exp.current ? 'Present' : exp.end}
                      </p>
                      ${exp.location ? `<p style="margin-top: 0.25rem; margin-bottom: 0;">${exp.location}</p>` : ''}
                    </div>
                  </div>
                  <div style="color: #374151;">
                    ${exp.bullets.map(bullet => `<div style="display: flex; align-items: flex-start; margin-bottom: 0.25rem;"><div style="width: 0.375rem; height: 0.375rem; background: #34d399; border-radius: 50%; margin-right: 0.5rem; margin-top: 0.5rem; flex-shrink: 0;"></div>${bullet}</div>`).join('')}
                  </div>
                </div>
              </div>
            `).join('')}
          ` : ''}
        </div>

        ${projects && projects.length > 0 ? `
        <!-- Projects -->
        <div style="margin-bottom: 1.5rem;">
          <h3 style="font-weight: bold; color: #047857; margin-bottom: 1rem; display: flex; align-items: center; font-size: 1.125rem; margin-top: 0;">
            <div style="width: 0.5rem; height: 0.5rem; background: #10b981; border-radius: 50%; margin-right: 0.5rem;"></div>
            Featured Projects
          </h3>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1rem;">
            ${projects.map(project => `
              <div style="background: linear-gradient(135deg, #f9fafb 0%, #ecfdf5 100%); padding: 1rem; border-radius: 0.5rem; border: 1px solid #a7f3d0;">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.5rem;">
                  <h4 style="font-weight: 600; color: #111827; margin: 0;">${project.name}</h4>
                  ${project.link ? `<a href="${project.link}" style="background: #10b981; color: white; padding: 0.25rem 0.5rem; border-radius: 0.25rem; font-size: 0.75rem; text-decoration: none;">View</a>` : ''}
                </div>
                <p style="color: #6b7280; font-size: 0.875rem; margin-bottom: 0.75rem; margin-top: 0;">${project.description}</p>
                ${project.bullets && project.bullets.length > 0 ? `
                  <div style="color: #374151; font-size: 0.875rem;">
                    ${project.bullets.map(bullet => `<div style="display: flex; align-items: flex-start; margin-bottom: 0.25rem;"><div style="width: 0.25rem; height: 0.25rem; background: #34d399; border-radius: 50%; margin-right: 0.5rem; margin-top: 0.5rem; flex-shrink: 0;"></div>${bullet}</div>`).join('')}
                  </div>
                ` : ''}
              </div>
            `).join('')}
          </div>
        </div>
        ` : ''}

        <!-- Education -->
        <div>
          <h3 style="font-weight: bold; color: #047857; margin-bottom: 0.75rem; display: flex; align-items: center; font-size: 1.125rem; margin-top: 0;">
            <div style="width: 0.5rem; height: 0.5rem; background: #10b981; border-radius: 50%; margin-right: 0.5rem;"></div>
            Education
          </h3>
          ${education && education.length > 0 ? `
            ${education.map(edu => `
              <div style="background: #ecfdf5; padding: 0.75rem; border-radius: 0.5rem; border-left: 4px solid #10b981; margin-bottom: 0.75rem;">
                <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                  <div>
                    <h4 style="font-weight: 600; color: #111827; margin: 0;">
                      ${edu.degree}${edu.field ? ` in ${edu.field}` : ''}
                    </h4>
                    <p style="color: #059669; margin: 0;">${edu.institution}</p>
                  </div>
                  <div style="text-align: right; font-size: 0.875rem;">
                    ${edu.end ? `<p style="background: #a7f3d0; color: #047857; padding: 0.25rem 0.5rem; border-radius: 0.25rem; margin: 0;">${edu.end}</p>` : ''}
                    ${edu.location ? `<p style="color: #6b7280; margin-top: 0.25rem; margin-bottom: 0;">${edu.location}</p>` : ''}
                  </div>
                </div>
              </div>
            `).join('')}
          ` : ''}
        </div>
      </div>
    </div>
  `;
}
