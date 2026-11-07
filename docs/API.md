# EduNexus V1: API Reference

**Scope.** Every endpoint, input location, response shape, role, and error format of EduNexus V1, written from the final V1 codebase.
**Verification.** A module-load check of every file, a route-chain check, and manual tests against a real MongoDB replica set and Redis (tenant isolation, login and refresh, role denial, websocket, and a set of fix-verification checks). See the main README for details.
**Status.** V1 is feature-complete. Section 7 lists the deliberate V1 limitations.

---

## 1. Global conventions

| Item | Value |
|---|---|
| Base URL | `<origin>/api/v1` |
| Auth routes | `/api/v1/auth/login`, `/auth/refresh`, `/auth/logout`, `/auth/logout-all` |
| Other routes outside the app | `POST /api/v1/change-password` (password-change token), `POST /api/v1/init/onboarding` (setup only), `GET /api/v1/health` (plain text) |
| CORS | origin is `EDUNEXUS_FRONTEND_URL`; credentials allowed |
| Send | `credentials: "include"` on every request (the refresh cookie) and `Authorization: Bearer <accessToken>` on protected routes |
| Refresh cookie | `refreshToken`, httpOnly, `sameSite: lax`, `secure: false` in development (set it to true behind HTTPS), lifetime `COOKIE_REFRESH_TTL` days (7 in the reference setup) |
| Lifetimes (reference setup) | access token 10 minutes · refresh token 7 days (each refresh issues a new 7-day token) · password-change token 15 minutes (`JWT_PASSWORD_CHANGE_ACCESS_TTL`) |
| Ids | The API never returns or accepts database ids. Things are identified by codes, labels, names, dates, and `institutionalId` (users and students). Treat `institutionalId` as opaque. |
| Pagination | query `page` (default 1) and `limit` (default 20, max 100); both optional. The user list at `/users/allusers` defaults to limit 10, max 50. Responses carry `pagination: {page, limit, total, totalPages}`. Invalid or zero values fall back to the defaults. |
| Dates | ISO strings. Where a validator says `YYYY-MM-DD`, send exactly that. |
| Success bodies | **(text)** below means the body is the plain text `Created` or `OK`, **not JSON**. Do not call `res.json()` on those. After a write, re-fetch the list. `204` means no body. |
| `status` values | `"active"` or `"inactive"` unless stated |

**Where inputs go.** Reads send filters in the **query string**. For writes, the identity of the thing being changed is sometimes in the query (attendance, enrollment, institution) and the payload in the body. Each endpoint lists exactly where.

---

## 2. Authentication and session

### 2.1 Login: `POST /auth/login` (no token)
Body: `instituteCode` (`/^[A-Z]{3,4}-\d{4}$/`, for example `ALPH-1001`), `email` (lower-cased by the server), `password`.
Success, normal user: `200 {accessToken, user:{name, userId, institutionalId, role}}` plus the `refreshToken` cookie.
Success, first login (`mustChangePassword`): `200 {passwordChangeRequired:true, passwordChangeToken}`, **no cookie and no access token**. Send the user to the password screen.
Errors: `401 {error:true, message:"Invalid Credentials"}` for every credential failure (the same response whether the institute, the email, or the password is wrong), `400` validation, `429` rate limited.

### 2.2 Change password: `POST /change-password`
Header: `Authorization: Bearer <passwordChangeToken>`. Body: `newPassword`, `confirmPassword`.
Rules: at least 8 characters, an upper-case letter, a lower-case letter, a digit, and at least one of `! @ &`; `confirmPassword` must match.
Success: `200 {passwordChanged:true, message}`. The token is single-use (a replay returns 401) and expires after 15 minutes in the reference setup, so show a clear "start again" message on a 401 at this step. Any socket for that user is disconnected. **Send the user to the login screen**; no session exists yet.

### 2.3 Refresh and logout
| Call | Input | Success |
|---|---|---|
| `POST /auth/refresh` | cookie only | `200 {accessToken, user:{name, userId, institutionalId, role}}` (the same `user` object as login) and a **rotated** cookie |
| `POST /auth/logout` | Bearer access token | `200 {success:true}`; cookie cleared; the user's sockets disconnected |
| `POST /auth/logout-all` | Bearer | `200 {success:true}`; all sessions revoked; sockets disconnected |

