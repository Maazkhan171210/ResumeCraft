# AI Resume Builder

A modern, professional resume builder web application built with React and Node.js. Create stunning resumes with multiple professional templates, live preview, and PDF export functionality.

## Features

- **Multi-Step Builder**: 7-step guided resume creation process
  1. Personal Information
  2. Professional Summary
  3. Work Experience
  4. Education
  5. Skills
  6. Projects
  7. Review & Templates

- **Professional Templates**:
  - **Classic Professional**: Clean serif design with traditional ATS-friendly layout
  - **Modern Compact**: Two-column design with bold headers and efficient space usage
  - **Creative Portfolio**: Color accent design with project focus and modern styling

- **Live Preview**: See your resume update in real-time as you fill out the form
- **PDF Export**: Export your resume as a high-quality PDF with proper formatting
- **Auto-Save**: Automatic saving of your progress with real-time status indicator
- **Responsive Design**: Works perfectly on desktop and mobile devices
- **Template Switching**: Switch between templates anytime and see instant preview

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **TailwindCSS** for styling
- **shadcn/ui** components for consistent UI
- **Vite** for fast development and building
- **Wouter** for client-side routing
- **TanStack Query** for server state management

### Backend
- **Node.js** with Express.js
- **TypeScript** with ESM modules
- **Puppeteer** for PDF generation
- **In-memory storage** for development
- **Zod** for schema validation

## Setup Instructions

### Prerequisites
- Node.js 18 or higher
- npm or yarn package manager

### Installation

1. **Clone and install dependencies**:
   ```bash
   git clone <repository-url>
   cd ai-resume-builder
   npm install
   ```

2. **Start the development server**:
   ```bash
   npm run dev
   ```

3. **Open your browser**:
   Navigate to `http://localhost:5000` to access the application

The application runs both frontend and backend on the same port (5000) for simplicity.

## Project Structure

```
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   │   ├── templates/  # Resume templates
│   │   │   ├── ui/         # shadcn/ui components
│   │   │   └── ...
│   │   ├── hooks/          # Custom React hooks
│   │   ├── pages/          # Application pages
│   │   ├── types/          # TypeScript type definitions
│   │   └── lib/            # Utility functions
├── server/                 # Backend Express application
│   ├── routes.ts           # API routes
│   ├── services/           # Business logic services
│   └── storage.ts          # Data storage interface
├── shared/                 # Shared schemas and types
└── package.json
```

## How to Use

1. **Personal Information**: Fill in your basic contact details and professional title
2. **Summary**: Write or craft a compelling professional summary
3. **Experience**: Add your work history with detailed bullet points
4. **Education**: Include your educational background
5. **Skills**: List your technical and soft skills
6. **Projects**: Showcase your key projects and achievements
7. **Review**: Choose your template and export your resume as PDF

## Features in Detail

### Auto-Save
- Automatically saves your progress every second
- Real-time status indicator shows save state
- Data persists across browser sessions
- No data loss even if you close the browser

### Template System
- Three professionally designed templates
- Live preview updates immediately when switching templates
- PDF export matches the selected template exactly
- Icons and styling preserved in PDF output

### PDF Export
- High-quality PDF generation using Puppeteer
- Proper A4 formatting with professional margins
- All icons and styling preserved
- Automatic filename generation

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server

### Key Technologies Used

- **React Hooks**: Modern state management with useState, useEffect, and custom hooks
- **TypeScript**: Full type safety across frontend and backend
- **TailwindCSS**: Utility-first CSS framework for rapid styling
- **Puppeteer**: Headless Chrome for PDF generation
- **Express.js**: Lightweight web framework for API routes
- **Zod**: Schema validation for type-safe data handling

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details."# ResumeCraft" 
