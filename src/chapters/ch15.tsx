import { ChapterDraft, type DraftPlan } from '../components/content'

/* ═══════════════════════════════════════════════════════
 * 第 15 节　Tool Calling 与 Agent：给只会说话的大脑装上手脚
 * 状态：预留骨架（status: 'draft'）。
 * 填充时：整体替换本文件的默认导出为正式正文（参考 ch01.tsx / ch04.tsx 的写法），
 *        并把 src/data/curriculum.ts 里本节的 status 改为 'done'。
 * ═══════════════════════════════════════════════════════ */

const plan: DraftPlan = {
  "problem": "问 AI “北京现在几度？”，它只能凭旧记忆瞎猜；让它“帮我订明天的会议室”，它只能告诉你怎么订，却订不了。",
  "idea": "约定一种输出格式：模型想用工具时就“说出”调用指令，外部程序真的去执行，再把结果接回输入继续接龙；让这个过程循环起来，就是 Agent。",
  "mainLine": "“今天天气很”→ 模型输出 {调用: 查天气, 城市: 北京} → 程序返回“晴 25°C”→ 结果接回输入 → 模型接出“好，晴天 25 度”。把第 ⑥ 站的输出接回第 ① 站。",
  "sections": [
    "只会说，不会做",
    "工具调用：模型只负责“说出要调什么”",
    "程序负责真的执行",
    "把结果接回输入：又是一次接龙",
    "Agent 循环：想 → 做 → 看 → 再想",
    "Agent 的能力边界与风险",
    "全书回顾：一条流水线串起所有知识"
  ],
  "python": [
    "工具表 tools = {名字: 函数} 的字典",
    "解析模型输出并执行工具的 run_tool()",
    "while 循环版的极简 Agent（用假模型演示 3 轮）"
  ],
  "jargon": [
    "Tool Calling",
    "Function Calling",
    "Agent",
    "ReAct",
    "MCP"
  ],
  "hook": "全书完。回到“一页看懂全景图”，试着把每一站讲给朋友听。"
}

export default function Chapter15() {
  return <ChapterDraft plan={plan} />
}
