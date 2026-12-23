# Government Job Alert Platform: project context

Read this before working on any feature. Last updated: 23 Dec 2026.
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
- UI: dark theme with saffron accent (tokens in `src/index.css`)
- Routes: `/` (hero, sample eligibility checker, how it works), `/register` and `/admin` (form UI only,
  buttons disabled until the backend exists; `/admin` is NOT protected)
- `start.bat` installs packages and runs the dev server
- Google sign-in (frontend only): `GoogleSignInButton` (Google Identity Services) on `/register`
  sends the ID token to `POST /auth/google`. `AuthProvider` / `useAuth` call `GET /auth/me` and
  `POST /auth/logout`. The backend sets the JWT in an httpOnly cookie, and the frontend never stores it.
  Settings are in `.env` (see `.env.example`)

Not started: backend, database, forms, admin features, messaging, deployment.

Next: the backend for `/auth/google` (verify the Google ID token, upsert `users`, sign the JWT, set the cookie).

## 4. Phases and features

### Phase 1: working website (about 5 weeks part time)
- [ ] Day one: domain, privacy policy page, Google OAuth client, Meta business verification and
      separate WhatsApp number, Amazon SES production access, SPF/DKIM/DMARC
- [ ] Week 1: backend repo, migrations, Google sign-in, sessions, admin roles
- [ ] Week 2: consent screen, profile and qualification forms, phone OTP, account deletion
- [ ] Week 3: admin job form (posts and rules), student list, CSV/Excel export
- [ ] Week 4: eligibility query, recipient preview, send queue, email sending, retries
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
- [ ] Student dashboard with eligible jobs and application tracking

## 5. Decisions
- Frontend: React in JavaScript (not TypeScript) with Tailwind.
- The database is the single source of truth. Excel is only for import and export.
- Store date of birth, not age. A job has many posts, each with its own eligibility.
- Email carries individual alerts. WhatsApp is for digests, because job alerts will likely be
  billed as marketing messages (about Rs 0.86 each plus GST; check current rates).

Proposed, not yet confirmed:
- Backend: Node.js + Express (one app plus one worker, no microservices), MySQL 8, Redis + BullMQ,
  Amazon SES, WhatsApp Cloud API. Language (JavaScript or TypeScript) still to be chosen.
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
  gender_allowed (ANY|MALE|FEMALE), state_code (NULL = all India)
- post_qualifications: id, post_id, level, discipline (NULL = any), min_percentage. Any one row qualifies
- post_age_relaxations: post_id, applies_to (OBC_NCL|SC|ST|PWBD|EX_SERVICEMAN), extra_years
- job_fees: job_id, category, gender, amount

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
- GET, PUT /me/profile
- POST /me/phone/otp, POST /me/phone/verify
- PUT /me/consents
- DELETE /me
- POST, PATCH /admin/jobs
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
