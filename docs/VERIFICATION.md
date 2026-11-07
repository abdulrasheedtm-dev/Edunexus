# EduNexus V1: Verification checklist

Every check below was run against a **real MongoDB replica set and Redis**, with **two institutions** created side by side (for example `ALPH-1001` and `BETA-2002`), using Postman for direct API calls and the React frontend for the normal user paths. Runs took place between October 19 and November 5, 2026. Every check listed passed.

## 1. Setup

| ID | Check | Expected |
|---|---|---|
| S1 | Onboard institution A | Institution and owner created, audit event recorded |
| S2 | Onboard institution B | Same, independently of A |
| S3 | Repeat onboarding with the same institute code | Conflict, no second institution |
| S4 | Onboarding with a wrong key and with no key | Clean `400`, no server error |

## 2. Login and sessions

| ID | Check | Expected |
|---|---|---|
| 1.1 | First login with the temporary password | Password-change token only; no access token, no cookie |
| 1.2 | Use the password-change token on a normal route | Rejected |
| 1.3 | Change the password | Success |
| 1.4 | Replay the same password-change token | `401` |
| 1.5 | Log in with the old password | `401` |
| 1.6 | Log in with the new password | Access token, user data, refresh cookie |
| 1.7 | Call a normal route with the access token | `200` |
| 1.8 | Refresh | New access token and a rotated cookie |
| 1.9 | Replay an old refresh cookie | `401`, and the session is revoked in the database |
| 1.10 | Wrong institute code, wrong email, wrong password (well-formed values) | Identical `401` responses |
| 1.11 | Use the access token after logout | `401` |
| 1.12 | Six failed logins | `429` |

## 3. Role denial

| ID | Check | Expected |
|---|---|---|
| 2.1 | Owner creates a teacher | Created |
| 2.2 | Teacher first login and password change | Success |
| 2.3 to 2.5 | Teacher calls owner-only routes (create subject, create department, create user) | `403` immediately (no hanging requests) |
| 2.6 | Teacher reads classes | `200` |
| 2.7 | No token, and a garbage token | `401` |
| 2.8 | Owner tries to create a second owner | Rejected |
| 2.9 | Any attempt to change a user's role | No such endpoint |

## 4. Tenant isolation

| ID | Check | Expected |
|---|---|---|
| 3.1 | Institution A creates department `SCI` | Created |
| 3.2 | Institution B lists departments | Empty |
| 3.3 | B tries to change A's `SCI` | Not found; A's `SCI` unchanged |
| 3.4 | Both institutions have `SCI`; B deactivates its own | A's stays active |
| 3.5 | B tries to change a student that exists only in A | Rejected; A's student unchanged |
| 3.6 | B lists users | Only B's users |
| 3.7 | Log in with B's code and A's credentials | `401` |
| 3.8 | A sends B's institution code to the institution endpoint | Rejected |
| 3.9 | Each institution reads the audit log | Only its own events |

## 5. Real time

| ID | Check | Expected |
|---|---|---|
| 4.1 to 4.3 | Connect with no token, a garbage token, the password-change token | Refused |
| 4.4 | Connect with a valid token | Connected |
| 4.5 | Connect with an expired token | Refused |
| 4.6 | Notices to `all` and to `teachers` | Only the intended role and institution receives each one |
| 4.7 | Logout, logout-all, password change | The user's sockets are disconnected |
| 4.8 | Notices across institutions, in both directions | Never delivered |

## 6. Hardening checks

| ID | Check | Expected |
|---|---|---|
| F1, F2 | Refresh returns the same user object as login (name, id, institutional id, role) | Match |
| F3 | A principal deactivates another principal | `403` |
| F4 | A principal deactivates the owner | `403` |
| F5 | The owner deactivates themselves | `403` |
| F6 | A deactivated teacher makes their next request | `401` |
| F7 to F9 | Create a teacher with qualification as an array, as a string, and empty | `201`, `201`, `400` |
| F10 | Update a teacher and change their status | `200` |
| F11 to F13 | Create, read, and change the status of a teacher assignment | `201`, `200`, `200` |
| F14 | List fee obligations | `200` |
| F15 | List users with `page` and `limit` | Honors both |
| F16 | Onboarding with no key header | `400` |
| F17 | Connect a socket with a token from a logged-out session | Refused |
| F18 | Two simultaneous refreshes with the same cookie | The session survives |
| R1 | A rate-limit counter in Redis has an expiry | Positive TTL |
| R2 | Change an attendance status | `204` |
| R3 | Onboarding is rate limited | The sixth request in 15 minutes returns `429` |

## 7. Role walk-through

For each of the six roles (owner, principal, admin, accountant, head of department, teacher): the main task was done through the frontend, and the actions that role must not perform were attempted directly against the API and rejected. The menu of each role shows only the pages that role can use, and notices reached only the role they were addressed to.

## Not covered

Load and performance testing, penetration testing by a third party, behavior behind a reverse proxy, and an automated integration suite. See the roadmap in the README.
