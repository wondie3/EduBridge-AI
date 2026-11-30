const svgProps = {
    viewBox: "0 0 400 260",
    className: "absolute inset-0 h-full w-full",
    role: "presentation" as const,
    "aria-hidden": true,
};

export function NotesArt() {
    return (
        <svg {...svgProps} preserveAspectRatio="xMidYMid meet">
            <circle cx="250" cy="132" r="112" fill="#e0e7ff" />
            <circle cx="120" cy="204" r="38" fill="#dbeafe" />

            <g transform="rotate(-9 190 130)">
                <rect x="112" y="38" width="170" height="196" rx="16" fill="#c7d2fe" />
            </g>

            <rect x="160" y="40" width="190" height="200" rx="18" fill="#a5b4fc" />
            <rect
                x="152"
                y="32"
                width="190"
                height="200"
                rx="18"
                fill="#ffffff"
                stroke="#c7d2fe"
                strokeWidth="2"
            />

            <rect x="172" y="54" width="96" height="12" rx="6" fill="#4f46e5" />
            <rect x="172" y="76" width="140" height="8" rx="4" fill="#e2e8f0" />
            <rect x="172" y="92" width="120" height="8" rx="4" fill="#e2e8f0" />

            <rect x="172" y="114" width="58" height="22" rx="11" fill="#e0e7ff" />
            <rect x="238" y="114" width="74" height="22" rx="11" fill="#ede9fe" />

            <circle cx="182" cy="162" r="8" fill="#10b981" />
            <path
                d="M178 162 l3 3 l6 -6"
                stroke="#ffffff"
                strokeWidth="2.2"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <rect x="198" y="158" width="100" height="8" rx="4" fill="#e2e8f0" />
            <circle cx="182" cy="190" r="8" fill="#e0e7ff" stroke="#a5b4fc" strokeWidth="2" />
            <rect x="198" y="186" width="82" height="8" rx="4" fill="#e2e8f0" />

            <g transform="rotate(38 330 190)">
                <rect x="318" y="150" width="20" height="78" rx="4" fill="#fbbf24" />
                <rect x="318" y="150" width="20" height="14" rx="4" fill="#f87171" />
                <path d="M318 228 L328 248 L338 228 Z" fill="#fde68a" />
                <path d="M324 240 L328 248 L332 240 Z" fill="#334155" />
            </g>

            <path d="M92 70 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4 z" fill="#6366f1" />
            <path d="M356 70 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3 z" fill="#38bdf8" />
            <circle cx="70" cy="140" r="5" fill="#a5b4fc" />
        </svg>
    );
}

