import { ResumeData } from "../../types/resume";
import { Mail, Phone, MapPin, Globe, Linkedin, GraduationCap, Briefcase, Code, FolderOpen } from "lucide-react";

interface CreativePortfolioProps {
  data: ResumeData;
}

export default function CreativePortfolio({ data }: CreativePortfolioProps) {
  const { personalInfo, summary, experience, education, skills, projects } = data;

  return (
    <div className="font-sans text-gray-900" style={{ fontFamily: 'Inter, sans-serif' }}>
      {/* Header with Gradient */}
      <div className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white p-6 rounded-t-lg">
        <h1 className="text-3xl font-bold mb-2" data-testid="text-name">
          {personalInfo.firstName} {personalInfo.lastName}
        </h1>
        <h2 className="text-xl opacity-90 mb-4" data-testid="text-title">
          {personalInfo.title}
        </h2>
        <div className="flex flex-wrap gap-4 text-sm">
          {personalInfo.contact.email && (
            <div className="flex items-center" data-testid="text-email">
              <Mail className="w-4 h-4 mr-2" />
              {personalInfo.contact.email}
            </div>
          )}
          {personalInfo.contact.phone && (
            <div className="flex items-center" data-testid="text-phone">
              <Phone className="w-4 h-4 mr-2" />
              {personalInfo.contact.phone}
            </div>
          )}
          {personalInfo.contact.location && (
            <div className="flex items-center" data-testid="text-location">
              <MapPin className="w-4 h-4 mr-2" />
              {personalInfo.contact.location}
            </div>
          )}
          {personalInfo.contact.linkedin && (
            <div className="flex items-center" data-testid="text-linkedin">
              <Linkedin className="w-4 h-4 mr-2" />
              {personalInfo.contact.linkedin}
            </div>
          )}
          {personalInfo.contact.portfolio && (
            <div className="flex items-center" data-testid="text-portfolio">
              <Globe className="w-4 h-4 mr-2" />
              {personalInfo.contact.portfolio}
            </div>
          )}
        </div>
      </div>

      <div className="p-6 space-y-6 bg-white rounded-b-lg">
        {/* Professional Summary */}
        {summary ? (
          <div className="bg-emerald-50 p-4 rounded-lg border-l-4 border-emerald-500">
            <h3 className="font-bold text-emerald-800 mb-2 flex items-center">
              <div className="w-2 h-2 bg-emerald-500 rounded-full mr-2"></div>
              Professional Summary
            </h3>
            <p className="text-gray-700 leading-relaxed" data-testid="text-summary">{summary}</p>
          </div>
        ) : (
          <div className="text-gray-500 italic text-center py-6 border-2 border-dashed border-gray-200 rounded">
            <div className="mb-2">📝</div>
            <p>Add your professional summary in Step 2</p>
          </div>
        )}

        {/* Skills */}
        <div>
          <h3 className="font-bold text-emerald-800 mb-3 flex items-center text-lg">
            <div className="w-2 h-2 bg-emerald-500 rounded-full mr-2"></div>
            Technical Skills
          </h3>
          {skills && skills.length > 0 ? (
            <div className="flex flex-wrap gap-2" data-testid="text-skills">
              {skills.map((skill, index) => (
                <span 
                  key={index} 
                  className="bg-gradient-to-r from-emerald-100 to-teal-100 text-emerald-800 px-3 py-1 rounded-full text-sm font-medium border border-emerald-200"
                >
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <div className="text-gray-500 italic text-center py-4 border-2 border-dashed border-gray-200 rounded">
              <Code className="w-6 h-6 mx-auto mb-2 text-gray-400" />
              <p>Add your skills in Step 5</p>
            </div>
          )}
        </div>

        {/* Work Experience */}
        <div>
          <h3 className="font-bold text-emerald-800 mb-4 flex items-center text-lg">
            <div className="w-2 h-2 bg-emerald-500 rounded-full mr-2"></div>
            Work Experience
          </h3>
          {experience && experience.length > 0 ? (
            <div className="space-y-6">
              {experience.map((exp, index) => (
                <div key={exp.id || index} className="relative pl-8" data-testid={`experience-item-${index}`}>
                  <div className="absolute left-0 top-2 w-4 h-4 bg-emerald-500 rounded-full"></div>
                  <div className="absolute left-2 top-6 w-px h-full bg-emerald-200"></div>
                  
                  <div className="bg-white border border-emerald-200 p-4 rounded-lg shadow-sm">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="font-semibold text-gray-900">{exp.title}</h4>
                        <p className="text-emerald-600 font-medium">{exp.company}</p>
                      </div>
                      <div className="text-right text-sm text-gray-500">
                        <p className="bg-emerald-100 px-2 py-1 rounded text-emerald-700">
                          {exp.start} - {exp.current ? 'Present' : exp.end}
                        </p>
                        {exp.location && <p className="mt-1">{exp.location}</p>}
                      </div>
                    </div>
                    <ul className="space-y-1 text-gray-700">
                      {exp.bullets.map((bullet, bulletIndex) => (
                        <li key={bulletIndex} className="flex items-start">
                          <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full mr-2 mt-2 flex-shrink-0"></div>
                          {bullet}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-gray-500 italic text-center py-6 border-2 border-dashed border-gray-200 rounded">
              <Briefcase className="w-8 h-8 mx-auto mb-2 text-gray-400" />
              <p>Add your work experience in Step 3</p>
            </div>
          )}
        </div>

        {/* Projects */}
        <div>
          <h3 className="font-bold text-emerald-800 mb-4 flex items-center text-lg">
            <div className="w-2 h-2 bg-emerald-500 rounded-full mr-2"></div>
            Featured Projects
          </h3>
          {projects && projects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {projects.map((project, index) => (
                <div key={project.id || index} className="bg-gradient-to-br from-gray-50 to-emerald-50 p-4 rounded-lg border border-emerald-200" data-testid={`project-item-${index}`}>
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-semibold text-gray-900">{project.name}</h4>
                    {project.link && (
                      <a href={project.link} className="bg-emerald-500 text-white px-2 py-1 rounded text-xs hover:bg-emerald-600 transition-colors">
                        View
                      </a>
                    )}
                  </div>
                  <p className="text-gray-600 text-sm mb-3">{project.description}</p>
                  {project.bullets && project.bullets.length > 0 && (
                    <ul className="space-y-1 text-sm text-gray-700">
                      {project.bullets.map((bullet, bulletIndex) => (
                        <li key={bulletIndex} className="flex items-start">
                          <div className="w-1 h-1 bg-emerald-400 rounded-full mr-2 mt-2 flex-shrink-0"></div>
                          {bullet}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-gray-500 italic text-center py-6 border-2 border-dashed border-gray-200 rounded">
              <FolderOpen className="w-8 h-8 mx-auto mb-2 text-gray-400" />
              <p>Showcase your projects in Step 6</p>
            </div>
          )}
        </div>

        {/* Education */}
        <div>
          <h3 className="font-bold text-emerald-800 mb-3 flex items-center text-lg">
            <div className="w-2 h-2 bg-emerald-500 rounded-full mr-2"></div>
            Education
          </h3>
          {education && education.length > 0 ? (
            <div className="space-y-3">
              {education.map((edu, index) => (
                <div key={edu.id || index} className="bg-emerald-50 p-3 rounded-lg border-l-4 border-emerald-500" data-testid={`education-item-${index}`}>
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-semibold text-gray-900">
                        {edu.degree}{edu.field ? ` in ${edu.field}` : ''}
                      </h4>
                      <p className="text-emerald-600">{edu.institution}</p>
                    </div>
                    <div className="text-right text-sm">
                      {edu.end && <p className="bg-emerald-200 text-emerald-800 px-2 py-1 rounded">{edu.end}</p>}
                      {edu.location && <p className="text-gray-500 mt-1">{edu.location}</p>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-gray-500 italic text-center py-4 border-2 border-dashed border-gray-200 rounded">
              <GraduationCap className="w-6 h-6 mx-auto mb-2 text-gray-400" />
              <p>Add your education in Step 4</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
