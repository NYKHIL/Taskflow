# Modern Fullstack Authentication App

A production-ready web application with secure authentication, protected routes, and CRUD operations.

## Tech Stack

**Frontend:**
- React.js with Vite
- TailwindCSS
- Axios
- React Hook Form + Zod
- JWT Authentication

**Backend:**
- Node.js + Express
- MongoDB + Mongoose
- JWT Authentication
- bcrypt password hashing
- Input validation

## Quick Start

1. **Install dependencies:**
   ```bash
   npm run install-all
   ```

2. **Setup environment variables:**
   ```bash
   # Backend
   cp backend/.env.example backend/.env
   # Edit backend/.env with your MongoDB URI and JWT secret
   
   # Frontend
   cp frontend/.env.example frontend/.env
   ```

3. **Start development servers:**
   ```bash
   npm run dev
   ```

4. **Access the application:**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:5000

## Features

- ✅ User Registration & Login
- ✅ JWT-based Authentication
- ✅ Protected Routes
- ✅ User Profile Management
- ✅ Task CRUD Operations
- ✅ Search & Filter
- ✅ Responsive Design
- ✅ Error Handling
- ✅ Loading States

## API Documentation

See `postman-collection.json` for complete API documentation.

## Scaling

See `SCALING.md` for production scaling strategies.
