import type { ReactNode } from 'react'
import { TokenChip } from '../Pipeline'

/* ─────────────────────────────────────────────
 * 数据可视化积木（静态）
 *   <VectorStrip>  一排数字画成一排色块（Jay Alammar 风格），颜色深浅 = 数值大小
 *   <VectorTable>  多个词的特征表上下对齐，便于逐格比较
 * 全书的“特征表”统一用它画，保证第 6～9 节的数字和样式一致。
 * ───────────────────────────────────────────── */

/** 主线例句的 Token 颜色：在任何图里同一个词都用同一种颜色 */
export const TOKEN_TONE: Record<string, 1 | 2 | 3 | 4> = { 今天: 1, 天气: 2, 很: 3, 好: 4 }

/** 特征表的格子含义（第 6～9 节共用）。前 4 格第 6 节登场，后 2 格第 8 节登场 */
export const FEATURE_DIMS = ['天气感', '时间感', '食物感', '程度感', '正面感', '冷热感']

function cellStyle(v: number, max: number) {
  const ratio = Math.min(1, Math.abs(v) / max)
  const color = v < 0 ? 'var(--rose)' : 'var(--brand)'
  return {
    background: `color-mix(in srgb, ${color} ${Math.round(ratio * 62)}%, var(--card))`,
    color: ratio > 0.55 ? 'var(--card)' : 'var(--ink)',
  }
}

/** 一排数字 → 一排色块 */
export function VectorStrip({ values, max = 1, highlight = [] }: { values: number[]; max?: number; highlight?: number[] }) {
  return (
    <span className="inline-flex overflow-hidden rounded-md border border-line align-middle">
      {values.map((v, i) => (
        <span
          key={i}
          style={cellStyle(v, max)}
          className={`flex h-7 w-12 items-center justify-center border-r border-line/60 font-mono text-[0.76rem] last:border-r-0 ${
            highlight.includes(i) ? 'outline-2 -outline-offset-2 outline-amber' : ''
          }`}
        >
          {Number.isInteger(v) ? v.toFixed(1) : v}
        </span>
      ))}
    </span>
  )
}

export interface VectorRow {
  label?: ReactNode
  /** 主线词会自动上色 */
  word?: string
  values: number[]
  note?: ReactNode
  highlight?: number[]
}

/** 多行特征表对齐展示，顶部是每一格的含义 */
export function VectorTable({ rows, dims = FEATURE_DIMS, max = 1 }: { rows: VectorRow[]; dims?: string[]; max?: number }) {
  const n = rows[0]?.values.length ?? 0
  return (
    <div className="overflow-x-auto">
      <table className="mx-auto border-separate border-spacing-y-1.5 text-[0.88rem]">
        <thead>
          <tr>
            <th />
            <th className="px-2">
              <span className="inline-flex">
                {dims.slice(0, n).map((d) => (
                  <span key={d} className="w-12 text-center text-[0.68rem] font-normal leading-tight text-ink-3">
                    {d}
                  </span>
                ))}
              </span>
            </th>
            <th />
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              <td className="whitespace-nowrap pr-2 text-right align-middle">
                {r.word && r.label ? <span className="mr-1.5 text-[0.78rem] text-ink-3">{r.label}</span> : null}
                {r.word ? <TokenChip text={r.word} tone={TOKEN_TONE[r.word]} size="sm" /> : r.label}
              </td>
              <td className="px-2 align-middle">
                <VectorStrip values={r.values} max={max} highlight={r.highlight} />
              </td>
              <td className="whitespace-nowrap pl-2 align-middle text-[0.8rem] text-ink-3">{r.note}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
