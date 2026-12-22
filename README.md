# EduNexus

**A multi-tenant institute management system with role-based access, scoped authorization, rotating refresh sessions, and real-time notices.**

![Node.js](https://img.shields.io/badge/Node.js-20.19%2B-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-replica%20set-47A248?logo=mongodb&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-7%2B-DC382D?logo=redis&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-4-010101?logo=socketdotio&logoColor=white)
![React](https://img.shields.io/badge/React-Redux%20Toolkit-61DAFB?logo=react&logoColor=black)

> **All rights reserved.** The source is public for portfolio review only. Viewing and forking on GitHub are fine; copying, reusing, or redistributing the code is not permitted without permission.

### At a glance

|                |                                                                                                   |
| -------------- | ------------------------------------------------------------------------------------------------- |
| **Roles**      | 6 (owner, principal, admin, accountant, head of department, teacher)                              |
| **API**        | 70+ endpoints across 10 modules, plus a live Socket.IO channel                                    |
| **Data**       | 21 Mongoose models with database-enforced uniqueness rules                                        |
| **Security**   | Rotating refresh sessions, scoped RBAC, tenant isolation, layered rate limits, server-owned audit |
| **Verified**   | 60+ checks against a real MongoDB replica set and Redis, with two live institutions               |
| **Demo video** | [Watch the 3.5-minute Strongroom walkthrough (turn on CC for subtitles)](https://youtu.be/MMogJZL_Foo)   |

**Jump to:** [Why it exists](#why-this-project-exists) · [Highlights](#highlights) · [Architecture](#architecture) · [Run it](#getting-started) · [Security](#security-model) · [Verification](#verification) · [Design decisions](#why-we-did-it-this-way) · [Limitations](#known-limitations-of-v1)

---

## Why this project exists

Most student projects stop at "login with a JWT". EduNexus was built to answer a harder question: **how do you let many institutions share one system without any of them ever being able to touch another's data, while giving each staff member exactly the access their job needs?**

It is a complete working system (institutions, staff, students, academic structure, attendance, marks, fees and payments, notices, and an audit trail) with the security model as the centerpiece.

## Highlights

- **Tenant isolation by construction.** Clients never send database ids. Every lookup goes through a resolver that searches _inside the caller's institution_, so a request for another institution's record finds nothing. Verified with two live institutions that deliberately reuse the same codes.
- **Two-layer authorization.** A permission check (what may this role do?) plus a scope check (on which records: the whole institution, one department, or only assigned classes and subjects?).
- **Sessions you can actually revoke.** Short-lived access tokens, server-side sessions in Redis (backed by MongoDB), refresh-token rotation with replay detection, and an `authVersion` that invalidates old tokens after a password change.
- **The role never travels in the token.** Role and active status are re-read from the database on every request, so deactivating a user takes effect on their next call.
- **Forced first-login password change** through a separate, purpose-bound token that can reach exactly one endpoint.
- **Real-time notices over Socket.IO** with server-assigned rooms (per institution and per role) and a handshake that re-validates the session.
- **Server-owned audit trail** for the actions that matter (user creation and status, password changes, payments and reversals, academic years, notices).
- **Layered rate limiting** in Redis with a single limiter factory, keyed so one person's mistakes cannot lock out a whole network.
- **Verified end to end.** Cross-tenant, role, session, rate-limit, and socket behavior was tested against a real database and Redis (see [Verification](#verification)).

## Screenshots

|                                                                             |                                                                                                                          |
| --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| ![Sign in, step 1](docs/screenshots/01-login.png)                           | ![Sign in, step 2](docs/screenshots/02-login.png)                                                                        |
| **Sign in, step 1:** locate the institution by its code                     | **Sign in, step 2:** credentials, with rate limiting stated up front                                                     |
| ![Owner dashboard](docs/screenshots/03-dashboard.png)                       | ![Teacher view](docs/screenshots/07-teacher-menu.png)                                                                    |
| **Owner dashboard:** institution-wide counts, recent activity, notice board | **Teacher view:** the menu shows only the pages this role can use, and the dashboard shows the teacher's own assignments |
| ![Attendance register](docs/screenshots/04-attendance.png)                  | ![Live notice toast](docs/screenshots/05-notices-live.png)                                                               |
| **Attendance register** for a class, subject, and date                      | **A live notice** arriving as a toast while a teacher works on another page                                              |
| ![Audit log](docs/screenshots/06-audit.png)                                 |                                                                                                                          |
| **Audit log:** append-only, filterable by role                              |                                                                                                                          |

---

## Architecture

```mermaid
flowchart LR
    subgraph Browser
      UI["React + Redux app"]
    end
    subgraph Server["Node.js / Express 5 API"]
      MW["Middleware pipeline<br/>auth, session, scope, permission, validation"]
      CTRL["Controllers"]
      SVC["Services"]
      SOCK["Socket.IO server"]
    end
    DB[("MongoDB<br/>replica set")]
    R[("Redis<br/>sessions + rate limits")]

    UI -- "HTTPS JSON + refresh cookie" --> MW
    MW --> CTRL --> SVC
    SVC --> DB
    MW -. "session lookup, rate limits" .-> R
    UI <-- "WebSocket (access token)" --> SOCK
    SOCK -. "session check" .-> R
    SOCK -. "user check" .-> DB
    SVC -- "notice events" --> SOCK
```

**Why two stores?** MongoDB is the source of truth. Redis holds the hot, expiring data: live sessions (checked on every request) and rate-limit counters. If a session key is missing from Redis, it is rebuilt from MongoDB, so a Redis restart does not log everyone out.

## Tech stack

| Layer            | Technology                                                                                   |
| ---------------- | -------------------------------------------------------------------------------------------- |
| Runtime          | Node.js 20.19+ or 22.12+ (required because `nanoid` 6 is ESM-only and loaded with `require`) |
| API              | Express 5, express-validator 7                                                               |
| Database         | MongoDB 6+ **as a replica set** (onboarding uses a transaction), Mongoose 9                  |
| Cache and limits | Redis 7+ (node-redis 6)                                                                      |
| Auth             | jsonwebtoken, bcrypt (10 rounds), httpOnly refresh cookie                                    |
| Real time        | Socket.IO 4                                                                                  |
| Frontend         | React, Redux Toolkit, React Router, Vite, Tailwind CSS                                       |

## Project structure

```
edunexus/
├── client/                 React app (pages, Redux store, API and socket services, routes, components)
├── server/
│   ├── app.js              Express app + Socket.IO bootstrap
│   ├── auth/               Permission catalog and role-to-permission policy
│   ├── config/             Environment, MongoDB and Redis clients
│   ├── controllers/        Thin HTTP handlers
│   ├── errors/             Error classes and the global error handler
│   ├── middleware/         Token, session, scope, resolver and validator middleware
│   ├── middlewarefactory/  Permission evaluator, rate-limiter factory
│   ├── models/             Mongoose schemas
│   ├── routes/             One router per module
│   ├── service/            Business logic, one folder per module
│   ├── util/               ID generation, device info
│   └── test/
└── docs/                   API reference, verification checklist, and screenshots
```

---

## Getting started

### Prerequisites

- Node.js 20.19+ or 22.12+
- MongoDB 6+ running as a **replica set** (a single-node replica set is fine for development)
- Redis 7+

### 1. MongoDB as a single-node replica set

Start `mongod` with `--replSet rs0`, then run `rs.initiate()` once in `mongosh`. Use `mongodb://localhost:27017/edunexus?replicaSet=rs0` as the connection string.

### 2. Configure the server

Copy `server/.env.example` to `server/.env` and fill it in. **Never commit `.env`.** Use a different long random value for each secret.

| Variable                         | Meaning                                                | Example                                             |
| -------------------------------- | ------------------------------------------------------ | --------------------------------------------------- |
| `PORT`                           | API port                                               | `3000`                                              |
| `MONGODB_URI`                    | MongoDB connection string                              | `mongodb://localhost:27017/edunexus?replicaSet=rs0` |
| `REDIS_URL`                      | Redis connection string                                | `redis://localhost:6379`                            |
| `JWT_SECRET_KEY`                 | Signs access tokens                                    | long random string                                  |
| `JWT_ACCESS_TTL`                 | Access token lifetime                                  | `10m`                                               |
| `JWT_REFRESH_KEY`                | Signs refresh tokens (must differ)                     | long random string                                  |
| `JWT_REFRESH_TTL`                | Refresh token lifetime                                 | `7d`                                                |
| `COOKIE_REFRESH_TTL`             | Refresh cookie lifetime **in days**                    | `7`                                                 |
| `JWT_PASSWORD_CHANGE_ACCESS_KEY` | Signs first-login password-change tokens (must differ) | long random string                                  |
| `JWT_PASSWORD_CHANGE_ACCESS_TTL` | Password-change token lifetime                         | `15m`                                               |
| `EDUNEXUS_ONBOARDING_SECRET`     | Secret needed to create a new institution              | long random string                                  |
| `EDUNEXUS_FRONTEND_URL`          | Allowed browser origin (CORS and sockets)              | `http://localhost:5173`                             |

### 3. Configure the client

In `client/`, create `.env` with `VITE_API_URL` pointing at the API (for example `http://localhost:3000`).

### 4. Run

```bash
# terminal 1
cd server && npm install && npm run dev

# terminal 2
cd client && npm install && npm run dev
```

`npm start` in `server/` runs the API without nodemon.

### 5. Create your first institution

Open `/onboarding` in the client and enter the onboarding secret, an institute code (format `ABCD-1234`), the institution's details, and the owner account. The owner signs in once with the temporary password, is sent to the password-change screen, then signs in again.
(Onboarding is rate limited to 5 requests per 15 minutes per IP.)

From there the owner creates academic years, departments, subjects, classes, and staff accounts. Every new staff member goes through the same first-login password change.

### Scripts (in `server/`)

| Command       | What it does                                      |
| ------------- | ------------------------------------------------- |
| `npm run dev` | Starts the API with nodemon (restarts on changes) |
| `npm start`   | Starts the API with plain Node                    |
| `npm test`    | Runs the automated tests (`node --test`)          |

### Troubleshooting

| Symptom                                                                                    | Likely cause and fix                                                                                                                                                                                   |
| ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Transaction numbers are only allowed on a replica set member or mongos` during onboarding | MongoDB is running standalone. Start it as a replica set (step 1) and use `?replicaSet=rs0` in `MONGODB_URI`.                                                                                          |
| API fails at startup with `ECONNREFUSED` for Redis                                         | Redis is not running, or `REDIS_URL` is wrong.                                                                                                                                                         |
| `ERR_REQUIRE_ESM` or a `require()` error mentioning `nanoid`                               | Node is too old. Use Node 20.19+ or 22.12+.                                                                                                                                                            |
| Browser shows a CORS error, or sign-in works but the session is lost on reload             | `EDUNEXUS_FRONTEND_URL` must match the frontend origin **exactly** (scheme, host and port, no trailing slash), and `VITE_API_URL` must point at the API. The refresh cookie needs both on `localhost`. |
| `429 Too many requests` while testing                                                      | A rate limit was hit (for example 5 failed logins). Wait 15 minutes, or on a **development** Redis only, run `redis-cli FLUSHDB`.                                                                      |
| Onboarding returns "The request is invalid"                                                | Wrong onboarding secret, an institute code that is not like `ABCD-1234`, or a password that does not meet the policy.                                                                                  |
| The socket does not connect                                                                | The access token expired (10 minutes) or the origin does not match `EDUNEXUS_FRONTEND_URL`. Sign in again.                                                                                             |

---

## How a request is processed

Every protected request passes the same ordered checks. A request that fails any step never reaches the next one.

```mermaid
flowchart TD
    A["Request with Bearer access token"] --> B["Verify token signature, expiry, type"]
    B --> C["Session exists and is active?<br/>(Redis, rebuilt from MongoDB on a miss)"]
    C --> D["Load user from MongoDB:<br/>active? authVersion matches?"]
    D --> E["Resolve scope for this role<br/>(institution, department, or assignments)"]
    E --> F["Resolve targets by human keys<br/>inside the caller's institution only"]
    F --> G["Is the target inside the caller's scope?"]
    G --> H["Does the role hold the permission?"]
    H --> I["Validate input"]
    I --> J["Controller then Service then MongoDB"]
    B -. fail .-> X["401"]
    C -. fail .-> X
    D -. fail .-> X
    F -. not found .-> Y["404"]
    G -. outside scope .-> Z["403"]
    H -. missing .-> Z
    I -. invalid .-> W["400"]
```

Two details worth noticing:

- **Resolvers are the isolation mechanism.** The client sends `departmentCode: "SCI"`, never an id. The resolver searches `{ institutionId: <from the verified token>, departmentCode: "SCI" }`. Another institution's "SCI" is simply invisible.
- **The role comes from the database, not the token.** The token only identifies the user and session.

---

## Authentication

### First login and forced password change

New accounts are created by an administrator with a temporary password. That password can never open a normal session.

```mermaid
sequenceDiagram
    autonumber
    actor U as New user
    participant API as API
    participant R as Redis
    participant DB as MongoDB
    U->>API: POST /auth/login (institute code, email, temporary password)
    API->>DB: Load user, check mustChangePassword
    API->>R: Create short session (password_change_required)
    API-->>U: passwordChangeRequired + passwordChangeToken (no cookie, no access token)
    U->>API: POST /change-password (Bearer passwordChangeToken, new password)
    API->>DB: Hash password, clear flag, authVersion + 1, close session
    API->>R: Delete the password-change session
    API-->>U: 200 password changed
    U->>API: POST /auth/login (new password)
    API-->>U: accessToken + user + refresh cookie
```

The password-change token is signed with its own secret and type, lives 15 minutes, works once, and is accepted by exactly one endpoint. Replaying it returns 401.

### Login, refresh, and logout

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant API as API
    participant R as Redis
    participant DB as MongoDB
    U->>API: POST /auth/login
    API->>DB: Verify user and password
    API->>R: Create session (state active, authVersion, refresh token hash)
    API-->>U: accessToken (10 min) + httpOnly refreshToken cookie (7 days)
    Note over U,API: Every protected call sends the access token
    U->>API: POST /auth/refresh (cookie)
    API->>R: Compare token hash with the stored hash
    API->>R: Store new hash, keep the last few old hashes
    API-->>U: new accessToken + rotated cookie
    Note over U,API: If an old cookie is replayed after the grace window
    U->>API: POST /auth/refresh (old cookie)
    API->>R: Hash is in the rotated list
    API->>R: Revoke the whole session
    API-->>U: 401
    U->>API: POST /auth/logout
    API->>R: Delete session, disconnect user sockets
```

- **Rotation with replay detection.** Every refresh issues a new refresh token and stores only its hash. If an already-used token appears again, the whole session is revoked.
- **15-second grace window** for the immediately previous token, so two browser tabs refreshing at the same moment do not log the user out.
- **Password change, deactivation, and logout take effect immediately**, because the session and the user are checked on every request.

---

## Authorization

### Roles

| Role           | In short                                                                                                       |
| -------------- | -------------------------------------------------------------------------------------------------------------- |
| **owner**      | Runs the institution: structure, staff, fees, notices, audit. Created only by onboarding. One per institution. |
| **principal**  | Reads everything, manages users (not owners or other principals), publishes notices, reads audit.              |
| **admin**      | Students, enrollment, teachers, notices, audit; reads the academic structure and fees.                         |
| **accountant** | Fee obligations and payments; reads fee structures, students, notices.                                         |
| **hod**        | Head of a department: reads the structure, enters marks, updates attendance.                                   |
| **teacher**    | Creates assessments, marks attendance, enters marks.                                                           |

Account creation follows a strict hierarchy: the owner can create every other role; the principal can create admin, accountant, hod, and teacher; nobody can create an owner. A user can never be deactivated by themselves, the owner can never be deactivated, and a principal cannot deactivate another principal. **A user's role cannot be changed in V1** (a wrong role is fixed by deactivating and recreating the account).

The full role-to-endpoint table is in [`docs/API.md`](docs/API.md).

### Two layers: permission and scope

1. **Permission:** does this role hold the permission (for example `marks.create`)?
2. **Scope:** is the target inside what this role may touch? The owner, principal, admin, and accountant act on the whole institution. A head of department acts on their active department. A teacher acts on their active class and subject assignments.

Both must pass. Permissions answer "what kind of action", scope answers "on which records".

### Tenant isolation

```mermaid
flowchart LR
    subgraph A["Institution A"]
      A1["Department SCI (A's data)"]
    end
    subgraph B["Institution B"]
      B1["Department SCI (B's data)"]
    end
    RQ["Request from a user in B:<br/>departmentCode = SCI"]
    RES["Resolver searches<br/>institutionId = B (from the verified token)<br/>AND departmentCode = SCI"]
    RQ --> RES --> B1
    RES -. "never matches" .-> A1
```

Both institutions can use the same codes without collision, and the client never supplies the institution. It always comes from the verified token. This was tested with two live institutions using the same department code (see [Verification](#verification)).

---

## Real-time notices

```mermaid
sequenceDiagram
    autonumber
    actor C as Client
    participant S as Socket.IO
    participant R as Redis
    participant DB as MongoDB
    C->>S: connect (auth.token = access token)
    S->>S: Verify JWT
    S->>R: Session still exists?
    S->>DB: User active and authVersion matches?
    S-->>C: accepted (otherwise refused, no rooms joined)
    S->>S: Join user, institution, and institution-role rooms
    Note over S: A staff member publishes a notice
    S-->>C: NOTICE_PUBLISHED to the matching room only
    Note over S: Logout, password change, or deactivation
    S-->>C: server disconnects the user's sockets
```

- Rooms are chosen **by the server** from the verified user, never by the client, and the client cannot send events.
- A notice for `all` goes to the whole institution; a notice for `teachers` goes to teachers only. No institution ever receives another's notices (tested in both directions).

---

## Frontend

The client (`client/`) is a React single-page app using Redux Toolkit, with one slice per module (institution, users, departments, academic years, classes, subjects, students, teachers, attendance, assessments, marks, fees, notices, audit). It talks to the API with the access token and the httpOnly refresh cookie, and receives notices live over the socket, shown as toasts.

- **Role-aware interface.** A user sees only the pages and actions their role can use. This is a convenience: the server enforces every rule independently.
- **Onboarding page.** `/onboarding` creates a new institution and its owner. The onboarding secret is typed each time and is never stored.
- **Built against the real API.** The frontend was first built on mock data and then rewired to the real backend using the API contract in [`docs/API.md`](docs/API.md).

---

## Data model

```mermaid
erDiagram
    INSTITUTION ||--o{ USER : employs
    INSTITUTION ||--o{ DEPARTMENT : has
    INSTITUTION ||--o{ ACADEMIC_YEAR : has
    INSTITUTION ||--o{ STUDENT : enrolls
    INSTITUTION ||--o{ NOTICE : publishes
    INSTITUTION ||--o{ AUDIT_EVENT : records
    DEPARTMENT ||--o{ "CLASS" : contains
    ACADEMIC_YEAR ||--o{ "CLASS" : scopes
    DEPARTMENT }o--o{ SUBJECT : offers
    USER |o--o| DEPARTMENT : heads
    USER ||--o| TEACHER : profile
    USER ||--o{ TEACHER_ASSIGNMENT : assigned
    "CLASS" ||--o{ TEACHER_ASSIGNMENT : taught
    SUBJECT ||--o{ TEACHER_ASSIGNMENT : taught
    STUDENT ||--o{ STUDENT_ENROLLMENT : has
    "CLASS" ||--o{ STUDENT_ENROLLMENT : holds
    "CLASS" ||--o{ ASSESSMENT : has
    SUBJECT ||--o{ ASSESSMENT : covers
    ASSESSMENT ||--o{ MARK : yields
    STUDENT ||--o{ MARK : earns
    STUDENT ||--o{ ATTENDANCE : has
    "CLASS" ||--o{ FEE_STRUCTURE : defines
    FEE_STRUCTURE ||--o{ STUDENT_FEE : applies
    STUDENT ||--o{ STUDENT_FEE : owes
    STUDENT_FEE ||--o{ PAYMENT : settled_by
    USER ||--o{ SESSION : holds
```

Rules enforced by unique indexes in the database, not only in code: one owner per institution, one active academic year per institution, one head of department per user, unique codes per institution, one mark per student per assessment, one attendance record per student, class, subject, year, and date.

---

## API overview

The complete contract (every endpoint, input location, response shape, role table, and error format) is in **[`docs/API.md`](docs/API.md)**. In brief:

| Module             | Endpoints                                                                               |
| ------------------ | --------------------------------------------------------------------------------------- |
| Auth and session   | login, refresh, logout, logout-all, change-password                                     |
| Onboarding         | create an institution and its owner                                                     |
| Users              | create, list, change status                                                             |
| Institution        | read, update, change status                                                             |
| Academic structure | academic years, departments, subjects, department-subjects, head of department, classes |
| People             | students, enrollment, teachers, teacher assignments                                     |
| Teaching           | assessments, attendance, marks                                                          |
| Finance            | fee structures, fee obligations, payments                                               |
| Communication      | notices (HTTP and live)                                                                 |
| Audit              | read events                                                                             |

Conventions: reads use the query string; writes use the body; the identity of the record being changed is sent as human-readable codes and names, never as database ids.

---

## Security model

| Control             | How it works                                                                                             |
| ------------------- | -------------------------------------------------------------------------------------------------------- |
| Passwords           | bcrypt, 10 rounds. Policy: 8+ characters, upper, lower, digit, and one of `! @ &`.                       |
| Tokens              | Separate signing secrets for access, refresh, and password-change tokens. Access 10 min, refresh 7 days. |
| Refresh cookie      | httpOnly, `sameSite: lax`, rotated on every use. `secure` must be enabled behind HTTPS.                  |
| Sessions            | Server-side (Redis plus MongoDB). Revocable at any time.                                                 |
| Authorization       | Permission plus scope on every route; role read from the database each request.                          |
| Tenant isolation    | Institution comes from the verified token. Targets resolved by codes inside that institution.            |
| Account enumeration | Every login failure returns the same `401`.                                                              |
| Input validation    | express-validator on every write. Passwords are redacted from validation error output.                   |
| Error handling      | Unexpected errors return a generic message, never internals.                                             |
| Rate limiting       | Redis counters (see below).                                                                              |
| Audit               | Server-owned: the actor and institution come from the verified context, never from client input.         |
| Sockets             | Token, session, user, and `authVersion` checked before connecting; rooms chosen by the server.           |

**Rate limits (per 15 minutes):** login 5 failed attempts per IP and email (a success clears the count) and 50 per IP; refresh 200 per IP and 10 per user; logout 100 per IP; change-password 30 per IP and 5 per user; onboarding 5 per IP.

---

## Verification

Behavior was verified against a **real MongoDB replica set and Redis**, with **two institutions** created side by side. More than 60 manual checks were run through Postman and the frontend:

| Area               | What was checked                                                                                                                                                                                                                                                                              |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Setup              | Onboarding two institutions, duplicate code rejected, wrong or missing key rejected                                                                                                                                                                                                           |
| Login and sessions | First-login token only, password-change token rejected on normal routes, token replay rejected, old password rejected, refresh rotation, replayed refresh cookie revokes the session, logout invalidates the access token, identical responses for all login failures, rate limit returns 429 |
| Roles              | Every role: one allowed action through the UI and one forbidden action through the API (403)                                                                                                                                                                                                  |
| Tenant isolation   | Institution B could not read, change, or deactivate institution A's records, including with identical codes in both; users, lists, and audit logs stayed separate; cross-institution login failed                                                                                             |
| Real time          | Sockets rejected with no token, a bad token, an expired token, and the password-change token; notices reached only the intended role and institution, in both directions; sockets dropped on logout, logout-all, password change, and status change; a logged-out token cannot reconnect      |
| Hardening          | Users cannot deactivate themselves or the owner; a principal cannot deactivate another principal; concurrent refreshes keep the session; rate-limit counters expire; paging works                                                                                                             |

The complete checklist, with every check and its expected result, is in [`docs/VERIFICATION.md`](docs/VERIFICATION.md).

An automated test file exists in `server/test/`. Most of the verification above was manual; converting it into an automated integration suite is the first item on the roadmap.

### Try the isolation test yourself (5 minutes)

1. Create two institutions with onboarding, for example `ALPH-1001` and `BETA-2002`, each with its own owner.
2. Sign in as each owner (complete the first-login password change) and create a department with the **same code**, for example `SCI`, in both.
3. As owner B, deactivate `SCI`. Then, as owner A, list departments: A's `SCI` is still active.
4. As owner B, try to change a student that exists only in institution A (using that student's `institutionalId`). The request is rejected and A's student is unchanged.

---

## Known limitations of V1

These are deliberate scope decisions, listed honestly.

1. **No role changes.** A wrong role is fixed by deactivating the account and creating a new one.
2. **Audit is limited** to ten actions, is written without blocking the request (a failed write is logged, not retried), and can be filtered only by role.
3. **Notices are not filtered by audience** for readers; students and parents have no logins, so those audiences have no recipients.
4. **Reads are institution-wide.** Any teacher or head of department can list all students, teachers, marks, and any class's attendance in their institution.
5. **Most writes return plain text** and no ids, so the client re-fetches. A few response keys are misspelled (`acadmicYear`, `feetype`) and envelopes vary by endpoint.
6. **Error details** are returned only for validation failures and login.
7. **Rate limiting** is keyed on IP (and IP plus email for login failures). `trust proxy` is not set, so behind a proxy all users would share one IP. The limiter lets requests through if Redis errors.
8. **Session records are kept** in MongoDB indefinitely and cleared manually.
9. **Sockets** are push-only, carry one event type, and are checked when they connect, so a connected socket can outlive its access token.
10. **Cookie `secure` is off** for local development and must be on behind HTTPS.
11. **Attendance class lookup** matches class name and year without the department, so identical class names in two departments could collide.
12. **Money is stored as a floating-point number.**
13. **Email is unique across all institutions.**
14. **Passwords** can only be set at first login; there is no reset or voluntary change.

---

## Why we did it this way

The design decisions behind the project, and what each one costs.

**Why do clients send codes and names instead of database ids?**
Ids can be guessed, scraped, or reused across tenants. Resolving every request through a code inside the caller's institution means a record outside that institution cannot be addressed at all. _Cost:_ update calls are heavier (the client must remember each record's identifying fields) and creates do not return an id.

**Why does each module have its own resolver instead of one shared one?**
Each module decides for itself how an entity is identified. If one module's identity rules change in a later version, nothing else has to change. _Cost:_ some repeated plumbing. The rule I settled on: policy (how to identify an entity) stays per module, mechanism (such as rate limiting) lives in one shared factory.

**Why is the role not stored in the token?**
A token can outlive a role or an account's status. Reading both from the database on every request means a deactivation or a status change is effective immediately. _Cost:_ one database read per request.

**Why server-side sessions on top of JWTs?**
A pure JWT cannot be revoked before it expires. Keeping a session in Redis (rebuilt from MongoDB if missing) lets logout, password change, and replay detection actually end access. The access token is short (10 minutes) so the check is cheap and the exposure small.

**Why rotate refresh tokens and detect replay?**
A refresh token is the most valuable thing a client holds. Rotating it on every use, and revoking the session if an old one reappears, turns a stolen cookie into something that is noticed. The 15-second grace window handles two tabs refreshing at once without logging the user out.

**Why a separate token for the first password change?**
A temporary password is the weakest credential in the system. It is exchanged for a token that works for exactly one endpoint, for 15 minutes, once. It can never be used to reach tenant data.

**Why `authVersion`?**
Changing a password increments a counter stored on the user. Any token or session issued earlier carries the old number and is rejected, so old logins die without hunting down individual sessions.

**Why two authorization layers?**
Permissions alone cannot say "this teacher, but only for their own classes". Separating _what_ (permission) from _where_ (scope) keeps each rule simple and testable.

**Why layered, keyed rate limits?**
A limit keyed only on IP locks out an entire school behind one network because of one person's typos. Login failures are counted per IP and email, and a success clears the count. A separate, higher per-IP cap still stops one machine spraying many accounts.

**Why is audit server-owned and non-blocking?**
The actor and institution come from the verified context, so a client cannot forge them. Writing the event without blocking the request keeps a logging problem from breaking real work. _Cost:_ a failed audit write is not retried.

**Why no role changes in V1?**
Role changes are where privilege escalation hides: who may promote whom, and what happens to live sessions. Leaving them out removes that whole class of problems for V1.

### What I would do differently

- **Decide the API conventions first.** One success envelope, one error envelope, correct HTTP verbs, and creates that return the created object, decided before the first route.
- **Write the integration tests as I go.** The bugs found late (handlers exporting the wrong thing, wrong route verbs, a limiter that never expired) are exactly what one request-level test per endpoint catches in minutes.
- **Build the frontend against the real backend, not mock data.** The first frontend was built on mocks that behaved differently from the real API, and the rework was larger than the savings.

---

## Roadmap (V2)

- Automated integration test suite (login and refresh flows, a denial per role, a cross-tenant attempt, one create and read per module)
- Standard response envelopes and creates that return the created record
- Role changes with immediate session revocation
- Audit coverage for every state change, filters for actor, action, and date, and a blocking write for money and permissions
- Narrowed reads for heads of department and teachers
- Password reset and voluntary password change
- Audience-aware notices and student or parent access
- Notification history and unread counts

---

## Author

T.M. Abdul Rasheed : backend-focused software engineer.

GitHub: [
T.M.Abdul Rasheed](https://github.com/abdulrasheedtm-dev) · Email: abdulrasheedtm.dev@gmail.com
