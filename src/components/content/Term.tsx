import { useEffect, useRef, useState, type ReactNode } from 'react'
import { GLOSSARY_MAP } from '../../data/glossary'
import { CHAPTER_MAP } from '../../data/curriculum'
import { href } from '../../lib/router'

/**
 * 行内术语 + 悬浮卡片
 * 用法：<Term id="parameter">参数</Term>
 * 鼠标移上去 / 键盘聚焦时弹出白话解释（fixed 定位，不会被表格的横向滚动容器裁掉），点击跳到词典。
 */
export function Term({ id, children }: { id: string; children?: ReactNode }) {
  const g = GLOSSARY_MAP[id]
  const ref = useRef<HTMLAnchorElement>(null)
  const [pos, setPos] = useState<{ left: number; top: number; above: boolean } | null>(null)

  // 滚动时收起卡片，避免 fixed 定位的卡片“飘”在错误位置
  useEffect(() => {
    if (!pos) return
    const off = () => setPos(null)
    window.addEventListener('scroll', off, { passive: true, capture: true })
    return () => window.removeEventListener('scroll', off, { capture: true })
  }, [pos])

  if (!g) {
    if (import.meta.env.DEV) console.warn(`[Term] 词典里没有 id="${id}"`)
    return <>{children}</>
  }

  const show = () => {
    const r = ref.current?.getBoundingClientRect()
    if (!r) return
    const width = 300
    const left = Math.max(12, Math.min(r.left, window.innerWidth - width - 12))
    const above = r.bottom + 190 > window.innerHeight
    setPos({ left, top: above ? r.top - 8 : r.bottom + 8, above })
  }
  const hide = () => setPos(null)
  const ch = g.chapter ? CHAPTER_MAP[g.chapter] : undefined

  return (
    <>
      <a
        ref={ref}
        href={href.glossary(id)}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        className="cursor-help border-b border-dashed border-ink-3/70 text-inherit transition-colors hover:border-brand hover:text-brand"
      >
        {children ?? g.term}
      </a>
      {pos && (
        <span
          role="tooltip"
          style={{ left: pos.left, top: pos.top, width: 300, transform: pos.above ? 'translateY(-100%)' : undefined }}
          className="pointer-events-none fixed z-[60] block rounded-xl border border-line bg-card px-4 py-3 text-left text-[0.86rem] leading-[1.7] shadow-[var(--shadow)]"
        >
          <span className="flex items-baseline gap-2">
            <span className="font-bold text-ink">{g.term}</span>
            {g.en && <span className="font-mono text-[0.72rem] text-ink-3">{g.en}</span>}
          </span>
          <span className="mt-1 block text-ink-2">{g.plain}</span>
          {g.analogy && <span className="mt-1 block text-[0.8rem] text-ink-3">🧸 {g.analogy}</span>}
          <span className="mt-1.5 block text-[0.74rem] text-brand">
            点击查看词典{ch ? ` · 主讲：第 ${ch.num} 节` : ''}
          </span>
        </span>
      )}
    </>
  )
}
