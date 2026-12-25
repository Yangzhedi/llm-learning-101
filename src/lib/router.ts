import { useLayoutEffect, useSyncExternalStore } from 'react'

/**
 * 极简 hash 路由 + 阅读滚动位置记忆：
 *   #/                首页
 *   #/ch/04           第 4 节
 *   #/overview        一页看懂 LLM 全景图
 *   #/glossary        术语词典（#/glossary/token 定位词条）
 *   #/math            数学小抄（#/math/average 定位卡片）
 *
 * 滚动恢复策略：
 *  1. 接管浏览器原生 scrollRestoration = 'manual'，避免和懒加载章节抢滚；
 *  2. 浏览器后退/前进（history.state.visited === true）一律恢复离开那一页时的精确像素位置；
 *  3. 从正文跳去数学小抄 / 词典 / 全景图后，无论点浏览器后退、点右下角「返回刚才位置」，还是点侧边栏原章节，都回到原阅读位置。
 */
export type Route =
  | { name: 'home' }
  | { name: 'chapter'; id: string }
  | { name: 'overview' }
  | { name: 'glossary'; term?: string }
  | { name: 'math'; topic?: string }
  | { name: 'notfound' }

const SCROLL_STORAGE_KEY = 'llm-book:scroll'
const RETURN_STORAGE_KEY = 'llm-book:return-ch'

if (typeof window !== 'undefined' && 'scrollRestoration' in window.history) {
  window.history.scrollRestoration = 'manual'
}

