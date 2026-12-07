# 🎓 EduBridge AI

**EduBridge AI helps students turn class material into clear study support.**

Built for the **Societal Benefit** challenge, EduBridge AI is an AI-powered learning companion that transforms raw lecture notes, textbooks, and class materials into structured explanations, adaptive quizzes, and personalized study recommendations using Google Gemini.

---

## 🌍 Societal Benefit & Problem Statement
Students often struggle with dense class materials and lack access to personalized tutoring or structured revision plans. EduBridge AI bridges this gap by using structured prompt engineering and spaced-repetition mastery tracking to turn any class topic into clear, level-adapted study support—making high-quality academic guidance accessible to every learner.

---

## ✨ Key Features
- **Class Material to Clear Study Support:** Converts complex subjects and homework questions into simple, structured, level-adapted explanations using Google Gemini (`@google/genai`).
- **Adaptive Quiz Generator:** Generates targeted practice quizzes from study topics to test real comprehension.
- **Time-Weighted Mastery & Study Engine (`study-next.ts`):** Tracks quiz accuracy with a 14-day half-life decay model to prioritize weak topics (*Needs work*, *Review soon*, *Keep fresh*) and align with student study goals.
- **Saved Study Notes & Progress Insights:** Lets students save AI-generated notes and monitor weekly study targets.
- **Production-Ready Security:** Protected with Upstash Redis rate limiting, strict prompt-scope guardrails, and Supabase authentication.

---

## 🛠️ Tech Stack
- **Framework:** Next.js (App Router), React, TypeScript, Tailwind CSS
- **AI Engine:** Google GenAI SDK (`@google/genai`)
- **Database & Auth:** Supabase (`@supabase/supabase-js`, `@supabase/ssr`)
- **Rate Limiting & Caching:** Upstash Redis (`@upstash/redis`, `@upstash/ratelimit`)
- **Deployment:** Google Cloud Run

---

## 🚀 Getting Started

1. **Clone the repository:**
   ```bash
   git clone https://github.com
   cd EduBridge-AI
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and add your API keys:
   ```bash
   cp .env.example .env.local
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```

---

## 🧪 Running Tests
Run the automated unit test suite for the mastery and recommendation engine:
```bash
npm test
```
