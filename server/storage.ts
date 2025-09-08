import { type Resume, type InsertResume, type ResumeData } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Resume operations
  getResume(id: string): Promise<Resume | undefined>;
  createResume(resume: InsertResume): Promise<Resume>;
  updateResume(id: string, data: Partial<ResumeData>): Promise<Resume | undefined>;
  deleteResume(id: string): Promise<boolean>;
  listResumes(userId?: string): Promise<Resume[]>;
  
  // Auto-save operations
  saveResumeData(sessionId: string, data: Partial<ResumeData>): Promise<void>;
  getResumeData(sessionId: string): Promise<Partial<ResumeData> | undefined>;
}

export class MemStorage implements IStorage {
  private resumes: Map<string, Resume>;
  private autoSaveData: Map<string, Partial<ResumeData>>;

  constructor() {
    this.resumes = new Map();
    this.autoSaveData = new Map();
  }

  async getResume(id: string): Promise<Resume | undefined> {
    return this.resumes.get(id);
  }

  async createResume(insertResume: InsertResume): Promise<Resume> {
    const id = randomUUID();
    const now = new Date().toISOString();
    const resume: Resume = { 
      ...insertResume, 
      id, 
      createdAt: now, 
      updatedAt: now,
      summary: insertResume.summary || null,
      personalInfo: insertResume.personalInfo || null,
      experience: insertResume.experience || null,
      education: insertResume.education || null,
      skills: insertResume.skills || null,
      projects: insertResume.projects || null,
      selectedTemplate: insertResume.selectedTemplate || "classic-professional",
      userId: insertResume.userId || null
    };
    this.resumes.set(id, resume);
    return resume;
  }

  async updateResume(id: string, data: Partial<ResumeData>): Promise<Resume | undefined> {
    const existing = this.resumes.get(id);
    if (!existing) return undefined;

    const updated: Resume = {
      ...existing,
      ...data,
      updatedAt: new Date().toISOString()
    };
    
    this.resumes.set(id, updated);
    return updated;
  }

  async deleteResume(id: string): Promise<boolean> {
    return this.resumes.delete(id);
  }

  async listResumes(userId?: string): Promise<Resume[]> {
    const allResumes = Array.from(this.resumes.values());
    if (userId) {
      return allResumes.filter(resume => resume.userId === userId);
    }
    return allResumes;
  }

  async saveResumeData(sessionId: string, data: Partial<ResumeData>): Promise<void> {
    const existing = this.autoSaveData.get(sessionId) || {};
    this.autoSaveData.set(sessionId, { ...existing, ...data });
  }

  async getResumeData(sessionId: string): Promise<Partial<ResumeData> | undefined> {
    return this.autoSaveData.get(sessionId);
  }
}

export const storage = new MemStorage();
