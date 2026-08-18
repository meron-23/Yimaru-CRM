# Yimaru Academy — Study Abroad CRM
## Developer Handoff & Build Guide

**What you're receiving:** `YimaruCRM.jsx` — a complete, working React single-file app: the full UI, the product logic, the data model, and the design system. It runs today inside Anthropic's artifact sandbox.

**Your job:** re-platform it onto a real backend. The interface and all business logic are finished and should be **kept as-is**. The only two things that must be rebuilt are **data persistence** and **authentication**, because the prototype uses a sandbox-only storage API that does not exist on normal hosting.

This is a migration, not a rewrite. Almost everything ports directly.

---

## 1. Scope in one glance

| Area | Status | Action |
|---|---|---|
| React UI, components, layout | ✅ Done | Keep. Reuse verbatim. |
| 7-stage pipeline, case model, checklists, country guide, funding split | ✅ Done | Keep. Preserve behaviour. |
| Design system (colours, logo, typography, responsive) | ✅ Done | Keep. |
| Data persistence (`window.storage`) | ❌ Sandbox-only | **Replace** with a real DB. |
| Authentication (`yim:auth`, browser-side password check) | ❌ Not secure | **Replace** with server-side auth. |

---

## 2. Recommended stack

**Supabase + Next.js (or Vite + React).** Supabase gives you the database, real user authentication, and row-level access rules in one service, and maps almost one-to-one onto what already exists. Any equivalent stack (Firebase, a Node/Postgres API, etc.) is fine — the requirements below are what matter, not the specific vendor.

---

## 3. The persistence layer — what to replace

**Every** read/write in the app goes through two helper functions. Find them near the top of `YimaruCRM.jsx`:

```js
async function sGet(key, shared) { ... }   // read
async function sSet(key, value, shared) { ... }  // write
```

Replace their bodies with calls to your backend. Everything else keeps working. These are the storage keys the app uses:

| Key | Contents | Scope | Maps to |
|---|---|---|---|
| `yim:students` | Object map `{ caseId: studentObject }` | Shared (all staff) | `students` table |
| `yim:kb` | Array of country guide entries | Shared | `country_guide` table |
| `yim:auth` | `{ role: passwordHash }` | Shared | **Delete** — replace with real auth |
| `yim:session` | `{ role }` for this device | Per-user | Handled by your auth library |
| `yim:me` | `{ name, role }` for attribution | Per-user | User profile / session |

**Important — concurrency:** the prototype saves the whole student map at once and does a read-merge-write to reduce clobbering (`saveStudent`). On a real database you don't need that workaround — save **one student row at a time** (`update students where id = …`). This is strictly better and removes the last-write-wins risk when two officers edit different cases.

---

## 4. Data model

Case IDs follow `YIM-<year>-<0001>` (see `nextCaseId` in the code). Nested objects (`strategy`, `applications`, `financial`, `visa`, `appointment`, `interview`, `notes`) can be stored as **JSONB columns** to match the current shape with minimal rework, or normalised into child tables later if you prefer.

### `students`
| Field | Type | Notes |
|---|---|---|
| id | text (PK) | e.g. `YIM-2026-0001` |
| created_at, updated_at | timestamp | |
| full_name, phone, email | text | |
| source | text | lead source (see `SOURCES`) |
| age, education, gpa, graduation_year, field_of_study | text | |
| english_proficiency, work_experience, study_level | text | |
| target_countries | text[] / json | multi-select |
| budget, sponsor, sponsor_relationship | text | |
| previous_visa_history, previous_refusals, passport_status, intended_intake | text | |
| risk | enum | `strong` \| `improve` \| `high` |
| sponsor_type | enum | `scholarship` \| `self` — the funding split |
| package_type | enum | `p1` (Package 1) \| `p2` (Package 2) |
| payments | jsonb | `{ registration:{paid,amount,date}, payment1:{…}, payment2:{…} }` |
| assessment_notes | text | |
| strategy | jsonb | `{ country, university, program, admissionRoute, funding, visaRoute }` |
| stage | enum | see pipeline below |
| officer | enum | `Owner` \| `Admin` \| `Admission Officer` |
| archived | boolean | hidden from board/active list |
| applications | jsonb[] | `{ id, university, program, portal, fee, deadline, appliedDate, status, result, conditions }` |
| financial | jsonb | checklist `{ itemName: true }` (items in `FINANCIAL_ITEMS`) |
| financial_notes | text | |
| visa_country | text | drives which checklist preset shows |
| visa | jsonb | document checklist `{ itemName: true }` (presets in `VISA_PRESETS`) |
| qc_passed | boolean | the mandatory quality-control gate |
| qc_notes | text | |
| appointment | jsonb | `{ requested, confirmed, biometrics, submitted, date }` |
| interview | jsonb | `{ mock1, difficult, mock2, ready, ... }` + post-visa items |
| decision | enum | `approved` \| `additional` \| `refused` |
| notes | jsonb[] | activity log `{ id, ts, author, text, kind }` |

