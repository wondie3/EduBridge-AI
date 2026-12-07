🎓 EduBridge AI

Bridging educational gaps through accessible, AI-powered personalized learning.
EduBridge AI is a web-based intelligent tutoring and study companion built to democratize access to quality educational resources. By leveraging Google's Gemini AI, EduBridge AI helps students break down complex concepts, generate interactive practice quizzes, organize study notes, and receive tailored explanations anytime, anywhere.

🌍 Societal Benefit & Problem Statement

Millions of students lack access to personalized tutoring, structured study guides, and interactive exam preparation tools. EduBridge AI directly addresses this disparity by providing an intuitive, fast, and accessible AI learning platform—empowering learners to master difficult subjects at their own pace without financial or geographic barriers.

✨ Key Features

• AI-Powered Study Assistant: Generates clear, structured explanations tailored to different learning levels using Google Gemini (@google/genai).
• Interactive Quiz Generator: Automatically creates practice quizzes to test comprehension and reinforce key concepts.
• Smart Study Notes: Allows students to save, organize, and review AI-generated study materials seamlessly.
• Responsive & Accessible UI: Built with theme support (Light/Dark mode) and clean navigation for distraction-free studying across devices.
• Production-Ready Security & Rate Limiting: Protected with Upstash Redis rate limiting and Supabase authentication/storage.

🛠️ Tech Stack

• Frontend & Framework: Next.js (App Router), React, TypeScript, Tailwind CSS
• AI Engine: Google GenAI SDK (@google/genai)
• Database & Auth: Supabase (@supabase/supabase-js, @supabase/ssr)
• Caching & Rate Limiting: Upstash Redis (@upstash/redis, @upstash/ratelimit)
• Deployment: Google Cloud Run

🚀 Getting Started


Prerequisites

• Node.js 20+ installed
• A Google Gemini API key
• A Supabase project URL & Anon key
• Upstash Redis credentials (optional for local rate limiting)

Local Installation

1. Clone the repository:bash
git clone https://github.com/your-username/edubridge-ai.git
cd edubridge-ai
Use code with caution.
2. Install dependencies:bash
npm install
Use code with caution.
3. Set up environment variables:
Copy .env.example to .env.local and add your keys:bash
cp .env.example .env.local
Use code with caution.
4. Start the development server:bash
npm run dev
Use code with caution.
Open http://localhost:3000 in your browser.

🧪 Running Tests

Run the automated unit test suite using Node's built-in test runner:
bash
npm test
Use code with caution.

📄 License

This project is built for the Societal Benefit challenge. All rights reserved by the creator.  
  
  
  
  This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