**Rules for the client.**
- Every refresh rotates the token. Replaying an old refresh cookie **revokes the whole session**. The one exception: the immediately previous cookie is accepted for 15 seconds, which covers two tabs refreshing at the same moment.
- Still make refresh **single-flight**: one in-flight request shared by every caller, including across tabs (`navigator.locks` or a `BroadcastChannel`).
- On app start, call refresh to restore the session. Keep the access token in memory only.
- Refresh a little before the 10-minute mark, or on the first `401` from a protected call: refresh once, retry once, then log out.
- Password changes, deactivation, and logout take effect immediately: the next request fails with `401`.
- A user idle for more than 7 days has to log in again.
- Role and name come from the login or refresh response. There is no profile endpoint.

### 2.4 Rate limits (per 15 minutes)
| Route | Limit |
|---|---|
| login | 5 **failed** attempts per IP and email (a successful login clears the count) · 50 attempts per IP |
| refresh | 200 per IP · 10 per user |
| logout, logout-all | 100 per IP |
| change-password | 30 per IP · 5 per user (plus a per-session limit) |

Exceeding a limit returns `429 {error:true, message}`. There is no `Retry-After` header and no retry time in the body, so show the message and let the user wait.

### 2.5 Roles and permissions
Roles: `owner`, `principal`, `admin`, `accountant`, `hod`, `teacher`. No student or parent login. **A user's role cannot be changed in V1.**

| Role | Permissions |
|---|---|
| owner | institute r/u · user r/c/u · department, class, subject, academic_year, student, teacher, marks, assignment (assessments), teacher_assignment, fee_structure, fee_obligation, payment, notice: r/c/u · attendance mark and update (**no read**) · audit.read |
| principal | reads on student, teacher, marks, attendance, assignment, teacher_assignment, institute, department, class, subject, academic_year, fee_structure, fee_obligation, payment, notice · user r/c/u · notice c/u · audit.read |
| admin | student r/c/u · teacher r/c/u · marks r/u · attendance r/u · reads on assignment, teacher_assignment, institute, department, class, subject, academic_year, fee_structure, fee_obligation, payment · notice r/c/u · audit.read |
| hod | reads on student, teacher, attendance, assignment, teacher_assignment, department, class, subject, academic_year, notice · marks r/c/u · attendance update |
| teacher | reads on student, teacher, marks, attendance, assignment, teacher_assignment, class, subject, academic_year, notice · marks c/u · attendance mark and update · assignment (assessment) c/u |
| accountant | student.read · fee_structure.read · fee_obligation r/c/u · payment r/c/u · notice.read |

Who creates whom (`POST /user`): the owner can create principal, admin, accountant, hod, teacher. The principal can create admin, accountant, hod, teacher. Nobody can create an owner (owners come only from onboarding).
Who can change a user's status (`PATCH /user/status`): the owner and the principal, with these limits: nobody can deactivate themselves, nobody can deactivate the owner, and a principal cannot deactivate another principal.

**Who can call each endpoint** (permission and scope combined; use this for gating):

