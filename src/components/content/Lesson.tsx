import type { ReactNode } from 'react'
import { BOARDS } from '../../data/boards'
import { cv } from '../../lib/color'
import { href } from '../../lib/router'

/* ─────────────────────────────────────────────
 * 「六板块」课程积木
 *   一 先看卡点   <Board n={1}>
 *   二 讲透本质   <Board n={2}> + <OneLiner> + <Analogy>
 *   三 图文推演   <Board n={3}> + Figure / DataTable
 *   四 Python     <Board n={4}> + CodeBlock
 *   五 黑话对照   <Board n={5}> + <JargonTable>
 *   六 费曼自测   <Board n={6}> + <Feynman>
 * 另有 <MathBoost> 数学补给小框，可放在任意板块。
 * ───────────────────────────────────────────── */

/** 一个板块：固定的板块名 + 本节专属的小标题 */
export function Board({ n, title, children }: { n: 1 | 2 | 3 | 4 | 5 | 6; title: ReactNode; children: ReactNode }) {
  const b = BOARDS[n - 1]
  return (
    <section id={b.id} data-board={b.id} style={cv(b.color)} className="pt-14 first:pt-2">
      <header className="mb-6">
        <div className="flex items-center gap-2.5">
          <span className="c-solid flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-serif text-[1.05rem] font-bold">{b.numeral}</span>
          <span className="c-text text-[0.86rem] font-semibold tracking-wide">{b.label}</span>
        </div>
        <h2 className="mt-3 font-serif text-[1.6rem] font-bold leading-[1.45] text-ink">{title}</h2>
      </header>
      {children}
    </section>
  )
}

/** 一句话讲透本质 */
export function OneLiner({ children }: { children: ReactNode }) {
  return (
    <div className="my-7 rounded-2xl border border-line bg-card px-6 py-5 shadow-[var(--shadow)]">
      <div className="mb-2 text-xs font-bold tracking-[0.2em] text-amber">一句话讲透</div>
      <div className="font-serif text-[1.14rem] leading-[1.95] text-ink [&_strong]:bg-[linear-gradient(transparent_60%,var(--mark)_60%)]">{children}</div>
    </div>
  )
}

/** 生活类比三段式：生活例子 → ⚠️ 类比边界 → 🖥 落回电脑里的数字 */
export function Analogy({ title, scene, limit, ground }: { title: ReactNode; scene: ReactNode; limit: ReactNode; ground: ReactNode }) {
  return (
    <div className="my-8 overflow-hidden rounded-2xl border border-line bg-card">
      <div className="px-6 py-5">
        <div className="mb-1.5 flex items-center gap-2 text-[0.92rem] font-bold text-ink">
          <span aria-hidden>🧸</span> 生活例子：{title}
        </div>
        <div className="space-y-2.5 text-[0.98rem] leading-[1.9] text-ink-2">{scene}</div>
      </div>
      <div style={cv('var(--amber)')} className="c-tint border-t px-6 py-4">
        <div className="c-text mb-1 text-[0.88rem] font-bold">⚠️ 类比边界：真实 LLM 和这个例子的不同之处</div>
        <div className="space-y-2 text-[0.95rem] leading-[1.85] text-ink-2">{limit}</div>
      </div>
      <div style={cv('var(--brand)')} className="c-tint border-t px-6 py-4">
        <div className="c-text mb-1 text-[0.88rem] font-bold">🖥 落回电脑里：数字到底怎么算</div>
        <div className="space-y-2 text-[0.95rem] leading-[1.85] text-ink-2">{ground}</div>
      </div>
    </div>
  )
}

export interface JargonRow {
  term: ReactNode
  /** 公式 / 英文写法，只认脸熟 */
  formula?: ReactNode
  plain: ReactNode
  step: ReactNode
}