export function TutorArt() {
    return (
        <svg {...svgProps} preserveAspectRatio="xMidYMax meet">
            <ellipse cx="200" cy="254" rx="130" ry="14" fill="#67e8f9" opacity="0.25" />

            {/* body */}
            <path d="M104 260 C106 214 150 196 200 196 C250 196 294 214 296 260 Z" fill="#e5e9f2" />
            <path
                d="M150 222 Q200 246 250 222"
                stroke="#5ad1e0"
                strokeWidth="3"
                fill="none"
                strokeLinecap="round"
            />
            <rect x="180" y="176" width="40" height="28" rx="12" fill="#c3cad9" />

            {/* head */}
            <circle cx="122" cy="112" r="17" fill="#c3cad9" />
            <circle cx="278" cy="112" r="17" fill="#c3cad9" />
            <rect x="130" y="44" width="140" height="132" rx="60" fill="#f4f6fb" />
            <path
                d="M152 80 Q168 58 200 56"
                stroke="#ffffff"
                strokeWidth="5"
                fill="none"
                strokeLinecap="round"
                opacity="0.8"
            />

            {/* visor and face */}
            <rect x="148" y="70" width="104" height="80" rx="36" fill="#14324f" />
            <ellipse cx="178" cy="106" rx="11" ry="14" fill="#5ff0ff" />
            <ellipse cx="222" cy="106" rx="11" ry="14" fill="#5ff0ff" />
            <path d="M190 128 Q200 140 210 128 Z" fill="#5ff0ff" />

            {/* chat bubbles */}
            <rect x="14" y="62" width="96" height="46" rx="18" fill="#ffffff" opacity="0.92" />
            <path d="M40 108 L30 124 L58 108 Z" fill="#ffffff" opacity="0.92" />
            <circle cx="42" cy="85" r="5" fill="#0ea5e9" />
            <circle cx="62" cy="85" r="5" fill="#38bdf8" />
            <circle cx="82" cy="85" r="5" fill="#7dd3fc" />

            <rect x="296" y="30" width="92" height="42" rx="16" fill="#67e8f9" />
            <path d="M360 72 L372 88 L346 72 Z" fill="#67e8f9" />
            <rect x="312" y="44" width="48" height="7" rx="3.5" fill="#0b1f5c" opacity="0.7" />
            <rect x="312" y="57" width="32" height="7" rx="3.5" fill="#0b1f5c" opacity="0.5" />

            <circle cx="336" cy="156" r="24" fill="#ffffff" opacity="0.18" />
            <text
                x="336"
                y="165"
                textAnchor="middle"
                fontSize="26"
                fontWeight="700"
                fill="#ffffff"
            >
                ?
            </text>

            <path d="M70 160 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3 z" fill="#ffffff" opacity="0.85" />
            <path d="M352 118 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2 z" fill="#ffffff" opacity="0.7" />
        </svg>
    );
}

export function QuizArt() {
    return (
        <svg {...svgProps} preserveAspectRatio="xMidYMid meet">
            <circle cx="250" cy="130" r="108" fill="#fde68a" opacity="0.55" />
            <circle cx="92" cy="206" r="30" fill="#fed7aa" opacity="0.8" />

            {/* quiz card with offset shadow */}
            <rect x="136" y="40" width="214" height="204" rx="18" fill="#f59e0b" opacity="0.4" />
            <rect
                x="126"
                y="30"
                width="214"
                height="204"
                rx="18"
                fill="#ffffff"
                stroke="#fcd34d"
                strokeWidth="2"
            />
            <rect x="146" y="50" width="130" height="11" rx="5.5" fill="#1e293b" />
            <rect x="146" y="68" width="90" height="8" rx="4" fill="#cbd5e1" />

            {/* option A */}
            <rect x="146" y="90" width="174" height="26" rx="13" fill="#ffffff" stroke="#e2e8f0" />
            <circle cx="160" cy="103" r="8" fill="#f1f5f9" stroke="#cbd5e1" />
            <rect x="176" y="99" width="90" height="8" rx="4" fill="#e2e8f0" />

            {/* option B, correct */}
            <rect x="146" y="124" width="174" height="26" rx="13" fill="#dcfce7" stroke="#22c55e" />
            <circle cx="160" cy="137" r="8" fill="#22c55e" />
            <path
                d="M156 137 l3 3 l6 -6"
                stroke="#ffffff"
                strokeWidth="2.2"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <rect x="176" y="133" width="100" height="8" rx="4" fill="#86efac" />

            {/* option C, wrong */}
            <rect x="146" y="158" width="174" height="26" rx="13" fill="#fee2e2" stroke="#f87171" />
            <circle cx="160" cy="171" r="8" fill="#ef4444" />
            <path
                d="M156 167 l8 8 M164 167 l-8 8"
                stroke="#ffffff"
                strokeWidth="2"
                strokeLinecap="round"
            />
            <rect x="176" y="167" width="80" height="8" rx="4" fill="#fca5a5" />

            {/* option D */}
            <rect x="146" y="192" width="174" height="26" rx="13" fill="#ffffff" stroke="#e2e8f0" />
            <circle cx="160" cy="205" r="8" fill="#f1f5f9" stroke="#cbd5e1" />
            <rect x="176" y="201" width="70" height="8" rx="4" fill="#e2e8f0" />

            {/* star badge */}
            <circle cx="330" cy="48" r="26" fill="#f59e0b" stroke="#ffffff" strokeWidth="3" />
            <polygon
                points="330,34 333.5,43.1 343.3,43.7 335.7,49.9 338.2,59.3 330,54 321.8,59.3 324.3,49.9 316.7,43.7 326.5,43.1"
                fill="#ffffff"
            />

            {/* confetti */}
            <circle cx="80" cy="60" r="5" fill="#6366f1" />
            <circle cx="58" cy="124" r="4" fill="#22c55e" />
            <circle cx="372" cy="150" r="5" fill="#f43f5e" />
            <circle cx="368" cy="212" r="4" fill="#38bdf8" />
            <rect x="96" y="150" width="10" height="10" rx="2" fill="#f59e0b" transform="rotate(25 101 155)" />
        </svg>
    );
}

