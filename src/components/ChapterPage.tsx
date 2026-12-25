import { Suspense, lazy, useEffect, type ComponentType, type LazyExoticComponent } from 'react'
import { CHAPTER_MAP, PARTS, neighbors } from '../data/curriculum'
import { STAGES, STAGE_MAP } from '../data/pipeline'
import { progress, useProgress } from '../lib/progress'
import { clearChapterScroll, href } from '../lib/router'
import { cv } from '../lib/color'
import { BoardPills, BoardRail, useCurrentBoard } from './BoardRail'
import { CIRCLED } from './Pipeline'

/**
 * 章节自动注册：src/chapters/chXX.tsx 默认导出正文组件即可，无需手动登记。
 * 每个章节单独打包，按需加载。
 */
const modules = import.meta.glob<{ default: ComponentType }>('../chapters/ch*.tsx')
const registry: Record<string, LazyExoticComponent<ComponentType>> = {}
for (const [path, loader] of Object.entries(modules)) {
  const id = path.match(/ch(\d+)\.tsx$/)?.[1]
  if (id) registry[id] = lazy(loader)
}

/** 本节在机器里的位置 */
function StationCard({ id }: { id: string }) {
  const meta = CHAPTER_MAP[id]
  const active = meta.pipeline.active
  if (active.length === 0) {
    return (
      <div className="flex items-start gap-3 rounded-xl border border-dashed border-ink-3/50 px-4 py-3">
        <span className="text-lg" aria-hidden>🏗</span>
        <div className="text-[0.9rem] leading-relaxed text-ink-2">
          <b className="text-ink">本节位置：地基篇。</b>
          流水线还没开工——我们先造出“带旋钮的机器”。后面流水线的每一站，内部都是这种机器。
        </div>
      </div>
    )
  }
  const stages = active.map((s) => STAGE_MAP[s])
  const single = stages.length === 1 ? stages[0] : undefined
  return (
    <div style={cv(single?.color ?? 'var(--brand)')} className="c-tint flex items-start gap-3 rounded-xl border px-4 py-3">
      <span className="c-solid mt-0.5 flex h-6 min-w-6 shrink-0 items-center justify-center rounded-md px-1 text-[0.8rem] font-bold">
        {single ? CIRCLED[STAGES.indexOf(single)] : '全'}
      </span>
      <div className="text-[0.9rem] leading-relaxed text-ink-2">
        <b className="text-ink">本节位置：</b>
        {meta.pipeline.note}
        {single && (
          <span className="mt-1 block font-mono text-[0.8rem] text-ink-3">
            主线例句在这一站：<span className="c-text">{single.sample}</span>
          </span>
        )}
      </div>
    </div>
  )
}

