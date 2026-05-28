import type { MDXComponents } from "mdx/types";

export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    h1: ({ children }) => (
      <h1 className="text-2xl font-bold text-white mb-4 mt-8">{children}</h1>
    ),
    h2: ({ children }) => (
      <h2 className="text-xl font-semibold text-white/90 mb-3 mt-6">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="text-lg font-medium text-white/80 mb-2 mt-4">
        {children}
      </h3>
    ),
    p: ({ children }) => (
      <p className="text-white/70 leading-relaxed mb-4">{children}</p>
    ),
    a: ({ href, children }) => (
      <a
        href={href}
        className="text-amber-300 hover:text-amber-200 underline underline-offset-2"
      >
        {children}
      </a>
    ),
    ul: ({ children }) => (
      <ul className="list-disc list-inside text-white/70 mb-4 space-y-1">
        {children}
      </ul>
    ),
    ol: ({ children }) => (
      <ol className="list-decimal list-inside text-white/70 mb-4 space-y-1">
        {children}
      </ol>
    ),
    li: ({ children }) => <li className="ml-2">{children}</li>,
    code: ({ children }) => (
      <code className="bg-white/10 px-1.5 py-0.5 rounded text-sm text-amber-200 font-mono">
        {children}
      </code>
    ),
    pre: ({ children }) => (
      <pre className="bg-black/30 border border-white/10 rounded-xl p-4 mb-4 overflow-x-auto text-sm font-mono text-white/80">
        {children}
      </pre>
    ),
    blockquote: ({ children }) => (
      <blockquote className="border-l-2 border-amber-400/50 pl-4 italic text-white/60 mb-4">
        {children}
      </blockquote>
    ),
    ...components,
  };
}
