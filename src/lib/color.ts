import type { CSSProperties } from 'react'

/** 给元素设置主题色变量 --c，配合 index.css 里的 .c-text / .c-solid / .c-tint / .c-line / .c-bar 使用 */
export const cv = (color: string, extra?: CSSProperties) => ({ '--c': color, ...extra }) as CSSProperties
