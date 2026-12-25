import {
  Analogy, Board, Callout, CodeBlock, DataTable, Feynman, Figure, JargonTable, MathBoost, OneLiner, Term, TokenChip,
} from '../components/content'
import { cv } from '../lib/color'

/* ═══════════════════════════════════════════════════════
 * 第 12 节　模型大小（7B / 70B）与记忆上限
 * 因果链：总听说 7B/70B 和 128K 上下文，聊久了 AI 还会失忆
 *        → 彻底分清两种容量：参数量 = 脑子里的长期旋钮（占固定显存）；上下文窗口 = 眼前的办公桌宽度
 *        → 算两笔硬账：① 7B × 2 字节 ≈ 14 GB 显存（量化压到 3.5 GB）；② 自注意力 n(n+1)/2 平方暴增
 *        → 滑窗遗忘与产品“记忆小纸条”真相
 * ═══════════════════════════════════════════════════════ */

/** 图 12-1：两种完全不同的“容量” */
function TwoMemories() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div style={cv('var(--brand)')} className="c-tint rounded-xl border-2 p-4">
        <div className="c-text text-xs font-bold">🧠 长期容量：参数量（如 7B / 70B）</div>
        <div className="mt-1.5 font-bold text-ink">脑子里焊死了多少个旋钮</div>
        <ul className="mt-2.5 space-y-1 text-[0.86rem] text-ink-2">
          <li>存在第 ③⑤⑥ 站的参数表里</li>
          <li>训练结束那天就固定不变</li>
          <li>决定了模型“懂多少通用本事、有多聪明”</li>
          <li>7B 常规约占 <b>14 GB</b> 显存</li>
        </ul>
      </div>
      <div style={cv('var(--st-attention)')} className="c-tint rounded-xl border-2 p-4">
        <div className="c-text text-xs font-bold">🗂 短期桌面：上下文窗口（如 8K / 128K）</div>
        <div className="mt-1.5 font-bold text-ink">眼前这张桌子最多能摊开多少个 Token</div>
        <ul className="mt-2.5 space-y-1 text-[0.86rem] text-ink-2">
          <li>装着本次对话的历史消息 + 刚贴进去的文档</li>
          <li>关掉这个聊天窗口就清空</li>
          <li>决定了模型“这一轮一次能看多长的材料”</li>
          <li>越长，第 ④ 站注意力的计算和缓存越贵</li>
        </ul>
      </div>
    </div>
  )
}

/** 图 12-2：为什么上下文翻倍，注意力的格子数翻四倍 */
function AttentionGrowthSvg() {
  const miniGrid = (n: number, cell: number, x0: number, title: string, sub: string) => {
    const cells = []
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const active = c <= r
        cells.push(
          <rect
            key={`${r}-${c}`}
            x={x0 + c * (cell + 2)}
            y={42 + r * (cell + 2)}
            width={cell}
            height={cell}
            rx={2}
            fill={active ? 'var(--st-attention)' : 'var(--paper-2)'}
            opacity={active ? 0.75 : 0.6}
            stroke="var(--line)"
          />,
        )
      }
    }
    const w = n * (cell + 2)
    return (
      <g>
        <text x={x0 + w / 2} y={22} textAnchor="middle" fill="var(--ink)" fontSize={13.5} fontWeight={700}>{title}</text>
        {cells}
        <text x={x0 + w / 2} y={58 + n * (cell + 2)} textAnchor="middle" fill="var(--st-attention)" fontSize={12.5} fontFamily="monospace" fontWeight={700}>{sub}</text>
      </g>
    )
  }
  return (
    <svg viewBox="0 0 540 215" className="mx-auto block w-full max-w-[540px]" role="img" aria-label="3 个词要算 6 格，6 个词要算 21 格，12 个词要算 78 格">
      {miniGrid(3, 24, 34, '主线：3 个词', '1+2+3 = 6 次打分')}
      {miniGrid(6, 15, 178, '长度×2：6 个词', '21 次打分（×3.5）')}
      {miniGrid(12, 8.5, 356, '长度×4：12 个词', '78 次打分（×13）')}
    </svg>
  )
}

