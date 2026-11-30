import Link from "next/link";
import {
  ArrowRight,
  ClipboardList,
  FileText,
  GraduationCap,
  MessageCircle,
  TrendingUp,
} from "lucide-react";

const features = [
  {
    title: "Smart Notes",
    description:
      "Paste lecture material and get a summary, key concepts, how the ideas connect, and review questions with answers.",
    icon: FileText,
    gradient: "from-indigo-500 to-blue-600",
  },
  {
    title: "AI Study Tutor",
    description:
      "Ask questions about your material. The tutor answers from your text and tells you when something isn't covered.",
    icon: MessageCircle,
    gradient: "from-blue-500 to-sky-600",
  },
  {
    title: "Quiz Generator",
    description:
      "Turn your material into a multiple-choice quiz, with an explanation of why each wrong option is tempting but wrong.",
    icon: ClipboardList,
    gradient: "from-violet-500 to-indigo-600",
  },
  {
    title: "Learning Insights",
    description:
      "See which topics you keep missing so you can spend your study time where it counts.",
    icon: TrendingUp,
    gradient: "from-sky-500 to-indigo-500",
  },
];

const steps = [
  { title: "Paste your material", text: "Lecture notes, a textbook section, or slide text." },
  { title: "Pick a tool", text: "Make notes, ask the tutor, or take a quiz." },
  {
    title: "Review your progress",
    text: "Insights show your strong topics and the ones that need work.",
  },
];

