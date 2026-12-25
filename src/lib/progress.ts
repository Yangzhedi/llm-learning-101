import { useSyncExternalStore } from 'react'

/**
 * 阅读进度：存在 localStorage，一个 key 搞定。
 *   read: 已标记读完的章节编号
 *   last: 上次打开的章节（首页“继续阅读”用）
 */
const KEY = 'llm-book:progress'

interface Progress {
  read: string[]
  last?: string
}

function load(): Progress {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const p = JSON.parse(raw)
      return { read: Array.isArray(p.read) ? p.read : [], last: p.last }
    }
  } catch {
    /* 隐私模式等情况下读不到就当没进度 */
  }
  return { read: [] }
}

let state: Progress = load()
const listeners = new Set<() => void>()

function commit(next: Progress) {
  state = next
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l())
}

// 多个标签页同时打开时保持同步
window.addEventListener('storage', (e) => {
  if (e.key === KEY) {
    state = load()
    listeners.forEach((l) => l())
  }
})

export const progress = {
  isRead: (id: string) => state.read.includes(id),
  toggleRead(id: string) {
    const read = state.read.includes(id) ? state.read.filter((x) => x !== id) : [...state.read, id]
    commit({ ...state, read })
  },
  markRead(id: string) {
    if (!state.read.includes(id)) commit({ ...state, read: [...state.read, id] })
  },
  visit(id: string) {
    if (state.last !== id) commit({ ...state, last: id })
  },
  reset() {
    commit({ read: [] })
  },
}

export function useProgress(): Progress {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => state,
  )
}
