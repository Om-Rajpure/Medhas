import { codeToTokens, type ThemedToken } from "shiki";
import { CopyCodeButton } from "@/components/mdx/CopyCodeButton";

const LANGUAGE_ALIASES: Record<string, string> = {
  py: "python",
  js: "javascript",
  ts: "typescript",
  tsx: "tsx",
  jsx: "jsx",
  sh: "bash",
  shell: "bash",
  plsql: "sql",
  dax: "text",
};

function normalizeLang(rawLang?: string): string {
  if (!rawLang) return "text";
  const cleaned = rawLang.replace(/^language-/, "").trim().toLowerCase();
  return LANGUAGE_ALIASES[cleaned] ?? (cleaned || "text");
}

export async function CodeBlock({
  code,
  language,
  title,
}: {
  code: string;
  language?: string;
  title?: string;
}) {
  const cleanCode = code.replace(/\n$/, "");
  const lang = normalizeLang(language);

  let lines: ThemedToken[][] | null = null;
  try {
    const result = await codeToTokens(cleanCode, {
      lang: lang as Parameters<typeof codeToTokens>[1]["lang"],
      theme: "github-dark",
    });
    lines = result.tokens;
  } catch {
    lines = null;
  }

  return (
    <div className="my-5 min-w-0 max-w-full overflow-hidden rounded-2xl border border-[#2D2A27] bg-[#1E1D1B] shadow-xs">
      <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-[#272522] px-3.5 py-2.5 sm:gap-3 sm:px-4">
        <div className="flex min-w-0 items-center gap-2">
          <span className="shrink-0 rounded-md bg-brand-orange/20 px-2 py-0.5 font-mono text-[11px] font-semibold text-brand-orange-soft uppercase">
            {language?.replace(/^language-/, "") || "code"}
          </span>
          {title && (
            <span className="truncate font-mono text-xs text-white/75">{title}</span>
          )}
        </div>
        <div className="shrink-0">
          <CopyCodeButton code={cleanCode} />
        </div>
      </div>

      <div className="min-w-0 max-w-full overflow-x-auto p-3.5 sm:p-4">
        <pre className="m-0 font-mono text-[13px] leading-relaxed text-[#F5F2ED] sm:text-sm">
          <code>
            {lines
              ? lines.map((lineTokens, lineIdx) => (
                  <span key={lineIdx} className="block">
                    {lineTokens.length === 0 ? (
                      "\n"
                    ) : (
                      lineTokens.map((token, tokenIdx) => (
                        <span
                          key={tokenIdx}
                          style={token.color ? { color: token.color } : undefined}
                        >
                          {token.content}
                        </span>
                      ))
                    )}
                  </span>
                ))
              : cleanCode}
          </code>
        </pre>
      </div>
    </div>
  );
}
