<div align="center">

# ✨ Eduplex v2

**AI-Powered Learning, Course Studio & Interactive Study Platform**

Turn any idea into a structured online course — complete with Cloudinary-hosted 16:9 AI banners, chunked chapter generation with live progress & resume, curated YouTube videos, an interactive **Ask AI Tutor**, auto-generated **chapter quizzes**, **PDF/DOCX flashcards**, **learning analytics**, **completion certificates**, and **public shareable course previews**.

<p>
  <img src="https://img.shields.io/badge/Next.js-15.2.5-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 15" />
  <img src="https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 18" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" />
  <img src="https://img.shields.io/badge/Gemini-2.5_Flash-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white" alt="Gemini 2.5 Flash" />
  <img src="https://img.shields.io/badge/Cloudinary-Media_CDN-3448C5?style=for-the-badge&logo=cloudinary&logoColor=white" alt="Cloudinary" />
  <img src="https://img.shields.io/badge/PostgreSQL-Neon-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="Neon PostgreSQL" />
  <img src="https://img.shields.io/badge/Drizzle_ORM-0.45-C5F74F?style=for-the-badge&logo=drizzle&logoColor=black" alt="Drizzle ORM" />
  <img src="https://img.shields.io/badge/Auth-Clerk-6C47FF?style=for-the-badge&logo=clerk&logoColor=white" alt="Clerk Auth" />
  <img src="https://img.shields.io/badge/Zod-v4_Validated-3E67B1?style=for-the-badge&logo=zod&logoColor=white" alt="Zod v4" />
</p>

<p>
  <a href="#-whats-new-in-v2">What's New</a> •
  <a href="#-features">Features</a> •
  <a href="#-architecture">Architecture</a> •
  <a href="#-tech-stack">Tech Stack</a> •
  <a href="#-getting-started">Getting Started</a> •
  <a href="#-environment-variables">Env Vars</a> •
  <a href="#-database-schema">Database</a> •
  <a href="#-api-reference">API Reference</a> •
  <a href="#-troubleshooting">Troubleshooting</a>
</p>

</div>

---

## 📖 Overview

**Eduplex** is a production-hardened, full-stack **Next.js 15 App Router** platform built for both **course creators** and **learners**. Describe any subject to generate a complete course blueprint, generate chapters reliably one-by-one without serverless timeouts, study with a grounded AI Tutor and auto-generated quizzes, turn PDFs and Word documents into interactive flashcards and voice audio, track progress on a real LMS dashboard, earn printable PDF certificates, and share SEO-ready public syllabus previews.

---

## 🚀 What's New in v2

- **Hardened Database & API Security:** Timestamps (`createdAt`/`updatedAt`), `generationStatus` CHECK constraint, composite unique enrollment constraint, `quizAttempts` table with cascading FKs, **Zod v4** request validation, and Clerk authentication + ownership checks (`401`/`403`/`404`) across all 14 API routes.
- **Cloudinary Banner Storage:** AI-generated banners from Pollinations.ai (`flux`) are streamed directly to **Cloudinary**, storing lightweight HTTPS CDN URLs instead of heavy base64 strings in PostgreSQL.
- **Timeout-Proof Chunked Generation & SSE:** Generate 10–20 chapters reliably via `POST /api/generate-chapter` (or SSE `POST /api/generate-course-content`) with immediate per-chapter DB persistence, live progress bars, status pills, and one-click **Resume Generation**.
- **Single-Asset Regeneration:** Creators can click **Regenerate Banner** or **Regenerate Chapter** in the editor without redoing the entire course.
- **Scalable Explore Page:** Server-side `ilike`/`and`/`or` filtering with 300ms debounced search, dynamically derived category chips, difficulty dropdown, and empty-state reset.
- **Ask AI Tutor:** Collapsible right-side drawer inside `/course/[courseId]` grounded in the active chapter's stripped lesson text, with per-chapter chat history, quick prompts, and XSS-safe Markdown rendering.
- **Auto-Generated Chapter Quizzes:** Structured 5-question multiple-choice quizzes cached on each chapter with instant feedback, explanations, retake support, and persistent best-score tracking in `quizAttempts`.
- **PDF/DOCX Extraction & Flashcards:** Upload `.pdf` (`pdf-parse` v2) and `.docx` (`mammoth`) files in **AI Tools**, and generate interactive 3D-flipping **Flashcard Decks** with Spacebar flip, Deck/Grid toggle, and voice playback.
- **LMS Analytics Dashboard:** 4-card stats grid (Enrolled Courses, Chapters Completed, Overall Progress, Avg. Quiz Score) plus a **Continue Learning** hero card on `/workspace`.
- **Completion Certificates:** Unlock a printable, landscape vector-PDF certificate modal with Eduplex branding, learner name, unique Certificate ID (`EDX-XXXXXXXX`), and copyable ID at 100% completion.
- **Public Shareable Course Previews:** Read-only `/preview/[courseId]` Server Component with dynamic Open Graph / Twitter metadata and a **Share Preview** copy button on editor and Explore cards.

