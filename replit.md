# Restaurant Recommendation Chat Application

## Overview

This is a full-stack chat application that provides personalized restaurant recommendations using AI. Users can interact with a conversational interface to find restaurants based on their preferences, dietary restrictions, location, and other criteria. The application features a modern React frontend with a Node.js/Express backend, using PostgreSQL for data persistence.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: Angular with TypeScript using Angular CLI as the build tool
- **UI Components**: Angular Material component library with custom components
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **State Management**: Angular Services with RxJS for reactive state management
- **Routing**: Angular Router for client-side routing
- **Form Handling**: Angular Reactive Forms with custom validation

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Pattern**: RESTful API with JSON responses
- **Error Handling**: Centralized error middleware with proper HTTP status codes
- **Logging**: Custom request/response logging with timing information

### Data Storage Solutions
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Connection**: Neon Database serverless PostgreSQL connection
- **Fallback Storage**: In-memory storage implementation for development/testing

### Database Schema Design
- **Restaurants**: Core restaurant data with cuisine, location, pricing, ratings, and features
- **Conversations**: Chat session management tied to user IDs
- **Messages**: Chat messages with support for different message types (text, preferences, restaurants, ratings)
- **Ratings**: User feedback system with ratings and preference learning
- **User Preferences**: Persistent user preference storage for personalized recommendations

### Chat System Architecture
- **Message Types**: Support for text, preferences forms, restaurant cards, and rating interfaces
- **Conversation Flow**: Stateful conversations that maintain context across interactions
- **Interactive Components**: Embedded forms and UI components within chat messages
- **Real-time Updates**: Angular HTTP Client with RxJS observables for reactive data flow

### External Dependencies

- **Database**: Neon Database (serverless PostgreSQL)
- **UI Framework**: Angular Material for accessible components
- **Styling**: Tailwind CSS for utility-first styling
- **Icons**: Font Awesome and Angular Material icons
- **Development**: Angular CLI and Replit-specific configuration for development environment integration
- **Build Tools**: Vite for frontend bundling, esbuild for backend bundling
- **Validation**: Zod for runtime type validation and schema definitions