/** 外界黑话对照表：术语 | 大白话 | 对应上面哪一步 */
export function JargonTable({ rows }: { rows: JargonRow[] }) {
  return (
    <div className="my-6">
      <div className="overflow-x-auto rounded-xl border border-line bg-card">
        <table className="w-full border-collapse text-[0.92rem] leading-relaxed">
          <thead>
            <tr className="bg-paper-2 text-left text-[0.84rem]">
              <th className="border-b border-line px-4 py-2.5 font-semibold text-ink">论文 / 文章里的常见术语</th>
              <th className="border-b border-line px-4 py-2.5 font-semibold text-ink">大白话翻译</th>
              <th className="whitespace-nowrap border-b border-line px-4 py-2.5 font-semibold text-ink">对应上面哪一步</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-b border-line align-top last:border-0">
                <td className="px-4 py-2.5">
                  <div className="font-semibold text-ink">{r.term}</div>
                  {r.formula && <div className="mt-0.5 font-mono text-[0.8rem] text-violet">{r.formula}</div>}
                </td>
                <td className="px-4 py-2.5 text-ink-2">{r.plain}</td>
                <td className="px-4 py-2.5 text-[0.86rem] text-ink-3">{r.step}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-center text-[0.84rem] text-ink-3">
        🔣 表里的公式和英文<strong className="!bg-none font-semibold text-ink-2">不用背</strong>，只要以后看到时认得出“哦，它干的就是上面那件事”就行。
      </p>
    </div>
  )
}

export interface FeynmanItem {
  q: ReactNode
  answer: ReactNode
  pitfalls: { wrong: ReactNode; right: ReactNode }[]
}

/** 费曼自测：问题 + 默认折叠的通俗参考回答 + 易混误区 */
export function Feynman({ items }: { items: FeynmanItem[] }) {
  return (
    <div className="space-y-4">
      <p className="text-[0.95rem] text-ink-2">
        先合上书，试着<strong>出声</strong>把答案讲给一个不懂技术的朋友听。讲不顺的地方，就是还没真懂的地方。讲完再展开参考回答对一对。
      </p>
      {items.map((it, i) => (
        <div key={i} className="rounded-2xl border border-line bg-card">
          <div className="flex gap-3 px-5 pt-4">
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink font-mono text-xs font-bold text-paper">Q{i + 1}</span>
            <div className="text-[1rem] font-semibold leading-[1.75] text-ink">{it.q}</div>
          </div>
          <details className="group px-5 pb-4 pt-2">
            <summary className="ml-9 inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-0.5 text-[0.84rem] text-ink-2 hover:border-slate hover:text-ink">
              <span className="fold-arrow inline-block text-[0.6rem] transition-transform">▶</span>
              <span className="group-open:hidden">想好了，展开通俗参考回答</span>
              <span className="hidden group-open:inline">收起</span>
            </summary>
            <div className="ml-9 mt-3 space-y-3">
              <div className="rounded-xl bg-paper-2 px-4 py-3 text-[0.96rem] leading-[1.85] text-ink-2">
                <div className="mb-1 text-xs font-bold text-green">💬 通俗参考回答</div>
                {it.answer}
              </div>
              {it.pitfalls.map((p, j) => (
                <div key={j} className="rounded-xl border border-dashed border-line px-4 py-3 text-[0.93rem] leading-[1.8]">
                  <div className="mb-1 text-xs font-bold text-rose">🚧 初学者最常搞混</div>
                  <div className="text-ink-2">
                    <span className="mr-1 font-semibold text-rose">❌</span>
                    {p.wrong}
                  </div>
                  <div className="mt-1 text-ink-2">
                    <span className="mr-1 font-semibold text-green">✅</span>
                    {p.right}
                  </div>
                </div>
              ))}
            </div>
          </details>
        </div>
      ))}
    </div>
  )
}

/** 数学补给小框：就地补一个数学点，并链接到「数学小抄」对应卡片 */
export function MathBoost({ topic, title, children }: { topic: string; title: ReactNode; children: ReactNode }) {
  return (
    <aside style={cv('var(--violet)')} className="c-tint my-7 rounded-xl border border-dashed px-5 py-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="c-text text-[0.9rem] font-bold">🧮 数学补给：{title}</div>
        <a href={href.math(topic)} className="c-text text-xs hover:underline">
          数学小抄完整版 →
        </a>
      </div>
      <div className="mt-1.5 space-y-2 text-[0.95rem] leading-[1.85] text-ink-2">{children}</div>
    </aside>
  )
}