---

## ✨ Features

| Category | Feature | Description |
| --- | --- | --- |
| **Course Creation** | **AI Course Blueprint** | Generates structured JSON chapters, topics, durations, and banner prompts via **Gemini 2.5 Flash** with retry backoff (`429`/`503`) and fallback blueprint builder. |
| **Course Creation** | **Cloudinary AI Banners** | Creates `1024×576` (16:9) banners with **Pollinations.ai** (`flux`), streams directly to **Cloudinary**, and falls back gracefully to `/logo.png`. |
| **Course Studio** | **Chunked Generation & Resume** | Generates one chapter per request via `POST /api/generate-chapter` (with SSE `ReadableStream` also available), tracks `generationStatus`, shows live progress (`Generating Chapter 3 of 10…`), and resumes cleanly after any failure or refresh. |
| **Course Studio** | **Single Regeneration** | Regenerate an individual banner (`POST /api/courses/[courseId]/regenerate-banner`) or a single chapter (`POST /api/courses/[courseId]/regenerate-chapter`) without overwriting other content. |
| **Discovery** | **Explore Search & Filters** | Server-side filtering by search query (`name`/`description`), comma-separated category chips (auto-derived), and difficulty (`beginner`/`intermediate`/`advanced`) with 300ms debounce and `AbortController` cancellation. |
| **Discovery** | **Public Syllabus Previews** | Unauthenticated visitors can preview `/preview/[courseId]` (outline only — never exposes emails or full lesson HTML) with dynamic OG/Twitter SEO cards and auth-aware CTAs. |
| **Learning** | **Interactive Course Player** | Sticky `Plus Jakarta Sans` chapter sidebar, expandable topic accordions, embedded `react-youtube` videos, `@tailwindcss/typography` prose, and persistent chapter completion toggles. |
| **Learning** | **Ask AI Tutor** | Context-aware drawer grounded in the active chapter (stripped HTML, 12k char cap, last 10 turns), per-chapter chat isolation, quick-prompt chips, and Markdown rendering (`react-markdown` + `remark-gfm`). |
| **Learning** | **Chapter Quizzes** | 5-question multiple-choice quizzes generated with structured JSON, cached in `courseContent[i].quiz`, featuring instant emerald/rose feedback, explanations, score persistence, and best-score badges. |
| **AI Tools** | **PDF/DOCX & Summarizer** | Extract text from `.pdf` (`pdf-parse` v2) and `.docx` (`mammoth`, 5 MB max, 12k char cap, strips synthetic PDF page markers) or `.txt`/`.md`/`.json`/`.csv`, summarize in `mixed`/`bullets`/`paragraph` modes, and listen via Web Speech API. |
| **AI Tools** | **Interactive Flashcards** | Generate 6, 9, or 12 Q&A flashcards rendered in a smooth 3D flip **Deck View** (click / `Space` / arrow keys) or **Show All** grid, integrated with the voice reader. |
| **Progress** | **Analytics Dashboard** | 4-card stats row + **Continue Learning** hero card aggregated live from `enrollCourse` and `quizAttempts`. |
| **Rewards** | **Completion Certificates** | Printable landscape vector-PDF certificate modal unlocked at 100% completion on both `/course/[courseId]` and `/workspace/my-learning`, with deterministic `EDX-XXXXXXXX` IDs. |
| **Platform** | **Auth, Theme & Security** | Clerk route protection, dark/light Tailwind v4 theme toggle, Zod v4 validation, ownership checks on mutations, and `sonner` toast feedback. |

---

## 🏗 Architecture

