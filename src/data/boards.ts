/**
 * 每节课固定的 6 个学习板块。
 * 章节正文用 <Board n={1..6} title="本节专属小标题"> 包起来，
 * 右侧「本节进度轨」和移动端路线条都从这里读取。
 */
export interface BoardMeta {
  n: 1 | 2 | 3 | 4 | 5 | 6
  id: string
  numeral: string
  /** 规范里的完整板块名 */
  label: string
  /** 进度轨上的短名 */
  short: string
  icon: string
  color: string
}

export const BOARDS: BoardMeta[] = [
  { n: 1, id: 'b1', numeral: '一', label: '先看卡点：没有它之前，模型会笨成什么样？', short: '先看卡点', icon: '🧱', color: 'var(--rose)' },
  { n: 2, id: 'b2', numeral: '二', label: '用一句话 + 一个生活例子讲透本质', short: '讲透本质', icon: '💡', color: 'var(--amber)' },
  { n: 3, id: 'b3', numeral: '三', label: '静态图文推演：看数据一步步怎么变', short: '图文推演', icon: '🔍', color: 'var(--brand)' },
  { n: 4, id: 'b4', numeral: '四', label: '基础 Python 说明书', short: 'Python 说明书', icon: '🐍', color: 'var(--green)' },
  { n: 5, id: 'b5', numeral: '五', label: '外界黑话对照表', short: '黑话对照', icon: '🗂', color: 'var(--violet)' },
  { n: 6, id: 'b6', numeral: '六', label: '费曼自测：检查自己是不是真懂了', short: '费曼自测', icon: '🎓', color: 'var(--slate)' },
]
