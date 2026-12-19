# EduBridge AI

**Study smarter with AI.** EduBridge AI turns your class material into notes, quizzes and flashcards, answers your questions from your own text, and keeps track of what you know so it can tell you what to study next. It also works in Amharic.

**Live demo:** https://edu-bridge-ai-six.vercel.app

---

## What it does

### Study tools

| Tool | What you get |
| --- | --- |
| **Smart Notes** | Paste text or load a file, pick a Short, Detailed or Exam style, and get a summary, key concepts, how the ideas connect, formulas, an outline, review questions and what to revise first. Regenerate any section, edit saved notes, and export to PDF or Markdown. Page and slide references point back to your file. |
| **AI Tutor** | Answers from your own material, cites the page or slide, and says plainly when something isn't covered. Choose a teaching style (Socratic, examples, exam-focused), check your own answers, and use quick follow-ups. Replies stream in as they are written. |
| **AI Chat** | A study assistant for any school or university topic, with no files needed. Send a useful answer on to Smart Notes, a Quiz, the Tutor or Flashcards in one click. |
| **Quizzes** | Multiple choice, true/false, fill in the blank and short answer (graded by AI). Choose the difficulty, a timer, or a focus topic. Every answer comes with an explanation, including why the wrong options are tempting. Practice the topics you missed, and use **Explain my mistake** to see where the answer sits in your material. |
| **Flashcards** | AI-made decks (preview and remove cards before saving) or a deck made straight from your notes with no AI request. Spaced repetition with Again / Hard / Good / Easy, keyboard shortcuts, and a practice-all mode that doesn't change your schedule. |
| **Study planner** | A 7-day plan built from your goals, your weekly study target, the flashcards that are due and the topics that need the most work. It needs no AI request. |
| **Insights and "What to study next"** | Topic mastery where recent results count more, a score trend, streaks, and recommendations drawn from quizzes and flashcards. Recommendations link to the files and notes you already have for that subject. |
| **Library** | Upload PDF, Word, PowerPoint, text or Markdown files. Scanned PDFs are read with AI. Organize by subject, search, and filter by file type. |

### Made for you

- **Learning profile:** your subjects, goals with dates, and a weekly study target.
- **Answer language:** the AI can match your material, answer in English, or answer in **Amharic (አማርኛ)**.
- **Themes and devices:** light, dark or system theme, and a phone layout with a bottom navigation bar.

### Accounts and privacy

- Sign in with Google.
- Your data is stored in Supabase, with row level security so each student can only see their own rows.
- Download everything saved to your account, or delete your account and all of it, from Settings.

---

## Tech stack

| Area | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack, Cache Components, `proxy.ts`), React 19, TypeScript |
| Styling | Tailwind CSS v4, lucide-react icons |
| AI | Google Gemini through `@google/genai` (structured JSON output and streaming) |
| Auth and database | Supabase (Google sign-in, Postgres with row level security) via `@supabase/ssr` |
| Rate limiting | Upstash Redis with `@upstash/ratelimit` |
| File reading | `unpdf` (PDF), `mammoth` (Word), `jszip` (PowerPoint) |
| Rendering | `react-markdown` with `remark-gfm` |
| Hosting | Vercel |

---

## How it works

- **One door to the AI** (`src/lib/gemini.ts`). Every AI call goes through a helper that retries temporary failures with a short back-off, turns errors into messages that are safe to show a student, and adds the student's chosen answer language to the instructions.
- **Guardrails on every AI route** (`src/lib/guard.ts`, `src/lib/limits.ts`). Each route checks the session, then applies a per-student sliding-window limit in Redis. If the limiter is unavailable it fails closed instead of running unlimited.
- **Study material is treated as untrusted text.** Prompts tell the model to ignore instructions that appear inside the material.
- **Quizzes are validated on the server** (`src/app/api/quiz/route.ts`). The response format only allows the question types you chose, the server checks every question, asks for a spare of each type, and tops up once if the quiz comes up short.
- **Spaced repetition** (`src/lib/srs.ts`). A simplified SM-2 schedule: cards you forget come back sooner, cards you know come back later, and reviews are due from the start of their day. The browser works out the schedule and the server checks it.
- **What to study next** (`src/lib/study-next.ts`). Quiz results are weighted by how recent they are (the weight halves every 14 days). Thresholds are constants at the top of the file.
- **Planner** (`src/lib/planner.ts`). A deterministic plan: study days are spread across the week, due cards pile up between study days, and the weakest topics are shared across the days.
- **Data access.** Every table has row level security. The browser only ever holds the publishable key. The secret key is used in one place, the account deletion route.

---

## Getting started

### Prerequisites

- **Node.js 20.9 or newer** and npm
- A **Google AI Studio** API key (for Gemini)
- A **Supabase** project
- An **Upstash Redis** database
- A **Google Cloud OAuth client** (for Google sign-in)

### 1. Clone and install

```bash
git clone https://github.com/wondie3/EduBridge-AI.git
cd EduBridge-AI
npm install
```

