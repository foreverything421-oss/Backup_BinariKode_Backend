# College Coding Platform - Frontend

Production-grade, feature-sliced React application for the College Coding Platform.

## 🏗️ Architecture Overview

The codebase is organized into domain-isolated modules with role-based separation:

```
src/
├── admin/                        # Isolated Admin Domain
│   ├── features/
│   │   ├── dashboard/            # Platform stats & overview
│   │   ├── email-allowlist/      # Pre-registration allowlist & CSV import
│   │   └── user-management/      # User directory & role controls
│   ├── routes/adminRoutes.jsx    # Sub-router for /admin/*
│   └── services/adminService.js  # Admin API service
│
├── teacher/                      # Isolated Teacher Domain
│   ├── features/
│   │   ├── dashboard/            # Teacher analytics & quick stats
│   │   ├── question-management/  # Challenge creation, test cases & starter code
│   │   ├── submissions-review/   # Code inspection & feedback
│   │   └── classroom/            # Enrolled class student roster
│   ├── routes/teacherRoutes.jsx  # Sub-router for /teacher/*
│   └── services/teacherService.js# Teacher API service
│
├── student/                      # Isolated Student Domain
│   ├── features/
│   │   ├── dashboard/            # Student portal overview & progress
│   │   ├── problem-catalog/      # Problem directory & details
│   │   ├── code-workspace/       # Full-screen Monaco IDE & test runner
│   │   └── my-submissions/       # Personal submission history & verdicts
│   ├── routes/studentRoutes.jsx  # Sub-router for /student/*
│   └── services/studentService.js# Student API service
│
├── auth/                         # Authentication & Identity
│   ├── context/AuthContext.jsx   # Global auth state & session recovery
│   ├── hooks/useAuth.js          # Authentication hook
│   ├── pages/                    # LoginPage, RegisterPage, VerifyEmailPage
│   └── services/authService.js   # Auth API calls
│
├── shared/                       # Cross-Cutting Infrastructure
│   ├── layout/                   # Navbar, Sidebar, DashboardLayout
│   └── services/api.js           # Base Axios client with JWT interceptor
│
└── app/                          # Core App Setup
    └── routes/                   # AppRouter and ProtectedRoute guards
```

## 🛠️ Development & Build

```bash
# Start development server
npm run dev

# Run Oxlint
npm run lint

# Build production bundle
npm run build
```
