# IronFuel - AI-Powered Fitness & Nutrition Platform

## Overview

IronFuel is a full-stack fitness application that provides AI-generated personalized meal plans and workout routines. Users authenticate via Replit Auth, set up their fitness profile (age, weight, goals, etc.), and receive customized nutrition and training plans powered by OpenAI. The app includes weight tracking with progress visualization.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state caching and synchronization
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style)
- **Charts**: Recharts for weight progress visualization
- **Build Tool**: Vite with HMR support

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript (ESM modules)
- **API Pattern**: RESTful endpoints defined in `shared/routes.ts` with Zod schemas for validation
- **Authentication**: Replit Auth (OpenID Connect) with Passport.js
- **Session Storage**: PostgreSQL-backed sessions via connect-pg-simple

### Data Storage
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM with drizzle-zod for schema validation
- **Schema Location**: `shared/schema.ts` contains all table definitions
- **Key Tables**:
  - `users` and `sessions` - Replit Auth requirements
  - `profiles` - User fitness data (age, height, weight, goals)
  - `meal_plans` - AI-generated weekly meal plans (JSONB)
  - `workout_plans` - AI-generated workout schedules (JSONB)
  - `weight_logs` - Weight tracking entries

### AI Integration
- **Provider**: OpenAI via Replit AI Integrations
- **Environment Variables**: `AI_INTEGRATIONS_OPENAI_API_KEY`, `AI_INTEGRATIONS_OPENAI_BASE_URL`
- **Features**: Meal plan generation, workout plan generation based on user profile data

### Project Structure
```
client/           # React frontend
  src/
    components/   # UI components (shadcn/ui)
    hooks/        # Custom React hooks (auth, profiles, plans)
    pages/        # Route components
    lib/          # Utilities and query client
server/           # Express backend
  replit_integrations/  # Auth, chat, image, audio modules
shared/           # Shared types, schemas, and route definitions
  models/         # Database model definitions
  schema.ts       # Drizzle table exports
  routes.ts       # API contract with Zod schemas
```

### Authentication Flow
1. User clicks login → redirects to `/api/login` (Replit OAuth)
2. On success, user session stored in PostgreSQL
3. Protected routes check `isAuthenticated` middleware
4. User data fetched via `/api/auth/user` endpoint

### Build & Deployment
- **Dev**: `npm run dev` - Runs Vite dev server with Express backend
- **Build**: `npm run build` - Builds client with Vite, bundles server with esbuild
- **Production**: `npm start` - Serves built files from `dist/`

## External Dependencies

### Required Services
- **PostgreSQL Database**: Required for sessions, users, and all app data. Connection via `DATABASE_URL` environment variable.
- **Replit Auth**: OIDC authentication. Requires `ISSUER_URL`, `REPL_ID`, and `SESSION_SECRET` environment variables.
- **OpenAI API**: AI-generated plans. Requires `AI_INTEGRATIONS_OPENAI_API_KEY` and `AI_INTEGRATIONS_OPENAI_BASE_URL`.

### Key NPM Packages
- `drizzle-orm` / `drizzle-kit` - Database ORM and migrations
- `@tanstack/react-query` - Data fetching and caching
- `openid-client` / `passport` - Authentication
- `zod` - Runtime validation
- `recharts` - Data visualization
- `shadcn/ui` components via Radix UI primitives