| Endpoint | Roles |
|---|---|
| GET `/academicYear` | owner, principal, admin, hod, teacher |
| POST, PATCH `/academicYear`, PATCH `/academicYear/status` | owner |
| POST `/assessment`, PATCH `/assessment`, PATCH `/assessment/status` | owner, teacher |
| GET `/assessment` | owner, principal, admin, hod, teacher |
| POST `/attendance` | owner, teacher |
| GET `/attendance` | principal, admin, hod, teacher |
| PATCH `/attendance/status` | owner, admin, hod, teacher |
| GET `/audit` | owner, principal, admin |
| POST, PATCH `/class`, PATCH `/class/status` | owner |
| GET `/class` | owner, principal, admin, hod, teacher |
| POST, PATCH `/department`, PATCH `/department/status`, POST `/departmentsubject`, PATCH `/departmentsubject/status`, POST `/hod`, PATCH `/hod/change`, PATCH `/hod/remove` | owner |
| GET `/department`, GET `/departmentsubject` | owner, principal, admin, hod |
| POST `/feestructure`, PATCH `/feestructure/status` | owner |
| GET `/feestructure` | owner, principal, admin, accountant |
| GET `/feeobligation` | owner, principal, admin, accountant |
| POST `/feeobligation`, POST `/payment`, PATCH `/payment` | owner, accountant |
| GET `/payment` | owner, principal, admin, accountant |
| GET `/institution` | owner, principal, admin |
| PATCH `/institution`, PATCH `/institution/status` | owner |
| POST `/mark` | owner, hod, teacher |
| PATCH `/mark` | owner, admin, hod, teacher |
| GET `/mark` | owner, principal, admin, hod, teacher |
| POST `/notice`, PATCH `/notice/status` | owner, principal, admin |
| GET `/notice` | owner, principal, admin, accountant, hod, teacher |
| POST `/student`, PATCH `/student`, PATCH `/student/status`, POST `/studentenrollment`, PATCH `/studentenrollment/status` | owner, admin |
| GET `/student`, GET `/studentenrollment` | all six roles |
| POST, PATCH `/subject`, PATCH `/subject/status` | owner |
| GET `/subject` | owner, principal, admin, hod, teacher |
| POST `/teacher`, PATCH `/teacher`, PATCH `/teacher/status`, POST `/teacherassignment`, PATCH `/teacherassignment` | owner, admin |
| GET `/teacher`, GET `/teacherassignment` | owner, principal, admin, hod, teacher |
| POST `/user`, GET `/user`, GET `/users/allusers`, PATCH `/user/status` | owner, principal |

---

## 3. Endpoints

**Legend.** `B:` body, `Q:` query. **(text)** = plain-text body. Error responses follow section 5.

### 3.1 Users
| Endpoint | Input | Success |
|---|---|---|
| POST `/user` | B: `name`, `email` (lower-cased), `password`, `role` (`principal`, `admin`, `accountant`, `hod`, `teacher`; limited by who you are). The new user must change the password at first login. | `201 {createdUser:{institutionalId, name, email, role, status}}`. `409` if the email already exists anywhere. |
| GET `/user` | Q: `page?`, `limit?` | `200 {success, data:[{institutionalId,name,email,role,status}], pagination}` |
| GET `/users/allusers` | Q: `role?`, `status?`, `page?`, `limit?` | `200 {data:[…same item…], pagination}` (no `success` key) |
| PATCH `/user/status` | B: `institutionalId`, `status` | `200` (text). `403` for the rules in 2.5. The user's sockets are disconnected. |

There is no role change, no password reset, and no single-user fetch.

### 3.2 Academic year
Label format `YYYY-YYYY`. Only one active year per institution (`409` otherwise); date ranges cannot overlap; `endDate` after `startDate`.
| Endpoint | Input | Success |
|---|---|---|
| GET `/academicYear` | none | `200 [{label, startDate, endDate, status}]` (raw array) |
| POST `/academicYear` | B: `label`, `startDate`, `endDate` | `201 {details:{label,startDate,endDate,status}}` |
| PATCH `/academicYear` | B: `oldLabel`, `newLabel?`, `startDate?`, `endDate?` | `200 {data:<updated year>}` |
| PATCH `/academicYear/status` | B: `oldLabel`, `status` | `200 {success:true}` |
### 3.3 Department, subject, department-subject, HOD (owner writes)
| Endpoint | Input | Success |
|---|---|---|
| POST `/department` | B: `departmentCode` (`/^[A-Z0-9]{2,6}$/`), `name` | `201` (text) |
| GET `/department` | Q: `page?`, `limit?`, `status?` | `200 {success, data:[{departmentCode,name,status,hodName}], pagination}` (`hodName` is `"not assigned"` when empty) |
| PATCH `/department` | B: `departmentCode`, `name` | `200` (text) |
| PATCH `/department/status` | B: `departmentCode`, `status` | `200` (text) |
| POST `/subject` | B: `subjectCode` (`/^[A-Z]{2,4}[-_]?\d{3,4}[A-Z]?$/`, for example `PHY101`), `name` | `201` (text) |
| GET `/subject` | Q: `page?`, `limit?`, `status?` | `200 {success, data:[{name,subjectCode,status}], pagination}` |
| PATCH `/subject` | B: `subjectCode`, `name` | `200` (text) |
| PATCH `/subject/status` | B: `subjectCode`, `status` | `200` (text) |
| POST `/departmentsubject` | B: `departmentCode`, `subjectCode` | `201` (text) |
| GET `/departmentsubject` | Q: `departmentCode` | `200 {success, data:[{subjectCode,name}]}` |
| PATCH `/departmentsubject/status` | B: `departmentCode`, `subjectCode`, `status` | `200` (text) |
| POST `/hod` | B: `departmentCode`, `institutionalId` (the HOD user), `name` | `201` (text) |
| PATCH `/hod/change` | B: `departmentCode`, `institutionalId`, `name` | `200` (text) |
| PATCH `/hod/remove` | B: `departmentCode`, `name` | `200` (text) |

