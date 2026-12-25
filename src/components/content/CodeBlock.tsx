import { Fragment, type ReactNode } from 'react'

/* ─────────────────────────────────────────────
 * Python 代码块：自研极简高亮，零依赖，带行号。
 * 只覆盖本书用得到的基础语法（关键字、字符串、数字、注释、内置函数）。
 * 约定：code 与 output 写成相邻的模板字符串，scripts/check-code.py 会自动运行并比对。
 * ───────────────────────────────────────────── */

const KEYWORDS = new Set([
  'def', 'return', 'if', 'elif', 'else', 'for', 'while', 'in', 'not', 'and', 'or',
  'True', 'False', 'None', 'import', 'from', 'as', 'break', 'continue', 'pass', 'is',
])
const BUILTINS = new Set([
  'print', 'len', 'range', 'dict', 'list', 'str', 'int', 'float', 'round', 'abs',
  'max', 'min', 'sum', 'sorted', 'enumerate', 'zip', 'input',
])

const TOKEN_RE =
  /(#[^\n]*)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][\w]*)/g

function highlightLine(line: string): ReactNode[] {
  const out: ReactNode[] = []
  let last = 0
  let prevWord = ''
  let m: RegExpExecArray | null
  TOKEN_RE.lastIndex = 0
  while ((m = TOKEN_RE.exec(line))) {
    if (m.index > last) out.push(line.slice(last, m.index))
    const [text, com, str, num, word] = m
    const k = m.index
    if (com) out.push(<span key={k} className="tok-com">{text}</span>)
    else if (str) out.push(<span key={k} className="tok-str">{text}</span>)
    else if (num) out.push(<span key={k} className="tok-num">{text}</span>)
    else if (word) {
      if (KEYWORDS.has(word)) out.push(<span key={k} className="tok-kw">{text}</span>)
      else if (prevWord === 'def') out.push(<span key={k} className="tok-fn">{text}</span>)
      else if (BUILTINS.has(word)) out.push(<span key={k} className="tok-builtin">{text}</span>)
      else out.push(<Fragment key={k}>{text}</Fragment>)
      prevWord = word
    }
    last = m.index + text.length
  }
  if (last < line.length) out.push(line.slice(last))
  return out
}

export function CodeBlock({
  code,
  output,
  title,
  caption,
}: {
  code: string
  /** 运行后打印出的每一步中间结果（读者不运行也能看懂） */
  output?: string
  title?: string
  caption?: ReactNode
}) {
  const lines = code.replace(/^\n+|\s+$/g, '').split('\n')
  const outLines = output?.replace(/^\n+|\s+$/g, '')
  return (
    <figure className="my-8">
      <div className="overflow-hidden rounded-2xl border border-line bg-code shadow-[var(--shadow)]">
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2 text-xs text-ink-3">
          <span className="flex items-center gap-2 font-semibold text-ink-2">
            <span className="flex gap-1" aria-hidden>
              <span className="h-2.5 w-2.5 rounded-full bg-rose/60" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber/60" />
              <span className="h-2.5 w-2.5 rounded-full bg-green/60" />
            </span>
            {title ?? 'Python'}
          </span>
          <span className="whitespace-nowrap font-mono">{lines.length} 行 · 只用基础语法</span>
        </div>
        <pre className="overflow-x-auto py-3 font-mono text-[0.82rem] leading-[1.8] text-ink">
          <code className="block min-w-max">
            {lines.map((l, i) => (
              <span key={i} className="flex">
                <span className="w-10 shrink-0 select-none pr-3 text-right text-ink-3/60">{i + 1}</span>
                <span className="pr-5">{highlightLine(l)}</span>
              </span>
            ))}
          </code>
        </pre>
        {outLines && (
          <div className="border-t border-dashed border-line bg-card/70 px-5 py-3">
            <div className="mb-1.5 text-xs font-bold text-green">▶ 运行后打印出的每一步中间结果</div>
            <pre className="overflow-x-auto font-mono text-[0.82rem] leading-[1.75] text-ink">{outLines}</pre>
          </div>
        )}
      </div>
      {caption && <figcaption className="mt-3 text-center text-[0.84rem] text-ink-3">{caption}</figcaption>}
    </figure>
  )
}
