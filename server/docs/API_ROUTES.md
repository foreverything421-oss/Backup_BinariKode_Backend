# Server API Route Documentation

This document outlines the modular route architecture for the backend API (`/api/v1`).

## Architecture Overview

Routes are structured into feature-based domains:
- **Auth Domain** (`/api/v1/auth`) - Authentication, registration, email verification, sessions
- **Admin Domain** (`/api/v1/admin`) - User management, allowlist authorization, system metrics
- **Teacher Domain** (`/api/v1/teacher`) - Classroom management, problem creation, manual grading
- **Student Domain** (`/api/v1/student`) - Problem catalog, code workspace execution, submissions

---

## 1. Auth Routes (`/api/v1/auth`)

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `POST` | `/register` | Public | Register with authorized email |
| `POST` | `/login` | Public | Authenticate user & issue session cookie |
| `POST` | `/logout` | Authenticated | Invalidate auth cookie |
| `GET`  | `/me` | Authenticated | Retrieve current user profile |
| `GET`  | `/verify-email` | Public | Verify user email with token |
| `POST` | `/resend-verification` | Public | Resend email verification link |

---

## 2. Admin Routes (`/api/v1/admin`)

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET`  | `/dashboard/stats` | Admin | Aggregate counts & system health |
| `GET`  | `/users` | Admin | Paginated list of platform users |
| `PATCH`| `/users/:id/status` | Admin | Activate or deactivate user |
| `GET`  | `/allowlist` | Admin | Query authorized registration emails |
| `POST` | `/allowlist` | Admin | Add new authorized emails or upload CSV |
| `DELETE`| `/allowlist/:id` | Admin | Remove email from allowlist |

---

## 3. Teacher Routes (`/api/v1/teacher`)

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET`  | `/dashboard/overview` | Teacher/Admin | Summary stats of assigned questions |
| `GET`  | `/questions` | Teacher/Admin | List questions created by teacher |
| `POST` | `/questions` | Teacher/Admin | Create a new coding problem |
| `GET`  | `/questions/:id` | Teacher/Admin | Fetch question details with testcases |
| `PUT`  | `/questions/:id` | Teacher/Admin | Update existing question |
| `GET`  | `/submissions` | Teacher/Admin | View student submissions for review |
| `POST` | `/submissions/:id/review` | Teacher/Admin | Add score and feedback to submission |
| `GET`  | `/classroom/students` | Teacher/Admin | Enrolled students and performance |

---

## 4. Student Routes (`/api/v1/student`)

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET`  | `/dashboard` | Student | Solved problems count and recent attempts |
| `GET`  | `/problems` | Student | Filterable problem list |
| `GET`  | `/problems/:id` | Student | Problem details & public sample cases |
| `POST` | `/workspace/run` | Student | Dry-run code against sample inputs |
| `POST` | `/workspace/submit` | Student | Submit solution for full evaluation |
| `GET`  | `/submissions` | Student | Student's own submission history |
| `GET`  | `/submissions/:id` | Student | Submission evaluation details |
