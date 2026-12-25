import { useEffect, useState, type ReactNode } from 'react'
import { Sidebar } from './Sidebar'
import { href, type Route } from '../lib/router'
import { useTheme } from '../lib/theme'
import { cv } from '../lib/color'

function Logo() {
  const chips: [string, string][] = [
    ['图', 'var(--tk-1)'],
    ['解', 'var(--tk-2)'],
    ['大模型', 'var(--tk-3)'],
  ]
  return (
    <a href={href.home()} className="flex items-center gap-2" aria-label="回到首页">
      <span className="flex items-center gap-0.5">
        {chips.map(([t, c]) => (
          <span key={t} style={cv(c)} className="c-tint rounded border px-1.5 text-[0.9rem] font-bold leading-6 text-ink">
            {t}
          </span>
        ))}
        <span className="ml-0.5 rounded border border-dashed border-ink-3/60 px-1 text-[0.9rem] font-bold leading-6 text-ink-3">？</span>
      </span>
      <span className="hidden text-xs text-ink-3 md:inline">零基础 LLM 自学书</span>
    </a>
  )
}

/** 整体布局：顶部导航 + 左侧固定目录 + 主区域（chapter 页自带吸顶「Token 流过机器」条） */
export function Layout({ route, top, children }: { route: Route; top?: ReactNode; children: ReactNode }) {
  const [drawer, setDrawer] = useState(false)
  const { theme, toggle } = useTheme()

  useEffect(() => setDrawer(false), [route])

  const nav: [string, string, boolean, string][] = [
    ['全景图', href.overview(), route.name === 'overview', '🗺'],
    ['白话词典', href.glossary(), route.name === 'glossary', '📖'],
    ['数学小抄', href.math(), route.name === 'math', '🧮'],
  ]

  return (
    <div className="min-h-screen">
      <header className="no-print fixed inset-x-0 top-0 z-40 h-14 border-b border-line bg-paper/95 backdrop-blur-md">
        <div className="flex h-full items-center gap-3 px-4 lg:px-6">
          <button
            type="button"
            className="rounded-md p-1.5 text-ink-2 hover:bg-paper-3 lg:hidden"
            onClick={() => setDrawer((d) => !d)}
            aria-label="打开目录"
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M3 5h14M3 10h14M3 15h14" />
            </svg>
          </button>
          <Logo />
          <nav className="ml-auto flex items-center gap-0.5">
            {nav.map(([label, to, on, icon]) => (
              <a
                key={label}
                href={to}
                className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-[0.86rem] transition-colors ${
                  on ? 'bg-ink text-paper' : 'text-ink-2 hover:bg-paper-3 hover:text-ink'
                }`}
              >
                <span aria-hidden className="text-[0.8rem]">{icon}</span>
                <span className="hidden sm:inline">{label}</span>
              </a>
            ))}
            <button
              type="button"
              onClick={toggle}
              className="ml-1 rounded-lg p-1.5 text-ink-2 hover:bg-paper-3 hover:text-ink"
              aria-label="切换深浅色"
              title={theme === 'dark' ? '切到浅色纸张' : '切到深色夜读'}
            >
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
          </nav>
        </div>
      </header>

      <aside
        className={`no-print fixed bottom-0 left-0 top-14 z-30 w-72 border-r border-line bg-paper-2 transition-transform lg:translate-x-0 ${
          drawer ? 'translate-x-0 shadow-xl' : '-translate-x-full'
        }`}
      >
        <Sidebar route={route} onNavigate={() => setDrawer(false)} />
      </aside>
      {drawer && <div className="fixed inset-0 top-14 z-20 bg-black/30 lg:hidden" onClick={() => setDrawer(false)} />}

      <div className="pt-14 lg:pl-72">
        {top && <div className="sticky top-14 z-20">{top}</div>}
        <main className="mx-auto max-w-[66rem] px-5 pb-28 pt-10 sm:px-8">{children}</main>
      </div>
    </div>
  )
}

/** 普通页面（首页 / 全景图 / 词典 / 数学小抄）的阅读宽度 */
export function PageColumn({ children }: { children: ReactNode }) {
  return <div className="mx-auto max-w-[46rem]">{children}</div>
}
