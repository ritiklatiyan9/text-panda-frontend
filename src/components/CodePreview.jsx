import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

// --- Tiny zero-dependency syntax highlighter --------------------------------
// Good enough for the bash / json / js snippets we show. Scans each line for
// the earliest grammar match and emits coloured spans.
const GRAMMARS = {
  bash: [
    ["comment", /#[^\n]*/],
    ["string", /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/],
    ["url", /https?:\/\/[^\s"']+/],
    ["command", /\b(?:curl|npm|npx|node|cd|export|git)\b/],
    ["flag", /(?<=\s)-{1,2}[A-Za-z][\w-]*/],
    ["continuation", /\\$/],
  ],
  json: [
    ["property", /"(?:[^"\\]|\\.)*"(?=\s*:)/],
    ["string", /"(?:[^"\\]|\\.)*"/],
    ["boolean", /\b(?:true|false|null)\b/],
    ["number", /-?\b\d+(?:\.\d+)?\b/],
    ["punctuation", /[{}\[\],:]/],
  ],
  js: [
    ["comment", /\/\/[^\n]*/],
    ["string", /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`/],
    ["keyword", /\b(?:const|let|var|async|await|function|return|import|from|export|new|if|else)\b/],
    ["boolean", /\b(?:true|false|null|undefined)\b/],
    ["number", /-?\b\d+(?:\.\d+)?\b/],
    ["punctuation", /[{}\[\]();,.]/],
  ],
};

const COLORS = {
  plain: "text-slate-200",
  comment: "text-slate-500 italic",
  string: "text-emerald-300",
  url: "text-sky-300",
  command: "text-violet-300 font-medium",
  keyword: "text-violet-300 font-medium",
  flag: "text-amber-300",
  property: "text-sky-300",
  number: "text-amber-300",
  boolean: "text-pink-300",
  punctuation: "text-slate-400",
  continuation: "text-slate-500",
};

function scanLine(line, grammar) {
  const out = [];
  let i = 0;
  while (i < line.length) {
    let best = null;
    for (const [type, re] of grammar) {
      const r = new RegExp(re.source, "g");
      r.lastIndex = i;
      const m = r.exec(line);
      if (m && (best === null || m.index < best.index)) best = { type, index: m.index, text: m[0] };
    }
    if (!best) {
      out.push({ type: "plain", text: line.slice(i) });
      break;
    }
    if (best.index > i) out.push({ type: "plain", text: line.slice(i, best.index) });
    out.push({ type: best.type, text: best.text });
    i = best.index + best.text.length;
  }
  return out;
}

function Highlighted({ code, language }) {
  const grammar = GRAMMARS[language] || [];
  const lines = code.replace(/\n$/, "").split("\n");
  return (
    <div className="grid grid-cols-[auto_1fr] gap-x-4 font-mono text-[12.5px] leading-[1.65]">
      {lines.map((line, n) => (
        <div key={n} className="contents">
          <span className="select-none text-right text-slate-600 tabular-nums">{n + 1}</span>
          <code className="whitespace-pre">
            {line.length === 0 ? " " : scanLine(line, grammar).map((t, i) => (
              <span key={i} className={COLORS[t.type]}>{t.text}</span>
            ))}
          </code>
        </div>
      ))}
    </div>
  );
}

/**
 * CodePreview
 * @param {{label,filename,language,code}[]} tabs  one or more code samples
 * @param {string} [title]  optional title shown when there's a single tab
 */
export function CodePreview({ tabs, className }) {
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);
  const tab = tabs[active];

  function copy() {
    navigator.clipboard?.writeText(tab.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className={cn("group relative", className)}>
      <div className="pointer-events-none absolute -inset-px -z-10 rounded-2xl bg-gradient-to-br from-primary/40 via-violet-500/20 to-chart-2/30 opacity-60 blur-md transition-opacity group-hover:opacity-100" />
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[oklch(0.165_0.02_264)] shadow-2xl">
        {/* Window chrome + tabs */}
        <div className="flex items-center gap-3 border-b border-white/10 bg-white/[0.02] pl-4 pr-2">
          <div className="flex items-center gap-1.5 py-3">
            <span className="size-3 rounded-full bg-[#ff5f57]" />
            <span className="size-3 rounded-full bg-[#febc2e]" />
            <span className="size-3 rounded-full bg-[#28c840]" />
          </div>
          <div className="flex flex-1 items-center gap-1 overflow-x-auto">
            {tabs.map((t, i) => (
              <button
                key={t.label}
                onClick={() => setActive(i)}
                className={cn(
                  "shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                  i === active ? "bg-white/10 text-slate-100" : "text-slate-400 hover:text-slate-200",
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
          <button
            onClick={copy}
            className="mr-1 flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs text-slate-400 transition-colors hover:bg-white/10 hover:text-slate-100"
          >
            {copied ? <Check className="size-3.5 text-emerald-400" /> : <Copy className="size-3.5" />}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
        {tab.filename && (
          <div className="border-b border-white/5 px-4 py-1.5 font-mono text-[11px] text-slate-500">{tab.filename}</div>
        )}
        {/* Code */}
        <div className="overflow-x-auto p-4">
          <Highlighted code={tab.code} language={tab.language} />
        </div>
      </div>
    </div>
  );
}
