import type { CSSProperties } from "react";
import { Suspense } from "react";
import Link from "next/link";
import { GraduationCap } from "lucide-react";
import Greeting from "@/components/Greeting";
import WelcomeHeading from "@/components/WelcomeHeading";
import StatsRow from "@/components/StatsRow";
import ProgressPanel from "@/components/ProgressPanel";
import StudyNext from "@/components/StudyNext";
import DueCardsBanner from "@/components/DueCardsBanner";
import LegacyHistoryBanner from "@/components/LegacyHistoryBanner";
import PulseOnView from "@/components/PulseOnView";
import T from "@/components/T";
import ToolPanel from "@/components/ToolPanel";
import { InsightsArt, NotesArt, QuizArt, TutorArt } from "@/components/ToolArt";
import { SPRING_BANNER } from "@/lib/card-effects";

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
                <T k="dash.banner" />
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href="/notes"
                  className="rounded-full bg-surface px-5 py-2.5 text-sm font-semibold text-indigo-700 transition-colors hover:bg-indigo-50"
                >
                  <T k="dash.makeNotes" />
                </Link>
                <Link
                  href="/tutor"
                  className="rounded-full border border-white/40 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                >
                  <T k="common.askTutor" />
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
      <h2 className="mt-10 text-xl font-bold text-slate-900">
        <T k="dash.toolsTitle" />
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        <T k="dash.toolsHint" />
      </p>

      <div className="stagger-children mt-5 space-y-6">
        <ToolPanel
          theme="indigo"
          eyebrow={<T k="tool.notes.eyebrow" />}
          title={<T k="tool.notes.title" />}
          description={<T k="tool.notes.desc" />}
          chips={[
            <T key="1" k="tool.notes.chip1" />,
            <T key="2" k="tool.notes.chip2" />,
            <T key="3" k="tool.notes.chip3" />,
          ]}
          href="/notes"
          cta={<T k="tool.notes.cta" />}
          art={<NotesArt />}
        />
        <ToolPanel
          theme="navy"
          reverse
          eyebrow={<T k="tool.tutor.eyebrow" />}
          title={<T k="tool.tutor.title" />}
          description={<T k="tool.tutor.desc" />}
          chips={[
            <T key="1" k="tool.tutor.chip1" />,
            <T key="2" k="tool.tutor.chip2" />,
            <T key="3" k="tool.tutor.chip3" />,
          ]}
          href="/tutor"
          cta={<T k="tool.tutor.cta" />}
          art={<TutorArt />}
        />
        <ToolPanel
          theme="amber"
          eyebrow={<T k="tool.quiz.eyebrow" />}
          title={<T k="tool.quiz.title" />}
          description={<T k="tool.quiz.desc" />}
          chips={[
            <T key="1" k="tool.quiz.chip1" />,
            <T key="2" k="tool.quiz.chip2" />,
            <T key="3" k="tool.quiz.chip3" />,
          ]}
          href="/quiz"
          cta={<T k="tool.quiz.cta" />}
          art={<QuizArt />}
        />
        <ToolPanel
          theme="purple"
          reverse
          eyebrow={<T k="tool.insights.eyebrow" />}
          title={<T k="tool.insights.title" />}
          description={<T k="tool.insights.desc" />}
          chips={[
            <T key="1" k="tool.insights.chip1" />,
            <T key="2" k="tool.insights.chip2" />,
            <T key="3" k="tool.insights.chip3" />,
          ]}
          href="/insights"
          cta={<T k="tool.insights.cta" />}
          art={<InsightsArt />}
        />
      </div>

      {/* Progress */}
      <h2 className="mt-12 text-xl font-bold text-slate-900">
        <T k="dash.progressTitle" />
      </h2>
      <div className="mt-4">
        <ProgressPanel />
      </div>
    </main>
  );
}