Rules: codes and names are unique per institution; a user can be HOD of one department; the target must be an active user with role `hod`; the department must be active.
### 3.4 Class (owner writes)
Created in an **active** department and an **active** academic year.
| Endpoint | Input | Success |
|---|---|---|
| POST `/class` | B: `academicYear`, `departmentName`, `classCode` (`/^[A-Z]{2,4}[-_]?\d{3,4}([-_]?[A-Z0-9]{1,4})?$/`, for example `CS-101A`), `name` | `201` (text) |
| GET `/class` | Q: `academicYear?`, `status?`, `page?`, `limit?` | `200 {success, response:{data:[{classCode,name,status,departmentName,academicYearLabel}], pagination}}` |
| PATCH `/class` | B: `academicYear`, `departmentName`, `className` (the current name), `name` (the new name) | `200` (text) |
| PATCH `/class/status` | B: `academicYear`, `departmentName`, `className`, `status` | `200` (text) |
### 3.5 Students and enrollment
Student ids look like `inststud` plus 10 characters. They are generated by the server and **not returned on create**, so re-fetch the list.
| Endpoint | Input | Success |
|---|---|---|
| POST `/student` | B: `name`, `dateOfBirth` (`YYYY-MM-DD`), `contactInformation` (a phone string, `/^\+?[\d\s\-()]{7,15}$/`) | `201` (text) |
| GET `/student` | Q: `page?`, `limit?`, `status?` | `200 {success, data:[{institutionalId,name,dateOfBirth,contactInformation,status}], pagination}` |
| PATCH `/student` | B: `institutionalId`, `name`, `dateOfBirth`, `contactInformation` | `200` (text) |
| PATCH `/student/status` | B: `institutionalId`, `status` | `200` (text) |
| POST `/studentenrollment` | Q: `institutionalId`. B: `departmentCode`, `academicYear`, `className` | `201` (text) |
| GET `/studentenrollment` | Q: `institutionalId` | `200 {success, data:[{className, acadmicYear, status}]}`. **`acadmicYear` is misspelled in the response.** |
| PATCH `/studentenrollment/status` | Q: `institutionalId`. B: `academicYear`, `currentStatus` (the enrollment's present status, used to find it), `status` (the new status) | `200` (text) |

Enrollment statuses: `active`, `completed`, `transferred`, `withdrawn`. Students have no email or address field. A student has one active enrollment per year.
### 3.6 Teachers
The teacher is an existing **user** with role `teacher`, named by that user's `institutionalId`. A teacher profile is created once per user.
| Endpoint | Input | Success |
|---|---|---|
| POST `/teacher` | B: `institutionalId`, `dateOfBirth`, `contactInformation` (phone string), `joiningDate`, `qualification`, `specialization?` | `201` (text) |
| GET `/teacher` | Q: `page?`, `limit?`, `status?` | `200 {success, data:[{name, institutionalId, dateOfBirth, contactInformation, qualification[], specialization, joiningDate, status}], pagination}` |
| PATCH `/teacher` | same body as create | `200` (text) |
| PATCH `/teacher/status` | B: `institutionalId`, `status` | `200` (text) |

`qualification` may be an array of strings or a single non-empty string (stored as a one-item array). At least one entry is required (`400` otherwise) and each entry may contain letters, numbers, spaces, and `& . , ' ( ) - /`.

### 3.7 Assessments (owner, teacher)
Types: `unit_test`, `mid_term`, `final_exam`, `assignment`, `other`. Statuses: `scheduled`, `completed`, `cancelled`. The date must fall inside the academic year; `maximumMark` is a positive integer. An assessment is identified by (`academicYear`, `className`, `subjectCode`, `title`, `assessmentDate`).
| Endpoint | Input | Success |
|---|---|---|
| POST `/assessment` | B: `className`, `subjectCode`, `academicYear`, `title`, `assessmentType`, `assessmentDate` (`YYYY-MM-DD`), `maximumMark` | `201 {success:true}` |
| GET `/assessment` | Q: none needed | `200 {success, data:{data:[{className,subjectCode,subjectName,academicYear,title,assessmentType,assessmentDate,maximumMark,status}], pagination}}` (**`data` is nested twice**) |
| PATCH `/assessment` | B: `academicYear`, `className`, `subjectCode`, `oldTitle`, `oldAssessmentDate`, then the new `title`, `assessmentType`, `assessmentDate`, `maximumMark` | `204` |
| PATCH `/assessment/status` | B: `academicYear`, `className`, `subjectCode`, `oldTitle`, `oldAssessmentDate`, `status` | `204` |
### 3.8 Marks
A mark can only be recorded for a `completed` assessment, with `0 ≤ marksObtained ≤ maximumMark`, for an enrolled student, by an assigned teacher.
| Endpoint | Input | Success |
|---|---|---|
| POST `/mark` | B: `departmentCode`, `academicYear`, `className`, `institutionalId` (student), `subjectCode`, `title`, `assessmentDate`, `marksObtained` | `201` (text) |
| GET `/mark` | Q: `page?`, `limit?` | `200 {success, data:[{name, assessmentTitle, assessmentType, maximumMark, marksObtained, assessmentDate, recordedBy}], pagination}`. Rows carry **no identifiers**, so a row cannot be turned into an update call. |
| PATCH `/mark` | same identity fields as create, plus `marksObtained` | `200` (text) |
### 3.9 Teacher assignments
Links a teacher (by `institutionalId`) to a class and subject in an academic year.
| Endpoint | Input | Success |
|---|---|---|
| POST `/teacherassignment` | B: `institutionalId`, `departmentCode`, `academicYear`, `className`, `subjectCode` | `201` (text) |
| GET `/teacherassignment` | Q: `institutionalId` | `200 {success, data:[{className, subjectName, academicYear, status}]}` (no pagination) |
| PATCH `/teacherassignment` | B: the same five fields plus `status` | `200` (text) |

Rows carry no ids. Rebuild the PATCH from the fields you sent or loaded.

### 3.10 Attendance
Statuses: `present`, `absent`, `late`, `excused`. One record per student, class, subject, year, and date.
| Endpoint | Input | Success |
|---|---|---|
| POST `/attendance` | Q: `academicYear`, `className`, `subjectCode`, `studentId` (the student's `institutionalId`). B: `attendanceDate`, `status` | `201` (text) |
| GET `/attendance` | Q: `academicYear`, `className`, `subjectCode`, `attendanceDate` | `200 {success, response:[{studentId, name, currentStatus}]}`; `currentStatus` is a status or `"not marked"` |
| PATCH `/attendance/status` | Q: same four as create. B: `attendanceDate`, `status` | `204` |

There is no upsert: use POST when `currentStatus` is `"not marked"`, otherwise PATCH. The owner and the accountant cannot read attendance.

### 3.11 Fees and payments
Fee types: `tuition`, `admission`, `exam`, `other`. Payment methods: `cash`, `bank_transfer`, `card`, `upi`. Amounts are positive numbers.
| Endpoint | Input | Success |
|---|---|---|
| POST `/feestructure` | B: `departmentName`, `academicYear`, `className`, `feeType`, `amount`, `dueDate` | `201` (text) |
| GET `/feestructure` | Q: `page?`, `limit?`, `status?`, `feeType?` | `200 {success, data:[{classCode,name,label,feeType,amount,dueDate,status}], pagination}` |
| PATCH `/feestructure/status` | B: `departmentName`, `academicYear`, `className`, `feeType`, `dueDate`, `status` | `200` (text) |
| POST `/feeobligation` | B: `departmentCode`, `academicYear`, `className`, `institutionalId`, `feeType`, `dueDate` | `201` (text) |
| GET `/feeobligation` | Q: `page?`, `limit?` | `200 {success, data:[{name, feetype, amount, dueDate, amountPaid, amountDue, status}], pagination}`. **`feetype` is lower-case in this response.** |
| POST `/payment` | B: `departmentCode`, `academicYear`, `className`, `institutionalId`, `feeType`, `dueDate`, `amount`, `paymentMethod`, `transactionReference?`, `paidAt` | `201` (text). A payment cannot exceed what is outstanding. |
| GET `/payment` | Q: `page?`, `limit?` | `200 {success, data:[{paymentId, name, amount, paymentMethod, transactionReference, paidAt, status}], pagination}` |
| PATCH `/payment` | B: `paymentId`, `reason` (**required**) | `200` (text): reverses the payment |

Department naming: fee structures use `departmentName`; fee obligations, payments, marks, and enrollments use `departmentCode`.

### 3.12 Notices
Audiences: `all`, `teachers`, `students`, `parents`. Title up to 200 characters, content up to 10,000. A notice is identified by (`title`, `noticeDate`). Creating one pushes a socket event (section 4).
| Endpoint | Input | Success |
|---|---|---|
| POST `/notice` | B: `title`, `content`, `audience`, `noticeDate` | `201` (text) |
| GET `/notice` | Q: `page?` (`title` is accepted and ignored) | `200 {success, data:[{title,content,audience,status,noticeDate}], pagination}`. The list is **not filtered by audience**. |
| PATCH `/notice/status` | B: `title`, `noticeDate`, `newStatus` | `200` (text) |
### 3.13 Institution
Identified by the **query** value `institutionCode` (the caller's own institution only).
| Endpoint | Input | Success |
|---|---|---|
| GET `/institution` | Q: `institutionCode` | `200 {success, data:<institution>}` |
| PATCH `/institution` | Q: `institutionCode`. B: `name`, `email`, `phone` | `200` (text) |
| PATCH `/institution/status` | Q: `institutionCode`. B: `status` | `200` (text). The owner cannot deactivate their own institution (`403`). |
### 3.14 Audit
`GET /audit` Q: `role?` (a role name or `system`), `page?`, `limit?`.
Success: `200 {success:true, events:{data:[…], pagination}}`. Each event: `{_id, actor ("user" or "system"), userId?, role?, institutionId, action, resource:{resourceType, resourceId}, changes:{before, after}, reason, createdAt, updatedAt, __v}`. Ignore `_id`, `__v`, `updatedAt`. `userId` and `resourceId` are internal ids, not names.
Audited actions: `INSTITUTION_INITIALIZED`, `PASSWORD_CHANGED`, `USER_CREATED`, `USER_STATUS_UPDATED`, `ACADEMIC_YEAR_CREATED`, `ACADEMIC_YEAR_STATUS_CHANGED`, `NOTICE_CREATED`, `NOTICE_STATUS_CHANGE`, `PAYMENT_CREATED`, `PAYMENT_REVERSED`. Nothing else is recorded in V1.

### 3.15 Onboarding (setup only; keep out of the app)
`POST /init/onboarding`. Header: `x-edunexus-onboarding-key`. Body: `institutionCode`, `institution_name`, `institution_email`, `phone`, `user_name`, `email`, `password` (same password rules as 2.2). `200 {createdResponse:{institutionName, institutionCode, userInstitutionalId, userEmail, setupCompleted}}`. Run it from a script, not from the UI.

---

## 4. Real-time (Socket.IO, same host and port as the API)

**Connect** with the access token in the handshake: `io(origin, { auth: { token: accessToken }, withCredentials: true })`.
Before the connection is accepted the server checks, in order: the token signature and expiry, that the session still exists, that the user is active, and that `authVersion` matches. Any failure refuses the connection with `Unauthorized Operation Error` (a message of `Session Expired` when the session is gone). The password-change token and garbage tokens are refused. A refused client never joins any room.
**Rooms** are assigned by the server only: `user:<id>`, `institution:<id>`, `institution:<id>:role:<role>`. The client cannot join rooms or send events (the server is push-only).
**Events:**
| Event | Payload | Who receives it |
|---|---|---|
| `NOTICE_PUBLISHED` | `{title, content, noticeDate, audience, status, createdAt}` | audience `all`: everyone in the institution. `teachers`: users with role teacher. `students` and `parents`: nobody (no such logins). |

**Disconnects.** The server disconnects a user's sockets on logout, logout-all, password change, and any status change made through `PATCH /user/status`. The token is checked only at connect time, so a connected socket can outlive its access token. Reconnect with the new token after each refresh, and treat any disconnect as "re-validate the session".
Missed events: notices are stored, so on connect load `GET /notice` to catch up; the socket only delivers new ones.

---

## 5. Errors

**Standard envelope:** `{ "error": true, "message": "…", "details"?: [...] }`.
`details` appears only for `400` validation failures and the login `401`: an array of `{type, value, msg, path, location}`. Password fields are redacted. Other statuses carry no `details`.

| Status | Meaning |
|---|---|
| 400 | invalid input ("The request is invalid"), or a specific validation message with `details` |
| 401 | missing, invalid, expired, or revoked token; wrong credentials |
| 403 | role lacks permission ("Access denied due to insufficient permissions.") or a user-status rule |
| 404 | "Resource Not Found". Also used when something belongs to another institution or a required parent is inactive. |
| 409 | duplicate or conflicting state ("A data with this information already exists") |
| 422 | an internal request could not be completed (no details) |
| 429 | rate limited: `{error:true, message}` |
| 500, 503 | `message` is always `"Internal server error"`. 503 means a required service (database or Redis) is unavailable. Show a fixed "try again later" message. |

Client rule: derive the error type from the HTTP status, never from a body field.

---

## 6. Rules for the frontend implementer

1. Keep the access token in memory; rely on the cookie and a refresh at startup.
2. One shared refresh promise, across tabs. Refresh near the 10-minute mark or on the first 401.
3. After any write that returns text or `204`, re-fetch the affected list.
4. Keep the identifying fields from list rows; later PATCH calls need them. Build a `key` per entity from those fields.
5. Match form validation to the regexes above (institute code, academic year, department, subject and class codes, phone, password rules).
6. Hide actions the role cannot call (section 2.5), but never rely on that for security.
7. Show a fixed message for 429, 500, and 503. Never display a 500's text.
8. Add a request timeout.
9. Do not build: role change, password reset, a profile page backed by an API, or student and parent screens.
10. Keep the institute code the user typed at login; the institution endpoints need it in the query.

---

## 7. Known limitations of V1 (deliberate; for the README)

1. **No role changes.** A wrong role is fixed by deactivating the user and creating a new one.
2. **Audit is limited** to the ten actions in 3.14, is written fire-and-forget (a failed write is logged, not retried), and can only be filtered by role.
3. **Notices are not filtered by audience.** Any role that can read notices sees all of them. Audiences `students` and `parents` have no recipients.
4. **Reads are institution-wide.** Any teacher or HOD can list all students, all teachers, all marks, and any class's attendance in their institution.
5. **Most writes return plain text** and no ids; clients re-fetch. Response envelopes vary by endpoint, and a few keys are misspelled (`acadmicYear`, `feetype`); `/assessment` nests `data` twice.
6. **Error `details`** exist only for validation failures and login.
7. **Rate limiting** is keyed on IP (and IP plus email for login failures). `trust proxy` is not set, so behind a proxy every user shares one IP. The limiter allows requests through if Redis errors (fail-open).
8. **Mongo session records are kept** (no TTL index) by design and cleared manually.
9. **Sockets** are push-only, carry one event type, and are checked only when they connect.
10. **Cookie `secure` is false** for local development and must be true behind HTTPS.
11. **Attendance class lookup** matches class name and year without the department, so two departments with a class of the same name in one year can collide.
12. **Money** is stored as a floating-point number.
13. **Email is unique across all institutions**, so creating a user with an email used in another institution returns `409`.
14. **Passwords** can only be set at first login; there is no reset or voluntary change.
