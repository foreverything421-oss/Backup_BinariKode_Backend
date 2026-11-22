# 🏛️ Multi-College SaaS Architecture Plan

> **Goal:** Turn the current single-college platform into a SaaS product we can sell to many colleges.
> Each college is a fully isolated **tenant** with its own hierarchy:
> **Director/Principal → Departments (HOD) → Teachers → Students.**
> Nothing in one college can ever be seen or affected by another.

---

## 1. Core Concepts

| Concept | Meaning |
|---|---|
| **Platform** | Us (the vendor). Manages colleges, plans and billing. |
| **College (Tenant)** | One customer. Every piece of data belongs to exactly one college. |
| **Department** | CSE, IT, ECE, MECH… within a college. Has one HOD. |
| **Batch / Section** | Students grouped by passing year and section (e.g. `2027`, `A`). |
| **Question** | Coding problem owned by a teacher, with a visibility setting. |
| **Assessment** | Timed, proctored test with an **audience** (which students may register). |

---

## 2. Role Hierarchy & Scope

```
PLATFORM
└── SUPER_ADMIN (us)                       scope: all colleges (metadata only, audited)
    COLLEGE  (tenant: collegeId)
    └── COLLEGE_ADMIN (Director/Principal)  scope: entire college
        └── DEPARTMENT (departmentId)
            └── HOD                         scope: own department (+ acts as teacher)
                └── TEACHER                 scope: own content + assigned departments
                    └── STUDENT             scope: own data + content visible to them
```

### Permission matrix

| Action | Super Admin | College Admin | HOD | Teacher | Student |
|---|:-:|:-:|:-:|:-:|:-:|
| Create / suspend colleges, set plans | ✅ | ❌ | ❌ | ❌ | ❌ |
| Create departments, assign HODs | ❌ | ✅ | ❌ | ❌ | ❌ |
| Invite / import teachers | ❌ | ✅ (any dept) | ✅ (own dept) | ❌ | ❌ |
| Invite / import students | ❌ | ✅ | ✅ (own dept) | ⚙️ optional (own sections) | ❌ |
| Create questions | ❌ | ❌ | ✅ | ✅ | ❌ |
| Create assessments | ❌ | ✅ (college-wide) | ✅ | ✅ | ❌ |
| View analytics | platform usage only | whole college | own dept | own content | own results |
| Edit another teacher's question | ❌ | ✅ (moderation) | ✅ (own dept) | ❌ | ❌ |
| Solve questions / register for tests | ❌ | ❌ | ❌ | ❌ | ✅ |

> Super Admin **never** sees student code or results by default. "Support access" is an explicit, time-limited, audit-logged impersonation that the college admin can see in their audit log.

---

## 3. Multi-Tenancy Strategy

**Choice: shared database with a `collegeId` on every document.** Add an optional dedicated database later for enterprise customers.

| Option | Isolation | Cost / Ops | Verdict |
|---|---|---|---|
| Shared DB, `collegeId` column | Logical | Cheapest, one deploy | ✅ **Start here** |
| DB per college | Strong | N connections, N migrations | Later, enterprise tier only |
| Deploy per college | Strongest | Expensive | ❌ |

### 3.1 Identifying the tenant

- Each college gets a **subdomain**: `abc-engg.codeplatform.in`. A custom domain is an enterprise add-on.
- Fallback: a **college code** on the login page (useful for the mobile app or a single domain).
- `College.slug` is unique platform-wide and reserved words are blocked (`www`, `api`, `admin`, `app`…).

### 3.2 The five layers of isolation (defence in depth)

1. **Tenant resolver middleware.** It reads the subdomain or `X-College-Code`, loads the `College`, and rejects the request if the college is missing or suspended. It sets `req.tenant`.
2. **Authentication.** The JWT carries `{ userId, collegeId, role, departmentId }`. If `jwt.collegeId !== req.tenant._id`, it returns **401**. A token from College A is useless on College B's subdomain.
3. **Mongoose `tenantScope` plugin** (most important). It is applied to every tenant model:
   - `collegeId` is `required` and indexed on every schema.
   - It hooks `find*`, `count*`, `update*`, `delete*`, `aggregate` and `save`, and auto-injects `collegeId` from an `AsyncLocalStorage` request context.
   - **Fail closed:** a query on a tenant model with no tenant context **throws**, so a missing filter can't silently return all data. Platform jobs must call `runAsPlatform()` explicitly.
   - `aggregate` pipelines get `{ $match: { collegeId } }` prepended, and `$lookup` targets are checked too.
