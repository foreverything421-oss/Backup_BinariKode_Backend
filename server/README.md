# College Coding Platform - Backend Server

Modular, domain-driven Express & MongoDB backend powering the College Coding Platform.

## 🏗️ Architecture Overview

The backend is organized into domain-isolated modules with role-based routing and services:

```
server/src/
├── admin/                        # Admin Domain
│   ├── features/
│   │   ├── dashboard/            # Aggregate metrics & platform statistics
│   │   ├── email-allowlist/      # Pre-registration email validation & CSV import
│   │   └── user-management/      # Account activation & status management
│   └── routes/admin.routes.js    # Sub-router mounted at /api/v1/admin
│
├── teacher/                      # Teacher Domain
│   ├── features/
│   │   ├── classroom/            # Student rosters & performance tracking
│   │   ├── dashboard/            # Teacher analytics & quick stats
│   │   ├── question-management/  # Problem authoring, test cases & starter templates
│   │   └── submissions-review/   # Manual review, scoring & feedback
│   └── routes/teacher.routes.js  # Sub-router mounted at /api/v1/teacher
│
├── student/                      # Student Domain
│   ├── features/
│   │   ├── code-workspace/       # Code compilation, dry-run & live testrunner
│   │   ├── dashboard/            # Solve count & problem progress metrics
│   │   ├── problem-catalog/      # Filterable problem catalog & difficulty tiers
│   │   └── submissions/          # Submissions history & verdict details
│   └── routes/student.routes.js  # Sub-router mounted at /api/v1/student
│
├── auth/                         # Authentication & Identity
│   ├── controllers/              # Register, login, logout, verification handlers
│   ├── routes/auth.routes.js     # Auth endpoints mounted at /api/v1/auth
│   ├── services/auth.service.js  # JWT generation & credentials verification
│   ├── utils/token.util.js       # Crypto & JWT token utilities
│   └── validators/               # Input validation schemas
│
├── shared/                       # Cross-Cutting Infrastructure
│   ├── config/                   # Database (Mongoose), Email (Nodemailer), Env validation
│   ├── middleware/               # Auth guards, role authorization, rate limiters, error handler
│   ├── services/                 # Judge0 / local sandbox runner, CSV parser, email dispatcher
│   └── utils/                    # ApiError, ApiResponse, asyncHandler, constants
│
└── models/                       # Mongoose Data Schemas
    ├── AuthorizedEmail.js
    ├── Question.js
    ├── Submission.js
    └── User.js
```

## 🚀 Getting Started

### Prerequisites

- Node.js >= 18
- MongoDB instance (local or Atlas)
- JDK / Python / GCC (for local code compilation fallback if Judge0 is not running)

### Installation & Run

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run test suite
npm run test:suite
```

## ⚙️ Environment Configuration

| Variable | Description |
|----------|-------------|
| `PORT` | Server listening port (default: 5000) |
| `MONGO_URI` | MongoDB connection URI |
| `JWT_SECRET` | Secret key for signing session tokens |
| `JWT_EXPIRES_IN` | Token validity duration (default: 7d) |
| `JUDGE0_API_URL` | Optional Judge0 API instance URL |
| `JUDGE0_API_KEY` | Optional Judge0 authentication token |
| `CLIENT_URL` | Allowed frontend origin for CORS |

## Solve later verification

Run the focused route and service tests with `npm run test:solve-later`.
For real database coverage, start a dedicated local MongoDB and Redis instance, then run:

```bash
SOLVE_LATER_TEST_MONGODB_URI=mongodb://127.0.0.1:27931 \
REDIS_URL=redis://127.0.0.1:6391/14 \
npm run test:solve-later:integration
```

The integration suite accepts only a local MongoDB URI, creates a uniquely named
`solve_later_test_*` database, and deletes that database afterward. It checks real
concurrent saves, ownership, visibility, pagination, and session revocation.
Application credentials and production data are not needed.