export default function LandingPage() {
  return (
    <div className="relative isolate min-h-screen bg-slate-50 text-slate-900">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden dark:opacity-40">
        <div className="absolute -left-24 top-0 h-96 w-96 rounded-full bg-indigo-300/40 blur-3xl" />
        <div className="absolute -right-20 top-1/4 h-[26rem] w-[26rem] rounded-full bg-violet-300/30 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-96 w-96 rounded-full bg-sky-300/30 blur-3xl" />
      </div>
      <header className="sticky top-0 z-30 px-3 pt-3 sm:px-6">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 rounded-2xl border border-edge bg-surface/60 px-4 py-2.5 shadow-[0_8px_30px_rgba(79,70,229,0.12)] backdrop-blur-xl">
          <Link
            href="/"
            className="flex items-center gap-2 text-lg font-bold tracking-tight text-slate-900"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-blue-500 text-white">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="hidden sm:inline">
              EduBridge <span className="text-indigo-700">AI</span>
            </span>
          </Link>

          <nav
            aria-label="Page sections"
            className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex"
          >
            <a href="#tools" className="hover:text-indigo-700">
              Tools
            </a>
            <a href="#example" className="hover:text-indigo-700">
              Example
            </a>
            <a href="#how-it-works" className="hover:text-indigo-700">
              How it works
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/login?mode=signup"
              className="rounded-xl bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 sm:px-4"
            >
              Sign up
            </Link>
            <Link
              href="/login"
              className="rounded-xl border border-slate-300 bg-surface/70 px-3 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-surface sm:px-4"
            >
              Sign in
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative isolate overflow-hidden">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
            <div className="absolute left-1/2 top-[-12rem] h-[34rem] w-[60rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-indigo-300/50 via-violet-300/50 to-sky-300/50 blur-3xl" />
            <div className="absolute inset-0 bg-[radial-gradient(circle,#c7d2fe_1px,transparent_1px)] [background-size:28px_28px] opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent_75%)]" />
          </div>

          <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-14 text-center sm:px-6 sm:pt-20">
            <p className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-surface/70 px-3 py-1 text-xs font-medium text-indigo-700 backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" aria-hidden="true" />
              AI study toolkit for students
            </p>

            <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-sky-500 bg-clip-text text-transparent">
                Smart study
              </span>{" "}
              that starts with your own material
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-600 sm:text-xl">
              Paste your notes and EduBridge helps you understand them, practice with
              quizzes, and see what to review next.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/login?mode=signup"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition-colors hover:bg-indigo-700"
              >
                Get started
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href="#how-it-works"
                className="rounded-xl border border-slate-300 bg-surface/80 px-6 py-3 text-sm font-semibold text-slate-700 backdrop-blur transition-colors hover:bg-surface"
              >
                See how it works
              </a>
            </div>
            <p className="mt-3 text-xs text-slate-500">
              Sign up in seconds with your Google account.
            </p>

            {/* Illustrative preview */}
            <div className="relative mx-auto mt-14 max-w-4xl">
              <div className="rounded-3xl border border-slate-200 bg-surface/70 p-2 shadow-2xl shadow-indigo-200/60 backdrop-blur">
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-surface">
                  <div className="flex items-center gap-2 border-b border-slate-100 px-4 py-3">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-300" aria-hidden="true" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-300" aria-hidden="true" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-300" aria-hidden="true" />
                    <span className="ml-3 text-xs text-slate-500">
                      EduBridge · Illustrative preview
                    </span>
                  </div>

                  <div aria-hidden="true" className="grid gap-4 p-4 text-left sm:grid-cols-3 sm:p-5">
                    <div className="rounded-2xl bg-indigo-50 p-5 sm:col-span-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
                        Smart Notes
                      </p>
                      <p className="mt-2 text-lg font-semibold text-slate-900">Photosynthesis</p>
                      <p className="mt-1 text-sm text-slate-600">
                        Plants use light to turn water and carbon dioxide into glucose and
                        oxygen.
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <span className="rounded-full bg-surface px-3 py-1 text-xs font-medium text-indigo-700">
                          Chlorophyll
                        </span>
                        <span className="rounded-full bg-surface px-3 py-1 text-xs font-medium text-violet-700">
                          Calvin cycle
                        </span>
                        <span className="rounded-full bg-surface px-3 py-1 text-xs font-medium text-sky-700">
                          ATP
                        </span>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 p-5">
                      <p className="text-xs font-medium text-slate-500">Quiz score</p>
                      <p className="mt-1 text-3xl font-bold text-slate-900">4 / 5</p>
                      <div className="mt-3 h-2 rounded-full bg-slate-100">
                        <div className="h-2 w-4/5 rounded-full bg-emerald-500" />
                      </div>
                    </div>

                    <div className="space-y-3 rounded-2xl border border-slate-200 p-5 sm:col-span-2">
                      <div className="ml-auto w-fit max-w-[85%] rounded-2xl bg-indigo-600 px-4 py-2 text-sm text-white">
                        Why does the Calvin cycle need ATP?
                      </div>
                      <div className="w-fit max-w-[90%] rounded-2xl bg-slate-100 px-4 py-2 text-sm text-slate-700">
                        ATP supplies the energy the cycle uses to build sugars, along with
                        NADPH from the light reactions.
                      </div>
                    </div>

                    <div className="rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 p-5 text-white">
                      <p className="text-xs text-white/85">Focus topic</p>
                      <p className="mt-1 text-lg font-semibold">Calvin cycle</p>
                      <p className="mt-1 text-xs text-white/85">Worth reviewing next</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Tools */}
        <section
          id="tools"
          className="mx-auto w-full max-w-6xl scroll-mt-20 px-4 pb-16 sm:px-6"
          aria-labelledby="tools-heading"
        >
          <h2
            id="tools-heading"
            className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
          >
            Four tools, one place
          </h2>
          <p className="mt-2 max-w-2xl text-slate-600">
            Everything works from the material you paste, so the help matches what you are
            actually studying.
          </p>
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {features.map(({ title, description, icon: Icon, gradient }) => (
              <div
                key={title}
                className={`rounded-2xl bg-gradient-to-br p-6 text-white shadow-sm ${gradient}`}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/20">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="mt-5 text-xl font-semibold">{title}</h3>
                <p className="mt-2 text-sm text-white/90">{description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Example */}
        <section
          id="example"
          className="mx-auto w-full max-w-6xl scroll-mt-20 px-4 pb-16 sm:px-6"
          aria-labelledby="example-heading"
        >
          <h2
            id="example-heading"
            className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
          >
            See an example
          </h2>
          <p className="mt-2 text-slate-600">
            A short sample of what Smart Notes makes. This is a fixed example, not a live AI
            response.
          </p>

          <div className="mt-8 grid gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-surface p-6 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                You paste
              </p>
              <p className="mt-3 text-sm leading-6 text-slate-700">
                Photosynthesis is the process by which plants convert sunlight, water, and
                carbon dioxide into glucose and oxygen. It takes place in the chloroplasts,
                where chlorophyll absorbs light. The light-dependent reactions produce ATP
                and NADPH, which power the Calvin cycle that builds sugars.
              </p>
            </div>

            <div className="space-y-4 rounded-2xl border border-indigo-100 bg-indigo-50/60 p-6">
              <p className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
                You get
              </p>
              <div>
                <p className="font-semibold text-slate-900">Photosynthesis</p>
                <p className="mt-1 text-sm text-slate-700">
                  Plants use light energy to turn water and carbon dioxide into glucose and
                  oxygen, in two linked stages inside chloroplasts.
                </p>
              </div>
              <div className="space-y-2 text-sm text-slate-700">
                <p>
                  <span className="font-semibold text-indigo-900">Chlorophyll:</span> the
                  pigment in chloroplasts that absorbs light.
                </p>
                <p>
                  <span className="font-semibold text-indigo-900">
                    Light-dependent reactions:
                  </span>{" "}
                  capture light energy and produce ATP and NADPH.
                </p>
                <p>
                  <span className="font-semibold text-indigo-900">Calvin cycle:</span> uses
                  ATP and NADPH to build sugars.
                </p>
              </div>
              <div className="rounded-xl bg-violet-50 p-3 text-sm text-slate-700">
                <span className="font-semibold text-violet-900">How they connect: </span>
                the first stage makes the energy carriers the second stage needs, so neither
                works alone.
              </div>
              <div className="rounded-xl bg-surface p-3 text-sm">
                <p className="font-medium text-slate-900">
                  What do the light-dependent reactions supply to the Calvin cycle?
                </p>
                <details className="mt-2">
                  <summary className="cursor-pointer font-medium text-indigo-700">
                    Check your answer
                  </summary>
                  <p className="mt-2 text-slate-700">ATP and NADPH.</p>
                  <p className="mt-1 text-xs text-slate-500">Covered in: Key concepts</p>
                </details>
              </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section
          id="how-it-works"
          className="mx-auto w-full max-w-6xl scroll-mt-20 px-4 pb-16 sm:px-6"
          aria-labelledby="how-heading"
        >
          <h2
            id="how-heading"
            className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
          >
            How it works
          </h2>
          <ol className="mt-8 grid gap-5 sm:grid-cols-3">
            {steps.map((s, i) => (
              <li
                key={s.title}
                className="rounded-2xl border border-slate-200 bg-surface p-6 shadow-sm"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
                  {i + 1}
                </span>
                <h3 className="mt-4 font-semibold text-slate-900">{s.title}</h3>
                <p className="mt-1 text-sm text-slate-600">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Good to know */}
        <section className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6">
          <div className="rounded-2xl bg-indigo-50 p-6">
            <h2 className="text-lg font-semibold text-indigo-900">Good to know</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-700">
              <li>
                The text you paste is sent to Google&apos;s Gemini AI to generate your
                results. Please don&apos;t paste private or sensitive information.
              </li>
              <li>
                AI can make mistakes. Check important facts against your textbook or teacher.
              </li>
              <li>
                To keep things fast for everyone, each account has a fair-use limit on AI
                requests.
              </li>
            </ul>
          </div>
        </section>

        {/* Closing call to action */}
        <section className="mx-auto w-full max-w-6xl px-4 pb-20 sm:px-6">
          <div className="rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-blue-600 px-6 py-12 text-center text-white shadow-xl shadow-indigo-200">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Ready to study smarter?
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-white/85">
              Create your account and turn your first set of notes into a quiz.
            </p>
            <Link
              href="/login?mode=signup"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-surface px-6 py-3 text-sm font-semibold text-indigo-700 transition-colors hover:bg-indigo-50"
            >
              Sign up
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-surface py-8 text-center text-sm text-slate-500">
        EduBridge AI · Study smarter with AI
      </footer>
    </div>
  );
}