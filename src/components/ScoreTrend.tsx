import type { QuizAttempt } from "@/lib/history";

const W = 600;
const H = 240;
const PAD_L = 44;
const PAD_R = 16;
const PAD_T = 20;
const PAD_B = 34;
const PLOT_W = W - PAD_L - PAD_R;
const PLOT_H = H - PAD_T - PAD_B;
const MAX_POINTS = 20;

const pctOf = (a: QuizAttempt) => (a.total ? Math.round((a.score / a.total) * 100) : 0);

const shortDate = (iso: string) =>
    new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });

export default function ScoreTrend({ attempts }: { attempts: QuizAttempt[] }) {
    const list = attempts.slice(-MAX_POINTS);
    const values = list.map(pctOf);

    if (list.length < 2) {
        return (
            <p className="text-sm text-slate-600">
                Take at least two quizzes to see how your scores change over time.
            </p>
        );
    }

    const last = values.length - 1;
    const x = (i: number) => PAD_L + (i * PLOT_W) / last;
    const y = (v: number) => PAD_T + PLOT_H * (1 - v / 100);
    const baseline = PAD_T + PLOT_H;

    const line = values
        .map((v, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`)
        .join(" ");
    const area = `${line} L${x(last).toFixed(1)} ${baseline} L${x(0).toFixed(1)} ${baseline} Z`;

    const latest = values[last];
    const best = Math.max(...values);
    const average = Math.round(values.reduce((s, v) => s + v, 0) / values.length);

    return (
        <div>
            <dl className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
                <div>
                    <dt className="inline text-slate-500">Latest: </dt>
                    <dd className="inline font-semibold text-slate-900">{latest}%</dd>
                </div>
                <div>
                    <dt className="inline text-slate-500">Best: </dt>
                    <dd className="inline font-semibold text-slate-900">{best}%</dd>
                </div>
                <div>
                    <dt className="inline text-slate-500">Average: </dt>
                    <dd className="inline font-semibold text-slate-900">{average}%</dd>
                </div>
            </dl>

            <svg
                viewBox={`0 0 ${W} ${H}`}
                role="img"
                aria-label={`Score for each of your last ${list.length} quizzes, oldest to newest: ${values
                    .map((v) => `${v}%`)
                    .join(", ")}`}
                className="mt-3 h-auto w-full"
            >
                {[0, 50, 100].map((g) => (
                    <g key={g}>
                        <line
                            x1={PAD_L}
                            x2={W - PAD_R}
                            y1={y(g)}
                            y2={y(g)}
                            className="stroke-slate-200"
                            strokeWidth={1}
                            strokeDasharray={g === 0 ? undefined : "4 4"}
                        />
                        <text
                            x={PAD_L - 8}
                            y={y(g) + 4}
                            textAnchor="end"
                            className="fill-slate-500 text-[11px]"
                        >
                            {g}%
                        </text>
                    </g>
                ))}

                <path d={area} className="fill-indigo-100" opacity={0.7} />
                <path
                    d={line}
                    fill="none"
                    className="stroke-indigo-600"
                    strokeWidth={2.5}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                />

                {values.map((v, i) => (
                    <circle
                        key={i}
                        cx={x(i)}
                        cy={y(v)}
                        r={i === last ? 5 : 3.5}
                        strokeWidth={2}
                        className={i === last ? "fill-indigo-600 stroke-white" : "fill-white stroke-indigo-600"}
                    >
                        <title>{`${shortDate(list[i].date)}: ${v}%`}</title>
                    </circle>
                ))}

                <text
                    x={x(last)}
                    y={y(latest) - 12}
                    textAnchor="end"
                    className="fill-indigo-700 text-[12px] font-semibold"
                >
                    {latest}%
                </text>

                <text x={x(0)} y={H - 10} textAnchor="start" className="fill-slate-500 text-[11px]">
                    {shortDate(list[0].date)}
                </text>
                <text x={x(last)} y={H - 10} textAnchor="end" className="fill-slate-500 text-[11px]">
                    {shortDate(list[last].date)}
                </text>
            </svg>

            <p className="mt-1 text-xs text-slate-500">
                Showing your last {list.length} quizzes, oldest to newest.
            </p>
        </div>
    );
}