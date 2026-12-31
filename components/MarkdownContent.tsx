import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { resolveNoteImageSrc } from '@/lib/images';

export function MarkdownContent({ content }: { content?: string }) {
    if (!content?.trim()) {
        return <p className="text-sm italic text-slate-500">No content yet.</p>;
    }

    return (
        <div className="text-base">
            <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                    h1: ({ children }) => (
                        <h1 className="mb-4 mt-8 text-3xl font-bold text-slate-900 first:mt-0">
                            {children}
                        </h1>
                    ),
                    h2: ({ children }) => (
                        <h2 className="mb-3 mt-8 text-2xl font-bold text-slate-900 first:mt-0">
                            {children}
                        </h2>
                    ),
                    h3: ({ children }) => (
                        <h3 className="mb-2 mt-6 text-xl font-semibold text-slate-900">
                            {children}
                        </h3>
                    ),
                    h4: ({ children }) => (
                        <h4 className="mb-2 mt-5 text-lg font-semibold text-slate-900">
                            {children}
                        </h4>
                    ),
                    p: ({ children }) => (
                        <p className="my-4 leading-7 text-slate-700">{children}</p>
                    ),
                    a: ({ href, children }) => {
                        const isExternal = href?.startsWith('http');
                        return (
                            <a
                                href={href}
                                target={isExternal ? '_blank' : undefined}
                                rel={isExternal ? 'noopener noreferrer' : undefined}
                                className="font-medium text-teal-700 underline underline-offset-4 hover:text-teal-900"
                            >
                                {children}
                            </a>
                        );
                    },
                    ul: ({ children }) => (
                        <ul className="my-4 list-disc space-y-2 pl-6 text-slate-700">
                            {children}
                        </ul>
                    ),
                    ol: ({ children }) => (
                        <ol className="my-4 list-decimal space-y-2 pl-6 text-slate-700">
                            {children}
                        </ol>
                    ),
                    li: ({ children }) => (
                        <li className="leading-7 [&>p]:my-0">{children}</li>
                    ),
                    blockquote: ({ children }) => (
                        <blockquote className="my-5 border-l-4 border-teal-300 bg-teal-50 px-4 py-2 italic text-slate-700 [&>p]:my-2">
                            {children}
                        </blockquote>
                    ),
                    code: ({ className, children }) => {
                        const isBlock = className?.includes('language-');
                        return (
                            <code
                                className={
                                    isBlock
                                        ? `font-mono text-sm ${className}`
                                        : 'rounded bg-slate-100 px-1.5 py-0.5 font-mono text-sm font-medium text-teal-900'
                                }
                            >
                                {children}
                            </code>
                        );
                    },
                    pre: ({ children }) => (
                        <pre className="my-5 overflow-x-auto rounded-xl bg-slate-900 p-4 text-sm leading-6 text-slate-100">
                            {children}
                        </pre>
                    ),
                    table: ({ children }) => (
                        <div className="my-5 overflow-x-auto rounded-lg border border-slate-200">
                            <table className="w-full border-collapse text-sm">{children}</table>
                        </div>
                    ),
                    thead: ({ children }) => <thead className="bg-slate-50">{children}</thead>,
                    th: ({ children }) => (
                        <th className="border-b border-slate-200 px-3 py-2 text-left font-semibold text-slate-900">
                            {children}
                        </th>
                    ),
                    td: ({ children }) => (
                        <td className="border-b border-slate-200 px-3 py-2 text-slate-700">
                            {children}
                        </td>
                    ),
                    img: ({ src, alt }) => {
                        const resolvedSrc = typeof src === 'string' ? resolveNoteImageSrc(src) : null;
                        if (!resolvedSrc) return null;
                        return (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                                src={resolvedSrc}
                                alt={alt ?? ''}
                                loading="lazy"
                                className="my-5 w-full rounded-xl border border-slate-200 object-cover"
                            />
                        );
                    },
                    hr: () => <hr className="my-8 border-slate-200" />,
                    strong: ({ children }) => (
                        <strong className="font-semibold text-slate-900">{children}</strong>
                    ),
                    input: ({ type, checked }) =>
                        type === 'checkbox' ? (
                            <input
                                type="checkbox"
                                checked={checked}
                                disabled
                                readOnly
                                className="mr-2 accent-teal-600"
                            />
                        ) : null,
                }}
            >
                {content}
            </ReactMarkdown>
        </div>
    );
}