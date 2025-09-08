import { sql } from "drizzle-orm";
import { pgTable, text, varchar, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Resume data schema
export const resumes = pgTable("resumes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id"),
  personalInfo: jsonb("personal_info"),
  summary: text("summary"),
  experience: jsonb("experience"),
  education: jsonb("education"),
  skills: jsonb("skills"),
  projects: jsonb("projects"),
  selectedTemplate: varchar("selected_template").default("classic-professional"),
  createdAt: varchar("created_at").default(sql`now()`),
  updatedAt: varchar("updated_at").default(sql`now()`)
});

// Zod schemas for validation
export const personalInfoSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  title: z.string().min(1, "Professional title is required"),
  contact: z.object({
    email: z.string().email("Valid email is required"),
    phone: z.string().min(1, "Phone number is required"),
    location: z.string().optional(),
    linkedin: z.string().url().optional().or(z.literal("")),
    portfolio: z.string().url().optional().or(z.literal(""))
  })
});

export const experienceItemSchema = z.object({
  company: z.string().min(1, "Company name is required"),
  title: z.string().min(1, "Job title is required"),
  location: z.string().optional(),
  start: z.string().min(1, "Start date is required"),
  end: z.string().optional(),
  current: z.boolean().optional(),
  bullets: z.array(z.string()).min(1, "At least one bullet point is required")
});

export const educationItemSchema = z.object({
  institution: z.string().min(1, "Institution name is required"),
  degree: z.string().min(1, "Degree is required"),
  field: z.string().optional(),
  location: z.string().optional(),
  start: z.string().optional(),
  end: z.string().optional(),
  gpa: z.string().optional()
});

export const projectItemSchema = z.object({
  name: z.string().min(1, "Project name is required"),
  description: z.string().min(1, "Project description is required"),
  link: z.string().url().optional().or(z.literal("")),
  technologies: z.array(z.string()).optional(),
  bullets: z.array(z.string()).optional()
});

export const resumeDataSchema = z.object({
  personalInfo: personalInfoSchema,
  summary: z.string().optional(),
  experience: z.array(experienceItemSchema).optional(),
  education: z.array(educationItemSchema).optional(),
  skills: z.array(z.string()).optional(),
  projects: z.array(projectItemSchema).optional(),
  selectedTemplate: z.string().default("classic-professional")
});

export const insertResumeSchema = createInsertSchema(resumes).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export const aiGenerationRequestSchema = z.object({
  personalInfo: personalInfoSchema,
  targetJob: z.string().optional(),
  experience: z.array(experienceItemSchema).optional(),
  existingData: z.object({}).passthrough().optional()
});

export type PersonalInfo = z.infer<typeof personalInfoSchema>;
export type ExperienceItem = z.infer<typeof experienceItemSchema>;
export type EducationItem = z.infer<typeof educationItemSchema>;
export type ProjectItem = z.infer<typeof projectItemSchema>;
export type ResumeData = z.infer<typeof resumeDataSchema>;
export type InsertResume = z.infer<typeof insertResumeSchema>;
export type Resume = typeof resumes.$inferSelect;
export type AIGenerationRequest = z.infer<typeof aiGenerationRequestSchema>;

// Template options
export const TEMPLATE_OPTIONS = [
  { id: "classic-professional", name: "Classic Professional", description: "Traditional, ATS-friendly" },
  { id: "modern-compact", name: "Modern Compact", description: "Two-column, space-efficient" },
  { id: "creative-portfolio", name: "Creative Portfolio", description: "Design-focused, colorful" }
] as const;

export type TemplateId = typeof TEMPLATE_OPTIONS[number]["id"];
