# Omniq - Replit Configuration

## Overview

Omniq is a comprehensive exam preparation platform that provides AI-powered practice questions, personalized tutoring, and progress tracking for various standardized tests (IELTS, TOEFL, CELPIP, CAE). Built with the philosophy that "Average Gets You Nowhere. Omniq Gets You Ready", the application features a modern React frontend with Express.js backend, utilizing OpenAI for intelligent question generation and tutoring capabilities.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for fast development and optimized builds
- **UI Library**: Shadcn/ui components with Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens
- **State Management**: TanStack Query for server state management
- **Routing**: Wouter for lightweight client-side routing

### Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with structured route handlers
- **Middleware**: Custom logging and error handling

### Key Design Decisions
- **Monorepo Structure**: Single repository with client/server/shared directories for code organization
- **Type Safety**: Full TypeScript implementation across frontend and backend
- **Component System**: Modular UI components with consistent design system
- **Development Experience**: Hot module replacement and runtime error overlays for rapid development

## Key Components

### Frontend Components
- **Header**: Navigation and user interface
- **Question Display**: Interactive question presentation with timer functionality
- **Progress Charts**: Visual progress tracking with circular progress indicators
- **AI Tutor Modal**: Chat interface for AI-powered tutoring sessions
- **Weakness Analysis**: Personalized learning insights and recommendations

### Backend Services
- **OpenAI Integration**: Question generation, answer explanation, and tutoring chat
- **Storage Layer**: Abstracted data persistence with in-memory implementation
- **Route Handlers**: Structured API endpoints for questions, sessions, and user progress

### Shared Schema
- **Database Models**: User, questions, practice sessions, and progress tracking
- **Validation**: Zod schemas for type-safe data validation
- **Type Definitions**: Shared TypeScript interfaces between client and server

## Data Flow

1. **Question Generation**: User selects exam type and difficulty → AI generates contextual questions → Questions stored and served to frontend
2. **Practice Sessions**: User answers questions → Responses tracked with timing → Progress calculated and stored
3. **AI Tutoring**: User asks questions → OpenAI processes context → Conversational responses provided
4. **Progress Tracking**: Session data aggregated → Weakness analysis performed → Personalized recommendations generated

## External Dependencies

### Core Dependencies
- **OpenAI API**: GPT-4o model for question generation and tutoring
- **Neon Database**: PostgreSQL-compatible serverless database (configured but not yet implemented)
- **Drizzle ORM**: Type-safe database operations with PostgreSQL dialect

### UI and Development
- **Radix UI**: Accessible component primitives
- **Tailwind CSS**: Utility-first styling framework
- **React Hook Form**: Form management with validation
- **Date-fns**: Date manipulation utilities

### Development Tools
- **Vite**: Build tool with HMR and optimization
- **ESBuild**: Fast TypeScript compilation for production
- **TSX**: TypeScript execution for development server

## Deployment Strategy

### Development
- **Local Development**: `npm run dev` starts both frontend and backend with hot reloading
- **Type Checking**: `npm run check` validates TypeScript across the entire codebase
- **Database Migrations**: `npm run db:push` applies schema changes

### Production Build
- **Frontend**: Vite builds optimized static assets to `dist/public`
- **Backend**: ESBuild bundles server code to `dist/index.js`
- **Deployment Preparation**: Run `./build-deploy.sh` to build and validate files for Autoscale deployment
- **Deployment**: Requires Autoscale deployment type with `npm start` command (not Static deployment)

### Environment Configuration
- **DATABASE_URL**: PostgreSQL connection string for Drizzle ORM
- **OPENAI_API_KEY**: Required for AI-powered features
- **NODE_ENV**: Environment detection for build optimization

