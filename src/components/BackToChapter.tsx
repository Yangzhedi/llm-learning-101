import { CHAPTER_MAP } from '../data/curriculum'
import { useReturnChapter } from '../lib/router'

/**
 * 从正文跳到「数学小抄 / 白话词典 / 全景图」时，右下角常驻一枚轻巧的返回胶囊：
 * 即使页面自动滚到了最底下的某张卡片，也能一眼看到并一键回到原章节刚才读到的位置。
 */
export function BackToChapter() {
  const { chapterId, goBack } = useReturnChapter()
  const ch = chapterId ? CHAPTER_MAP[chapterId] : undefined
  if (!ch) return null

  return (
    <button
      type="button"
      onClick={goBack}
      className="no-print fixed bottom-5 right-5 z-30 flex items-center gap-2 rounded-full border border-brand/40 bg-card/95 px-4 py-2 text-[0.84rem] font-semibold text-ink shadow-[var(--shadow)] backdrop-blur transition-transform hover:-translate-y-0.5 hover:border-brand hover:text-brand"
    >
      <span className="text-brand">↩</span>
      <span>返回第 {ch.num} 节刚才的位置</span>
    </button>
  )
}
