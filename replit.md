# Overview

This is an AI Resume Builder web application that allows users to create professional resumes with AI assistance. The application features a modern React frontend with multiple resume templates, real-time preview capabilities, and AI-powered content generation. Users can input their personal information, work experience, education, and skills through a multi-step form interface, while getting AI suggestions for summaries, bullet points, and skills. The final resume can be exported as a PDF with professional formatting.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The frontend is built with React and TypeScript, using a component-based architecture with modern hooks and state management patterns. The UI is styled with TailwindCSS and shadcn/ui components for consistent, professional design. The application uses Wouter for client-side routing and TanStack Query for server state management and API calls.

Key architectural decisions:
- **React Hooks Pattern**: Custom hooks like `useResumeData` and `useAutoSave` encapsulate complex state logic and side effects
- **Form-First Design**: Multi-step wizard interface guides users through resume creation with real-time validation
- **Template System**: Pluggable resume template components (ClassicProfessional, ModernCompact, CreativePortfolio) for different styling options
- **Live Preview**: Split-screen design with form panel and preview panel for immediate visual feedback

## Backend Architecture  
The backend uses Express.js with TypeScript in an ESM setup. It follows a service-oriented architecture with clear separation between routing, business logic, and data access layers.

Key architectural decisions:
- **Service Layer Pattern**: OpenAI service handles AI integration, PDF service manages document generation, storage service abstracts data persistence
- **Memory Storage**: Simple in-memory storage implementation for development, designed to be easily replaceable with database storage
- **RESTful API Design**: Clean API endpoints for templates, auto-save, AI generation, and PDF export
- **Middleware Pipeline**: Express middleware for logging, error handling, and request processing

## Data Storage
The application uses a hybrid storage approach with both temporary session storage and persistent resume data management.

Storage design decisions:
- **Session-Based Auto-Save**: Automatic saving of work-in-progress data using session IDs for data recovery
- **Drizzle ORM**: Type-safe database interactions with PostgreSQL support for production deployments
- **Schema Validation**: Zod schemas ensure data integrity and type safety across client-server boundaries
- **JSON Storage**: Flexible storage of complex nested data structures (experience, education, projects)

## AI Integration
OpenAI integration provides intelligent content generation and suggestions throughout the resume building process.

AI service architecture:
- **Structured Prompting**: System prompts designed for consistent, professional resume content generation
- **Multiple AI Endpoints**: Separate endpoints for full resume generation, summary creation, bullet point optimization, and skill suggestions
- **Context-Aware Generation**: AI considers user's existing information and target job requirements
- **Fallback Handling**: Graceful degradation when AI services are unavailable

## PDF Generation
Server-side PDF generation using Puppeteer for high-quality document export.

PDF service decisions:
- **HTML-to-PDF Pipeline**: Resume templates rendered as HTML, then converted to PDF with precise formatting control
- **Template Consistency**: Same React components used for preview and PDF generation ensure visual consistency
- **Print Optimization**: PDF-specific styling and layout optimizations for professional document output

# External Dependencies

## Core Framework Dependencies
- **React & TypeScript**: Frontend framework with type safety
- **Express.js**: Backend web framework
- **Vite**: Build tool and development server with HMR support
- **TailwindCSS**: Utility-first CSS framework for responsive design

## UI Component Library
- **shadcn/ui**: Pre-built, accessible React components built on Radix UI primitives
- **Radix UI**: Low-level UI primitives for accessibility and keyboard navigation
- **Lucide React**: Icon library for consistent iconography

## Data Management
- **Drizzle ORM**: Type-safe database toolkit with PostgreSQL support
- **Neon Database**: Serverless PostgreSQL database provider
- **Zod**: Schema validation and type inference
- **TanStack Query**: Server state management and caching

## AI and Document Generation  
- **OpenAI API**: AI content generation for resume optimization
- **Puppeteer**: Headless Chrome for PDF generation from HTML

## Development and Deployment
- **Replit Integration**: Custom Vite plugins for Replit environment support
- **PostCSS & Autoprefixer**: CSS processing and vendor prefixing
- **ESBuild**: Fast bundling for production builds