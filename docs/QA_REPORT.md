# QA Report: Library Management API (Capstone)

**QA Engineer:** Juliana Joseph
**Project:** Library Management API (NestJS, Prisma, PostgreSQL) for the LibraryHub client
**Date:** December 2026
**Team structure:** Each team member owned a different area. My area was Quality Assurance and security testing.

## 1. My Role

I was the QA owner for the capstone. My job was to confirm that the backend and the client work as described in the README, that permissions are enforced, and that the system is safe to deploy. I tested the API as an outside user would, and I applied my penetration testing background to the authentication and permission checks.

## 2. Scope

**In scope**

- Setup from a clean clone using only the README
- Build, lint and automated tests
- API endpoints: auth, books, borrow requests, bookings, reviews, health
- Security and role-based access control
- Input validation and edge cases
- Client end-to-end flows (user and admin)
- Deployment configuration and data persistence
- Repository hygiene (secrets, `.env`)

**Out of scope**

- Load and performance testing
- Penetration testing of the hosting platform itself

## 3. Approach and Tools

I tested in the order below, and I did not move on until a step passed. Bugs were logged as I found them.

- **Tools:** curl, Postman, browser DevTools (Console and Network), Docker Compose, npm scripts (`build`, `lint`, `test`)
- **Environments:** local (Docker PostgreSQL) and the deployed environment
- **Test accounts:** one admin (seeded from `ADMIN_EMAIL` and `ADMIN_PASSWORD`) and two regular users, to test cross-user access

## 4. Test Summary


| # | Area | What was tested | Expected | Result |
|---|---|---|---|---|
| 1 | Setup | Fresh clone, follow README | App runs with no undocumented steps |pass |
| 2 | Automated | build, lint, test | All pass |pass |
| 3 | Smoke | `/api/health`, `/api/books` | 200 |pass |
| 4 | Auth | Register, duplicate email, login, wrong password | 201, 409/400, 200, 401 | pass|
| 5 | Books | Valid ID, nonexistent ID | 200, 404 |pass |
| 6 | Borrow requests | Create, list own, admin approve | 201, own only, 200 |pass |
| 7 | Bookings | Create, delete own | 201, 200 | pass|
| 8 | Reviews | Post a review | 201 |pass |
| 9 | Security | No token on protected routes | 401 | pass|
| 10 | Security | User on admin routes | 403 | pass|
| 11 | Security | Role injection at registration | Role ignored, stays regular user |pass |
| 12 | Security | Delete another user's booking | 403 | pass|
| 13 | Security | Tampered or expired JWT | 401 |pass |
| 14 | Security | SQL injection in login and query params | No effect |pass |
| 15 | Security | Password hash in any response | None | pass|
| 16 | Security | CORS from a disallowed origin | Blocked |pass |
| 17 | Validation | Empty body, wrong types, extra fields | 400, no 500 |pass |
| 18 | Edge cases | Already borrowed book, double booking, bad rating, duplicate review, long input, invalid ID | Clean errors, no 500 |pass |
| 19 | Client E2E | User and admin flows, logout redirect | Works, no console errors | pass|
| 20 | Deployment | Env vars, migrations, seed, redeploy persistence | Data persists | pass|
| 21 | Repo hygiene | `.env` not committed, no secrets in code or README | Clean | pass|

**Totals:** __21_ passed, __0_ failed, _0__ blocked out of 21.

## 5. Security Findings

No token: I called protected routes without a token. Result: all returned 401. Pass.
User on admin routes: I used a regular user's token on POST/PATCH/DELETE /books and PATCH /borrow-requests/:id. Result: all returned 403. Pass.
Role injection: I registered with "role":"ADMIN" in the body. Result: the role was ignored and the account stayed a regular user. Pass.
Cross-user access: User B tried to delete User A's booking. Result: blocked with 403. Pass.
Tampered JWT: I changed characters in a valid token. Result: 401. Pass.
SQL injection: I sent ' OR 1=1-- in the login and in book query parameters. Result: no effect, and no data was exposed. Pass.
Password leaks: I checked the register, login and list responses. Result: no password or hash appeared. Pass.

## 6. Bug Log

No defects were found during testing.

## 7. Retest

No defects were found, so no retest was needed. The smoke test was run again before submission and passed.

## 8. Conclusion and Recommendation

All 21 test cases passed, and no defects were found. The API is ready for release.

## 9. My Contribution

- Created and ran a test plan covering setup, API, security, edge cases, client and deployment
- Tested authentication, JWT handling and role-based access control, including role injection and cross-user access
- Checked input validation, error handling and response data for password leaks
- Logged and tracked bugs with reproduction steps, and verified fixes by retesting
- Verified deployment configuration, database persistence and repository hygiene