export function InsightsArt() {
    const heights = [30, 46, 24, 66, 40, 18, 10];

    return (
        <svg {...svgProps} preserveAspectRatio="xMidYMid meet">
            <circle cx="330" cy="36" r="60" fill="#ffffff" opacity="0.08" />
            <circle cx="56" cy="232" r="70" fill="#ffffff" opacity="0.08" />

            {/* weekly activity card */}
            <rect x="30" y="30" width="210" height="138" rx="20" fill="#ffffff" opacity="0.95" />
            <rect x="48" y="46" width="84" height="9" rx="4.5" fill="#312e81" opacity="0.85" />
            <rect x="48" y="62" width="58" height="7" rx="3.5" fill="#a5b4fc" />
            {heights.map((h, i) => (
                <rect
                    key={i}
                    x={52 + i * 26}
                    y={150 - h}
                    width="16"
                    height={h}
                    rx="8"
                    fill={i === 3 ? "#8b5cf6" : "#d8ccff"}
                />
            ))}

            {/* tabs */}
            <rect x="30" y="184" width="72" height="28" rx="14" fill="#ffffff" />
            <text x="66" y="202" textAnchor="middle" fontSize="12" fontWeight="600" fill="#6d28d9">
                Topics
            </text>
            <rect x="110" y="184" width="72" height="28" rx="14" fill="#ffffff" opacity="0.28" />
            <text x="146" y="202" textAnchor="middle" fontSize="12" fontWeight="600" fill="#ffffff">
                Trends
            </text>
            <rect x="190" y="184" width="62" height="28" rx="14" fill="#ffffff" opacity="0.28" />
            <text x="221" y="202" textAnchor="middle" fontSize="12" fontWeight="600" fill="#ffffff">
                Streak
            </text>

            {/* streak card */}
            <rect
                x="258"
                y="74"
                width="116"
                height="74"
                rx="18"
                fill="#4c1d95"
                opacity="0.9"
                stroke="#ffffff"
                strokeOpacity="0.35"
            />
            <polygon points="300,88 284,116 295,116 288,138 306,108 295,108" fill="#fde68a" />
            <rect x="316" y="96" width="44" height="8" rx="4" fill="#ffffff" opacity="0.85" />
            <rect x="316" y="112" width="30" height="7" rx="3.5" fill="#ffffff" opacity="0.5" />
            <rect x="316" y="126" width="38" height="7" rx="3.5" fill="#ffffff" opacity="0.35" />

            {/* progress ring card */}
            <rect x="258" y="158" width="116" height="74" rx="18" fill="#ffffff" opacity="0.95" />
            <circle cx="296" cy="195" r="20" fill="none" stroke="#ede9fe" strokeWidth="8" />
            <circle
                cx="296"
                cy="195"
                r="20"
                fill="none"
                stroke="#8b5cf6"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray="88 126"
                transform="rotate(-90 296 195)"
            />
            <rect x="328" y="185" width="36" height="8" rx="4" fill="#312e81" opacity="0.8" />
            <rect x="328" y="201" width="26" height="7" rx="3.5" fill="#c4b5fd" />
        </svg>
    );
}