## Changelog
- July 02, 2025. Initial setup
- July 02, 2025. Added separate Questions page for browsing and generating practice questions, updated navigation to include 4 distinct pages (Practice, Questions, Progress, AI Tutor)
- July 08, 2025. Transformed AI Tutor page into modern messaging interface with WhatsApp-like design, integrated OpenAI API for intelligent responses, changed app name from ExamCoach AI to PrepAI
- July 08, 2025. Complete EdTech redesign with modern educational color scheme, gradient backgrounds, interactive animations, and professional UI components optimized for learning experience
- July 08, 2025. Fixed deployment issue by creating build-deploy.sh script that copies client files from dist/public to dist/ for proper Replit deployment structure
- July 21, 2025. Major rebrand from PrepAI to Omniq with motto "Average Gets You Nowhere. Omniq Gets You Ready", updated color palette to emerald/blue theme inspired by Duolingo, Notion, and Replit, modernized typography and UI components
- July 28, 2025. Implemented full Replit OAuth authentication system with PostgreSQL database integration, created landing page for unauthenticated users, added user management with database storage, implemented authentication middleware and protected routes
- July 31, 2025. Updated design to blue-orange EdTech color scheme without gradients for clean, professional educational platform appearance
- July 31, 2025. Complete transformation to NMT (Ukrainian National Multidisciplinary Test) preparation platform with full practice test flow: NMT practice tests → results analysis → AI tutor with personalized guidance based on test performance
- July 31, 2025. Implemented comprehensive Ukrainian localization system with translation framework covering navigation, practice tests, results pages, AI tutor, and landing page content
- July 31, 2025. Switched to English-first platform with Ukrainian language option via language selector, added AI chat popup for individual questions during practice tests
- July 31, 2025. Fixed logo consistency - graduation cap icon now appears uniformly across all pages (landing, practice, results, AI tutor), made all main NMT functionalities accessible without authentication
- July 31, 2025. Implemented comprehensive multi-country test selection system: users now select country (Ukraine/USA/Poland) → test type (NMT/SAT/Matura) → practice flow with localized content and AI tutor integration
- July 31, 2025. Updated landing page hero messaging to emphasize multi-country support with new tagline "Average Gets You Nowhere. Omniq Gets You Ready" and clear description of supported tests (NMT, SAT, Matura)
- July 31, 2025. Enhanced landing page with clickable country selection buttons (Ukraine/USA/Poland) and updated feature descriptions to highlight complete exam practice tests and smart progress tracking
- July 31, 2025. Completed comprehensive Matura Practice Journey for Poland: full practice test with Polish/Math/English sections, CKE exam standards, Basic/Extended levels, percentage scoring system, detailed results analysis with Polish grading scale (1-5), and AI tutor integration with personalized study recommendations in Polish language
- July 31, 2025. Finalized complete multi-country exam platform: Ukraine (NMT), USA (SAT), Poland (Matura) with full practice journeys, results analysis, and AI tutor integration. All exam types feature demo questions with fallback system for API quota limits. Platform ready for production deployment.
- July 31, 2025. Fixed deployment configuration issues: updated build-deploy.sh script for Autoscale deployment, created comprehensive deployment guide explaining that this full-stack Express.js app requires Autoscale (not Static) deployment with proper npm start command and build structure validation.
- July 31, 2025. Resolved deployment failures by creating detailed fix guide (DEPLOYMENT_FIX_GUIDE.md) - the root cause was incorrect deployment type configuration (Static vs Autoscale). Build process and file structure are correct; only manual Replit deployment settings need to be changed from Static to Autoscale deployment type.
- July 31, 2025. Added comprehensive Canada support as fourth country option with three provincial exam systems: Alberta Diploma Exams (Grade 12), Ontario OSSLT (Grade 10 literacy), and BC Literacy/Numeracy Assessments. Features complete practice journeys, Canadian grading scale (A+ to F), province-specific AI tutoring with Canadian curriculum context, and bilingual support with Canadian spelling (favour, analyse). All integrated with existing multi-country platform architecture.
- August 01, 2025. Completed progress tracking system overhaul: fixed user authentication flow for practice sessions, implemented comprehensive progress updates after test completion, removed outdated IELTS/TOEFL/CAE exam logic, updated Questions page with current exam types (NMT, SAT, Matura, Canadian exams), and ensured consistent design between authenticated and unauthenticated states. All practice tests now properly save user progress when logged in via Replit OAuth.

## User Preferences

Preferred communication style: Simple, everyday language.