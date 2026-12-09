import type { CSSProperties } from "react";
import { Suspense } from "react";
import Link from "next/link";
import { GraduationCap } from "lucide-react";
import Greeting from "@/components/Greeting";
import WelcomeHeading from "@/components/WelcomeHeading";
import StatsRow from "@/components/StatsRow";
import ProgressPanel from "@/components/ProgressPanel";
import StudyNext from "@/components/StudyNext";
import LegacyHistoryBanner from "@/components/LegacyHistoryBanner";
import PulseOnView from "@/components/PulseOnView";
import ToolPanel from "@/components/ToolPanel";
import { InsightsArt, NotesArt, QuizArt, TutorArt } from "@/components/ToolArt";
import { SPRING_BANNER } from "@/lib/card-effects";
import DueCardsBanner from "@/components/DueCardsBanner";

export default function Dashboard() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
      {/* Greeting banner */}
      <PulseOnView>
        <section
          style={{ "--glow": "rgba(124, 58, 237, 0.6)" } as CSSProperties}
          className={`relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-blue-600 p-6 text-white shadow-lg shadow-indigo-200 sm:p-8 ${SPRING_BANNER}`}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-12 h-52 w-52 rounded-full bg-white/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 right-32 h-44 w-44 rounded-full bg-white/10"
          />

          <div className="relative flex items-center justify-between gap-6">
            <div>
              <Suspense fallback={<Greeting name="" onDark />}>
                <WelcomeHeading />
              </Suspense>
              <p className="mt-3 max-w-xl text-white/85">
                Paste your notes or lecture material and let EduBridge help you understand,
                practice, and track your progress.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href="/notes"
                  className="rounded-full bg-surface px-5 py-2.5 text-sm font-semibold text-indigo-700 transition-colors hover:bg-indigo-50"
                >
                  Make notes
                </Link>
                <Link
                  href="/tutor"
                  className="rounded-full border border-white/40 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                >
                  Ask the Tutor
                </Link>
              </div>
            </div>

            <div
              aria-hidden="true"
              className="hidden h-28 w-28 shrink-0 items-center justify-center rounded-3xl bg-white/15 md:flex"
            >
              <GraduationCap className="h-14 w-14" />
            </div>
          </div>
        </section>
      </PulseOnView>

      <LegacyHistoryBanner />

      {/* Stats */}
      <div className="mt-6">
        <StatsRow />
      </div>

      {/* What to study next */}
      <div className="mt-10">
        <StudyNext limit={3} showAllLink />
      </div>

      <div className="mt-6">
        <DueCardsBanner />
      </div>

      {/* Study tools */}
      <h2 className="mt-10 text-xl font-bold text-slate-900">Your study tools</h2>
      <p className="mt-1 text-sm text-slate-600">Pick a tool and paste your material to begin.</p>

      <div className="stagger-children mt-5 space-y-6">
        <ToolPanel
          theme="indigo"
          eyebrow="Smart"
          title="Notes"
          description="Paste lecture material and get a summary, key concepts, how the ideas connect, and review questions with answers."
          chips={["Summary", "Key concepts", "Review questions"]}
          href="/notes"
          cta="Open Smart Notes"
          art={<NotesArt />}
        />
        <ToolPanel
          theme="navy"
          reverse
          eyebrow="AI Study"
          title="Tutor"
          description="Ask questions about your material. The tutor answers from your text and says when something isn't covered."
          chips={["Answers from your text", "Plain language", "Follow-up questions"]}
          href="/tutor"
          cta="Ask the Tutor"
          art={<TutorArt />}
        />
        <ToolPanel
          theme="amber"
          eyebrow="Quiz"
          title="Generator"
          description="Turn your material into a quiz, with an explanation for every answer, including why the wrong options are tempting."
          chips={["Multiple choice", "Why-not explanations", "Topic scores"]}
          href="/quiz"
          cta="Take a quiz"
          art={<QuizArt />}
        />
        <ToolPanel
          theme="purple"
          reverse
          eyebrow="Learning"
          title="Insights"
          description="See which topics need more attention and how your scores are changing, based on your quizzes."
          chips={["Weak topics", "Score trend", "Study streak"]}
          href="/insights"
          cta="See my insights"
          art={<InsightsArt />}
        />
      </div>

      {/* Progress */}
      <h2 className="mt-12 text-xl font-bold text-slate-900">Your progress</h2>
      <div className="mt-4">
        <ProgressPanel />
      </div>
    </main>
  );
}