### 2. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor**, paste the contents of [`supabase/schema.sql`](supabase/schema.sql), and run it. This creates the tables and their security rules.
3. Go to **Authentication, then Sign In / Providers, then Google**. Turn it on and add your Google OAuth client ID and secret. In Google Cloud, add the redirect URL that Supabase shows on that screen.
4. Go to **Authentication, then URL Configuration**. For local development, set the Site URL to `http://localhost:3000` and add `http://localhost:3000/auth/callback` as a redirect URL.
5. Go to **Project Settings, then API Keys**. Copy the project URL, the **publishable** key (`sb_publishable_...`) and a **secret** key (`sb_secret_...`).

### 3. Set up Upstash and Gemini

- In [Upstash](https://upstash.com), create a Redis database and copy its **REST URL** and **REST token**.
- In [Google AI Studio](https://aistudio.google.com), create an API key. Choose a Gemini model that supports structured JSON output.

### 4. Environment variables

Copy `.env.example` to `.env.local` and fill it in:

```bash
cp .env.example .env.local
```

| Variable | Used by | Notes |
| --- | --- | --- |
| `GEMINI_API_KEY` | Server | Your Google AI Studio key. |
| `GEMINI_MODEL` | Server | The Gemini model name, for example `gemini-3.5-flash-lite`. |
| `NEXT_PUBLIC_SUPABASE_URL` | Browser and server | Your Supabase project URL. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Browser and server | The `sb_publishable_...` key. Safe to expose. |
| `SUPABASE_SECRET_KEY` | **Server only** | The `sb_secret_...` key. Used only to delete accounts. Never prefix it with `NEXT_PUBLIC_`. |
| `UPSTASH_REDIS_REST_URL` | Server | From your Upstash database. |
| `UPSTASH_REDIS_REST_TOKEN` | Server | From your Upstash database. Keep it secret. |
| `NEXT_PUBLIC_EMAIL_SIGNIN` | Browser | Optional. Set to `true` to show the email sign-in form. Leave it unset unless you have configured custom SMTP in Supabase. |
| `CRON_SECRET` | Server | A long random string. Vercel Cron sends it to the daily keep-alive job at `/api/cron/keep-alive`. |

Never commit `.env.local`. It is listed in `.gitignore`.

### 5. Run it

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Run the production build |
| `npm run lint` | Check the code with ESLint |

---

## Project structure

```text
src/
  app/
    (app)/             Signed-in pages: dashboard, library, notes, tutor, chat, quiz,
                       flashcards, planner, insights, profile, settings, subscription
    api/               Server routes: notes, tutor, chat, quiz, flashcards, library,
                       saved-notes, history, learning-profile, account, extract
    auth/callback/     Google sign-in callback
    login/             Sign-in page
  components/          Screens and reusable pieces
  lib/                 Logic: gemini, guard, limits, srs, planner, study-next, extract, ...
    supabase/          Browser, server and proxy clients
  proxy.ts             Keeps signed-out visitors out of the app
supabase/
  schema.sql           Tables, indexes and row level security
```

---

## Limits

These keep the app fast and the costs predictable. The hourly limits live in `src/lib/limits.ts`.

| Limit | Value |
| --- | --- |
| AI requests per student per hour | 20 |
| Chat messages per student per hour | 30 |
| File uploads per student per hour | 30 |
| Upload size | 4 MB |
| Text sent to the AI at once | 40,000 characters |
| Files in the Library | 50 |
| Saved notes | 100 |
| Flashcard decks | 20 decks, up to 40 cards each |
| Scanned PDFs | The first 20 pages are read |

---

## Deploying to Vercel

1. Push the repository to GitHub and import it in [Vercel](https://vercel.com).
2. Add every variable from the table above under **Settings, then Environment Variables**. Keep `SUPABASE_SECRET_KEY` and the Upstash and Gemini values private.
3. In Supabase, under **Authentication, then URL Configuration**, add your production URL and `https://your-domain/auth/callback` as redirect URLs.
4. In Google Cloud, add your production domain to the OAuth client, and publish the OAuth consent screen so people other than test users can sign in.
5. Redeploy.

Vercel's free Hobby plan is for non-commercial use. Check their terms before charging for the app.

---

## Security and privacy

- Text you paste or upload is sent to Google's Gemini API to make notes, answers, quizzes and flashcards.
- Saved to your account, where only you can read it: quiz history, saved notes, the text of Library files (not the original files), flashcard decks and your review schedule, and your learning profile.
- Kept only in your browser: theme, study preferences, your AI Chat conversation and your planner ticks.
- Row level security is enabled on every table.
- Deleting an account removes the sign-in and every saved row.

---

## Known limitations

- AI answers can be wrong. Amharic answers are generally good but not perfect, especially for specialist terms, so check important facts.
- The app's own menus and buttons are in English. Only the AI's answers can be in Amharic.
- PDFs made with old, non-Unicode Amharic fonts come out as garbled text. Copy and paste checks are the quickest test.
- Scanned PDFs are read with AI, which is slower and limited to the first 20 pages.

---

## Roadmap

- [ ] App interface in Amharic
- [ ] Subject tags for flashcard decks
- [ ] Email sign-in on a custom domain
- [ ] Read-aloud and voice
- [ ] Subscription plans

---

## Author

Built by **Wondatir Hunegnaw**, a Computer Science student at Addis Ababa University.
GitHub: [@wondie3](https://github.com/wondie3)