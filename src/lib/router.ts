import { useEffect, useSyncExternalStore } from 'react'

/**
 * 极简 hash 路由：纯静态部署零配置（不需要服务器重写规则）。
 *   #/              首页
 *   #/ch/04         第 4 节
 *   #/overview      一页看懂 LLM 全景图
 *   #/glossary      术语词典
 *   #/glossary/token  词典并定位到某个词
 *   #/math         数学小抄（#/math/average 定位到某张卡片）
 */
export type Route =
  | { name: 'home' }
  | { name: 'chapter'; id: string }
  | { name: 'overview' }
  | { name: 'glossary'; term?: string }
  | { name: 'math'; topic?: string }
  | { name: 'notfound' }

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

function subscribe(cb: () => void) {
  window.addEventListener('hashchange', cb)
  return () => window.removeEventListener('hashchange', cb)
}

export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash)
  const route = parse(hash)
  // 切页回到顶部（定位词条的情况由词典页自己滚动）
  useEffect(() => {
    const anchored = (route.name === 'glossary' && route.term) || (route.name === 'math' && route.topic)
    if (!anchored) window.scrollTo({ top: 0 })
  }, [hash]) // eslint-disable-line react-hooks/exhaustive-deps
  return route
}

export const href = {
  home: () => '#/',
  chapter: (id: string) => `#/ch/${id}`,
  overview: () => '#/overview',
  glossary: (term?: string) => (term ? `#/glossary/${term}` : '#/glossary'),
  math: (topic?: string) => (topic ? `#/math/${topic}` : '#/math'),
}
