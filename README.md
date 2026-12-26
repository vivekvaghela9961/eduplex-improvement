<div align="center">

# ✨ Eduplex

**AI-Powered Learning & Course Generation Platform**

Describe any topic, and Eduplex turns it into a complete, structured course — complete with chapters, rich HTML lessons, curated YouTube videos, AI-generated 16:9 banner artwork, enrollment, and progress tracking.

<p>
  <img src="https://img.shields.io/badge/Next.js-15.2.5-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 15" />
  <img src="https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 18" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" />
  <img src="https://img.shields.io/badge/Gemini-2.5_Flash-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white" alt="Gemini 2.5 Flash" />
  <img src="https://img.shields.io/badge/PostgreSQL-Neon-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="Neon PostgreSQL" />
  <img src="https://img.shields.io/badge/Drizzle_ORM-0.45-C5F74F?style=for-the-badge&logo=drizzle&logoColor=black" alt="Drizzle ORM" />
  <img src="https://img.shields.io/badge/Auth-Clerk-6C47FF?style=for-the-badge&logo=clerk&logoColor=white" alt="Clerk Auth" />
</p>

<p>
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

**Eduplex** is a full-stack Next.js App Router application designed to make creating and studying structured online courses effortless. Authenticated users can generate a course blueprint from a short form, let Gemini AI write chapter-by-chapter lesson content paired with relevant YouTube videos, publish and explore community courses, track chapter completion, and summarize study materials with built-in text-to-speech playback.

---

## ✨ Features

| Feature | Description |
| --- | --- |
| **AI Course Layout Generator** | Uses **Gemini 2.5 Flash** to turn a course name, description, chapter count (`1–20`), difficulty (`beginner` / `intermediate` / `advanced`), and category into structured JSON chapters, topics, durations, and image prompts. Includes automatic retry backoff for `429`/`503` errors and a fallback blueprint builder. |
| **AI Course Banner Artwork** | Generates 16:9 (`1024×576`) course banners via **Pollinations.ai** (`flux` model, no API key required), with graceful fallback to `/logo.png` if generation fails. |
| **Chapter Content & Video Curation** | Generates formatted HTML lesson content (`<h3>`, `<p>`, `<ul>`, `<li>`, `<strong>`) per topic sequentially with a **4-second pacing delay** to respect Gemini free-tier rate limits, and embeds up to **4 curated YouTube videos** per chapter via YouTube Data API v3. |
| **Interactive Course Player** | Features a sticky **chapter sidebar** (with `Plus Jakarta Sans` course title, chapter count badge, and completion icons), expandable topic accordions, embedded `react-youtube` video players, rich `@tailwindcss/typography` prose styling, and one-click **Mark as Completed / Incomplete** persistence. |
| **Explore & Enroll** | Browse published courses (courses with generated content), enroll with one click, and view them inside **My Learning**. |
| **AI Summarizer & Voice Reader** | Paste text or upload `.txt`, `.md`, `.json`, or `.csv` files (up to `12,000` characters). Customize focus area, length (`short` / `medium` / `long`), and format (`mixed` / `bullets` / `paragraph`). Listen to either the original text or the generated summary using the browser's **Web Speech API** with voice, speed, and pitch controls. |
| **Modern UI & Landing Page** | Dark/light theme toggle, responsive sidebar workspace, toast notifications (`sonner`), and an animated landing page powered by **GSAP**, **ScrollTrigger**, and **Framer Motion**. |
| **Protected Authentication** | Powered by **Clerk** middleware — only `/`, `/sign-in`, and `/sign-up` are public; all workspace, course, and API routes require authentication. |

---

## 🏗 Architecture