4. **Compound unique indexes.** All uniqueness is per college: `{collegeId, email}`, `{collegeId, slug}`, `{collegeId, rollNumber}`.
5. **Automated cross-tenant test suite.** It seeds College A and College B, then calls every endpoint as A using B's IDs. The expected result is always **404** (not 403, so we never reveal that the ID exists).

### 3.3 Other isolation points people forget

- **File uploads / CSV imports.** Store them under `colleges/{collegeId}/...` and use signed URLs only.
- **Caches (Redis).** Every key is prefixed with `c:{collegeId}:`.
- **Background jobs** (judge queue, emails, auto-submit timers). The job payload carries `collegeId`, and the worker restores the tenant context before touching the DB.
- **Judge0 callbacks.** The callback token maps to a submission that is checked against its `collegeId`.
- **Emails.** Send them from the college's name. Links must use the college's subdomain.
- **Leaderboards / stats.** Always computed per college. There are no global rankings unless a college opts in.
- **Logs.** Include `collegeId` in every log line. Redact source code and personal data.
- **WebSockets** (live proctoring). Rooms are named `college:{id}:assessment:{id}`.

---

## 4. Data Model

### 4.1 New collections

```js
College {
  _id, name, slug (unique), logoUrl, timezone ('Asia/Kolkata'),
  emailDomains: ['abc.edu.in'],      // optional auto-allow for self-registration
  status: 'trial' | 'active' | 'suspended' | 'cancelled',
  plan: { code, maxStudents, maxTeachers, judgeRunsPerMonth, expiresAt },
  settings: {
    allowStudentSelfRegister: false,
    allowCrossDeptPractice: true,     // can students see other depts' teachers?
    defaultLanguages: ['java','python','cpp','c'],
  },
  createdAt
}

Department {
  _id, collegeId, name, code ('CSE'), hodId → User | null,
  isActive, createdAt
  // unique: { collegeId, code }
}

Batch {                               // optional but recommended
  _id, collegeId, departmentId, passingYear: 2027, sections: ['A','B','C']
}

AuditLog {
  _id, collegeId, actorId, actorRole, action, targetType, targetId,
  meta, ip, createdAt                 // TTL / archive after N days
}

UsageCounter {                        // for billing & plan limits
  collegeId, month: '2026-11', judgeRuns, activeStudents, storageMb
}
```

### 4.2 Changes to existing models

**User**
```js
+ collegeId        (required, indexed)
  role:            'college_admin' | 'hod' | 'teacher' | 'student'   // admin → college_admin
+ departmentId     // students & teachers: home department (HOD: the dept they lead)
+ teachingDepartmentIds: []   // teachers who also teach in other departments
+ passingYear, section        // students
  email            unique → { collegeId, email } compound unique
  rollNumber       → { collegeId, rollNumber } unique (sparse)
+ tokenVersion     // bump to force-logout (role change, deactivation)
```
`SUPER_ADMIN` lives in a separate `PlatformUser` collection, never in `User`. That keeps a tenant query from ever returning a platform account.

**AuthorizedEmail** (invite allowlist): add `collegeId`, `departmentId`, `passingYear` and `section`. Make it unique on `{collegeId, email}`.

**Question**
```js
+ collegeId
+ departmentId           // owner's department at creation time
  createdBy              // teacher (shown to students as "by Prof. X")
+ visibility: {
    scope: 'private' | 'department' | 'selected_departments' | 'college',
    departmentIds: []    // used when scope = selected_departments
  }
+ isAssessmentOnly: bool // hidden from practice; only usable inside assessments
+ version: Number        // incremented on every edit to statement/test cases
  slug unique            → { collegeId, slug }
```