export default function Chapter12() {
  return (
    <>
      {/* ══════════════ 一、先看卡点 ══════════════ */}
      <Board n={1} title="两个最常撞上的硬墙：显卡装不下，聊久了还失忆">
        <p>只要你开始挑模型或者深度用 AI，很快就会撞上两堵硬邦邦的物理墙：</p>
        <ul>
          <li>
            <b>第一堵墙（装不下）：</b>听说开源模型可以装在自己电脑上免费跑，一看型号写着 <code>8B</code>、<code>32B</code>、<code>70B</code>。
            兴冲冲去下载 <code>70B</code>，结果 16 GB 内存的笔记本连加载进度条都走不完就直接卡死。
          </li>
          <li>
            <b>第二堵墙（记不住）：</b>在线聊天一开始你在第 1 句交代“我叫阿哲，千万别在代码里用缩写”，前十轮它都乖乖照做；
            聊到第 60 轮贴了几段长日志后，它突然问你“请问怎么称呼您？”，缩写也全冒出来了；或者你拖进去一本 50 万字的书，页面直接弹窗<strong>“超出最大上下文长度”</strong>。
          </li>
        </ul>
        <p>
          更让人糊涂的是产品宣传页上总把两串数字写在一起：<code>70B · 128K Context</code>。很多人以为 70B 越大，能聊的字数就越多。其实它们管的是两件完全不同的事。
        </p>
        <Callout kind="problem" title="卡点总结">
          <p>
            <code>7B / 70B</code> 和 <code>8K / 128K</code> 分别对应接龙机里的哪块零件？为什么不能把模型做得既小巧、又能一次记住无限长的聊天记录？
          </p>
        </Callout>
      </Board>

      {/* ══════════════ 二、讲透本质 ══════════════ */}
      <Board n={2} title="参数量是厨师脑子里的手艺，上下文窗口是眼前的案板">
        <OneLiner>
          <strong>
            <Term id="billion">参数量（7B / 70B）</Term> = 模型内部一共有多少亿个旋钮，决定了它的通用智商、知识储备和基础显存门槛；
            <Term id="context-window">上下文窗口（8K / 128K）</Term> = 单次推理最多能同时摆进流水线的 Token 总数（你的提问 + 历史聊天记录 + 模型刚吐出的回答全算在内）。
          </strong>
        </OneLiner>

        <Analogy
          title="大厨的“二十年手艺”与“两米长案板”"
          scene={
            <>
              <p>
                国宴名厨学艺二十年，脑子里会做两千道菜（相当于 <b>70B 大参数模型</b>）；刚出师的小厨师只会做五十道家常菜（相当于 <b>7B 小参数模型</b>）。
                这是他们脑子里的长期本事。
              </p>
              <p>
                但做菜时，食材和客人的忌口纸条都得摊在眼前的案板上（相当于<b>上下文窗口</b>）。案板只有两米宽，最多摆 30 个盘子；端上第 31 个盘子时，
                最左边最早放上去的那张“客人不吃香菜”的纸条就被挤掉在地上——哪怕是国宴名厨，看不见纸条也会照样撒上香菜。
              </p>
            </>
          }
          limit={
            <>
              <p>
                真厨师把纸条扫一眼就能记进长期脑子里，下周你再来他还认得你；<strong>大模型在推理（聊天）时旋钮是锁死的</strong>，
                案板上的聊天记录<strong>永远不会自动变成脑子里的长期参数</strong>，一旦被挤出上下文窗口或新开一个对话框，就彻底归零。
              </p>
            </>
          }
          ground={
            <>
              <p>
                落回电脑里，显卡显存里同时住着两笔开销：一笔是<strong>固定不动</strong>的旋钮小数（7B 就是约 70 亿个小数）；
                另一笔是<strong>随对话越聊越涨</strong>的现场工作数据——当前窗口里每一个 Token 在每一层算出来的特征表（特别是第 7 节的 K 和 V）。
              </p>
            </>
          }
        />
        <Figure no="12-1" caption="分清这两样，看任何模型的参数表都不会再晕">
          <TwoMemories />
        </Figure>
      </Board>

      {/* ══════════════ 三、图文推演 ══════════════ */}
      <Board n={3} title="亲手算两笔硬账：显存要多少 GB，长文本为什么贵得吓人">
        <h3>第一笔账：7B / 70B 到底占多大内存？</h3>
        <p>
          英文 <code>B</code> 是 Billion（十亿）：<code>7B = 70 亿个旋钮</code>，<code>70B = 700 亿个旋钮</code>。每个旋钮就是一个小数，
          常规情况下电脑用 2 个字节（Byte，叫半精度 FP16/BF16）来存一个小数。
        </p>
        <MathBoost topic="bytes" title="1 秒心算公式：几 B × 几字节 ≈ 几 GB">
          <p>
            因为 10 亿（1B）个字节刚好约等于 1 GB，“十亿”和“GB”直接抵消！所以：<b>常规 2 字节精度下，参数是几 B，光装旋钮就要乘以 2 的 GB 显存</b>；
            如果用 <Term id="quantization">4-bit 量化</Term>把每个小数省成 0.5 字节，就只要<b>乘以 0.5</b>！
          </p>
        </MathBoost>
        <DataTable
          no="12-1"
          caption="常见模型尺寸的显存账单（实际运行时还要额外留 1～4 GB 给上下文工作台）"
          columns={[
            { key: 'size', label: '模型大小', nowrap: true },
            { key: 'knobs', label: '旋钮数量', nowrap: true },
            { key: 'fp16', label: '常规（2 字节/旋钮）', align: 'center' },
            { key: 'int4', label: '4-bit 量化（0.5 字节/旋钮）', align: 'center', highlight: true },
            { key: 'hw', label: '什么设备能跑' },
          ]}
          rows={[
            { size: '1.5B ~ 3B', knobs: '15 ~ 30 亿', fp16: '3 ~ 6 GB', int4: '1 ~ 2 GB', hw: '手机、轻薄笔记本直接跑（适合简单摘要翻译）' },
            { size: '7B ~ 8B', knobs: '70 ~ 80 亿', fp16: '14 ~ 16 GB', int4: '3.5 ~ 4.5 GB', hw: '16G 内存 Mac 或主流家用显卡（本地主力甜点档）' },
            { size: '70B', knobs: '700 亿', fp16: '~140 GB', int4: '~35 GB', hw: '64G 内存高端工作站或多张专业显卡' },
            { size: '671B（MoE）', knobs: '6710 亿（每步激活 37B）', fp16: '~1340 GB', int4: '~340 GB', hw: '机房多台服务器集群（你平时网页调的旗舰云端模型）' },
          ]}
        />
        <p>
          表里最后一行提到的 <Term id="moe">MoE（混合专家）</Term>是近年大模型最聪明的设计之一：把第 8 节的 FFN 便签墙分拆成上百间“专科诊室”，
          每个 Token 流过来时先由一个门卫挑最对口的 2～8 间诊室进去查知识，其余诊室不动。这样<strong>总知识库有 671B 那么博学，但每吐一个字的计算费只相当于 37B</strong>，又聪明又快（代价是所有诊室依然得全部装进服务器显存里待命）。
        </p>

        <h3>第二笔账：上下文窗口为什么不能随便开到无限大？</h3>
        <p>
          既然文本只是几千个整数编号，为什么把上下文从 <code>4K</code>（约三千汉字）扩到 <code>128K</code>（约十万汉字）那么难？
          罪魁祸首就在<strong>第 7 节的自注意力</strong>！
        </p>
        <p>
          回想第 7 节图 7-4 的三角形表格：我们的主线
          <span className="mx-1 inline-flex gap-1 align-middle">
            <TokenChip text="今天" tone={1} size="sm" />
            <TokenChip text="天气" tone={2} size="sm" />
            <TokenChip text="很" tone={3} size="sm" />
          </span>
          只有 3 个 Token，“今天”看 1 次、“天气”看 2 次、“很”看 3 次，加起来只要打分 <code>1 + 2 + 3 = 6</code> 次。可当句子变长时，这个三角形的面积会按<strong>平方</strong>暴涨：
        </p>
        <Figure no="12-2" caption="词数每翻一倍，自注意力要算的紫色小格子面积大约翻四倍">
          <AttentionGrowthSvg />
        </Figure>
        <MathBoost topic="quadratic" title="平方暴增：长度 × 10，工作量 × 100">
          <p>
            <code>1 + 2 + … + n = n × (n + 1) ÷ 2</code>。当 n 从 3 涨到 30,000（翻 1 万倍，大约两万多汉字），
            单层单头注意力的打分次数就从 <b>6 次</b>暴涨到 <b>4.5 亿次</b>（翻了七千五百万倍）！而一个模型有几十层、每层几十个头，还得全乘上去。
          </p>
        </MathBoost>
        <DataTable
          no="12-2"
          caption="上下文变长时的双重代价：读题打分次数平方暴增 + KV 缓存显存直线上升"
          columns={[
            { key: 'len', label: '上下文 Token 数', align: 'center' },
            { key: 'cn', label: '大约相当多少汉字', align: 'center' },
            { key: 'pairs', label: '每层单头打分次数', align: 'right', mono: true, highlight: true },
            { key: 'feel', label: '你的直观感受' },
          ]}
          rows={[
            { len: '3', cn: '主线“今天天气很”', pairs: '6', feel: '瞬间完成' },
            { len: '300', cn: '一段简短提问', pairs: '45,150', feel: '首字秒回' },
            { len: '3,000', cn: '一篇长文章', pairs: '4,501,500', feel: '稍微等半秒开始吐字' },
            { len: '30,000', cn: '一本小册子 / 五十轮长对话', pairs: '450,015,000', feel: '首字明显要等好几秒，API 费用也贵一大截' },
          ]}
        />
        <p>
          为了不在生成第 1001 个字时把前 1000 个字的标签 K 和内容 V 重新算一遍，工程师会把算好的 K、V 全都暂存在显存里，叫 <Term id="kv-cache">KV 缓存</Term>。
          对话越长，这块缓存吃掉的显存就越多——聊到十几万 Token 时，光缓存就能吃掉好几个 GB，甚至比小模型本身的旋钮还占地方！
        </p>

        <h3>聊久了为什么会“忘事”？产品里的“记忆功能”又是怎么做的？</h3>
        <p>
          记住一个真相：<strong>每次你在同一个聊天框里发第 20 句话时，产品其实把前面 19 轮你和 AI 说过的每一个字，连同第 20 句一起，重新打包送进了第 ① 站。</strong>
        </p>
        <ul>
          <li><b>滑窗截断：</b>当总长度超过窗口上限时，系统为了不报错，往往悄悄把最开头最早的几轮对话裁掉——就像案板左边的纸条掉到了地上，模型自然忘了你第 1 句说的名字。</li>
          <li><b>中间迷失（Lost in the Middle）：</b>就算窗口够大（比如 128K）没被裁掉，3 万个词一起分注意力比例（加起来总共只有 1.0），夹在中间的某句小叮嘱分到的比例可能只剩 0.0001，很容易被淹没忽略。</li>
          <li>
            <b>产品“跨对话记忆”的小秘密：</b>有些 AI 软件能跨窗口记住“你是产品经理、不吃香菜”。它<strong>绝对不是给你单独拧了模型旋钮</strong>，
            而是后台用一个普通小数据库存了几行《用户备忘录》，每次你开新对话时，自动把这几行字悄悄拼在第 ① 站的最开头！（下一节系统提示词会揭开它的真面目。）
          </li>
        </ul>
      </Board>

      {/* ══════════════ 四、Python 说明书 ══════════════ */}
      <Board n={4} title="13 行代码算清“显存账单”与“注意力暴增账单”">
        <p>
          下面三小段合在一起：先算 7B / 70B 的显存，再算从主线 3 个词扩到 3 万个词时注意力打分暴涨多少倍，最后用列表切片演示“超出窗口宽度时最早那句话怎么被挤丢”。
        </p>
        <CodeBlock
          title="大模型容量与窗口计算器"
          code={`
for billion_params in [7, 70]:                             # 对比 7B（70 亿）和 70B（700 亿）两种模型大小
    fp16_gb = billion_params * 2                           # 常规精度：每个旋钮占 2 字节，10 亿字节 ≈ 1 GB
    int4_gb = billion_params * 0.5                         # 4-bit 量化压缩：每个旋钮省到 0.5 字节
    print(billion_params, "B 模型 → 常规显存约", fp16_gb, "GB，压缩后约", int4_gb, "GB")  # 打印显存账单
print("--- 上下文变长时，每层单头注意力要做的打分次数 ---")       # 分隔线：下面算“办公桌”变宽的代价
for token_count in [3, 300, 3000, 30000]:                  # 从主线 3 个 Token 一路试到 3 万个 Token
    pair_checks = token_count * (token_count + 1) // 2     # 每个词看自己和前面的词：1 + 2 + ... + n 次
    growth = round(pair_checks / 6, 1)                     # 对比主线 3 个词（6 次）暴涨了多少倍
    print("长度", token_count, "个 Token → 打分", pair_checks, "次（是 3 个词的", growth, "倍）")  # 打印次数
window_limit = 4                                           # 假设桌面（上下文窗口）最多只能摆 4 句话
chat_history = ["我叫阿哲", "我不吃香菜", "今天天气很好", "中午吃啥", "推荐一家面馆"]  # 连续聊了 5 句
visible_window = chat_history[-window_limit:]              # 超出桌面宽度：最开头那句被挤出窗口
print("模型此刻能看到的窗口：", visible_window)               # “我叫阿哲”已经看不见了
`}
          output={`
7 B 模型 → 常规显存约 14 GB，压缩后约 3.5 GB
70 B 模型 → 常规显存约 140 GB，压缩后约 35.0 GB
--- 上下文变长时，每层单头注意力要做的打分次数 ---
长度 3 个 Token → 打分 6 次（是 3 个词的 1.0 倍）
长度 300 个 Token → 打分 45150 次（是 3 个词的 7525.0 倍）
长度 3000 个 Token → 打分 4501500 次（是 3 个词的 750250.0 倍）
长度 30000 个 Token → 打分 450015000 次（是 3 个词的 75002500.0 倍）
模型此刻能看到的窗口： ['我不吃香菜', '今天天气很好', '中午吃啥', '推荐一家面馆']
`}
        />
        <p>
          最后两行就是长对话“突然失忆”的本质：<code>chat_history[-4:]</code> 只切下了最近 4 句，排第一的 <code>"我叫阿哲"</code> 根本没进这一轮的流水线。
          因此在实际工作里，一个话题聊完最好<strong>及时新开一个对话窗口</strong>，既省钱提速，也不会被旧记录稀释注意力。
        </p>
      </Board>

      {/* ══════════════ 五、黑话对照 ══════════════ */}
      <Board n={5} title="买显卡、挑模型时最常碰到的容量黑话">
        <JargonTable
          rows={[
            { term: '7B / 70B', plain: '70 亿 / 700 亿个参数旋钮（B = Billion）', step: '三 · 表 12-1' },
            { term: 'FP16 / BF16（半精度）', plain: '每个旋钮用 2 字节（16 个二进制位）存小数，是推理的标准精度', step: '三 · 第一笔账' },
            { term: '量化 Quantization（INT8 / INT4）', plain: '把旋钮小数压缩到 1 字节或 0.5 字节，牺牲微弱精度换显存大减', step: '四 · int4_gb' },
            { term: '混合专家 MoE', formula: 'Total 671B / Active 37B', plain: '总便签墙很大，但每个词只进最对口的几间小诊室，兼顾博学与速度', step: '三 · 表 12-1 末行' },
            { term: '上下文窗口 Context Window', formula: '8K / 128K / 1M Tokens', plain: '单次输入 + 输出最多能同时容纳的 Token 总数（1K ≈ 1000 Token）', step: '二 · 图 12-1 右卡' },
            { term: '平方复杂度 Quadratic Complexity', formula: 'O(n²)', plain: '长度翻 k 倍，自注意力计算量大约翻 k² 倍', step: '三 · 图 12-2' },
            { term: 'KV 缓存 KV Cache', plain: '把前文算好的 K 和 V 暂存在显存里供下一个字直接复用，用显存换吐字速度', step: '三 · 第二笔账末尾' },
            { term: '中间迷失 Lost in the Middle', plain: '超长文本里，模型对开头和结尾记得清，夹在中间的信息注意力被摊薄容易漏看', step: '三 · 聊久了为什么会忘事' },
          ]}
        />
      </Board>

      {/* ══════════════ 六、费曼自测 ══════════════ */}
      <Board n={6} title="自测一下：参数量和上下文再也不会混了吧？">
        <Feynman
          items={[
            {
              q: '朋友想在自己 16 GB 统一内存的电脑上本地跑一个开源模型，看中了某款 32B 模型和某款 8B（4-bit 量化）模型，问你该选哪个、能不能跑得动？',
              answer: (
                <p>
                  选 8B 量化版！8B 模型 4-bit 量化后旋钮只占约 4 GB，加上系统开销和上下文缓存绰绰有余，跑起来很流畅；
                  而 32B 就算压到 4-bit 也要约 16 GB，再加上操作系统和上下文缓存直接爆内存。
                </p>
              ),
              pitfalls: [
                {
                  wrong: '参数越大的模型一定在所有场景下都比小模型好用。',
                  right: '小模型（如 7B/8B）在格式提取、日常翻译、简单分类上既快又便宜；只有复杂多步推理和冷门专业知识才明显需要 70B 以上的大家伙。',
                },
              ],
            },
            {
              q: '“70B 模型的参数比 8B 多近十倍，所以 70B 一次能读的文章长度也肯定比 8B 长十倍！”这句话错在哪？',
              answer: (
                <p>
                  把“脑子里的手艺（参数量）”和“眼前的案板宽度（上下文窗口）”搞混了。一个 8B 小模型完全可以配一张 128K 的大案板去读长文档；
                  反过来早年的 70B 模型也有只配 4K 小案板的，两者是相互独立的指标。
                </p>
              ),
              pitfalls: [
                {
                  wrong: '上下文窗口写着 128K，意思是每次都能把 128K 塞得满满当当，又快又准还免费。',
                  right: '窗口只是“上限”。塞得越满，首字等待越慢、按 Token 计费越贵，而且中间的细节更容易被摊薄漏看——所以无关旧对话要勤开新窗口。',
                },
              ],
            },
            {
              q: '某聊天 App 提示“已记住你的职业是前端工程师”，关掉网页第二天重开新对话它还记得。这说明它昨晚专门为你微调了旋钮吗？',
              answer: (
                <p>
                  完全没有动旋钮！成百上千万用户共用同一份锁死的模型参数。App 只是把“用户是前端工程师”这几个字存进了普通业务数据库，
                  第二天你开新窗口时，后台自动把这行备忘偷偷拼在了输入提示词的最前面。
                </p>
              ),
              pitfalls: [
                {
                  wrong: '云端大模型给每个注册用户都单独保存了一份专属的几十亿参数副本。',
                  right: '一份 70B 参数就要上百 GB 显存，所有人共用同一台锁死旋钮的接龙机；你的个性化体验全靠第 ① 站塞进去的不同上下文实现——这就引出了下一篇的提示词工程！',
                },
              ],
            },
          ]}
        />
      </Board>
    </>
  )
}
