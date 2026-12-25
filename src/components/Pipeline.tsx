import { Fragment } from 'react'
import { ANSWER_TOKEN, MAIN_TOKENS, STAGES, WHOLE_MACHINE_CHAPTER, type StageId } from '../data/pipeline'
import { CHAPTER_MAP } from '../data/curriculum'
import { href } from '../lib/router'
import { cv } from '../lib/color'

export const CIRCLED = ['①', '②', '③', '④', '⑤', '⑥']

/** 一个 Token 小方块：主线例句的每个词有固定颜色，全书一致 */
export function TokenChip({
  text,
  tone,
  id,
  size = 'md',
  dim,
}: {
  text: string
  tone?: 1 | 2 | 3 | 4
  id?: number | string
  size?: 'sm' | 'md' | 'lg'
  dim?: boolean
}) {
  const sz = size === 'sm' ? 'px-1.5 py-0 text-[0.78rem]' : size === 'lg' ? 'px-3 py-1 text-[1.05rem]' : 'px-2 py-0.5 text-[0.9rem]'
  return (
    <span
      style={cv(tone ? `var(--tk-${tone})` : 'var(--ink-3)')}
      className={`c-tint inline-flex shrink-0 flex-col items-center rounded-md border font-semibold leading-snug text-ink ${sz} ${dim ? 'opacity-45' : ''}`}
    >
      <span>{text}</span>
      {id !== undefined && <span className="c-text font-mono text-[0.62rem] font-normal leading-none">{id}</span>}
    </span>
  )
}

function Wire({ arrow, faint }: { arrow?: boolean; faint?: boolean }) {
  return (
    <span className={`flex shrink-0 items-center ${faint ? 'opacity-50' : ''}`} aria-hidden>
      <span className="h-px w-3 bg-ink-3/60 sm:w-4" />
      {arrow && <span className="-ml-1 text-[0.6rem] text-ink-3">▶</span>}
    </span>
  )
}

/**
 * 顶部「Token 流过机器」吸顶条（静态）
 * 左边是主线例句的 3 个 Token，中间是六站流水线，右边是待预测的下一个字。
 * active 为空时进入「地基篇」模式：流水线虚线显示，提示机器还没开工。
 */
export function TokenFlowBar({ active, chapterId }: { active: StageId[]; chapterId?: string }) {
  const foundation = active.length === 0
  const answerLit = active.includes('output')
  const isWholeMachine = chapterId === WHOLE_MACHINE_CHAPTER
  return (
    <div className="no-print h-[52px] border-b border-line bg-paper/90 backdrop-blur-md">
      <div className="flex h-full items-center gap-1.5 overflow-x-auto px-4 sm:px-8 [scrollbar-width:none]">
        <a
          href={href.chapter(WHOLE_MACHINE_CHAPTER)}
          title="整机俯瞰：看「今天天气很」如何走完接龙机 —— 第 4 节"
          className={`group flex shrink-0 items-center gap-1 rounded-lg border px-2 py-0.5 transition-colors ${
            isWholeMachine
              ? 'border-brand bg-brand-soft/80 shadow-sm'
              : 'border-transparent hover:border-brand/40 hover:bg-card'
          }`}
        >
          <span className={`mr-0.5 text-[0.7rem] tracking-wider ${isWholeMachine ? 'font-semibold text-brand' : 'text-ink-3 group-hover:text-brand'}`}>
            整机
          </span>
          {MAIN_TOKENS.map((t) => (
            <TokenChip key={t.text} text={t.text} tone={t.tone} size="sm" />
          ))}
        </a>
        <Wire arrow />
        {STAGES.map((s, i) => {
          const on = active.includes(s.id)
          return (
            <Fragment key={s.id}>
              <a
                href={href.chapter(s.chapter)}
                title={`${s.name}（${s.term}）：${s.job} —— 第 ${CHAPTER_MAP[s.chapter].num} 节`}
                style={cv(s.color)}
                className={`shrink-0 whitespace-nowrap rounded-md border px-2 py-0.5 text-[0.76rem] leading-5 transition-colors ${
                  on
                    ? 'c-solid font-semibold shadow-sm'
                    : foundation
                      ? 'border-dashed border-ink-3/40 text-ink-3 hover:text-ink-2'
                      : 'c-line bg-card text-ink-2 hover:text-ink'
                }`}
              >
                <span className="mr-0.5 opacity-80">{CIRCLED[i]}</span>
                {s.short}
              </a>
              {i < STAGES.length - 1 && <Wire faint={foundation} />}
            </Fragment>
          )
        })}
        <Wire arrow />
        {answerLit ? (
          <TokenChip text={ANSWER_TOKEN.text} tone={ANSWER_TOKEN.tone} size="sm" />
        ) : (
          <span className="shrink-0 rounded-md border border-dashed border-ink-3/50 px-1.5 text-[0.78rem] font-semibold text-ink-3">？</span>
        )}
        {foundation && (
          <span className="ml-auto hidden shrink-0 whitespace-nowrap rounded-full bg-paper-3 px-2.5 py-0.5 text-[0.72rem] text-ink-2 md:inline">
            🏗 地基篇 · 机器还没开工
          </span>
        )}
      </div>
    </div>
  )
}

