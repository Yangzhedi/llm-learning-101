import { useEffect, useMemo, useState } from 'react'
import { GLOSSARY, GLOSSARY_CATEGORIES, type GlossaryEntry } from '../data/glossary'
import { CHAPTER_MAP } from '../data/curriculum'
import { href, syncCurrentScroll } from '../lib/router'
import { BackToChapter } from '../components/BackToChapter'

function matches(g: GlossaryEntry, q: string) {
  if (!q) return true
  const hay = [g.term, g.en, g.plain, g.analogy, ...(g.aliases ?? [])].join(' ').toLowerCase()
  return hay.includes(q.toLowerCase())
}

export default function Glossary({ term, isPop }: { term?: string; isPop?: boolean }) {
  const [q, setQ] = useState('')
  const list = useMemo(() => GLOSSARY.filter((g) => matches(g, q.trim())), [q])

  // 从正文点进来时（非浏览器后退），滚到对应词条并闪一下
  useEffect(() => {
    if (!term || isPop) return
    const el = document.getElementById(`term-${term}`)
    if (el) {
      el.scrollIntoView({ block: 'center' })
      syncCurrentScroll()
      el.classList.add('ring-2', 'ring-brand')
      const t = setTimeout(() => el.classList.remove('ring-2', 'ring-brand'), 1800)
      return () => clearTimeout(t)
    }
  }, [term, isPop])

  return (
    <div>
      <h1 className="font-serif text-[2rem] font-bold text-ink">小白术语白话词典</h1>
      <p className="mt-3 text-ink-2">
        每个词只给一句大白话 + 一个生活类比。看不懂正文里的某个词？正文里带<span className="mx-1 border-b border-dashed border-ink-3">虚线</span>的词，鼠标移上去会弹出白话卡片，点一下就跳到这里。
      </p>

      <div className="sticky top-14 z-10 -mx-2 mt-6 bg-paper/95 px-2 py-3 backdrop-blur">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="搜一搜：参数、Token、注意力、temperature…"
          className="w-full rounded-lg border border-line bg-paper-2 px-4 py-2.5 text-[0.95rem] text-ink outline-none placeholder:text-ink-3 focus:border-brand"
        />
        <div className="mt-2 flex flex-wrap gap-2 text-xs">
          {GLOSSARY_CATEGORIES.map((c) => (
            <a key={c} href={`#/glossary`} onClick={(e) => { e.preventDefault(); document.getElementById(`cat-${c}`)?.scrollIntoView({ behavior: 'smooth' }) }} className="rounded-full border border-line px-2.5 py-0.5 text-ink-2 hover:border-brand hover:text-brand">
              {c}
            </a>
          ))}
          <span className="ml-auto text-ink-3">共 {list.length} 条</span>
        </div>
      </div>

      {GLOSSARY_CATEGORIES.map((cat) => {
        const items = list.filter((g) => g.category === cat)
        if (items.length === 0) return null
        return (
          <section key={cat} id={`cat-${cat}`} className="mt-8 scroll-mt-40">
            <h2 className="mb-3 font-serif text-lg font-bold text-ink">{cat}</h2>
            <div className="space-y-3">
              {items.map((g) => (
                <div key={g.id} id={`term-${g.id}`} className="scroll-mt-40 rounded-xl border border-line bg-card px-5 py-4 transition-shadow">
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <span className="text-[1.05rem] font-bold text-ink">{g.term}</span>
                    {g.en && <span className="font-mono text-xs text-ink-3">{g.en}</span>}
                    {g.aliases && <span className="text-xs text-ink-3">又叫：{g.aliases.join('、')}</span>}
                  </div>
                  <p className="mt-1.5 text-[0.96rem] leading-[1.85] text-ink-2">{g.plain}</p>
                  {g.analogy && (
                    <p className="mt-1 text-[0.9rem] text-ink-3">
                      🧸 打个比方：{g.analogy}
                    </p>
                  )}
                  {g.example && (
                    <p className="mt-1 text-[0.9rem] text-ink-3">
                      🧵 主线例子：{g.example}
                    </p>
                  )}
                  {g.chapter && CHAPTER_MAP[g.chapter] && (
                    <a href={href.chapter(g.chapter)} className="mt-1.5 inline-block text-xs text-brand hover:underline">
                      详见第 {CHAPTER_MAP[g.chapter].num} 节《{CHAPTER_MAP[g.chapter].short}》→
                    </a>
                  )}
                </div>
              ))}
            </div>
          </section>
        )
      })}
      {list.length === 0 && <p className="mt-10 text-center text-ink-3">没找到“{q}”。换个说法试试？</p>}
      <BackToChapter />
    </div>
  )
}