```mermaid
flowchart TD
    Visitor["Public Visitor"] --> Preview["/preview/[courseId] (SSR + OG SEO)"]
    Learner["Signed-In User"] --> MW["Clerk Middleware"]
    MW --> Public["/, /sign-in, /sign-up, /preview/*"]
    MW --> Protected["/workspace/*, /course/*, /api/*"]

    Protected --> API_Courses["/api/courses, /api/enroll-course, /api/analytics"]
    Protected --> API_Gen["/api/generate-course-layout, /api/generate-chapter, /api/generate-course-content"]
    Protected --> API_Regen["/api/courses/[id]/regenerate-banner & regenerate-chapter"]
    Protected --> API_Study["/api/course-tutor, /api/generate-quiz, /api/quiz-attempt"]
    Protected --> API_Tools["/api/extract-text, /api/summarize"]

    API_Gen --> Gemini["Gemini 2.5 Flash (@google/genai)"]
    API_Gen --> Pollinations["Pollinations.ai (flux)"]
    Pollinations --> Cloudinary["Cloudinary CDN"]
    API_Gen --> YouTube["YouTube Data API v3"]
    API_Regen --> Gemini
    API_Regen --> Pollinations
    API_Study --> Gemini
    API_Tools --> Gemini
    API_Tools --> Parsers["pdf-parse v2 & mammoth"]

    API_Courses --> DB["Neon PostgreSQL (Drizzle ORM)"]
    API_Gen --> DB
    API_Regen --> DB
    API_Study --> DB
    Preview --> DB
```

---

## 🛠 Tech Stack

