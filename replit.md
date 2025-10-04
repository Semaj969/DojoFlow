# Martial Arts School Management SaaS

## Overview
Production-ready, multi-tenant B2B SaaS web application for martial arts schools with comprehensive management features including student tracking, class scheduling, kiosk check-in, membership billing, events, programs/ranks, media library, and announcements.

## Recent Changes
- **2025-10-03**: Implemented full user management UI in Settings > Users tab with role editing for owners/admins
- **2025-10-03**: Updated instructor permissions to view everything except billing (added viewMemberships, viewReports)
- **2025-10-03**: Removed front_desk from viewBilling permission (now only owner/admin can view billing)
- **2025-10-03**: Added sample data generation feature in Settings > Testing tab for easy UI testing
- **2025-10-03**: Fixed authentication bugs: owner role assignment for first/no-owner users, email conflict handling
- **2025-10-03**: Enhanced attendance system with student names display and AttendanceDialog for bulk marking
- **2025-10-03**: Implemented CSV student import with validation and error handling
- **2025-10-03**: Added AI-powered suggestions feature with OpenAI GPT-5 integration for curriculum, revenue optimization, and personalized advice
- **2025-10-03**: Implemented customizable gym name display in sidebar from tenant settings
- **2025-10-03**: Implemented comprehensive role-based access control (RBAC) with Owner, Admin, Instructor, and Front Desk roles
- **2025-10-03**: Added tenant settings management with database persistence
- **2025-10-03**: Applied permission middleware to all API routes

## Architecture
### Tech Stack
- **Frontend**: React + Vite + Wouter + TanStack Query + shadcn/ui + Tailwind CSS
- **Backend**: Express.js + TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: Replit OIDC Auth
- **Payments**: Stripe (API keys required for billing features)

### Multi-Tenancy
- Tenant isolation enforced at storage layer
- All database operations scoped by tenantId
- Users belong to a single tenant (stored in users table)

### Role-Based Access Control (RBAC)
#### Roles (Hierarchy: Owner > Admin > Instructor > Front Desk)
- **Owner**: Full system access including settings and user management
- **Admin**: All management features except system settings
- **Instructor**: Class management, attendance, student viewing
- **Front Desk**: Basic operations like check-in and viewing

#### Permissions by Role
```typescript
Owner: All permissions (full system access)
Admin: manageStudents, viewStudents, managePrograms, viewPrograms, manageClasses, viewClasses, viewAttendance, manageMemberships, viewMemberships, manageBilling, viewBilling, manageEvents, viewEvents, manageAnnouncements, viewAnnouncements, viewReports, viewBasicReports, viewUsers, manageUsers
Instructor: viewStudents, viewPrograms, manageClasses, viewClasses, viewAttendance, viewMemberships, viewEvents, viewAnnouncements, viewReports, viewBasicReports, viewUsers
  - Can view everything EXCEPT billing (no viewBilling or manageBilling)
  - Can view user list but cannot manage user roles
Front Desk: viewStudents, viewClasses, viewAttendance, viewMemberships, viewEvents, viewAnnouncements
  - Basic operations: check-in, viewing students and classes
```

#### Protected Routes
All API routes protected with `requirePermission` middleware:
- Students: viewStudents/manageStudents
- Programs/Ranks: viewPrograms/managePrograms
- Classes: viewClasses/manageClasses
- Attendance: viewAttendance
- Memberships: viewMemberships/manageMemberships
- Billing: viewBilling/manageBilling (instructors CANNOT access)
- Events: viewEvents/manageEvents
- Announcements: viewAnnouncements/manageAnnouncements
- Dashboard: viewBasicReports/viewReports
- Users: viewUsers (view list) / manageUsers (change roles)
- Settings: viewSettings/manageSettings

### Database Schema
**Core Tables**:
- `users` - User accounts with role and tenantId
- `students` - Student profiles with guardian info
- `programs` - Martial arts programs (e.g., Karate, BJJ)
- `ranks` - Belt/rank system per program
- `classes` - Class schedules
- `enrollments` - Student class enrollments
- `attendance` - Check-in records
- `membership_plans` - Subscription plans with Stripe integration
- `events` - School events
- `registrations` - Event registrations
- `announcements` - School announcements
- `tenant_settings` - Per-tenant configuration (JSONB fields)

## Key Features
### Implemented
1. **Student Management**: CRUD with pagination, guardian info, emergency contacts, CSV import
2. **Programs & Ranks**: Belt progression system with promotion tracking
3. **Class Scheduling**: Recurring classes with enrollment management
4. **Kiosk Check-in**: QR code and PIN-based attendance (no auth required on kiosk endpoint)
5. **Dashboard Analytics**: Real-time stats (students, attendance, revenue)
6. **Membership Plans**: Stripe-integrated subscription plans
7. **AI-Powered Suggestions**: OpenAI GPT-5 integration for curriculum design, revenue optimization, and personalized business advice
8. **Customizable Branding**: Gym name customization in settings, displayed in sidebar navigation
9. **Events**: Event creation and registration
10. **Announcements**: School-wide announcements
11. **User Management**: Full user list with role management (Settings > Users tab)
    - Owners/Admins: Can view and change user roles
    - Instructors: Can view user list (read-only)
    - Role dropdown with 4 options: Owner, Admin, Instructor, Front Desk
    - Permission levels info box explaining capabilities
