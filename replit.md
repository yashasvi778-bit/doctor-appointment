# MedBook - Medical Appointment Booking System

## Overview

MedBook is a full-stack web application designed for booking medical appointments. It provides a comprehensive platform where patients can browse doctors, view their specializations, and book appointments while doctors can manage their availability and appointments. The system features a modern UI built with React and shadcn/ui components, a robust backend using Express.js, and PostgreSQL database with Drizzle ORM for data management.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack React Query for server state management
- **UI Library**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom medical-themed color palette
- **Build Tool**: Vite for fast development and optimized builds
- **Form Handling**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js with middleware for JSON parsing and logging
- **Authentication**: Replit Auth with OpenID Connect integration
- **Session Management**: Express sessions with PostgreSQL storage
- **API Design**: RESTful endpoints with proper error handling
- **Development Server**: Hot reload with tsx for TypeScript execution

### Database Architecture
- **Database**: PostgreSQL (via Neon serverless)
- **ORM**: Drizzle ORM with TypeScript-first approach
- **Migrations**: Drizzle Kit for schema management
- **Connection Pooling**: Neon serverless connection pooling

## Key Components

### Authentication System
- **Provider**: Replit Auth with OpenID Connect
- **Session Storage**: PostgreSQL-backed sessions table
- **User Management**: Automatic user creation and profile management
- **Authorization**: Role-based access control (patient/doctor)

### Database Schema
- **Users**: Core user information with profile data
- **Doctors**: Extended doctor profiles with specializations
- **Specializations**: Medical specialties lookup table
- **Appointments**: Appointment booking with status tracking
- **Doctor Availability**: Time slot management for doctors
- **Sessions**: Secure session storage (required for Replit Auth)

### API Endpoints
- **Authentication**: `/api/auth/user` for user profile retrieval
- **Specializations**: CRUD operations for medical specialties
- **Doctors**: Doctor profile management and search
- **Appointments**: Booking, status updates, and retrieval
- **Availability**: Doctor schedule management

### UI Components
- **Navigation**: Responsive navigation with user authentication state
- **Doctor Cards**: Reusable doctor profile display components
- **Appointment Cards**: Appointment status and details display
- **Booking Modal**: Interactive appointment booking form
- **Form Components**: Validated forms using React Hook Form and Zod

## Data Flow

1. **User Authentication**: Users authenticate via Replit Auth, creating or updating user profiles
2. **Doctor Discovery**: Patients browse doctors by specialization and location
3. **Appointment Booking**: Patients select time slots and book appointments
4. **Appointment Management**: Both parties can view and manage appointments
5. **Real-time Updates**: TanStack Query handles cache invalidation and real-time data synchronization

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: PostgreSQL database connection
- **drizzle-orm**: Type-safe database operations
- **express**: Web server framework
- **react**: Frontend framework
- **@tanstack/react-query**: Server state management
- **wouter**: Lightweight routing
- **zod**: Runtime type validation

### UI Dependencies
- **@radix-ui/***: Accessible component primitives
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Component variant management
- **react-hook-form**: Form state management
- **date-fns**: Date manipulation utilities

### Authentication Dependencies
- **openid-client**: OpenID Connect implementation
- **passport**: Authentication middleware
- **express-session**: Session management
- **connect-pg-simple**: PostgreSQL session store

## Deployment Strategy

### Development Environment
- **Platform**: Replit with Node.js 20 and PostgreSQL 16 modules
- **Development Server**: Vite dev server with HMR
- **Backend Server**: tsx for TypeScript execution with auto-reload
- **Database**: Provisioned PostgreSQL instance with environment variable configuration

### Production Build
- **Frontend**: Vite production build to `dist/public`
- **Backend**: esbuild compilation to `dist/index.js`
- **Deployment**: Replit autoscale deployment target
- **Port Configuration**: Backend serves on port 5000, exposed as port 80

### Environment Configuration
- **DATABASE_URL**: PostgreSQL connection string
- **SESSION_SECRET**: Session encryption key
- **REPLIT_DOMAINS**: Allowed domains for auth
- **ISSUER_URL**: OpenID Connect issuer URL

## Changelog

Changelog:
- June 18, 2025. Initial setup with independent authentication system
- June 18, 2025. Enhanced dashboard with working functionality, helpline contact, and patient reviews
- June 18, 2025. Fixed SelectItem component errors and implemented proper doctor filtering
- June 18, 2025. Added ML disease prediction system with symptom-based analysis and BMI calculator
- June 18, 2025. Completed health assessment center with 20 symptoms, 8 diseases, and AI prediction algorithms
- June 18, 2025. Implemented comprehensive prescription management system with medication library, prescription tracking, and doctor-patient workflow
- June 18, 2025. Removed all prescription functionality per user request and fixed BMI calculator JSON parsing
- June 18, 2025. Added dark mode functionality with theme toggle and personal info section displaying user profile details

## User Preferences

Preferred communication style: Simple, everyday language.