function parse(hash: string): Route {
  const path = hash.replace(/^#/, '').replace(/\/+$/, '') || '/'
  const parts = path.split('/').filter(Boolean)
  if (parts.length === 0) return { name: 'home' }
  if (parts[0] === 'ch' && parts[1]) return { name: 'chapter', id: parts[1] }
  if (parts[0] === 'overview') return { name: 'overview' }
  if (parts[0] === 'glossary') return { name: 'glossary', term: parts[1] }
  if (parts[0] === 'math') return { name: 'math', topic: parts[1] }
  return { name: 'notfound' }
}

function routeKey(r: Route): string {
  if (r.name === 'chapter') return `/ch/${r.id}`
  if (r.name === 'home') return '/'
  return `/${r.name}`
}

function loadScrollMap(): Record<string, number> {
  try {
    const raw = sessionStorage.getItem(SCROLL_STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    /* ignore */
  }
  return {}
}

interface ReturnTarget {
  id: string
  directBack: boolean
}

function loadReturnTarget(): ReturnTarget | null {
  try {
    const raw = sessionStorage.getItem(RETURN_STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    /* ignore */
  }
  return null
}

const scrollMap: Record<string, number> = typeof window !== 'undefined' ? loadScrollMap() : {}
let returnTarget: ReturnTarget | null = typeof window !== 'undefined' ? loadReturnTarget() : null
const returnListeners = new Set<() => void>()

function setReturnTarget(next: ReturnTarget | null) {
  returnTarget = next
  try {
    if (next) sessionStorage.setItem(RETURN_STORAGE_KEY, JSON.stringify(next))
    else sessionStorage.removeItem(RETURN_STORAGE_KEY)
  } catch {
    /* ignore */
  }
  returnListeners.forEach((l) => l())
}

let activeHash = typeof window !== 'undefined' ? window.location.hash : ''
let activeRoute = parse(activeHash)
let activeKey = routeKey(activeRoute)
let restoring = false
let cancelRestore: (() => void) | null = null
let saveTimer = 0
let lastNavIsPop = false

function persistScrollNow() {
  if (saveTimer) {
    window.clearTimeout(saveTimer)
    saveTimer = 0
  }
  if (restoring || window.location.hash !== activeHash) return
  const y = Math.round(window.scrollY)
  scrollMap[activeKey] = y
  try {
    sessionStorage.setItem(SCROLL_STORAGE_KEY, JSON.stringify(scrollMap))
  } catch {
    /* ignore */
  }
  try {
    window.history.replaceState({ ...(window.history.state || {}), visited: true, scrollY: y }, '')
  } catch {
    /* ignore */
  }
}

/** 供词典 / 数学小抄在锚点 scrollIntoView 之后同步当前位置 */
export function syncCurrentScroll() {
  if (typeof window === 'undefined') return
  requestAnimationFrame(() => persistScrollNow())
}

/** 点「下一节 →」读完本节时清空本节记忆位置，下次从目录重看本节时从头开始（不影响浏览器后退） */
export function clearChapterScroll(id: string) {
  delete scrollMap[`/ch/${id}`]
  try {
    sessionStorage.setItem(SCROLL_STORAGE_KEY, JSON.stringify(scrollMap))
  } catch {
    /* ignore */
  }
}

function restoreScrollTo(targetY: number) {
  cancelRestore?.()
  restoring = true
  window.scrollTo(0, targetY)

  const canReach = () => targetY <= 0 || document.documentElement.scrollHeight >= targetY + window.innerHeight * 0.6

  if (canReach()) {
    const raf = requestAnimationFrame(() => {
      window.scrollTo(0, targetY)
      restoring = false
      cancelRestore = null
      persistScrollNow()
    })
    cancelRestore = () => {
      cancelAnimationFrame(raf)
      restoring = false
    }
    return
  }

  // 懒加载章节尚未撑开高度：监听 body 尺寸变化，一旦撑开立即恢复
  const finish = () => {
    obs.disconnect()
    window.clearTimeout(timer)
    window.removeEventListener('wheel', finish)
    window.removeEventListener('touchstart', finish)
    restoring = false
    cancelRestore = null
    persistScrollNow()
  }
  const obs = new ResizeObserver(() => {
    window.scrollTo(0, targetY)
    if (Math.abs(window.scrollY - targetY) <= 4 || canReach()) finish()
  })
  obs.observe(document.body)
  const timer = window.setTimeout(finish, 1500)
  window.addEventListener('wheel', finish, { passive: true, once: true })
  window.addEventListener('touchstart', finish, { passive: true, once: true })
  cancelRestore = finish
}

if (typeof window !== 'undefined') {
  // 初始化首屏历史条目
  try {
    if (!window.history.state?.visited) {
      window.history.replaceState({ visited: true, scrollY: Math.round(window.scrollY) }, '')
    }
  } catch {
    /* ignore */
  }

  window.addEventListener(
    'scroll',
    () => {
      if (restoring || window.location.hash !== activeHash) return
      scrollMap[activeKey] = Math.round(window.scrollY)
      if (saveTimer) window.clearTimeout(saveTimer)
      saveTimer = window.setTimeout(persistScrollNow, 180)
    },
    { passive: true },
  )

  // 在点击链接切换 hash 之前先把当前页的精确滚动位置刷入 history.state
  window.addEventListener('pointerdown', persistScrollNow, { capture: true, passive: true })
  window.addEventListener('touchstart', persistScrollNow, { capture: true, passive: true })
  window.addEventListener('keydown', persistScrollNow, { capture: true })
}

function subscribe(cb: () => void) {
  window.addEventListener('hashchange', cb)
  window.addEventListener('popstate', cb)
  return () => {
    window.removeEventListener('hashchange', cb)
    window.removeEventListener('popstate', cb)
  }
}

export function useRoute(): Route & { isPop: boolean } {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash)
  const route = parse(hash)

  useLayoutEffect(() => {
    if (hash === activeHash) return
    const prevRoute = activeRoute
    const nextKey = routeKey(route)
    const st = window.history.state
    const isPop = Boolean(st && st.visited === true)
    lastNavIsPop = isPop

    // 记录“从哪一节跳出来的”，方便在数学小抄 / 词典 / 全景图一键返回原位置
    if (route.name === 'chapter') {
      setReturnTarget(null)
    } else if (prevRoute.name === 'chapter') {
      setReturnTarget({ id: prevRoute.id, directBack: !isPop })
    } else if (returnTarget) {
      setReturnTarget({ id: returnTarget.id, directBack: false })
    }

    activeHash = hash
    activeRoute = route
    activeKey = nextKey

    if (isPop) {
      const targetY = typeof st?.scrollY === 'number' ? st.scrollY : (scrollMap[nextKey] ?? 0)
      restoreScrollTo(targetY)
      return
    }

    const anchored = (route.name === 'glossary' && Boolean(route.term)) || (route.name === 'math' && Boolean(route.topic))
    if (anchored) {
      try {
        window.history.replaceState({ visited: true, scrollY: 0 }, '')
      } catch {
        /* ignore */
      }
      return
    }

    const targetY = route.name === 'chapter' ? (scrollMap[nextKey] ?? 0) : 0
    try {
      window.history.replaceState({ visited: true, scrollY: targetY }, '')
    } catch {
      /* ignore */
    }
    restoreScrollTo(targetY)
  }, [hash]) // eslint-disable-line react-hooks/exhaustive-deps

  const isPopNow = hash === activeHash ? lastNavIsPop : Boolean(window.history.state?.visited)
  return { ...route, isPop: isPopNow }
}

/** 供常驻参考页（数学小抄 / 词典 / 全景图）读取“刚才正在读哪一节”并一键返回原滚动位置 */
export function useReturnChapter() {
  const target = useSyncExternalStore(
    (cb) => {
      returnListeners.add(cb)
      return () => returnListeners.delete(cb)
    },
    () => returnTarget,
  )
  const goBack = () => {
    if (!target) return
    if (target.directBack && window.history.length > 1) {
      window.history.back()
    } else {
      window.location.hash = href.chapter(target.id)
    }
  }
  return { chapterId: target?.id, goBack }
}

export const href = {
  home: () => '#/',
  chapter: (id: string) => `#/ch/${id}`,
  overview: () => '#/overview',
  glossary: (term?: string) => (term ? `#/glossary/${term}` : '#/glossary'),
  math: (topic?: string) => (topic ? `#/math/${topic}` : '#/math'),
}
