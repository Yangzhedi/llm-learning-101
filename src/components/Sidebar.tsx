import { CHAPTERS, PARTS, chaptersOfPart } from '../data/curriculum'
import { progress, useProgress } from '../lib/progress'
import { href, type Route } from '../lib/router'

/**
 * 左侧固定目录
 *  - 顶部进度：15 个小方块 = 15 节课，像一串 Token，读完一节点亮一块；
 *  - 按 4 篇分组，每节前面是“编号牌”，右侧可直接勾选已读。
 */
export function Sidebar({ route, onNavigate }: { route: Route; onNavigate?: () => void }) {
  const { read } = useProgress()
  const doneCount = CHAPTERS.filter((c) => read.includes(c.id)).length
  const currentId = route.name === 'chapter' ? route.id : undefined

  return (
    <nav className="flex h-full flex-col text-[0.9rem]" aria-label="课程目录">
      <div className="border-b border-line px-5 pb-4 pt-5">
        <div className="flex items-baseline justify-between">
          <span className="text-xs font-semibold text-ink-2">阅读进度</span>
          <span className="font-mono text-xs text-ink-3">
            <b className="text-ink">{doneCount}</b>/{CHAPTERS.length}
          </span>
        </div>
        <div className="mt-2.5 grid grid-cols-15 gap-[3px]" style={{ gridTemplateColumns: `repeat(${CHAPTERS.length}, minmax(0, 1fr))` }}>
          {CHAPTERS.map((c) => {
            const isRead = read.includes(c.id)
            const isCurrent = c.id === currentId
            return (
              <a
                key={c.id}
                href={href.chapter(c.id)}
                onClick={onNavigate}
                title={`第 ${c.num} 节 ${c.short}${isRead ? ' · 已读' : ''}`}
                className={`h-3.5 rounded-[3px] border transition-colors ${
                  isRead ? 'border-brand bg-brand' : 'border-line bg-card hover:border-brand/60'
                } ${isCurrent ? 'ring-2 ring-brand/40 ring-offset-1 ring-offset-paper-2' : ''}`}
              />
            )
          })}
        </div>
        <div className="mt-2 text-[0.7rem] text-ink-3">每块代表一节课，读完点亮一块</div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4">
        {PARTS.map((part) => {
          const chs = chaptersOfPart(part.id)
          const partDone = chs.filter((c) => read.includes(c.id)).length
          return (
            <div key={part.id} className="mb-5">
              <div className="px-2 pb-1.5">
                <div className="flex items-baseline justify-between">
                  <span className="font-serif text-[0.92rem] font-bold text-ink">{part.title}</span>
                  <span className="font-mono text-[0.68rem] text-ink-3">
                    {partDone}/{chs.length}
                  </span>
                </div>
                <div className="text-[0.74rem] text-ink-3">{part.subtitle}</div>
              </div>
              <ul className="space-y-0.5">
                {chs.map((c) => {
                  const isRead = read.includes(c.id)
                  const isCurrent = c.id === currentId
                  return (
                    <li key={c.id} className="relative">
                      <a
                        href={href.chapter(c.id)}
                        onClick={onNavigate}
                        className={`flex items-start gap-2 rounded-lg py-1.5 pl-2 pr-8 leading-snug transition-colors ${
                          isCurrent ? 'bg-card font-semibold text-ink shadow-sm ring-1 ring-line' : 'text-ink-2 hover:bg-paper-3/60 hover:text-ink'
                        }`}
                      >
                        <span
                          className={`mt-[1px] flex h-[1.15rem] min-w-[1.5rem] shrink-0 items-center justify-center rounded font-mono text-[0.68rem] ${
                            isCurrent ? 'bg-brand text-card' : 'bg-paper-3 text-ink-3'
                          }`}
                        >
                          {String(c.num).padStart(2, '0')}
                        </span>
                        <span className="flex-1">
                          {c.short}
                          {c.status === 'draft' && <span className="ml-1.5 whitespace-nowrap align-middle text-[0.65rem] text-ink-3">· 待更新</span>}
                        </span>
                      </a>
                      <button
                        type="button"
                        onClick={() => progress.toggleRead(c.id)}
                        title={isRead ? '标记为未读' : '标记为已读'}
                        aria-label={isRead ? `第 ${c.num} 节已读，点击取消` : `将第 ${c.num} 节标记为已读`}
                        className={`absolute right-1.5 top-[0.45rem] flex h-5 w-5 items-center justify-center rounded-full border text-[0.68rem] transition-colors ${
                          isRead ? 'border-brand bg-brand text-card' : 'border-line text-transparent hover:border-brand hover:text-brand'
                        }`}
                      >
                        ✓
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          )
        })}
      </div>

      <div className="border-t border-line px-5 py-3 text-[0.72rem] text-ink-3">
        进度只存在本机浏览器 ·{' '}
        <button
          type="button"
          className="underline underline-offset-2 hover:text-rose"
          onClick={() => {
            if (confirm('确定清空所有已读记录吗？')) progress.reset()
          }}
        >
          清空
        </button>
      </div>
    </nav>
  )
}