**Assessment**
```js
+ collegeId, departmentId (creator's)
  teacherId → createdBy
+ audience: {
    scope: 'college' | 'departments',
    departmentIds: [],         // e.g. [CSE, IT]
    passingYears: [],          // optional filter, e.g. [2027]
    sections: [],              // optional filter, e.g. ['A','B']
  }
+ registration: {
    required: true,
    opensAt, closesAt,         // closesAt ≤ startTime
    capacity: null,            // optional max seats
  }
+ questionSnapshots: [ { questionId, version, points, frozenContent } ]  // frozen at publish
+ resultsVisibility: 'immediate' | 'after_end' | 'manual'
  status: draft → scheduled → live → ended → results_published | cancelled
```
Move `registeredStudents` out into its own **`AssessmentRegistration`** collection: `{collegeId, assessmentId, studentId, registeredAt, status}`. A growing array inside the assessment document doesn't scale and is prone to races.

**Submission and AssessmentSession**: add `collegeId`. Submissions also get a `questionVersion` field.

### 4.3 Entity diagram

```mermaid
erDiagram
    College ||--o{ Department : has
    College ||--o{ User : has
    Department ||--o| User : "HOD"
    Department ||--o{ User : "members"
    User ||--o{ Question : creates
    User ||--o{ Assessment : creates
    Assessment ||--o{ AssessmentRegistration : has
    Assessment ||--o{ AssessmentSession : has
    Question ||--o{ Submission : receives
    User ||--o{ Submission : makes
```

---

## 5. Key Feature Flows

### 5.1 Student → "Teachers" section (solve a teacher's questions)

1. Student opens **Teachers**. The server returns teachers in the same college whose content the student can see: their own department's teachers, plus all others if `allowCrossDeptPractice` is on.
2. Student clicks **Prof. Sharma**. The page shows the teacher's profile, their **published questions visible to this student**, and their **upcoming assessments the student is eligible for**.
3. Every question card and detail page shows **"Posted by Prof. Sharma (CSE)"**.
4. Progress per teacher is shown: "12 / 30 solved".

**Visibility rule** (one shared function used by every student query):
```js
canStudentSeeQuestion(q, s) =
  q.collegeId == s.collegeId &&
  q.status == 'published' && !q.isAssessmentOnly && (
     q.visibility.scope == 'college' ||
    (q.visibility.scope == 'department' && q.departmentId == s.departmentId) ||
    (q.visibility.scope == 'selected_departments' && q.visibility.departmentIds.includes(s.departmentId))
  )
```
Turn this into a Mongo filter builder, `buildStudentQuestionFilter(student)`, rather than filtering in JavaScript after the query.

### 5.2 Assessment creation (teacher)

1. Teacher creates a draft, adds questions, and sets the time, duration and proctoring rules.
2. **Audience picker:**
   - ◉ All departments (whole college)
   - ○ Specific departments: ☑ CSE ☑ IT ☐ ECE …
   - Optional filters: passing year, section
3. Rules for who may pick which audience:
   - A teacher can target their own department and their `teachingDepartmentIds`.
   - A **college-wide** assessment (or one aimed at other departments) needs HOD or college-admin approval. This can be toggled in college settings.
4. On **publish**, snapshot the question content and version. Editing the question later then won't change a test that is already scheduled or live.
5. Eligible students are notified (in-app plus optional email).

### 5.3 Assessment registration and attempt (student)

```
[Eligible?] → [Registration open?] → [Seats left?] → Register
     ↓ at start time
[Registered?] → [Still eligible?] → [Within window?] → Create session (1 per student) → Attempt
```
The server checks eligibility **at registration and again at start**. Never trust the client for this.

---

## 6. Edge Cases (and how we handle them)

### Tenancy
| Case | Handling |
|---|---|
| Same person in two colleges (e.g. a visiting faculty member) | Separate accounts per college (email is unique per college). Login happens on the college subdomain. |
| ID from College B used in a College A request | The tenant plugin adds the `collegeId` filter, so the result is **404**. |
| College subscription expires | Status becomes `suspended`, the college is **read-only** for 30 days (data export allowed), then archived. Live assessments are allowed to finish. |
| College cancels | Full data export (CSV/JSON), then deletion after the grace period, with a deletion certificate logged. |
| Plan limit reached (students or judge runs) | Show a soft warning at 80% and a hard block at 100% on *new* invites or runs. **Never block a live assessment.** |
| Super-admin support access | Time-boxed, reason required, visible in the college's audit log. |

