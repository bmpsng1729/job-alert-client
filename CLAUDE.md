# Government Job Alert Platform: project context

Read this before working on any feature. Last updated: 27 Dec 2026.
Keep "Current status" and "Decisions" up to date as the project changes.

## 1. Product goal
Students register with their details (qualification, age, category/caste, gender and more).
We find government jobs, extract the details, and send eligible students the job link and
what they need to apply, by WhatsApp and email.

## 2. End-to-end flow
1. Student signs in with "Continue with Google", gives consent, fills the profile, verifies a WhatsApp number.
2. Admin adds a job and its eligibility rules (Phase 1: by hand).
3. System lists eligible students. Admin previews the list and presses send.
4. A background worker sends email/WhatsApp and records each delivery.
5. Later: the system reads government site documents, extracts job details into drafts, and the admin approves them.

## 3. Current status
Done:
- Frontend scaffold in this repo (github.com/bmpsng1729/job-alert-client, branch main)
- React 19 + Vite, JavaScript, Tailwind CSS v4 (Vite plugin, no config file), React Router v7, oxlint
- UI: light and dark mode with postal colours: inland-letter blue, ink navy, postbox red, manila (tokens in `src/index.css`).
  `ThemeButton` in the menu switches the mode and saves it in localStorage; the first visit follows the device. Dark mode
  only changes the tokens: use `text-stamp-text` for red words and `bg-navy` for dark areas with white words
- Phones: pages fit from 320px wide. Buttons and links are 44px tall below `md`, and form text is 16px. `JobRow` shows the
  Apply button under the job on phones, and in the last column on wider screens
- Home page: one sample offer letter (`OfferLetter`) leaves its envelope on load and follows the scroll to the
  letterbox, resting on elements marked `data-letter-stop`. Path maths is in `src/lib/letterPath.js`.
  With reduced motion on, it stays still in the hero. Its message and shayari come from `GET /letter` (backend settings
  `LETTER_MESSAGE` and `LETTER_SHAYARI`), with the same text built in as the default
- Routes: `/` (hero, how it works, closing call to action), `/register` (sign-in, then the profile form)
  and `/admin` (admins only)
- `/dashboard`: students land here after signing in. It shows their name and photo, then "Complete your registration" while
  `user.status` is ONBOARDING, or their next three jobs. `Avatar` (also in the menu) shows the Google photo, or the
  initials when there is none. The logo links here for signed-in students
- `/admin` has three tabs: Jobs and Students (filters and paging, from the admin APIs) and Add a job (`JobForm`: posts,
  rules and fees, saved as a draft or published). It shows only when `user.adminRole` is set, but the backend does the
  real check. There is no Admin menu link: `/register` sends a signed-in admin to `/admin`, and the logo links there for
  admins. Admins do not see My jobs or the profile form.
  Each job has Edit (`EditJob`, which opens `JobForm` at `/admin?tab=jobs&edit=ID`; also used to publish, close or
  reopen a job) and Delete (`DeleteJobButton`, asks first)
- `/jobs` (My jobs): one table from `GET /me/jobs?view=all`, sorted by last date or basic pay, 20 a page. Each row has a
  tick box for "applied" (`AppliedCheckbox`, also on the details page) and a link to the official site. Jobs not applied
  for come first; missed jobs are not shown. Asks for sign-in. Titles link to the details page
- Signing out asks for confirmation first (`SignOutButton`) and ends the login on all devices
- `/my-data` (My data): shows everything stored about the student, with download (JSON) and delete account. Rows are made
  in `src/lib/myData.js`. Unknown addresses show `NotFound`
- `/register` shows the Google button only after the student ticks that they are 18 or older. The backend saves nothing
  about a new person without it
- A job whose first date is still to come shows "Opens on (date)" and a plain Open link in place of Apply (`opensLater`)
- The admin job form warns when a post needs a subject (`hiddenPostWarning` in `src/lib/jobForm.js`)
- Tests: `npm test` runs `src/**/*.test.js` with Node's own test runner
- Toasts: `useToast()` gives `showToast(text)` for a green message and `showToast(text, 'error')` for a red one (in
  `src/toast`). Used for sign-in, sign-out, saving a profile and saving a job; a failed "applied" tick shows a red one.
  The reason for an error also stays next to the form