```mermaid
flowchart TD
    User["Learner / Creator (Browser)"] --> MW["Clerk Middleware"]
    MW -->|Public Routes| Landing["Landing Page & Auth"]
    MW -->|Protected Routes| App["Workspace & Course Player"]

    App --> API_Layout["POST /api/generate-course-layout"]
    App --> API_Content["POST /api/generate-course-content"]
    App --> API_Courses["GET /api/courses"]
    App --> API_Enroll["GET / POST / PUT /api/enroll-course"]
    App --> API_Summarize["POST /api/summarize"]
    App --> API_User["POST /api/user"]

    API_Layout --> Gemini["Gemini 2.5 Flash (@google/genai)"]
    API_Layout --> Pollinations["Pollinations.ai (flux)"]
    API_Content --> Gemini
    API_Content --> YouTube["YouTube Data API v3"]
    API_Summarize --> Gemini

    API_Layout --> DB["Neon PostgreSQL (Drizzle ORM)"]
    API_Content --> DB
    API_Courses --> DB
    API_Enroll --> DB
    API_User --> DB
```

---

## 🛠 Tech Stack

| Layer | Technologies |
| --- | --- |
| **Framework** | Next.js `15.2.5` (App Router), React `18` |
| **Styling & UI** | Tailwind CSS `4`, `@tailwindcss/typography`, Radix UI, shadcn/ui, Lucide Icons, Sonner |
| **Animations** | Framer Motion `12`, GSAP `3` + ScrollTrigger |
| **AI & Media** | Google GenAI (`@google/genai`, `gemini-2.5-flash`), Pollinations.ai (`flux`), YouTube Data API v3, `react-youtube` |
| **Database** | Neon Serverless PostgreSQL (`@neondatabase/serverless`), Drizzle ORM `0.45`, Drizzle Kit |
| **Authentication** | Clerk (`@clerk/nextjs` v6) |
| **Utilities** | Axios, UUID, dotenv, clsx, tailwind-merge, class-variance-authority |