export function ChapterPage({ id }: { id: string }) {
  const meta = CHAPTER_MAP[id]
  const { read } = useProgress()
  const current = useCurrentBoard([id])
  const { prev, next } = neighbors(id)

  useEffect(() => {
    if (meta) progress.visit(id)
  }, [id, meta])

  // 键盘 ← → 翻页
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (e.metaKey || e.ctrlKey || e.altKey || t.closest('input, textarea, [contenteditable]')) return
      if (e.key === 'ArrowLeft' && prev) location.hash = href.chapter(prev.id)
      if (e.key === 'ArrowRight' && next) location.hash = href.chapter(next.id)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [prev, next])

  if (!meta)
    return (
      <p className="text-ink-2">
        找不到这一节。<a className="text-brand underline" href={href.home()}>回首页</a>
      </p>
    )

  const Body = registry[id]
  const part = PARTS.find((p) => p.id === meta.partId)!
  const isRead = read.includes(id)

  return (
    <div className="xl:flex xl:justify-center xl:gap-12">
      <article className="mx-auto min-w-0 max-w-[46rem] flex-1 xl:mx-0">
        <header className="mb-4">
          <div className="flex flex-wrap items-center gap-x-2 text-[0.84rem] text-ink-3">
            <span>{part.title.replace('　', ' · ')}</span>
            <span>/</span>
            <span className="rounded bg-paper-3 px-1.5 font-mono text-[0.76rem] text-ink-2">第 {String(meta.num).padStart(2, '0')} 节</span>
            <span>· 约 {meta.minutes} 分钟</span>
          </div>
          <h1 className="mt-3 font-serif text-[2.1rem] font-bold leading-[1.35] text-ink">{meta.title}</h1>
          <p className="mt-2 text-[1.08rem] leading-relaxed text-ink-2">{meta.subtitle}</p>

          <div className="mt-6">
            <StationCard id={id} />
          </div>

          <div className="mt-4 rounded-xl border border-line bg-card px-5 py-4">
            <div className="text-[0.88rem] font-bold text-ink">🎯 读完这一节，你能回答：</div>
            <ul className="mt-2 space-y-1 text-[0.95rem] text-ink-2">
              {meta.goals.map((g) => (
                <li key={g} className="flex gap-2">
                  <span className="text-brand">◇</span>
                  {g}
                </li>
              ))}
            </ul>
            {meta.prereq && meta.prereq.length > 0 && (
              <div className="mt-3 border-t border-line pt-2.5 text-xs text-ink-3">
                前置知识：
                {meta.prereq.map((p, i) => (
                  <span key={p}>
                    {i > 0 && '、'}
                    <a href={href.chapter(p)} className="text-brand hover:underline">
                      第 {CHAPTER_MAP[p].num} 节 {CHAPTER_MAP[p].short}
                    </a>
                    {read.includes(p) ? ' ✓' : ''}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4 xl:hidden">
            <BoardPills />
          </div>
        </header>

        <div className="book">
          <Suspense fallback={<p className="py-10 text-ink-3">正在翻页…</p>}>
            {Body ? <Body /> : <p className="text-ink-3">这一节的文件还没创建：src/chapters/ch{id}.tsx</p>}
          </Suspense>
        </div>

        <footer className="no-print mt-16 border-t border-line pt-8">
          {next ? (
            <div style={cv('var(--rose)')} className="c-tint mb-8 rounded-xl border border-dashed px-5 py-4">
              <div className="c-text text-xs font-bold">🧱 下一节要解决的卡点</div>
              <p className="mt-1 text-[0.98rem] leading-relaxed text-ink">{next.teaser}</p>
            </div>
          ) : (
            <div style={cv('var(--green)')} className="c-tint mb-8 rounded-xl border border-dashed px-5 py-4">
              <div className="c-text text-xs font-bold">🎉 全书 15 节完结</div>
              <p className="mt-1 text-[0.98rem] leading-relaxed text-ink">
                恭喜你从零走完了整台大语言模型！现在不妨回到{' '}
                <a href={href.overview()} className="font-semibold text-brand underline underline-offset-2">
                  一页看懂 LLM 全景图
                </a>
                ，试着指着上面每一站讲给身边的朋友听——能讲明白，这本书就真正变成你自己的本事了。
              </p>
            </div>
          )}
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => progress.toggleRead(id)}
              className={`rounded-full border-2 px-6 py-2 text-[0.95rem] font-semibold transition-colors ${
                isRead ? 'border-brand bg-brand text-card' : 'border-brand text-brand hover:bg-brand-soft'
              }`}
            >
              {isRead ? '✓ 已读完（点击取消）' : '标记本节已读'}
            </button>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {prev ? (
              <a href={href.chapter(prev.id)} className="group rounded-xl border border-line bg-card px-5 py-4 transition-colors hover:border-brand">
                <div className="text-xs text-ink-3">← 上一节</div>
                <div className="mt-1 font-semibold text-ink group-hover:text-brand">
                  {prev.num}. {prev.short}
                </div>
              </a>
            ) : (
              <span />
            )}
            {next && (
              <a
                href={href.chapter(next.id)}
                onClick={() => {
                  progress.markRead(id)
                  clearChapterScroll(id)
                }}
                className="group rounded-xl border border-line bg-card px-5 py-4 text-right transition-colors hover:border-brand"
              >
                <div className="text-xs text-ink-3">下一节 →（同时标记本节已读）</div>
                <div className="mt-1 font-semibold text-ink group-hover:text-brand">
                  {next.num}. {next.short}
                </div>
              </a>
            )}
          </div>
          <p className="mt-6 hidden text-center text-xs text-ink-3 sm:block">小技巧：键盘 ← → 可以直接翻到上一节 / 下一节</p>
        </footer>
      </article>

      <aside className="no-print hidden w-44 shrink-0 xl:block">
        <div className="sticky top-[8.5rem]">
          <BoardRail current={current} />
          <button
            type="button"
            onClick={() => progress.toggleRead(id)}
            className={`mt-5 w-full rounded-lg border px-3 py-1.5 text-[0.8rem] transition-colors ${
              isRead ? 'border-brand bg-brand text-card' : 'border-line text-ink-2 hover:border-brand hover:text-brand'
            }`}
          >
            {isRead ? '✓ 本节已读' : '标记本节已读'}
          </button>
        </div>
      </aside>
    </div>
  )
}