### `country_guide`
| Field | Type |
|---|---|
| id | text (PK) |
| country | text |
| visa_type | text |
| funds | text (financial requirement) |
| risks | text (common refusal risks) |
| notes | text (process notes) |
| verified | date (last verified) |
| source | text (official URL) |

The app ships with ~11 seeded countries (see `seedKb()`); load these as initial rows.

### `users`
Managed by your auth provider. Each user has a **role**: `Owner`, `Admin`, or `Admission Officer`, plus a display name for note attribution.

---

## 5. Authentication & access — requirements

The prototype's login is **gatekeeping, not security** (browser-side check, weak hash, shared storage). Replace it entirely:

- **Real server-side auth.** Passwords hashed with bcrypt/argon2; sessions issued and validated on the server. Never check credentials in the browser.
- **Three roles:** `Owner`, `Admin`, `Admission Officer`.
- **Suggested permissions** (confirm with the client):
  - **Owner** — full access, plus user/password management (the Settings screen).
  - **Admin** — full case access; no user management.
  - **Admission Officer** — case access; no user management; deletion restricted to Owner/Admin.
- **Enforce access on the server**, e.g. Supabase Row-Level Security — not just by hiding buttons in the UI.
- Do **not** ship the prototype's default passwords.

---

## 6. Data protection (this handles real PII)

Cases contain passport status, financial and sponsor details — sensitive personal data. For a live system:

- HTTPS everywhere; data encrypted at rest (Supabase/managed Postgres do this by default).
- Access control enforced server-side (see RLS above).
- Automated backups enabled.
- If you later add **document uploads** (passport scans, bank statements), use access-controlled object storage with signed URLs — never public buckets. The current app stores only text fields and checklist states, no files.
- Given several destinations are in the EU/UK, keep GDPR-style principles in mind (data minimisation, retention, deletion on request).

---

## 7. Business logic to preserve

Keep this behaviour exactly — it's the product:

- **Pipeline (fixed order):** `Lead → Registration → Assessment → Onboarding → Admission → Visa file → Submitted → Outcome`. Defined in the `STAGES` array.
- **Packages & payments (billing model):** two packages — **Package 1** (consulting → admission) bills Registration + Payment 1; **Package 2** (through visa) bills Registration + Payment 1 + Payment 2. The **registration fee gates the pipeline**: a case cannot advance past the *Registration* stage until `payments.registration.paid` is true (enforced in `moveStage`). Payment 1 is flagged due once the case reaches Admission; Payment 2 once at Outcome (Package 2 only). Preserve this gate — it's a hard business rule.
- **Quality-control gate:** `qc_passed` inside the Visa file stage is a deliberate checkpoint. (Optional enhancement the client may want: block moving a case to *Submitted* until QC is signed off.)
- **Funding split:** every case is `scholarship` or `self` — used for filtering and dashboard totals.
- **Risk levels:** `strong` / `improve` / `high` — internal assessment, never a promise to the student.
- **Archive vs delete:** archive hides a finished case but keeps it; delete is permanent.
- **Attribution:** notes and stage changes are stamped with the acting user's name — carry this over using the authenticated user.

---

## 8. Branding

- Logo is embedded as base64 in `YimaruCRM.jsx` (constants `LOGO_MARK` and `LOGO_FULL`); the client can also supply the original PNG.
- Colours: magenta `#9A288D` (primary), yellow `#FFD23F` (accent), light grey `#F5F5F5` (canvas).
- Fonts: Inter (UI) + Space Grotesk (headings), loaded from Google Fonts.

---

## 9. Suggested build order

1. Stand up the project (Next.js/Vite) and drop in the existing components from `YimaruCRM.jsx`.
2. Create the Supabase project; build the `students` and `country_guide` tables (JSONB for nested fields) and seed the country guide.
3. Set up Supabase Auth with the three roles; add Row-Level Security policies.
4. Rewrite `sGet` / `sSet` to call Supabase; switch `saveStudent` to per-row updates.
5. Replace the login screen and Settings password logic with real auth flows.
6. Test on mobile and desktop (the UI is already responsive), enable backups, deploy.

---

**Bottom line for the developer:** this is a finished product spec with a working UI. Treat sections 3–6 as the build contract; leave sections 7–8 untouched.