### Hierarchy & people
| Case | Handling |
|---|---|
| HOD changes | Update `Department.hodId`. The old HOD becomes `teacher`. `tokenVersion++` forces a re-login so permissions refresh. |
| Teacher leaves or is deactivated | Content stays. The college admin or HOD can **transfer ownership** to another teacher. The "Posted by" label shows "(former faculty)". |
| Teacher teaches in several departments | Use `teachingDepartmentIds`. The audience picker only offers those departments. |
| Department deleted | Only a **soft delete** is allowed, and only if no users are still active in it. Otherwise ask the admin to move users first. |
| Student changes department or section | Past submissions are kept. Existing registrations are re-checked at start time, and the admin can keep or drop them. |
| Student graduates | Batch is archived and the account set to `alumni` (read-only, or deactivated per college setting). This frees plan seats. |
| Bulk CSV import with bad rows | Validate everything first, then show a preview with per-row errors. Import only the valid rows, and make it idempotent on email. |
| Duplicate roll number in a college | Rejected by the `{collegeId, rollNumber}` unique index. |

### Questions
| Case | Handling |
|---|---|
| Teacher edits a question that has submissions | `version++`. Old submissions keep their `questionVersion`. Offer a rejudge option. |
| Question used in a live assessment | Assessments use the frozen snapshot, so editing the original is safe. |
| Question meant only for a test leaks to practice | `isAssessmentOnly` hides it from practice. Make it public after the test ends (optional toggle). |
| Teacher deletes a question with submissions | **Archive** instead of delete, so submissions stay valid. |
| Hidden test cases | Never sent to the client. Keep the existing `toPublicDTO` and extend it with the visibility check. |
| Slug clash | Unique per college only. |

### Assessments
| Case | Handling |
|---|---|
| Student registers, then the audience is changed | Re-check at start time. Warn the teacher when narrowing the audience would drop registered students. |
| Registration after the deadline | Rejected. A teacher can manually add the student (logged). |
| Capacity race (two students take the last seat) | Use an atomic `findOneAndUpdate` with `registeredCount < capacity`. |
| Time zones | Store in UTC and display in `College.timezone`. |
| Assessment rescheduled or cancelled | Notify registered students. Don't allow changes once it is live, apart from extending the end time. |
| Student disconnects mid-test | Server-side `expiresAt` is the source of truth, drafts autosave, and the student can resume. |
| Server auto-submit at expiry | Run a background job per session. Make it idempotent so it is safe to run twice. |
| Teacher from Dept A creates a test for Dept B | Needs approval (see 5.2) or is forbidden, depending on college settings. |
| Results publishing | Follows `resultsVisibility`. Students never see other students' code. |

---

## 7. API Structure

All routes are tenant-scoped through the subdomain. Platform routes live on `admin.codeplatform.in` only.

```
/api/v1/platform/*        SUPER_ADMIN   colleges, plans, usage, support access
/api/v1/auth/*            public        login, register (invite), verify, reset — tenant-aware
/api/v1/college/*         COLLEGE_ADMIN departments, HOD assignment, users, settings, audit, analytics
/api/v1/department/*      HOD           dept teachers/students, approvals, dept analytics
/api/v1/teacher/*         TEACHER/HOD   questions, assessments, submissions review
/api/v1/student/*         STUDENT
    GET  /teachers                      teachers visible to me
    GET  /teachers/:id                  profile + questions + eligible assessments
    GET  /questions?teacherId=&difficulty=&tag=
    GET  /assessments?status=upcoming   only ones I'm eligible for
    POST /assessments/:id/register
    POST /assessments/:id/start
```

Middleware chain per request:
```
resolveTenant → authenticate (checks jwt.collegeId == tenant) → runWithTenantContext
  → authorize(roles) → scope guard (e.g. HOD may only touch own dept) → controller
```

