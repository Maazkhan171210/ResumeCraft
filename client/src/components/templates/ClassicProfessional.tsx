import { ResumeData } from "../../types/resume";
import { Mail, Phone, MapPin, Globe, Linkedin, GraduationCap, Briefcase, Code, FolderOpen } from "lucide-react";

interface ClassicProfessionalProps {
  data: ResumeData;
}

export default function ClassicProfessional({ data }: ClassicProfessionalProps) {
  const { personalInfo, summary, experience, education, skills, projects } = data;

  return (
    <div className="font-serif text-gray-900 space-y-6" style={{ fontFamily: 'Lora, serif' }}>
      {/* Header */}
      <div className="text-center border-b-2 border-gray-300 pb-6">
        <h1 className="text-3xl font-bold mb-2" data-testid="text-name">
          {personalInfo.firstName} {personalInfo.lastName}
        </h1>
        <h2 className="text-xl text-gray-700 mb-4" data-testid="text-title">
          {personalInfo.title}
        </h2>
        <div className="flex justify-center items-center flex-wrap gap-4 text-sm text-gray-600">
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
        </div>
        <div className="flex justify-center items-center flex-wrap gap-4 text-sm text-gray-600 mt-2">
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

      {/* Professional Summary */}
      {summary ? (
        <div>
          <h3 className="text-lg font-semibold border-b border-gray-200 pb-2 mb-3">
            Professional Summary
          </h3>
          <p className="text-gray-700 leading-relaxed" data-testid="text-summary">{summary}</p>
        </div>
      ) : (
        <div className="text-gray-500 italic text-center py-8 border-2 border-dashed border-gray-200 rounded">
          <div className="mb-2">📝</div>
          <p>Complete Step 2 to add your professional summary</p>
          <p className="text-sm mt-1">AI will help craft a compelling summary tailored to your experience</p>
        </div>
      )}

      {/* Work Experience */}
      <div>
        <h3 className="text-lg font-semibold border-b border-gray-200 pb-2 mb-3">
          Work Experience
        </h3>
        {experience && experience.length > 0 ? (
          <div className="space-y-4">
            {experience.map((exp, index) => (
              <div key={exp.id || index} data-testid={`experience-item-${index}`}>
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="font-semibold">{exp.title}</h4>
                    <p className="text-gray-600 font-medium">{exp.company}</p>
                  </div>
                  <div className="text-right text-sm text-gray-600">
                    <p>{exp.start} - {exp.current ? 'Present' : exp.end}</p>
                    {exp.location && <p>{exp.location}</p>}
                  </div>
                </div>
                <ul className="list-disc list-inside space-y-1 text-gray-700">
                  {exp.bullets.map((bullet, bulletIndex) => (
                    <li key={bulletIndex} className="leading-relaxed">{bullet}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-gray-500 italic text-center py-8 border-2 border-dashed border-gray-200 rounded">
            <Briefcase className="w-8 h-8 mx-auto mb-2 text-gray-400" />
            <p>Complete Step 3 to add your work experience</p>
            <p className="text-sm mt-1">AI will generate impact-focused bullet points with metrics</p>
          </div>
        )}
      </div>

      {/* Education */}
      <div>
        <h3 className="text-lg font-semibold border-b border-gray-200 pb-2 mb-3">
          Education
        </h3>
        {education && education.length > 0 ? (
          <div className="space-y-3">
            {education.map((edu, index) => (
              <div key={edu.id || index} className="flex justify-between" data-testid={`education-item-${index}`}>
                <div>
                  <h4 className="font-semibold">
                    {edu.degree}{edu.field ? ` in ${edu.field}` : ''}
                  </h4>
                  <p className="text-gray-600">{edu.institution}</p>
                </div>
                <div className="text-right text-sm text-gray-600">
                  {edu.end && <p>{edu.end}</p>}
                  {edu.location && <p>{edu.location}</p>}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-gray-500 italic text-center py-6 border-2 border-dashed border-gray-200 rounded">
            <GraduationCap className="w-6 h-6 mx-auto mb-2 text-gray-400" />
            <p>Complete Step 4 to add your education</p>
          </div>
        )}
      </div>

      {/* Technical Skills */}
      <div>
        <h3 className="text-lg font-semibold border-b border-gray-200 pb-2 mb-3">
          Technical Skills
        </h3>
        {skills && skills.length > 0 ? (
          <p className="text-gray-700 leading-relaxed" data-testid="text-skills">
            {skills.join(', ')}
          </p>
        ) : (
          <div className="text-gray-500 italic text-center py-6 border-2 border-dashed border-gray-200 rounded">
            <Code className="w-6 h-6 mx-auto mb-2 text-gray-400" />
            <p>Complete Step 5 to add your skills</p>
            <p className="text-sm mt-1">AI will suggest relevant skills for your role</p>
          </div>
        )}
      </div>

      {/* Projects */}
      <div>
        <h3 className="text-lg font-semibold border-b border-gray-200 pb-2 mb-3">
          Projects
        </h3>
        {projects && projects.length > 0 ? (
          <div className="space-y-4">
            {projects.map((project, index) => (
              <div key={project.id || index} data-testid={`project-item-${index}`}>
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-semibold">{project.name}</h4>
                  {project.link && (
                    <a href={project.link} className="text-blue-600 text-sm hover:underline">
                      View Project
                    </a>
                  )}
                </div>
                <p className="text-gray-600 mb-2">{project.description}</p>
                {project.bullets && project.bullets.length > 0 && (
                  <ul className="list-disc list-inside space-y-1 text-gray-700">
                    {project.bullets.map((bullet, bulletIndex) => (
                      <li key={bulletIndex} className="leading-relaxed">{bullet}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-gray-500 italic text-center py-6 border-2 border-dashed border-gray-200 rounded">
            <FolderOpen className="w-6 h-6 mx-auto mb-2 text-gray-400" />
            <p>Complete Step 6 to add your projects</p>
          </div>
        )}
      </div>
    </div>
  );
}
