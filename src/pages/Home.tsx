import { CHAPTERS, CHAPTER_MAP, PARTS, chaptersOfPart } from '../data/curriculum'
import { MAIN_ANSWER, MAIN_SENTENCE } from '../data/pipeline'
import { BOARDS } from '../data/boards'
import { MachineHero } from '../components/Pipeline'
import { useProgress } from '../lib/progress'
import { href } from '../lib/router'
import { cv } from '../lib/color'

export default function Home() {
  const { read, last } = useProgress()
  const resume = last && CHAPTER_MAP[last] ? CHAPTER_MAP[last] : undefined
  const firstUnread = CHAPTERS.find((c) => !read.includes(c.id))

  return (
    <div>
      <section className="pt-2">
        <div className="text-sm tracking-[0.2em] text-ink-3">一本写给外行的图解书</div>
        <h1 className="mt-3 font-serif text-[2.4rem] font-bold leading-[1.3] text-ink">
          大模型到底是怎么
          <br />
          “想”出下一个字的？
        </h1>
        <p className="mt-5 text-[1.05rem] leading-[1.95] text-ink-2">
          全书只追踪一句话：输入 <b className="text-ink">“{MAIN_SENTENCE}”</b>，看大模型怎样一步步算出下一个字
          <b className="text-ink">“{MAIN_ANSWER}”</b>。不需要高数和线代，也不需要机器学习基础——只要你看得懂 Python 的 for 循环和字典。
        </p>
      </section>

      <div className="mt-8">
        <MachineHero />
      </div>

      <div className="mt-7 flex flex-wrap gap-3">
        <a
          href={href.chapter(resume?.id ?? firstUnread?.id ?? '01')}
          className="rounded-full bg-ink px-6 py-2.5 font-semibold text-paper shadow-sm hover:opacity-90"
        >
          {resume ? `继续阅读：第 ${resume.num} 节 →` : '从第 1 节开始 →'}
        </a>
        <a href={href.overview()} className="rounded-full border border-line bg-card px-6 py-2.5 font-semibold text-ink-2 hover:border-brand hover:text-brand">
          先看一页全景图
        </a>
      </div>

      <section className="mt-14">
        <h2 className="font-serif text-xl font-bold text-ink">每一节都是同样的六步</h2>
        <p className="mt-2 text-[0.95rem] text-ink-2">固定节奏，读起来不累：先知道“为什么需要它”，再看懂“它怎么算”，最后检查“我是不是真懂了”。</p>
        <ol className="mt-4 grid gap-2.5 sm:grid-cols-2">
          {BOARDS.map((b) => (
            <li key={b.id} style={cv(b.color)} className="c-tint flex items-start gap-3 rounded-xl border px-4 py-3">
              <span className="c-solid flex h-7 w-7 shrink-0 items-center justify-center rounded-md font-serif text-[0.95rem] font-bold">{b.numeral}</span>
              <span className="text-[0.9rem] leading-snug text-ink">{b.label}</span>
            </li>
          ))}
        </ol>
      </section>

      <section style={cv('var(--violet)')} className="c-tint mt-10 rounded-2xl border px-6 py-5">
        <div className="c-text font-bold">🧮 要不要先补数学？</div>
        <p className="mt-1.5 text-[0.95rem] leading-[1.85] text-ink-2">
          不用先补。本书只用到乘法、加法、平均、平方、百分比这些小学到初中的算术，求导和矩阵都被拆成了 for 循环。
          遇到新的数学点时，正文会就地放一个「数学补给」小框，完整版收在
          <a href={href.math()} className="c-text mx-1 font-semibold underline underline-offset-2">数学小抄</a>
          里，随用随查。
        </p>
      </section>

      <section className="mt-14">
        <h2 className="font-serif text-xl font-bold text-ink">课程地图</h2>
        <div className="mt-5 space-y-6">
          {PARTS.map((p) => (
            <div key={p.id}>
              <div className="flex items-baseline gap-3">
                <span className="font-serif font-bold text-ink">{p.title}</span>
                <span className="text-sm text-ink-3">{p.subtitle}</span>
              </div>
              <ul className="mt-2 divide-y divide-line overflow-hidden rounded-xl border border-line bg-card">
                {chaptersOfPart(p.id).map((c) => (
                  <li key={c.id}>
                    <a href={href.chapter(c.id)} className="flex items-baseline gap-3 px-4 py-2.5 hover:bg-paper-2">
                      <span className="w-6 font-mono text-sm text-ink-3">{String(c.num).padStart(2, '0')}</span>
                      <span className="flex-1 text-[0.96rem] text-ink">
                        {c.title}
                        <span className="ml-2 text-xs text-ink-3">{c.subtitle}</span>
                      </span>
                      {read.includes(c.id) ? (
                        <span className="whitespace-nowrap text-xs text-brand">✓ 已读</span>
                      ) : c.status === 'draft' ? (
                        <span className="whitespace-nowrap text-xs text-ink-3">待更新</span>
                      ) : (
                        <span className="whitespace-nowrap text-xs text-green">可阅读</span>
                      )}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