- `/jobs/:id` (job details): why the student is eligible, dates, their fee, documents and official links, from
  `GET /me/jobs/:id`. Each eligible post carries `checks` (rule and the student's value) from the API, and
  `src/lib/jobChecks.js` turns them into text
- Profile form (`ProfileForm`, shown on `/register` after sign-in): saves the consent first, then the profile. "Withdraw
  consent" asks first, then deletes the profile and applied marks. Email and WhatsApp choices are hidden and always sent as
  false. The first save opens `/jobs`; later edits stay on the form. `privacyNoticeVersion` in `src/config/site.js` is saved with each consent; changing it
  asks students to agree again. State codes are in `src/lib/states.js`, and job posts must use the same ones.
  The WhatsApp number is not asked for until phone OTP exists. Students only tick the qualifications
  they have completed (`QualificationPicker`). Subject, marks and passing year are not asked for now, though the API still
  accepts them. So a post that needs a subject matches no student who saved this form. Minimum marks are not checked
- `start.bat` installs packages and runs the dev server
- Google sign-in (frontend only): `GoogleSignInButton` (Google Identity Services) on `/register`
  sends the ID token to `POST /auth/google`. `AuthProvider` / `useAuth` call `GET /auth/me` and
  `POST /auth/logout`. The backend sets the JWT in an httpOnly cookie, and the frontend never stores it.
  Settings are in `.env` (see `.env.example`)
- Backend scaffold in the separate `job-alert-server` repo: Spring Boot, Swagger UI at
  http://localhost:4000/swagger-ui.html, `GET /health`, CORS for this app
- Database tables (backend): all tables in section 6 are in `V1__create_tables.sql`, and have JPA entities. V2 adds
  `users.photo_url`, which is updated from Google at each sign-in. V3 adds `users.session_version`, raised at sign-out.
  `users`, `consents`, `user_profiles` and `user_qualifications` have a domain model and repository so far
- Backend code uses hexagonal architecture; `ArchitectureTests` enforces the package rules
- Google sign-in API (backend): `users` table, `POST /auth/google`, `GET /auth/me`, `POST /auth/logout`.
  At most 20 sign-in tries a minute from one address (`SignInLimiter`). Every other route needs a login by default. Needs a real Google client ID in both `.env` files
- Consent API (backend): `GET /me/consents` and `PUT /me/consents`. PUT takes all three choices and the notice version
  shown
- Profile API (backend): `GET /me/profile` and `PUT /me/profile`. PUT takes the whole profile and replaces all
  qualifications. It needs the profile consent first and age 18+. The first save makes the account ACTIVE.
  A new student who turns out to be under 18 is deleted.
  `stateCode` is two capital letters (JH)
- My data API (backend): `GET /me/data` and `DELETE /me`
- My jobs list API (backend, `student` branch): `GET /me/jobs?view=&sort=&page=`, 20 jobs a page, camelCase fields,
  with `counts` for each list. Eligibility rules are in `EligibilityPolicy`
- Mark as applied API (backend, `admin` branch): `PUT` and `DELETE /me/jobs/{id}/application`, both 204
- Job details API (backend, `student` branch): `GET /me/jobs/{id}`, with `checks`, the student's `fee` and `closed`.
  404 unless the student matches the job or applied for it. Fee rules are in `FeePolicy`

- Admin access (backend, `admin` branch): only emails in `ADMIN_EMAILS` (backend `.env`) are admins; everyone else is a
  student. All `/admin/**` routes return 403 to others. `GET /auth/me` returns `adminRole` (null for students)
- Admin jobs API (backend, `admin` branch): `GET /admin/jobs?status=&level=&page=` and `POST /admin/jobs`, which takes the
  job with its posts, rules and fees. 409 if the organisation already has that advertisement number.
  `GET`, `PUT` and `DELETE /admin/jobs/{id}`: PUT replaces the whole job
- Admin students API (backend, `admin` branch): `GET /admin/students?level=&stateCode=&category=&gender=&page=`. Lists only
  students with a profile and an active profile consent. Each view is written to `audit_logs`

- Deployment files: `deploy` in the backend repo (Caddy, systemd, settings, encrypted backup and restore). Steps are in
  `DEPLOY.md`; retention rules and the data breach plan are in `PRIVACY_PLAN.md`

First launch: students sign in and see jobs, admins manage jobs. Not in it: alerts, WhatsApp, phone OTP, campaigns, CSV
export, automatic job collection.

Not started: going live, eligible student list, CSV/Excel export, messaging.

Next: going live (`DEPLOY.md`).

## 4. Phases and features

### Phase 1: working website (about 5 weeks part time)
- [ ] Day one: domain, privacy policy page, Google OAuth client, Meta business verification and
      separate WhatsApp number, Amazon SES production access, SPF/DKIM/DMARC
- [ ] Week 1: backend repo, migrations, Google sign-in, sessions, admin roles
- [ ] Week 2: consent screen, profile and qualification forms, phone OTP, account deletion
- [ ] Week 3: admin job form (posts and rules), student list, CSV/Excel export
- [ ] Week 4: eligibility query, My jobs list API, recipient preview, send queue, email sending, retries
- [ ] Week 5: WhatsApp templates, delivery webhooks, unsubscribe/STOP, rate limits, backups, deployment

### Phase 2: automated job collection
- [ ] Watch government recruitment sites and fetch notification PDFs
- [ ] Skip duplicates by file hash; OCR scanned files
- [ ] Extract organisation, advt number, posts, vacancies, age, qualification, fees, dates, links
- [ ] Save as drafts for admin review in the admin panel. Never publish or send without approval
- [ ] Excel export/import of jobs

### Phase 3: automation and student features
- [ ] Automatic matching of new jobs to students
- [ ] Deadline reminders and weekly WhatsApp digest
- [ ] Ask students for subject and marks, so posts that need them can match
- [ ] Student dashboard extras, such as hiding jobs (the My jobs list moved to Phase 1)

## 5. Decisions
- Frontend: React in JavaScript (not TypeScript) with Tailwind.
- Backend: Java 21 + Spring Boot (Maven), with Swagger (springdoc) for viewing the API.
  Hexagonal architecture with top folders `domain`, `service`, `adapter`, `config` (rules are in the backend README).
- Admins are listed by email in `ADMIN_EMAILS`, not in the database. The server adds an `admins` row for each one when it
  starts, because jobs and audit logs point to it. A row alone gives no access.
- The database is the single source of truth. Excel is only for import and export.
- Store date of birth, not age. A job has many posts, each with its own eligibility.
- A higher qualification includes the lower ones (a graduate matches 10th and 12th posts). ITI and
  Diploma include 10th only, not 12th. Students are listed by highest completed qualification.
- My jobs: only "applied" is stored. To do and Missed are worked out from eligibility and the last date.
  The page shows one table without the missed jobs; the API can still list them.
  Pay is sorted by the starting monthly basic pay of the best eligible post; jobs with no stated pay go last.
- Students are not asked for subject or marks in the first release. A post that needs a subject matches nobody
  who used the form, and the admin form warns about it. Minimum marks hide no job for now (the check is commented out in
  `EligibilityPolicy`). The job page shows the minimum and asks students to check their own marks.
- Withdrawing the profile consent deletes the profile and applied marks, not only the matching.
- To nominate a person, students email us, so we store nothing about that person in the database.
- Fee: a `job_fees` row for the student's category or gender wins over the ANY row; if both exist, the lower one counts.
- A published or closed job cannot become a draft again. A job that a student applied for, or that has an alert,
  cannot be deleted; close it instead.
- `how_to_apply` and `documents_required` hold one item on each line.
- Email carries individual alerts. WhatsApp is for digests, because job alerts will likely be
  billed as marketing messages (about Rs 0.86 each plus GST; check current rates).
- Free hosting to start (up to about 100 students): Render for both apps and TiDB Cloud Starter for the database, with
  `growgaon.com` as the domain. Slow first visits are accepted. Steps are in `DEPLOY.md`. Not deployed yet.

Proposed, not yet confirmed:
- MySQL 8 with Flyway migrations (set up in the scaffold), Amazon SES, WhatsApp Cloud API.
- One app plus one worker, no microservices. The job queue is still to be chosen (BullMQ is Node-only).
- Adults (18+) only at launch.

## 6. Data model (MySQL)
Students
- users: id, google_sub (unique), email, full_name, photo_url, phone_e164 (unique), phone_verified_at,
  status (ONBOARDING|ACTIVE|BLOCKED), created_at
- user_profiles (1:1): user_id, dob, gender (MALE|FEMALE|TRANSGENDER),
  category (GEN|EWS|OBC_NCL|OBC_CL|SC|ST), state_code, district, is_pwbd, is_ex_serviceman, updated_at
- user_qualifications: id, user_id, level (10TH|12TH|ITI|DIPLOMA|UG|PG|PHD), discipline,
  institution, passing_year, percentage, status (PURSUING|COMPLETED)
- consents: id, user_id, purpose (PROFILE|EMAIL_ALERTS|WHATSAPP_ALERTS), notice_version,
  granted_at, withdrawn_at

Jobs
- admins: id, email (unique), role (OWNER|EDITOR)
- source_documents (Phase 2): id, url, file_hash (unique), extracted (JSON),
  status (FETCHED|EXTRACTED|APPROVED|REJECTED), fetched_at
- jobs: id, organisation, advt_no, title, apply_start, apply_end, exam_date, official_url,
  notification_pdf_url, how_to_apply, documents_required, status (DRAFT|PUBLISHED|CLOSED),
  source_document_id, created_by. Unique (organisation, advt_no)
- job_posts: id, job_id, post_name, vacancies, min_age, max_age, age_as_on,
  gender_allowed (ANY|MALE|FEMALE), state_code (NULL = all India), salary_min, salary_max, pay_level (NULL = not stated)
- post_qualifications: id, post_id, level, discipline (NULL = any), min_percentage. Any one row qualifies
- post_age_relaxations: post_id, applies_to (OBC_NCL|SC|ST|PWBD|EX_SERVICEMAN), extra_years
- job_fees: job_id, category, gender, amount
- user_jobs: user_id, job_id, applied_at. Primary key (user_id, job_id). A row means the student applied

Alerts
- message_templates: id, channel (EMAIL|WHATSAPP), name, category (UTILITY|MARKETING),
  approval_status (PENDING|APPROVED|REJECTED), body
- campaigns: id, job_id, created_by, audience_filter (JSON), scheduled_at,
  status (DRAFT|QUEUED|SENDING|DONE|CANCELLED)
- notifications: id, campaign_id, user_id, template_id, channel,
  status (QUEUED|SENT|DELIVERED|READ|FAILED|SKIPPED), provider_message_id, error, attempts, sent_at.
  Unique (campaign_id, user_id, channel) to stop double sends
- audit_logs: id, admin_id, action, entity, entity_id, created_at

## 7. Eligibility rules
A student matches a post when all of these hold:
- account is ACTIVE
- a COMPLETED qualification matches a post_qualifications row (level, discipline, min percentage)
- gender and state are allowed
- age on `age_as_on` is within min/max, adding the largest applicable relaxation.
  Some notifications add relaxations together, so the admin must check each one.

Also only message students whose consent for that channel is active.

## 8. API routes (planned)
- POST /auth/google
- GET, PUT /me/profile (done)
- POST /me/phone/otp, POST /me/phone/verify
- GET, PUT /me/consents (done)
- GET /me/data, DELETE /me (done)
- GET /me/jobs?view=all|todo|applied|missed&sort=last_date|salary&page=0 (done)
- GET /me/jobs/:id (done)
- PUT, DELETE /me/jobs/:id/application (done)
- GET, POST /admin/jobs (done)
- GET, PUT, DELETE /admin/jobs/:id (done)
- GET /admin/students (done)
- GET /admin/jobs/:id/eligible
- POST /admin/campaigns
- POST /webhooks/whatsapp, POST /webhooks/email

## 9. Privacy and safety rules (build into Phase 1)
India's main DPDP duties start around 13 May 2027 (verify before launch).
- Plain notice of what is collected and why; separate unticked opt-ins for email and WhatsApp
- Users can edit, export and delete data, and withdraw consent
- No Aadhaar, PAN or certificates in Phase 1
- Encrypted backups, restricted admin access, audit every view, export and send
- State that this is not a government website; link every job to its official notification
- Protect `/admin` in both backend and frontend
- Never commit secrets; keep them in `.env` files that git ignores

## 10. Legal pages and deployment
- Policy text: `src/content/policies.js` (draft). Operator details: `src/config/site.js`.
- Routes `/privacy`, `/terms`, `/disclaimer`, `/contact`. Pre-launch checklist: `DEPLOY.md`.

## 11. Running the frontend
`npm install` then `npm run dev` (http://localhost:5173), or double-click `start.bat`.
Node.js 20.19+ or 22.12+.
