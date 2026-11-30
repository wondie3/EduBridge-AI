import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

const components: Components = {
    p: ({ children }) => <p className="mb-3 last:mb-0">{children}</p>,
    ul: ({ children }) => <ul className="mb-3 list-disc space-y-1 pl-5 last:mb-0">{children}</ul>,
    ol: ({ children }) => (
        <ol className="mb-3 list-decimal space-y-1 pl-5 last:mb-0">{children}</ol>
    ),
    strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
    h1: ({ children }) => <p className="mb-2 mt-4 text-base font-bold first:mt-0">{children}</p>,
    h2: ({ children }) => <p className="mb-2 mt-4 text-base font-bold first:mt-0">{children}</p>,
    h3: ({ children }) => <p className="mb-2 mt-3 font-semibold first:mt-0">{children}</p>,
    a: ({ href, children }) => (
        <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-indigo-700 underline"
        >
            {children}
        </a>
    ),
    blockquote: ({ children }) => (
        <blockquote className="mb-3 border-l-4 border-slate-300 pl-3 text-slate-600">
            {children}
        </blockquote>
    ),
    code: ({ children }) => (
        <code className="rounded bg-slate-200 px-1 py-0.5 font-mono text-[0.85em]">{children}</code>
    ),
    pre: ({ children }) => (
        <pre className="mb-3 overflow-x-auto rounded-xl bg-slate-100 p-3 text-xs leading-relaxed [&_code]:bg-transparent [&_code]:p-0">
            {children}
        </pre>
    ),
    hr: () => <hr className="my-4 border-slate-200" />,
    table: ({ children }) => (
        <div className="mb-3 overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">{children}</table>
        </div>
    ),
    th: ({ children }) => (
        <th className="border-b border-slate-300 bg-slate-100 px-3 py-2 font-semibold">{children}</th>
    ),
    td: ({ children }) => <td className="border-b border-slate-200 px-3 py-2">{children}</td>,
};

export default function ChatMarkdown({ children }: { children: string }) {
    return (
        <div className="text-sm leading-relaxed text-slate-800">
            <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
                {children}
            </ReactMarkdown>
        </div>
    );
}