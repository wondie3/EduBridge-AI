🎓 EduBridge AI

EduBridge AI is a project built for the PromptWars challenge that converts study materials into summaries, adaptive quizzes, and tutoring support.

🎯 Chosen Vertical

Societal Benefit — Providing accessible, personalized tutoring and study guides regardless of background.

🧠 Approach and Logic

• Prompt Engineering: Uses @google/genai tailored for educational support.
• Mastery Model: Implements a 14-day half-life decay formula for tracking quiz retention.
• Prioritization: Groups topics into categories like Needs Work and Keep Fresh.

⚙️ How the Solution Works

1. Paste Material: Upload notes or textbook excerpts.
2. Generate Notes: Summaries and key concepts are extracted via Gemini.
3. Study Tutor & Quizzes: Ask follow-up questions and generate adaptive quizzes.
4. Insights: Track progress and mastery profiles.

📌 Assumptions Made

• Students have digital study materials available.
• Retention follows an exponential decay model without active practice.
• Serves as a study aid backed by Upstash Redis.

🛠️ Tech Stack

• Frontend: Next.js, React, TypeScript, Tailwind CSS
• AI Engine: Google GenAI SDK (@google/genai)
• Database & Auth: Supabase
• Rate Limiting: Upstash Redis
• Live Demo: edu-bridge-ai-six.vercel.app

🚀 Getting Started

bash
git clone https://github.com/wondie3/EduBridge-AI.git
cd EduBridge-AI
npm install
npm run dev
Use code with caution.

🧪 Running Tests

bash
npm test
Use code with caution.