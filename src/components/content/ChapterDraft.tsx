import type { ReactNode } from 'react'
import { Board } from './Lesson'

/**
 * 待填充章节的骨架：按「六板块」展示写作蓝图。
 * 下一轮填充时，参考 ch01~ch04 把整个默认导出替换成正式正文即可。
 */
export interface DraftPlan {
  /** 一 卡点：没有这个设计，模型会出什么洋相 */
  problem: ReactNode
  /** 二 本质：解决思路一句话 */
  idea: ReactNode
  /** 三 推演：主线例句怎么出场 */
  mainLine: ReactNode
  /** 三 推演：小节规划 */
  sections: string[]
  /** 四 Python 说明书计划 */
  python?: string[]
  /** 五 要做白话对照的黑话 */
  jargon?: string[]
  /** 勾向下一节的问题 */
  hook?: ReactNode
}

export function ChapterDraft({ plan }: { plan: DraftPlan }) {
  return (
    <>
      <div className="rounded-xl border border-dashed border-ink-3/50 bg-paper-2 px-5 py-4 text-[0.95rem] text-ink-2">
        ✍️ <b className="text-ink">本节正在撰写中。</b>下面是按六个板块整理的写作蓝图，可以先看看这一节要解决什么问题。
      </div>

      <Board n={1} title="（待撰写）">
        <p>{plan.problem}</p>
      </Board>
      <Board n={2} title="（待撰写）">
        <p>{plan.idea}</p>
      </Board>
      <Board n={3} title="（待撰写）">
        <p>
          <b>主线例句怎么出场：</b>
          {plan.mainLine}
        </p>
        <ol className="mt-3">
          {plan.sections.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </Board>
      <Board n={4} title="（待撰写）">
        {plan.python ? (
          <ul>
            {plan.python.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        ) : (
          <p>待规划</p>
        )}
      </Board>
      <Board n={5} title="（待撰写）">
        <p className="flex flex-wrap gap-2">
          {(plan.jargon ?? []).map((j) => (
            <code key={j}>{j}</code>
          ))}
        </p>
      </Board>
      <Board n={6} title="（待撰写）">
        <p>{plan.hook ? <>勾向下一节：{plan.hook}</> : '待规划'}</p>
      </Board>
    </>
  )
}
