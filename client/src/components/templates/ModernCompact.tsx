import { ResumeData } from "../../types/resume";
import { Mail, Phone, MapPin, Globe, Linkedin, GraduationCap, Briefcase, Code, FolderOpen } from "lucide-react";

interface ModernCompactProps {
  data: ResumeData;
}

export default function ModernCompact({ data }: ModernCompactProps) {
  const { personalInfo, summary, experience, education, skills, projects } = data;

  return (
    <div className="font-sans text-gray-900 grid grid-cols-3 gap-6" style={{ fontFamily: 'Inter, sans-serif' }}>
      {/* Left Column */}
      <div className="col-span-1 space-y-6">
        {/* Contact Information */}
        <div className="bg-blue-50 p-4 rounded-lg">
          <h3 className="font-bold text-blue-900 mb-3 uppercase text-sm tracking-wide">Contact</h3>
          <div className="space-y-2 text-sm">
            {personalInfo.contact.email && (
              <div className="flex items-center text-gray-700" data-testid="text-email">
                <Mail className="w-4 h-4 mr-2 text-blue-600" />
                <span className="break-all">{personalInfo.contact.email}</span>
              </div>
            )}
            {personalInfo.contact.phone && (
              <div className="flex items-center text-gray-700" data-testid="text-phone">
                <Phone className="w-4 h-4 mr-2 text-blue-600" />
                {personalInfo.contact.phone}
              </div>
            )}
            {personalInfo.contact.location && (
              <div className="flex items-center text-gray-700" data-testid="text-location">
                <MapPin className="w-4 h-4 mr-2 text-blue-600" />
                {personalInfo.contact.location}
              </div>
            )}
            {personalInfo.contact.linkedin && (
              <div className="flex items-center text-gray-700" data-testid="text-linkedin">
                <Linkedin className="w-4 h-4 mr-2 text-blue-600" />
                <span className="break-all">{personalInfo.contact.linkedin}</span>
              </div>
            )}
            {personalInfo.contact.portfolio && (
              <div className="flex items-center text-gray-700" data-testid="text-portfolio">
                <Globe className="w-4 h-4 mr-2 text-blue-600" />
                <span className="break-all">{personalInfo.contact.portfolio}</span>
              </div>
            )}
          </div>
        </div>

        {/* Skills */}
        <div>
          <h3 className="font-bold text-blue-900 mb-3 uppercase text-sm tracking-wide border-b-2 border-blue-600 pb-1">
            Skills
          </h3>
          {skills && skills.length > 0 ? (
            <div className="space-y-1" data-testid="text-skills">
              {skills.map((skill, index) => (
                <div key={index} className="bg-gray-100 px-3 py-1 rounded text-sm font-medium">
                  {skill}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-gray-500 italic text-center py-4 border-2 border-dashed border-gray-200 rounded">
              <Code className="w-5 h-5 mx-auto mb-1 text-gray-400" />
              <p className="text-xs">Add skills in Step 5</p>
            </div>
          )}
        </div>

        {/* Education */}
        <div>
          <h3 className="font-bold text-blue-900 mb-3 uppercase text-sm tracking-wide border-b-2 border-blue-600 pb-1">
            Education
          </h3>
          {education && education.length > 0 ? (
            <div className="space-y-3">
              {education.map((edu, index) => (
                <div key={edu.id || index} className="text-sm" data-testid={`education-item-${index}`}>
                  <h4 className="font-semibold text-gray-900">
                    {edu.degree}
                  </h4>
                  {edu.field && <p className="text-gray-600">{edu.field}</p>}
                  <p className="text-gray-600">{edu.institution}</p>
                  {edu.end && <p className="text-gray-500 text-xs">{edu.end}</p>}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-gray-500 italic text-center py-4 border-2 border-dashed border-gray-200 rounded">
              <GraduationCap className="w-5 h-5 mx-auto mb-1 text-gray-400" />
              <p className="text-xs">Add education in Step 4</p>
            </div>
          )}
        </div>
      </div>

      {/* Right Column */}
      <div className="col-span-2 space-y-6">
        {/* Header */}
        <div className="border-b-2 border-blue-600 pb-4">
          <h1 className="text-2xl font-bold text-gray-900 mb-1" data-testid="text-name">
            {personalInfo.firstName} {personalInfo.lastName}
          </h1>
          <h2 className="text-lg text-blue-600 font-semibold" data-testid="text-title">
            {personalInfo.title}
          </h2>
        </div>

        {/* Professional Summary */}
        {summary ? (
          <div>
            <h3 className="font-bold text-blue-900 mb-2 uppercase text-sm tracking-wide">
              Professional Summary
            </h3>
            <p className="text-gray-700 text-sm leading-relaxed" data-testid="text-summary">{summary}</p>
          </div>
        ) : (
          <div className="text-gray-500 italic text-center py-6 border-2 border-dashed border-gray-200 rounded">
            <div className="mb-2">📝</div>
            <p className="text-sm">Add your professional summary in Step 2</p>
          </div>
        )}

        {/* Work Experience */}
        <div>
          <h3 className="font-bold text-blue-900 mb-3 uppercase text-sm tracking-wide border-b-2 border-blue-600 pb-1">
            Work Experience
          </h3>
          {experience && experience.length > 0 ? (
            <div className="space-y-4">
              {experience.map((exp, index) => (
                <div key={exp.id || index} data-testid={`experience-item-${index}`}>
                  <div className="flex justify-between items-start mb-1">
                    <div>
                      <h4 className="font-semibold text-gray-900">{exp.title}</h4>
                      <p className="text-blue-600 font-medium">{exp.company}</p>
                    </div>
                    <div className="text-right text-xs text-gray-500">
                      <p>{exp.start} - {exp.current ? 'Present' : exp.end}</p>
                      {exp.location && <p>{exp.location}</p>}
                    </div>
                  </div>
                  <ul className="list-disc list-inside space-y-1 text-sm text-gray-700 ml-2">
                    {exp.bullets.map((bullet, bulletIndex) => (
                      <li key={bulletIndex}>{bullet}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-gray-500 italic text-center py-6 border-2 border-dashed border-gray-200 rounded">
              <Briefcase className="w-6 h-6 mx-auto mb-2 text-gray-400" />
              <p className="text-sm">Add experience in Step 3</p>
            </div>
          )}
        </div>

        {/* Projects */}
        {projects && projects.length > 0 && (
          <div>
            <h3 className="font-bold text-blue-900 mb-3 uppercase text-sm tracking-wide border-b-2 border-blue-600 pb-1">
              Projects
            </h3>
            <div className="space-y-3">
              {projects.map((project, index) => (
                <div key={project.id || index} data-testid={`project-item-${index}`}>
                  <div className="flex justify-between items-start mb-1">
                    <h4 className="font-semibold text-gray-900">{project.name}</h4>
                    {project.link && (
                      <a href={project.link} className="text-blue-600 text-xs hover:underline">
                        View
                      </a>
                    )}
                  </div>
                  <p className="text-gray-600 text-sm mb-1">{project.description}</p>
                  {project.bullets && project.bullets.length > 0 && (
                    <ul className="list-disc list-inside space-y-1 text-sm text-gray-700 ml-2">
                      {project.bullets.map((bullet, bulletIndex) => (
                        <li key={bulletIndex}>{bullet}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
