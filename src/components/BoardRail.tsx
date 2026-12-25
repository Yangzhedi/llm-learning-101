import { useEffect, useState } from 'react'
import { BOARDS } from '../data/boards'
import { cv } from '../lib/color'

/** 滚动监听：返回当前读到的板块 id（b1~b6） */
export function useCurrentBoard(deps: unknown[]) {
  const [current, setCurrent] = useState('b1')
  useEffect(() => {
    let raf = 0
    const compute = () => {
      raf = 0
      const els = Array.from(document.querySelectorAll<HTMLElement>('[data-board]'))
      if (els.length === 0) return
      const line = window.innerHeight * 0.35
      let id = els[0].dataset.board!
      for (const el of els) if (el.getBoundingClientRect().top <= line) id = el.dataset.board!
      // 滚到底时点亮最后一块
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) id = els[els.length - 1].dataset.board!
      setCurrent(id)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(compute)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    const t = setTimeout(compute, 300) // 等懒加载的正文渲染完
    compute()
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      clearTimeout(t)
      if (raf) cancelAnimationFrame(raf)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return current
}

function jump(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

/** 右侧「本节进度轨」：六个板块像六层网络，读到哪层亮哪层 */
export function BoardRail({ current }: { current: string }) {
  const idx = BOARDS.findIndex((b) => b.id === current)
  return (
    <nav aria-label="本节进度" className="text-[0.84rem]">
      <div className="mb-3 text-xs font-semibold tracking-wider text-ink-3">本节路线</div>
      <ol className="relative">
        <span className="absolute bottom-3 left-[0.8rem] top-3 w-px bg-line" aria-hidden />
        {BOARDS.map((b, i) => {
          const on = b.id === current
          const passed = i < idx
          return (
            <li key={b.id} className="relative">
              <button
                type="button"
                onClick={() => jump(b.id)}
                style={cv(b.color)}
                className={`flex w-full items-center gap-2.5 rounded-lg py-1.5 pl-0 pr-2 text-left transition-colors ${on ? 'text-ink' : 'text-ink-3 hover:text-ink-2'}`}
              >
                <span
                  className={`relative z-10 flex h-[1.6rem] w-[1.6rem] shrink-0 items-center justify-center rounded-md border font-serif text-[0.8rem] font-bold ${
                    on ? 'c-solid' : passed ? 'c-tint c-text' : 'border-line bg-paper text-ink-3'
                  }`}
                >
                  {b.numeral}
                </span>
                <span className={on ? 'font-semibold' : ''}>{b.short}</span>
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

/** 移动端 / 中等屏幕：横向路线条 */
export function BoardPills() {
  return (
    <div className="flex flex-wrap gap-1.5">
      {BOARDS.map((b) => (
        <button
          key={b.id}
          type="button"
          onClick={() => jump(b.id)}
          style={cv(b.color)}
          className="c-tint flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[0.8rem] text-ink-2 hover:text-ink"
        >
          <span className="c-text font-serif font-bold">{b.numeral}</span>
          {b.short}
        </button>
      ))}
    </div>
  )
}