12. **Tenant Settings**: Customizable school settings with database persistence
13. **Sample Data Generator**: One-click test data creation (30 students, 2 programs, 14 classes)

### AI-Powered Suggestions
The application integrates OpenAI GPT-5 for intelligent business recommendations:

**Features:**
- **Curriculum Generation**: Create structured training curricula with weekly breakdowns, techniques, drills, and assessment criteria
- **Revenue Optimization**: Get AI-powered business strategies to increase revenue with implementation steps and impact estimates
- **Personalized Advice**: Ask AI for specific guidance on school management, student retention, marketing, etc.

**Implementation:**
- `server/openai.ts` - OpenAI service layer with GPT-5 integration
- API routes with RBAC:
  - POST `/api/ai/curriculum` - Requires `managePrograms` permission
  - POST `/api/ai/revenue` - Requires `viewReports` permission
  - POST `/api/ai/advice` - Requires `viewBasicReports` permission
- Frontend: `/ai-suggestions` page with three tabs (Curriculum, Revenue, Ask AI)
- Uses school context (name, student count, programs) for personalized recommendations

**Requirements:**
- `OPENAI_API_KEY` environment variable

### Stripe Integration
- Subscription creation via Stripe API
- Webhook handler for payment events (subscription updates, invoice payments)
- Requires STRIPE_SECRET_KEY and VITE_STRIPE_PUBLIC_KEY env vars

### Authentication Flow
1. Users authenticate via Replit OIDC
2. First login creates user record:
   - If first user in tenant OR no owner exists → 'owner' role
   - Otherwise → 'instructor' role (default)
3. Email conflicts handled by updating user ID (preserves role)
4. Subsequent logins update profile, preserve role
5. All API requests validate authentication + permissions

### Sample Data Generation
**Feature**: Settings > Testing tab provides one-click sample data generation
**Access**: All authenticated users (testing/development feature)
**Creates**:
- 30 students with status='active', PINs, barcodes, emails, phones
- 2 programs: Karate (8 ranks) and BJJ (5 ranks) = 13 total ranks
- 14 classes: 7 days × 2 classes/day (Morning Karate 9:00 AM, Evening BJJ 6:00 PM)
- All 30 students enrolled in their program's classes
- Deterministic 70% attendance for past classes (every 3rd student skips)

**Implementation**: `/api/admin/generate-sample-data` endpoint
**Cache Handling**: Auto-invalidates dashboard stats, students, programs, and classes queries

## File Structure
- `server/routes.ts` - API endpoints with RBAC protection
- `server/storage.ts` - Data access layer with tenant isolation
- `server/rbac.ts` - Permission middleware and role definitions
- `server/replitAuth.ts` - OIDC authentication setup
- `shared/schema.ts` - Database schema and Zod validation
- `client/src/pages/` - Frontend pages (dashboard, students, classes, etc.)
- `client/src/components/ui/` - shadcn UI components

## Development Guidelines
- Always use storage interface for CRUD operations (tenant-scoped)
- Validate request bodies with Zod schemas
- Apply `requirePermission` middleware to all authenticated routes
- Use TanStack Query for data fetching with proper cache invalidation
- Add `data-testid` attributes for testing
- Follow existing code patterns and conventions

## Testing
- Kiosk check-in endpoint (`/api/attendance/checkin`) is unauthenticated by design
- All other endpoints require authentication + appropriate permissions
- Stripe webhook endpoint bypasses auth but validates signatures

## Integrations
### Configured
- **Resend** (Email): Set up for transactional emails and notifications (connection:conn_resend_01K6PWE9Z7716Y1A56RP7HV8XA)
- **Object Storage**: Blueprint added for media library (needs bucket setup via Object Storage pane)

### Pending User Setup
- **Twilio** (SMS): User dismissed during setup - if needed, user should configure via integrations or provide API credentials as secrets
- **Cloud Storage Connectors**: Microsoft (Outlook, OneDrive, SharePoint), Google (Gmail, Drive), Dropbox, Box - buttons in Settings > Integrations tab return 404 (need proper integration flow implementation)

## Environment Variables
Required:
- `DATABASE_URL` - PostgreSQL connection string
- `SESSION_SECRET` - Session encryption key
- `STRIPE_SECRET_KEY` - Stripe API key (for billing)
- `VITE_STRIPE_PUBLIC_KEY` - Stripe publishable key (frontend)
- `OPENAI_API_KEY` - OpenAI API key (for AI suggestions)

Optional (for object storage):
- `PUBLIC_OBJECT_SEARCH_PATHS` - Comma-separated paths for public assets (set after creating bucket)
- `PRIVATE_OBJECT_DIR` - Directory for private objects (set after creating bucket)

## Deployment Notes
- Application runs on port 5000
- Frontend and backend served from same Express server
- Database migrations handled by Drizzle: `npm run db:push`
- Multi-tenant data isolation enforced at application layer