> **Note:** `@huggingface/inference` is also installed in `package.json` as an alternative image generation option (currently commented out in `app/api/generate-course-layout/route.jsx` in favor of Pollinations.ai).

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** `18+` (tested on `v22.14.0`)
- **npm** `9+`
- A **PostgreSQL** database URL (e.g. [Neon](https://neon.tech))
- A **Clerk** application (publishable & secret keys)
- A **Google Gemini API key** ([Google AI Studio](https://aistudio.google.com))
- A **YouTube Data API v3 key** ([Google Cloud Console](https://console.cloud.google.com))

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
   *(Use `npm install` if modifying dependencies, or `npm install --legacy-peer-deps` if you hit a peer dependency warning.)*

3. **Configure environment variables**

   Create a `.env` file in the project root using the variables listed in [Environment Variables](#-environment-variables).

4. **Push the database schema**
   ```bash
   npx drizzle-kit push
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## 🔐 Environment Variables

Add these to your `.env` file (never commit `.env` to version control):

| Variable | Required | Description |
| --- | :---: | --- |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Yes | Clerk publishable key for client authentication |
| `CLERK_SECRET_KEY` | Yes | Clerk secret key for server/middleware protection |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | Yes | Sign-in route (e.g. `/sign-in`) |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | Yes | Sign-up route (e.g. `/sign-up`) |
| `NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL` | Optional | Redirect after sign-in (e.g. `/workspace`) |
| `NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL` | Optional | Redirect after sign-up (e.g. `/workspace`) |
| `DATABASE_URL` | Yes | Neon PostgreSQL connection string (used by Drizzle & Drizzle Kit) |
| `GEMINI_API_KEY` | Yes | Google Gemini API key for course layouts, lessons, and summarization |
| `YOUTUBE_API_KEY` | Yes | YouTube Data API v3 key for fetching chapter tutorial videos |
| `HF_TOKEN` | Optional | Only needed if switching banner generation back to Hugging Face Inference Providers |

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

# AI & Media
GEMINI_API_KEY=your_gemini_api_key
YOUTUBE_API_KEY=your_youtube_api_key
```

---

## 🗄 Database Schema

Defined in [`config/schema.js`](config/schema.js) using Drizzle ORM (`pg-core`):

### `users`
| Column | Type | Constraints |
| --- | --- | --- |
| `id` | `integer` | Primary key, identity |
| `name` | `varchar(255)` | Not null |
| `email` | `varchar(255)` | Not null, unique |
| `subscriptionId` | `varchar` | Nullable |

### `courses`
| Column | Type | Constraints |
| --- | --- | --- |
| `id` | `integer` | Primary key, identity |
| `cid` | `varchar` | Not null, unique (UUID) |
| `name` | `varchar` | Nullable |
| `description` | `varchar` | Nullable |
| `noOfChapters` | `integer` | Not null |
| `includeVideo` | `boolean` | Default `false` |
| `level` | `varchar` | Not null |
| `category` | `varchar` | Nullable |
| `courseJson` | `json` | Course blueprint generated by Gemini |
| `bannerImageUrl` | `text` | Default `''` (base64 data URI or `/logo.png`) |
| `courseContent` | `json` | Default `{}` (array of chapter HTML lessons & YouTube videos) |
| `userEmail` | `varchar` | Not null, FK → `users.email` |

### `enrollCourse`
| Column | Type | Constraints |
| --- | --- | --- |
| `id` | `integer` | Primary key, identity |
| `cid` | `varchar` | FK → `courses.cid` |
| `userEmail` | `varchar` | Not null, FK → `users.email` |
| `completedChapters` | `json` | Array of completed chapter indices |

---

## 📡 API Reference

All API routes run through Clerk middleware.

| Method | Endpoint | Input | Description |
| --- | --- | --- | --- |
| `POST` | `/api/user` | `{ email, name }` | Creates a user record if one does not exist, otherwise returns the existing user. |
| `GET` | `/api/courses` | `?courseId=<id>` or `?courseId=0` | No query: current user's courses. `courseId=0`: all published courses (non-empty `courseContent`). Specific `courseId`: single course lookup. |
| `POST` | `/api/generate-course-layout` | `{ courseId, name, description, noOfChapters, includeVideo, level, category }` | Generates a course layout via Gemini 2.5 Flash, creates a banner via Pollinations.ai, and saves the course to PostgreSQL. |
| `POST` | `/api/generate-course-content` | `{ courseJson, courseTitle, courseId }` | Generates HTML lesson content per chapter (4s delay between chapters) + up to 4 YouTube videos per chapter, then updates `courses.courseContent`. *(Temporarily accepts legacy `cousreTitle`.)* |
| `POST` | `/api/enroll-course` | `{ courseId }` | Enrolls the current user in a course (idempotent). |
| `GET` | `/api/enroll-course` | Optional `?courseId=<id>` | Returns the current user's enrolled course(s) joined with course details. |
| `PUT` | `/api/enroll-course` | `{ courseId, completedChapter }` | Updates the user's `completedChapters` array for a course. |
| `POST` | `/api/summarize` | `{ text, preference?, length?, format? }` | Summarizes up to `12,000` chars with Gemini 2.5 Flash. `length`: `short`/`medium`/`long`. `format`: `mixed`/`bullets`/`paragraph`. |

---

## 🗺 Application Routes

| Route | Access | Purpose |
| --- | --- | --- |
| `/` | Public | Animated marketing landing page |
| `/sign-in` · `/sign-up` | Public | Clerk authentication pages |
| `/workspace` | Protected | Dashboard with Welcome Banner, Enrolled Courses, and Created Courses |
| `/workspace/my-learning` | Protected | View enrolled courses and learning progress |
| `/workspace/explore` | Protected | Discover and enroll in published courses |
| `/workspace/ai-tools` | Protected | AI text/file summarizer with Web Speech API voice reader |
| `/workspace/profile` | Protected | User profile management |
| `/workspace/edit-course/[courseId]` | Protected | Review course layout and trigger full chapter content generation |
| `/workspace/view-course/[courseId]` | Protected | Course overview view |
| `/course/[courseId]` | Protected | Interactive course player with sticky chapter sidebar & videos |

---

## 📂 Project Structure

```text
eduplex-improvement/
├── app/
│   ├── (auth)/                     # Clerk sign-in & sign-up routes
│   ├── _landing/                   # Animated LandingPage component
│   ├── api/                        # Next.js Route Handlers
│   │   ├── courses/
│   │   ├── enroll-course/
│   │   ├── generate-course-content/
│   │   ├── generate-course-layout/
│   │   ├── summarize/
│   │   └── user/
│   ├── course/
│   │   ├── [courseId]/             # Interactive course player page
│   │   └── _component/             # ChapterListSidebar & ChapterContent
│   ├── workspace/
│   │   ├── _components/            # Sidebar, Header, Dialogs, Cards, Lists
│   │   ├── ai-tools/               # Summarizer + voice reader page
│   │   ├── edit-course/[courseId]/ # Course layout preview & content generator
│   │   ├── explore/                # Published course catalog
│   │   ├── my-learning/            # Enrolled courses
│   │   ├── profile/                # User profile
│   │   └── view-course/[courseId]/ # Read-only course preview
│   ├── globals.css                 # Tailwind v4 theme tokens & utilities
│   ├── layout.js                   # Root layout, fonts, ClerkProvider, Toaster
│   └── provider.jsx                # Theme & UserDetail context providers
├── components/                     # Shared UI primitives (shadcn/ui)
├── config/
│   ├── db.jsx                      # Neon + Drizzle singleton client
│   └── schema.js                   # PostgreSQL tables
├── context/                        # SelectedChapterIndex & UserDetail contexts
├── hooks/                          # Custom React hooks
├── lib/                            # Utility helpers
├── public/                         # Static assets (e.g. logo.png)
├── scripts/                        # Utility migration scripts
├── drizzle.config.js               # Drizzle Kit configuration
├── middleware.js                   # Clerk route protection
└── next.config.mjs                 # Image domains & dev config
```

---

## 📜 Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server on `http://localhost:3000` |
| `npm run build` | Create an optimized production build |
| `npm run start` | Run the production server after building |
| `npm run lint` | Run Next.js ESLint checks |
| `npx drizzle-kit push` | Push `config/schema.js` changes directly to PostgreSQL |
| `npx drizzle-kit studio` | Launch Drizzle Studio to inspect database tables |

---

## 🧩 Troubleshooting

- **`'next' is not recognized as an internal or external command`**  
  Your `node_modules` folder is empty or missing. Run `npm ci` (or `npm install`) before `npm run dev`.

- **Banner falls back to `/logo.png`**  
  Pollinations.ai may occasionally time out or rate-limit, causing the `catch` block to store `/logo.png`. Check the server terminal for `"Image generation failed"` logs. *(If using Hugging Face instead, a verified payment card or credits are required on HF Inference Providers.)*

- **Gemini `429` or `503` errors**  
  Course layout generation and summarization automatically retry with backoff; chapter generation waits **4 seconds** between chapters to stay within free-tier quotas.

- **Production image handling**  
  Generated banners are currently saved as base64 `data:` URIs in `courses.bannerImageUrl`, and `next.config.mjs` sets `unoptimized: process.env.NODE_ENV !== 'production'`. For production deployments, consider uploading generated images to object storage (Cloudinary, UploadThing, Vercel Blob, or S3) and storing HTTPS URLs instead.

---

## 🛣 Roadmap

- [ ] Upload generated course banners to cloud object storage instead of storing base64 in PostgreSQL
- [ ] Add a **Regenerate Banner** button on the course editor page
- [ ] Add chapter-level quizzes and progress analytics dashboard
- [ ] Support PDF/DOCX uploads in the AI Summarizer
- [x] Add server-side authorization checks on course mutations

---

<div align="center">

Built with **Next.js**, **Gemini AI**, **Pollinations.ai**, **Drizzle ORM**, **Neon**, and **Clerk**.

</div>
