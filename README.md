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
  