/** 大号流水线图：第 4 节、全景图页用。每站显示站名、专业名、主线例句在这一站的样子 */
export function PipelineDiagram({ highlight, showChapters = true }: { highlight?: StageId[]; showChapters?: boolean }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {STAGES.map((s, i) => {
        const on = !highlight || highlight.includes(s.id)
        const ch = CHAPTER_MAP[s.chapter]
        return (
          <div key={s.id} style={cv(s.color)} className={`c-tint rounded-xl border p-4 ${on ? '' : 'opacity-40'}`}>
            <div className="flex items-center gap-2">
              <span className="c-solid flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[0.8rem] font-bold">{i + 1}</span>
              <span className="whitespace-nowrap font-bold text-ink">{s.name}</span>
            </div>
            <div className="c-text mt-1 font-mono text-[0.72rem]">{s.term}</div>
            <div className="mt-2 rounded-md border border-line bg-card px-2.5 py-1.5 font-mono text-[0.78rem] leading-relaxed text-ink">{s.sample}</div>
            <p className="mt-2 text-[0.85rem] leading-relaxed text-ink-2">{s.job}</p>
            {showChapters && (
              <a href={href.chapter(s.chapter)} className="c-text mt-1 inline-block text-xs font-semibold hover:underline">
                第 {ch.num} 节详解 →
              </a>
            )}
          </div>
        )
      })}
    </div>
  )
}

/** 首页主视觉：Token 流进接龙机，吐出下一个字的概率 */
export function MachineHero() {
  const probs: [string, number, boolean][] = [
    ['好', 62, true],
    ['热', 15, false],
    ['冷', 10, false],
    ['…', 13, false],
  ]
  return (
    <div className="grid items-center gap-4 rounded-2xl border border-line bg-card p-5 shadow-[var(--shadow)] md:grid-cols-[auto_1fr_auto] md:gap-5 md:p-6">
      <a
        href={href.chapter(WHOLE_MACHINE_CHAPTER)}
        title="查看第 4 节：整机俯瞰"
        className="group flex flex-col items-center gap-2 rounded-xl p-1 transition-colors hover:bg-paper-2/70"
      >
        <div className="text-xs text-ink-3 group-hover:text-brand">你的输入（点击看整机 →）</div>
        <div className="flex gap-1.5">
          {MAIN_TOKENS.map((t) => (
            <TokenChip key={t.text} text={t.text} tone={t.tone} size="lg" />
          ))}
        </div>
      </a>

      <div className="relative rounded-xl border-2 border-ink/80 bg-paper px-4 pb-3 pt-6">
        <a
          href={href.chapter(WHOLE_MACHINE_CHAPTER)}
          className="absolute -top-3 left-4 rounded-md bg-ink px-2 py-0.5 text-xs font-bold text-paper hover:opacity-90"
        >
          🧩 文字接龙机 · 几十亿个旋钮
        </a>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
          {STAGES.map((s, i) => (
            <a
              key={s.id}
              href={href.chapter(s.chapter)}
              style={cv(s.color)}
              className="c-tint flex min-w-0 items-center gap-1 rounded-md border px-1.5 py-1 text-[0.78rem] leading-snug text-ink hover:shadow-sm"
            >
              <span className="c-text shrink-0 font-bold">{CIRCLED[i]}</span>
              <span className="min-w-0">{s.short}</span>
            </a>
          ))}
        </div>
      </div>

      <div className="mx-auto w-44">
        <div className="mb-1.5 text-center text-xs text-ink-3">下一个字的概率</div>
        <div className="space-y-1">
          {probs.map(([ch, p, top]) => (
            <div key={ch} className="flex items-center gap-2 text-[0.82rem]">
              <span className={`w-4 text-center ${top ? 'font-bold text-ink' : 'text-ink-2'}`}>{ch}</span>
              <span className="h-3 flex-1 overflow-hidden rounded-sm bg-paper-3">
                <span className="c-bar block h-full" style={cv(top ? 'var(--tk-4)' : 'var(--ink-3)', { width: `${p}%` })} />
              </span>
              <span className="w-8 text-right font-mono text-[0.72rem] text-ink-3">{p}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
