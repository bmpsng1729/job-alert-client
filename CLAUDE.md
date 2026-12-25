# Government Job Alert Platform: project context

Read this before working on any feature. Last updated: 25 Dec 2026.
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
- UI: light theme with postal colours: inland-letter blue, ink navy, postbox red, manila (tokens in `src/index.css`)
- Home page: one sample offer letter (`OfferLetter`) leaves its envelope on load and follows the scroll to the
  letterbox, resting on elements marked `data-letter-stop`. Path maths is in `src/lib/letterPath.js`.
  With reduced motion on, it stays still in the hero
- Routes: `/` (hero, sample eligibility checker, how it works, closing call to action), `/register` (sign-in, then the profile form)
  and `/admin` (form UI only, buttons disabled until the backend exists; NOT protected)
- `/admin` qualification filter (`QualificationBrowser`): pick a level to list matching jobs and students.
  Uses made-up data in `src/data/adminSample.js`; matching rules are in `src/lib/qualifications.js`
- `/jobs` (My jobs): To do, Applied and Missed lists from `GET /me/jobs`, sorted by last date or basic pay, 20 a page.
  Asks for sign-in. Titles do not link to the details page and there is no "Mark as applied" button until
  those endpoints exist
- `/jobs/:id` (job details): why the student is eligible, dates, their fee, documents and official links. Still made-up
  data from `src/data/studentSample.js`, held by `StudentJobs`, and not linked from the list. Each eligible post carries `checks` (rule and the student's value) from the API
- Profile form (`ProfileForm`, shown on `/register` after sign-in): saves consents first, then the profile. Unticking the
  profile consent withdraws it. `privacyNoticeVersion` in `src/config/site.js` is saved with each consent; changing it
  asks students to agree again. State codes are in `src/lib/states.js`, and job posts must use the same ones.
  The WhatsApp number is not asked for until phone OTP exists
- `start.bat` installs packages and runs the dev server
- Google sign-in (frontend only): `GoogleSignInButton` (Google Identity Services) on `/register`
  sends the ID token to `POST /auth/google`. `AuthProvider` / `useAuth` call `GET /auth/me` and
  `POST /auth/logout`. The backend sets the JWT in an httpOnly cookie, and the frontend never stores it.
  Settings are in `.env` (see `.env.example`)
- Backend scaffold in the separate `job-alert-server` repo: Spring Boot, Swagger UI at
  http://localhost:4000/swagger-ui.html, `GET /health`, CORS for this app
- Database tables (backend): all tables in section 6 are in one migration, `V1__create_tables.sql`, and have JPA entities.
  `users`, `consents`, `user_profiles` and `user_qualifications` have a domain model and repository so far
- Backend code uses hexagonal architecture; `ArchitectureTests` enforces the package rules
- Google sign-in API (backend): `users` table, `POST /auth/google`, `GET /auth/me`, `POST /auth/logout`.
  Every other route needs a login by default. Needs a real Google client ID in both `.env` files
- Consent API (backend): `GET /me/consents` and `PUT /me/consents`. PUT takes all three choices and the notice version
  shown
- Profile API (backend): `GET /me/profile` and `PUT /me/profile`. PUT takes the whole profile and replaces all
  qualifications. It needs the profile consent first and age 18+. The first save makes the account ACTIVE.
  `stateCode` is two capital letters (JH)
- My jobs list API (backend, `student` branch): `GET /me/jobs?view=&sort=&page=`, 20 jobs a page, camelCase fields,
  with `counts` for the three tabs. Eligibility rules are in `EligibilityPolicy`

Not started: admin roles, admin features, messaging, deployment.

Next: admin roles and protecting `/admin`, then the admin job form.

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
- [ ] Student dashboard extras, such as hiding jobs (the My jobs list moved to Phase 1)

## 5. Decisions
- Frontend: React in JavaScript (not TypeScript) with Tailwind.
- Backend: Java 21 + Spring Boot (Maven), with Swagger (springdoc) for viewing the API.
  Hexagonal architecture with top folders `domain`, `service`, `adapter`, `config` (rules are in the backend README).
- The database is the single source of truth. Excel is only for import and export.
- Store date of birth, not age. A job has many posts, each with its own eligibility.
- A higher qualification includes the lower ones (a graduate matches 10th and 12th posts). ITI and
  Diploma include 10th only, not 12th. Students are listed by highest completed qualification.
- My jobs: only "applied" is stored. To do and Missed are worked out from eligibility and the last date.
  Pay is sorted by the starting monthly basic pay of the best eligible post; jobs with no stated pay go last.
- Email carries individual alerts. WhatsApp is for digests, because job alerts will likely be
  billed as marketing messages (about Rs 0.86 each plus GST; check current rates).

Proposed, not yet confirmed:
- MySQL 8 with Flyway migrations (set up in the scaffold), Amazon SES, WhatsApp Cloud API.
- One app plus one worker, no microservices. The job queue is still to be chosen (BullMQ is Node-only).
- Adults (18+) only at launch.

## 6. Data model (MySQL)
Students
- users: id, google_sub (unique), email, full_name, phone_e164 (unique), phone_verified_at,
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
- DELETE /me
- GET /me/jobs?view=todo|applied|missed&sort=last_date|salary&page=0 (done)
- GET /me/jobs/:id
- PUT, DELETE /me/jobs/:id/application
- POST, PATCH /admin/jobs
- GET /admin/jobs?level=UG, GET /admin/students?level=UG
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