| Layer | Technologies |
| --- | --- |
| **Framework** | Next.js `15.2.5` (App Router, Server Components), React `18` |
| **Styling & UI** | Tailwind CSS `4`, `@tailwindcss/typography`, Radix UI, shadcn/ui, Lucide Icons, Sonner |
| **Animations** | Framer Motion `12`, GSAP `3` + ScrollTrigger |
| **AI & Media** | Google GenAI (`@google/genai`, `gemini-2.5-flash`), Pollinations.ai (`flux`), Cloudinary `v2`, YouTube Data API v3, `react-youtube` |
| **Markdown & Docs** | `react-markdown`, `remark-gfm`, `pdf-parse` v2 (`PDFParse`), `mammoth` |
| **Validation & Auth** | Zod `v4`, Clerk (`@clerk/nextjs` v6) |
| **Database** | Neon Serverless PostgreSQL (`@neondatabase/serverless`), Drizzle ORM `0.45`, Drizzle Kit |
| **Utilities** | Axios, UUID, dotenv, clsx, tailwind-merge, class-variance-authority |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** `18+` (tested on `v22.14.0`)
- **Neon PostgreSQL** database URL
- **Clerk** application keys
- **Google Gemini API key** ([Google AI Studio](https://aistudio.google.com))
- **YouTube Data API v3 key** ([Google Cloud Console](https://console.cloud.google.com))
- **Cloudinary** account (`CLOUDINARY_URL`) for banner image hosting

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd eduplex-improvement
   ```

2. **Install dependencies**
   ```bash
   npm ci
   ```
   *(Use `npm install --legacy-peer-deps` only if you encounter peer dependency warnings.)*

3. **Configure `.env`**

   Create a `.env` file in the project root using the variables in [Environment Variables](#-environment-variables).

4. **Push the database schema**
   ```bash
   npx drizzle-kit push
   ```
   *(If Drizzle prompts about adding unique constraints to non-empty tables, choose **"No, add the constraint without truncating the table"**.)*

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. Open **[http://localhost:3000](http://localhost:3000)**.

---

## 🔐 Environment Variables

Never commit `.env` to version control:

| Variable | Required | Description |
| --- | :---: | --- |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Yes | Clerk publishable key |
| `CLERK_SECRET_KEY` | Yes | Clerk secret key for server/middleware protection |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | Yes | Sign-in route (`/sign-in`) |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | Yes | Sign-up route (`/sign-up`) |
| `NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL` | Optional | Post sign-in redirect (`/workspace`) |
| `NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL` | Optional | Post sign-up redirect (`/workspace`) |
| `DATABASE_URL` | Yes | Neon PostgreSQL connection string |
| `GEMINI_API_KEY` | Yes | Gemini API key for layouts, lessons, tutor, quizzes, summaries & flashcards |
| `YOUTUBE_API_KEY` | Yes | YouTube Data API v3 key for chapter tutorial videos |
| `CLOUDINARY_URL` | Yes* | `cloudinary://<api_key>:<api_secret>@<cloud_name>` for banner uploads (*falls back to `/logo.png` if unset) |

```env
# Clerk Auth
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL=/workspace
NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL=/workspace

# Database (Neon PostgreSQL)
DATABASE_URL=postgresql://user:password@host/dbname?sslmode=require

# AI, Media & Storage
GEMINI_API_KEY=your_gemini_api_key
YOUTUBE_API_KEY=your_youtube_api_key
CLOUDINARY_URL=cloudinary://api_key:api_secret@cloud_name
```

---

## 🗄 Database Schema

Defined in [`config/schema.js`](config/schema.js) using Drizzle ORM (`pg-core`):

### `users`
| Column | Type | Constraints |
| --- | --- | --- |
| `id` | `integer` | Primary key, identity |
| `name` | `varchar(255)` | Not null |
| `email` | `varchar(255)` | Not null, unique (`users_email_unique`) |
| `subscriptionId` | `varchar` | Nullable |
| `createdAt` | `timestamp` | Default `now()`, not null |
| `updatedAt` | `timestamp` | Default `now()`, not null, auto-updated |

### `courses`
| Column | Type | Constraints |
| --- | --- | --- |
| `id` | `integer` | Primary key, identity |
| `cid` | `varchar` | Not null, unique (`courses_cid_unique`) |
| `name` | `varchar` | Nullable |
| `description` | `varchar` | Nullable |
| `noOfChapters` | `integer` | Not null |
| `includeVideo` | `boolean` | Default `false` |
| `level` | `varchar` | Not null |
| `category` | `varchar` | Nullable |
| `courseJson` | `json` | Course blueprint generated by Gemini |
| `bannerImageUrl` | `text` | Default `''` (Cloudinary HTTPS URL or `/logo.png`) |
| `courseContent` | `json` | Default `{}` (array of `{ youtubeVideo, courseData, quiz? }`) |
| `generationStatus` | `varchar(20)` | Default `'idle'`, CHECK `IN ('idle','generating','completed','failed')` |
| `userEmail` | `varchar` | Not null, FK → `users.email` |
| `createdAt` | `timestamp` | Default `now()`, not null |
| `updatedAt` | `timestamp` | Default `now()`, not null, auto-updated |

### `enrollCourse`
| Column | Type | Constraints |
| --- | --- | --- |
| `id` | `integer` | Primary key, identity |
| `cid` | `varchar` | FK → `courses.cid` |
| `userEmail` | `varchar` | Not null, FK → `users.email` |
| `completedChapters` | `json` | Array of completed chapter indices |
| `createdAt` | `timestamp` | Default `now()`, not null |
| `updatedAt` | `timestamp` | Default `now()`, not null, auto-updated |

> **Unique constraint:** `enrollCourse_cid_userEmail_unique` on `(cid, userEmail)` prevents duplicate enrollments at the DB level.

### `quizAttempts`
| Column | Type | Constraints |
| --- | --- | --- |
| `id` | `integer` | Primary key, identity |
| `cid` | `varchar` | Not null, FK → `courses.cid` (`ON DELETE CASCADE`) |
| `userEmail` | `varchar` | Not null, FK → `users.email` (`ON DELETE CASCADE`) |
| `chapterIndex` | `integer` | Not null |
| `score` | `integer` | Not null |
| `totalQuestions` | `integer` | Not null |
| `createdAt` | `timestamp` | Default `now()`, not null |

---

## 📡 API Reference

All 14 API route handlers enforce Clerk authentication (`401`) and Zod v4 validation (`400`) where applicable.

| Method | Endpoint | Body / Query | Description |
| --- | --- | --- | --- |
| `POST` | `/api/user` | `{ name? }` | Syncs the authenticated Clerk user into `users` (ignores spoofed email). |
| `GET` | `/api/courses` | `?courseId=0&search=&category=&level=` | `courseId=0`: filtered published courses. Specific `courseId`: owner or published course (`403` on private drafts). No param: current user's courses. |
| `POST` | `/api/generate-course-layout` | `{ courseId, name, description?, noOfChapters, includeVideo?, level, category? }` | Generates layout via Gemini 2.5 Flash, uploads banner to Cloudinary, saves course. |
| `POST` | `/api/generate-chapter` | `{ courseId, chapterIndex }` | Generates & persists **1 chapter** immediately, updates `generationStatus`. Ownership checked (`403`). |
| `POST` | `/api/generate-course-content` | `{ courseId, courseTitle?, cousreTitle?, courseJson }` | Streams SSE (`text/event-stream`) events per chapter with immediate DB save and status updates. Ownership checked (`403`). |
| `POST` | `/api/courses/[courseId]/regenerate-banner` | `{ customPrompt? }` | Regenerates banner via Pollinations.ai + Cloudinary, updates `bannerImageUrl` (preserves old banner on failure). Ownership checked (`403`). |
| `POST` | `/api/courses/[courseId]/regenerate-chapter` | `{ chapterIndex }` | Regenerates only `courseContent[chapterIndex]` without touching other chapters. Ownership checked (`403`). |
| `POST` | `/api/enroll-course` | `{ courseId }` | Enrolls current user (idempotent + handles PG `23505`). |
| `GET` | `/api/enroll-course` | `?courseId=` | Returns enrolled course(s) joined with course details. |
| `PUT` | `/api/enroll-course` | `{ courseId, completedChapter }` | Updates `completedChapters` scoped to `(cid, userEmail)`. |
| `POST` | `/api/course-tutor` | `{ courseId, chapterIndex, messages }` | Grounded Gemini 2.5 Flash AI Tutor (`1–20` messages, max `2,000` chars each, last 10 turns). Returns `{ reply }`. |
| `POST` | `/api/generate-quiz` | `{ courseId, chapterIndex, forceRegenerate? }` | Returns cached 5-question quiz or generates & caches a new one via Gemini structured JSON. |
| `POST` | `/api/quiz-attempt` | `{ courseId, chapterIndex, score, totalQuestions }` | Validates `score <= totalQuestions`, inserts into `quizAttempts`, returns `201`. |
| `GET` | `/api/quiz-attempt` | `?courseId=&chapterIndex=` | Returns the current user's quiz attempts ordered newest-first. |
| `POST` | `/api/extract-text` | `FormData` (`file`: `.pdf`/`.docx`, max 5 MB) | Extracts text via `pdf-parse` v2 / `mammoth`, strips PDF page markers, trims to `12,000` chars. |
| `POST` | `/api/summarize` | `{ text, preference?, length?, format? }` | `format`: `mixed` / `bullets` / `paragraph` / `flashcards` (6, 9, or 12 Q&A pairs). |
| `GET` | `/api/analytics` | — | Returns enrollment counts, completed chapters, `overallCompletionRate`, `averageQuizScore`, and `continueLearning`. |

---

## 🗺 Application Routes

| Route | Access | Purpose |
| --- | --- | --- |
| `/` | Public | Animated marketing landing page (GSAP + Framer Motion) |
| `/preview/[courseId]` | Public | Shareable read-only course syllabus with dynamic OG/Twitter SEO |
| `/sign-in` · `/sign-up` | Public | Clerk authentication pages |
| `/workspace` | Protected | Analytics dashboard, Continue Learning card, Enrolled & Created courses |
| `/workspace/my-learning` | Protected | Enrolled courses with progress bars & **View Certificate** buttons |
| `/workspace/explore` | Protected | Debounced search, dynamic category chips, difficulty filter & **Share Preview** |
| `/workspace/ai-tools` | Protected | PDF/DOCX/text summarizer, interactive **Flashcard Deck** & Web Speech API voice reader |
| `/workspace/profile` | Protected | User profile management |
| `/workspace/edit-course/[courseId]` | Protected | Chunked generation with live progress/resume, **Regenerate Banner**, **Regenerate Chapter**, **Share Preview** |
| `/workspace/view-course/[courseId]` | Protected | Read-only course overview |
| `/course/[courseId]` | Protected | Interactive course player with sticky sidebar, videos, **Ask AI Tutor**, **Chapter Quizzes**, & **Download Certificate** |

---

## 📂 Project Structure

```text
eduplex-improvement/
├── app/
│   ├── (auth)/                         # Clerk sign-in & sign-up routes
│   ├── _landing/                       # Animated LandingPage component
│   ├── api/
│   │   ├── analytics/                  # GET learning metrics & Continue Learning
│   │   ├── course-tutor/               # POST grounded AI Chapter Tutor
│   │   ├── courses/                    # GET filtered courses + [courseId]/regenerate-*
│   │   ├── enroll-course/              # GET / POST / PUT enrollments & progress
│   │   ├── extract-text/               # POST PDF/DOCX text extractor
│   │   ├── generate-chapter/           # POST single-chapter chunked generator
│   │   ├── generate-course-content/    # POST SSE streaming generator
│   │   ├── generate-course-layout/     # POST layout + Cloudinary banner generator
│   │   ├── generate-quiz/              # POST cached 5-question quiz generator
│   │   ├── quiz-attempt/               # GET / POST quiz score persistence
│   │   ├── summarize/                  # POST summarizer & flashcards generator
│   │   └── user/                       # POST authenticated user sync
│   ├── course/
│   │   ├── [courseId]/                 # Interactive course player
│   │   └── _component/                 # ChapterListSidebar, ChapterContent, CourseTutorDrawer, ChapterQuiz
│   ├── preview/[courseId]/             # Public SSR syllabus preview + not-found.jsx
│   └── workspace/
│       ├── _components/                # AnalyticsDashboard, CourseCard, EnrollCourseCard, Dialogs, Nav
│       ├── ai-tools/                   # PDF/DOCX summarizer, FlashcardDeck & voice reader
│       ├── edit-course/[courseId]/     # Progress bar, resume & regeneration studio
│       ├── explore/                    # Searchable & filterable course catalog
│       ├── my-learning/                # Enrolled courses & certificates
│       ├── profile/                    # User profile
│       └── view-course/[courseId]/     # Course overview
├── components/
│   ├── CertificateModal.jsx            # Printable landscape PDF certificate modal
│   ├── CourseImage.jsx                 # Resilient image renderer (HTTPS + legacy data URIs)
│   ├── ShareCourseButton.jsx           # Copy public /preview link button
│   └── ui/                             # shadcn/ui primitives
├── config/
│   ├── db.jsx                          # Neon + Drizzle singleton client
│   └── schema.js                       # PostgreSQL tables & constraints
├── context/                            # SelectedChapterIndex & UserDetail contexts
├── lib/
│   ├── auth.js                         # requireAuthenticatedUser() Clerk guard
│   ├── banner.js                       # Pollinations.ai + Cloudinary banner helper
│   ├── certificate.js                  # isCourseCompleted() & getCertificateId()
│   ├── cloudinary.js                   # Streaming buffer upload helper
│   ├── generateChapter.js              # Shared Gemini + YouTube chapter generator
│   ├── htmlText.js                     # HTML-to-plain-text stripper
│   └── validation.js                   # Shared Zod v4 schemas & parseJsonBody()
├── middleware.js                       # Clerk route protection
└── next.config.mjs                     # serverExternalPackages & remotePatterns
```

---

## 📜 Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start development server at `http://localhost:3000` |
| `npm run build` | Build optimized production bundle *(stop `npm run dev` first to avoid stale `.next` chunks)* |
| `npm run start` | Start production server after building |
| `npx drizzle-kit push` | Push schema & constraints from `config/schema.js` to Neon PostgreSQL |
| `npx drizzle-kit studio` | Launch Drizzle Studio visual DB browser |

---

## 🧩 Troubleshooting

- **`Cannot find module './vendor-chunks/@clerk.js'` after running `npm run build`**  
  Running `npm run build` while `npm run dev` is active overwrites `.next`. Stop the dev server (`Ctrl+C`), delete `.next`, and restart `npm run dev`.

- **`'next' is not recognized as an internal or external command`**  
  `node_modules` is empty or missing. Run `npm ci` before `npm run dev`.

- **Course banner falls back to `/logo.png`**  
  Verify `CLOUDINARY_URL` in `.env` uses the full `cloudinary://<api_key>:<api_secret>@<cloud_name>` string (API secret is ~27 chars) and restart `npm run dev`.

- **`column "createdAt" does not exist` or 500 on `/api/user`**  
  Run `npx drizzle-kit push` to sync `config/schema.js` with your Neon database. Always pick **"No, add the constraint without truncating the table"** if prompted.

- **Scanned PDF returns `"No readable text found"`**  
  Image-only PDFs contain no selectable text layer; only text-based PDFs and `.docx` files are supported.

---

<div align="center">

Built with **Next.js 15**, **Gemini 2.5 Flash**, **Cloudinary**, **Drizzle ORM**, **Neon**, **Clerk**, **Zod**, and **Tailwind CSS 4**.

</div>