---

## 8. Backend Code Layout (additions)

```
server/src/
├── platform/                     # NEW — super admin domain
├── college/                      # NEW — college admin (replaces admin/)
├── department/                   # NEW — HOD features
├── shared/
│   ├── context/tenantContext.js  # AsyncLocalStorage: get/run tenant
│   ├── middleware/resolveTenant.js
│   ├── middleware/scopeGuard.js  # dept-level checks for HOD/teacher
│   ├── plugins/tenantScope.js    # mongoose plugin — fail-closed
│   ├── policies/                 # canSeeQuestion, isEligibleForAssessment, ...
│   └── services/usageMeter.js    # plan limits
└── models/  College, Department, Batch, AssessmentRegistration, AuditLog, UsageCounter, PlatformUser
```

Keep **policies** as pure functions with unit tests. Every controller calls them, so the access rules live in one place.

---

## 9. Frontend Changes

- Read the tenant from the subdomain and load college branding (logo, name) before the login page.
- New role layouts: **College Admin** (departments, HODs, users, settings, analytics) and **HOD** (department view plus teacher tools).
- Student sidebar: `Dashboard · Practice · Teachers · Assessments · My Submissions`.
- Teacher question form: a **Visibility** selector and an "Assessment only" toggle.
- Assessment form: an **Audience** picker (all departments / chosen departments plus year and section) and a registration window.
- Every question card shows **teacher name and department**.

---

## 10. SaaS / Commercial Layer

| Plan | Students | Judge runs / month | Features |
|---|---|---|---|
| Trial (30 days) | 100 | 5k | everything, watermark |
| Standard | 1,000 | 100k | core |
| Pro | 5,000 | 500k | proctoring analytics, custom domain, SSO |
| Enterprise | custom | custom | dedicated DB, SLA, on-prem judge |

- **Onboarding:** college signs up → email or domain verified → we approve (or it auto-approves on trial) → wizard: departments → HODs → CSV import of teachers and students → invites sent.
- **Billing:** Razorpay or Stripe subscriptions, with a webhook updating `College.status` and `plan`. Usage is metered in `UsageCounter`.
- **Judge capacity:** a per-college rate limit and queue fairness, so one college's 2,000-student test can't starve the others. Big tests reserve capacity ahead of time.

---

## 11. Migration from the Current Code (phased)

| Phase | Work | Done when |
|---|---|---|
| **0. Foundation** | Add `College` and `Department`. Write a migration script that creates a "Default College", backfills `collegeId` on all docs, and maps `admin → college_admin`. Swap unique indexes to compound ones. | Existing app works unchanged on the default college |
| **1. Isolation** | `tenantContext`, the `tenantScope` plugin (fail closed), `resolveTenant`, JWT `collegeId`. Cross-tenant test suite. | Test suite proves A cannot read or write B |
| **2. Hierarchy** | HOD role, departments, `scopeGuard`, college admin and HOD dashboards, CSV import per department. | Admin → HOD → Teacher → Student flows work |
| **3. Questions** | Visibility model, teacher name on questions, **Teachers section** for students, versioning. | Student sees only what they should |
| **4. Assessments** | Audience model, `AssessmentRegistration`, registration window and capacity, snapshots, approval flow. | Department-targeted tests work end to end |
| **5. SaaS** | Platform super admin app, plans and limits, billing webhooks, onboarding wizard, audit log, data export. | A new college can self-onboard and pay |
| **6. Hardening** | Per-tenant judge fairness, Redis caching, load test (e.g. 3 colleges × 1,000 concurrent), backups and restore per college. | Ready to sell |

---

## 12. Open Decisions

1. **Subdomain or college code?** Recommended: subdomain, with a college code as fallback.
2. **Can students practise other departments' teachers' questions?** Recommended: a per-college setting, default **on**.
3. **Do cross-department assessments need HOD approval?** Recommended: a per-college setting, default **on**.
4. **Can teachers invite students, or only admins and HODs?** Recommended: admins and HODs only.
5. **Self-registration with the college email domain, or invite-only?** Recommended: invite-only, with domain self-registration as an option.
