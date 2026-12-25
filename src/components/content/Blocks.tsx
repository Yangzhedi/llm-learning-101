import type { ReactNode } from 'react'
import { cv } from '../../lib/color'

/* ─────────────────────────────────────────────
 * 通用排版积木：提示框、图、数据推演表、流程图
 * ───────────────────────────────────────────── */

type CalloutKind = 'problem' | 'idea' | 'note' | 'warn'

const CALLOUT: Record<CalloutKind, { icon: string; label: string; color: string }> = {
  problem: { icon: '🧱', label: '卡在哪', color: 'var(--rose)' },
  idea: { icon: '💡', label: '解决思路', color: 'var(--green)' },
  note: { icon: '📌', label: '划重点', color: 'var(--brand)' },
  warn: { icon: '⚠️', label: '注意', color: 'var(--amber)' },
}

/** 提示框 */
export function Callout({ kind, title, children }: { kind: CalloutKind; title?: ReactNode; children: ReactNode }) {
  const c = CALLOUT[kind]
  return (
    <div style={cv(c.color)} className="c-tint my-7 rounded-xl border px-5 py-4">
      <div className="c-text mb-1 flex items-center gap-2 text-[0.9rem] font-bold">
        <span aria-hidden>{c.icon}</span>
        <span>{title ?? c.label}</span>
      </div>
      <div className="space-y-2.5 text-[0.98rem] leading-[1.85] text-ink-2 [&_strong]:text-ink">{children}</div>
    </div>
  )
}

/** 图：边框 + 编号图注 */
export function Figure({ caption, no, children, wide }: { caption: ReactNode; no?: string; children: ReactNode; wide?: boolean }) {
  return (
    <figure className={`my-9 ${wide ? 'xl:-mx-8' : ''}`}>
      <div className="overflow-x-auto rounded-2xl border border-line bg-card p-5 shadow-[var(--shadow)] sm:p-7">{children}</div>
      <figcaption className="mt-3 text-center text-[0.84rem] leading-relaxed text-ink-3">
        {no && <span className="mr-2 font-semibold text-ink-2">图 {no}</span>}
        {caption}
      </figcaption>
    </figure>
  )
}

export interface Column {
  key: string
  label: ReactNode
  align?: 'left' | 'center' | 'right'
  /** 强调列（这一步“变化出来”的数据） */
  highlight?: boolean
  mono?: boolean
  /** 不换行（短标签列） */
  nowrap?: boolean
}

/** 数据推演表：手算级别的步骤表格 */
export function DataTable({
  columns,
  rows,
  caption,
  no,
  highlightRows = [],
  dimRows = [],
}: {
  columns: Column[]
  rows: Record<string, ReactNode>[]
  caption?: ReactNode
  no?: string
  highlightRows?: number[]
  dimRows?: number[]
}) {
  const al = (a?: Column['align']) => (a === 'right' ? 'text-right' : a === 'center' ? 'text-center' : 'text-left')
  return (
    <figure className="my-8">
      <div className="overflow-x-auto rounded-xl border border-line bg-card">
        <table className="w-full border-collapse text-[0.92rem] leading-relaxed [font-variant-numeric:tabular-nums]">
          <thead>
            <tr className="bg-paper-2">
              {columns.map((c) => (
                <th
                  key={c.key}
                  className={`whitespace-nowrap border-b border-line px-4 py-2.5 text-[0.84rem] font-semibold ${al(c.align)} ${c.highlight ? 'text-brand' : 'text-ink'}`}
                >
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr
                key={i}
                className={`border-b border-line last:border-0 ${highlightRows.includes(i) ? 'bg-brand-soft/70' : dimRows.includes(i) ? 'opacity-50' : ''}`}
              >
                {columns.map((c) => (
                  <td
                    key={c.key}
                    className={`px-4 py-2.5 align-top text-ink-2 ${al(c.align)} ${c.mono ? 'whitespace-pre-wrap font-mono text-[0.86rem]' : ''} ${
                      c.highlight ? 'bg-brand-soft/40 font-semibold text-brand' : ''
                    } ${c.nowrap ? 'whitespace-nowrap' : ''}`}
                  >
                    {r[c.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {caption && (
        <figcaption className="mt-3 text-center text-[0.84rem] text-ink-3">
          {no && <span className="mr-2 font-semibold text-ink-2">表 {no}</span>}
          {caption}
        </figcaption>
      )}
    </figure>
  )
}

export interface FlowStep {
  label: ReactNode
  sub?: ReactNode
  /** 任意 CSS 颜色；不填为中性色 */
  color?: string
  dashed?: boolean
}

/** 横向流程图（窄屏自动竖排） */
export function StepFlow({ steps, arrow = '→' }: { steps: FlowStep[]; arrow?: string }) {
  return (
    <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:justify-center">
      {steps.map((s, i) => (
        <div key={i} className="flex flex-col items-center gap-2 sm:flex-row">
          <div
            style={cv(s.color ?? 'var(--ink-3)')}
            className={`min-w-[6.5rem] rounded-lg border-2 px-3 py-2 text-center ${s.color ? 'c-tint' : 'border-line bg-paper'} ${s.dashed ? 'border-dashed opacity-70' : ''}`}
          >
            <div className="text-[0.94rem] font-semibold leading-snug text-ink">{s.label}</div>
            {s.sub && <div className="mt-0.5 text-xs leading-snug text-ink-3">{s.sub}</div>}
          </div>
          {i < steps.length - 1 && (
            <span className="text-lg text-ink-3 sm:mx-0.5" aria-hidden>
              <span className="hidden sm:inline">{arrow}</span>
              <span className="sm:hidden">↓</span>
            </span>
          )}
        </div>
      ))}
    </div>
  )
}
