import {
  Analogy, Board, Callout, CodeBlock, DataTable, Feynman, Figure, JargonTable, MathBoost, OneLiner, Term, TokenChip, VectorTable,
} from '../components/content'
import { cv } from '../lib/color'

/* ═══════════════════════════════════════════════════════
 * 第 8 节　知识库与叠罗汉：FFN 前馈网络与多层 Transformer
 * 因果链：注意力只能搬运句子里已有的信息，“好”不在句子里
 *        → 每层再接一个神经网络（FFN），像一面“知识便签墙”
 *        → 主线：新“很”对上暗号，被补上 正面感 2.0、冷热感 0.8
 *        → 注意力 + FFN = 一层；叠几十层；每层都“加回自己”
 * 数字承接第 7 节，输出交给第 9 节：[0.6, 0.32, 0, 1.2, 2.0, 0.8]
 * ═══════════════════════════════════════════════════════ */

/** 图 8-2：一层 Transformer 的结构 */
function LayerDiagram() {
  const block = (color: string, title: string, sub: string) => (
    <div style={cv(color)} className="c-tint rounded-lg border-2 px-4 py-2 text-center">
      <div className="c-text text-[0.95rem] font-bold">{title}</div>
      <div className="text-xs text-ink-3">{sub}</div>
    </div>
  )
  const plus = (text: string) => (
    <div className="flex items-center justify-center gap-2 text-xs text-ink-3">
      <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-ink-3/60 font-bold text-ink-2">+</span>
      {text}
    </div>
  )
  const arrow = <div className="text-center text-ink-3">↓</div>
  return (
    <div className="mx-auto flex max-w-md items-stretch gap-4">
      <div className="flex-1 space-y-1.5">
        <div className="rounded-lg border border-line bg-paper-2 px-4 py-2 text-center text-[0.9rem] text-ink">每个词的特征表（进入这一层）</div>
        {arrow}
        {block('var(--st-attention)', '④ 自注意力', '词与词之间交换信息')}
        {plus('加回原来的特征表（残差连接）')}
        {arrow}
        {block('var(--st-ffn)', '⑤ 前馈网络 FFN', '每个词自己去“知识便签墙”查一遍')}
        {plus('再加回一次')}
        {arrow}
        <div className="rounded-lg border border-line bg-paper-2 px-4 py-2 text-center text-[0.9rem] text-ink">更新后的特征表（交给下一层）</div>
      </div>
      <div className="flex w-16 flex-col items-center justify-center rounded-lg border-2 border-dashed border-ink-3/50 text-center">
        <div className="font-serif text-xl font-bold text-ink">×32</div>
        <div className="mt-1 text-[0.68rem] leading-tight text-ink-3">同样的层叠几十次</div>
      </div>
    </div>
  )
}

export default function Chapter08() {
  return (
    <>
      {/* ══════════════ 一、先看卡点 ══════════════ */}
      <Board n={1} title="注意力只会搬运句子里已有的信息，可“好”不在句子里">
        <p>
          经过上一节，“很”变成了 <code>[0.6, 0.32, 0.0, 1.2]</code>：它知道了自己在形容天气。可是要猜出下一个字“好”，光知道这些还不够。
          自注意力做的事说到底是<strong>在句子内部搬运信息</strong>，把“天气”的信息搬给“很”。而答案“好”，根本不在句子里。
        </p>
        <DataTable
          no="8-1"
          caption="正确答案都来自模型“背过”的知识，不在前文里"
          columns={[
            { key: 'q', label: '前文', mono: true },
            { key: 'a', label: '下一个字 / 词', mono: true, align: 'center', highlight: true },
            { key: 'from', label: '答案从哪来' },
          ]}
          rows={[
            { q: '今天天气很', a: '好', from: '常识：说天气“很……”，最常见的是“很好”' },
            { q: '水烧到 100 摄氏度就会', a: '沸腾', from: '物理常识' },
            { q: '中国的首都是', a: '北京', from: '地理知识' },
          ]}
        />
        <p>
          注意力就像一个很会读题的学生，能把题目里的条件串起来；可如果他脑子里没背过知识，读懂了题也答不出来。
        </p>
        <Callout kind="problem" title="卡点总结">
          <p>
            模型需要一个<strong>存放世界知识的地方</strong>，以及一种“读到某种内容，就把相关知识调出来”的机制。
            而且这件事要在每个词上反复做很多遍，才能从简单的搭配一路加工到复杂的推理。
          </p>
        </Callout>
      </Board>

      {/* ══════════════ 二、讲透本质 ══════════════ */}
      <Board n={2} title="每层再接一面“知识便签墙”，然后叠几十层">
        <OneLiner>
          <strong>
            <Term id="ffn">前馈网络（FFN）</Term> = 每一层里紧跟在注意力后面的一个神经网络（就是第 3 节那种），它对每个词的特征表单独加工：
            成千上万个“知识开关”检查特征表里有没有自己的暗号，对上了就亮，把对应的知识加进特征表。
          </strong>
          “注意力 + FFN”组成一层 <Term id="transformer">Transformer</Term>，大模型把这样的层叠几十次。
        </OneLiner>

        <Analogy
          title="资深编辑的便签墙"
          scene={
            <>
              <p>
                一位资深编辑的墙上贴满了便签，每张都写着“如果看到 <b>××</b>，就补充 <b>△△</b>”：
                “看到说天气、又带着‘很’→ 补充：后面多半是好评”“看到说天气 → 补充：常聊冷热”“看到食物 → 补充：可能在说好不好吃”。
              </p>
              <p>稿子递过来，编辑扫一眼墙：对上暗号的便签亮起来，内容就被补写到稿子边上；对不上的，安安静静不发言。</p>
            </>
          }
          limit={
            <>
              <p>
                真实的 FFN 每层有<strong>上万张</strong>便签，暗号和内容都是一排排数字，是训练拧出来的。绝大多数便签不像“天气 → 好评”这样能用一句人话说清。
              </p>
              <p>
                而且知识不是“一张便签存一条”：一条知识往往分散在许多便签里，一张便签也会参与很多条知识。“便签墙”只是研究者理解 FFN 的一种比喻。
              </p>
            </>
          }
          ground={
            <>
              <p>
                落回电脑里，一张便签就是第 3 节的<strong>一个神经元</strong>：
                “对暗号” = 特征表和暗号做加权求和，再减去一个门槛；“亮不亮” = 过 ReLU 筛子，负数变 0；
                “补写内容” = 亮度 × 便签内容（另一排数字），再加回特征表。暗号、门槛、内容，全是旋钮。
              </p>
            </>
          }
        />
      </Board>

      {/* ══════════════ 三、图文推演 ══════════════ */}
      <Board n={3} title="“很”走过便签墙：被补上“正面感”和“冷热感”">
        <h3>准备：把特征表画全</h3>
        <p>
          之前为了简单，我们只画了特征表的 4 格。其实它后面还有很多格，一直是 0，正等着后面的零件往里写东西。
          现在把其中两格也画出来：<b>正面感</b>（后面是不是好评）和<b>冷热感</b>（是不是在聊冷热）。经过注意力的“很”是：
        </p>
        <Figure no="8-1" caption="经过第 7 节之后的“很”，后两格目前还是 0">
          <VectorTable
            max={1.2}
            rows={[{ label: '注意力之后', word: '很', values: [0.6, 0.32, 0.0, 1.2, 0.0, 0.0] }]}
          />
        </Figure>

        <h3>三张便签</h3>
        <DataTable
          no="8-2"
          caption="便签的暗号、门槛和内容（6 格依次是：天气 / 时间 / 食物 / 程度 / 正面 / 冷热；数字为教学设计）"
          columns={[
            { key: 'n', label: '便签', nowrap: true },
            { key: 'key', label: '暗号', mono: true },
            { key: 'bias', label: '门槛', align: 'center' },
            { key: 'value', label: '对上后补充', mono: true },
          ]}
          rows={[
            { n: 'A：天气 + 程度 → 正面评价', key: '[1, 0, 0, 1, 0, 0]', bias: '−1.0', value: '正面感 +2.5' },
            { n: 'B：说天气 → 常谈冷热', key: '[1, 0, 0, 0, 0, 0]', bias: '−0.2', value: '冷热感 +2.0' },
            { n: 'C：食物 → 好吃', key: '[0, 0, 1, 0, 0, 0]', bias: '−0.5', value: '正面感 +1.0' },
          ]}
        />
        <p>“门槛”是一个负数偏置：只有匹配分超过门槛，便签才会亮。比如便签 A 要求“天气感 + 程度感”加起来超过 1，也就是两样都得有。</p>

        <h3>第一步：对暗号——加权求和，再减去门槛</h3>
        <DataTable
          no="8-3"
          caption="“很”的特征表和每张便签的暗号做加权求和"
          columns={[
            { key: 'n', label: '便签', nowrap: true },
            { key: 'calc', label: '计算', mono: true },
            { key: 'm', label: '匹配分', align: 'center' },
            { key: 'b', label: '过筛子后 = 亮度', align: 'center', highlight: true },
          ]}
          rows={[
            { n: 'A', calc: '0.6×1 + 1.2×1 − 1.0', m: '0.8', b: '0.8' },
            { n: 'B', calc: '0.6×1 − 0.2', m: '0.4', b: '0.4' },
            { n: 'C', calc: '0.0×1 − 0.5', m: '−0.5', b: '0（不亮）' },
          ]}
        />
        <MathBoost topic="max0" title="又是那道筛子：max(0, x)">
          <p>
            和第 3 节的“评委”一模一样：匹配分是负数就变成 0。便签 C 要找食物，可“今天天气很”里没有食物，匹配分 −0.5，过筛子后是 0，于是它不发言。
            正是这道筛子，让每张便签只在“对上暗号”时才起作用。
          </p>
        </MathBoost>

        <h3>第二步：亮度 × 内容，加回特征表</h3>
        <p>便签 A 亮度 0.8，补充 0.8 × 2.5 = 2.0 的正面感；便签 B 亮度 0.4，补充 0.4 × 2.0 = 0.8 的冷热感；便签 C 不亮，什么也不补。</p>
        <Figure no="8-2" caption="FFN 前后的“很”：后两格被写进了知识">
          <VectorTable
            max={2}
            rows={[
              { label: '原来的', word: '很', values: [0.6, 0.32, 0.0, 1.2, 0.0, 0.0] },
              { label: '+ 便签 A', values: [0.0, 0.0, 0.0, 0.0, 2.0, 0.0], note: '0.8 × 2.5' },
              { label: '+ 便签 B', values: [0.0, 0.0, 0.0, 0.0, 0.0, 0.8], note: '0.4 × 2.0' },
              { label: '= 新的', word: '很', values: [0.6, 0.32, 0.0, 1.2, 2.0, 0.8], highlight: [4, 5] },
            ]}
          />
        </Figure>
        <p>
          现在，“很”的特征表里多了两条从“记忆”中调出来的信息：<strong>后面很可能是一个正面评价（2.0），也可能在聊冷热（0.8）</strong>。
          这两条信息都不在原句里，是 FFN 的旋钮在训练中“背”下来的。下一节就会看到，它们怎么变成“好”“热”“冷”的概率。
        </p>

        <h3>一层 = 注意力 + FFN</h3>
        <p>把第 7 节和这一节拼起来，就是 Transformer 的一层：</p>
        <Figure no="8-3" caption="一层 Transformer：先交换信息，再查知识；每一步都把结果加回原来的特征表">
          <LayerDiagram />
        </Figure>
        <DataTable
          no="8-4"
          caption="两个零件的分工"
          columns={[
            { key: 'k', label: '', nowrap: true },
            { key: 'att', label: '④ 自注意力' },
            { key: 'ffn', label: '⑤ 前馈网络 FFN' },
          ]}
          rows={[
            { k: '看谁', att: '看句子里的其他词', ffn: '只看自己这一个词的特征表' },
            { k: '做什么', att: '把别的词的信息搬过来', ffn: '从旋钮里调出背过的知识补进来' },
            { k: '比喻', att: '读题：把条件串起来', ffn: '回忆：想起相关知识' },
            { k: '旋钮占比', att: '每层约 1/3', ffn: '每层约 2/3（知识主要存在这里）' },
          ]}
        />

        <h3>为什么要叠几十层</h3>
        <p>
          一层只能做一点点加工。像“小明比小红高，小红比小刚高，最矮的是”这种题，要先弄清每句话谁比谁高，再把两句话串起来，最后得出“小刚”，
          一层根本做不完。叠很多层，就像流水线上的许多道工序：
        </p>
        <DataTable
          no="8-5"
          caption="研究者观察到的大致分工（只是粗略趋势，不是严格划分）"
          columns={[
            { key: 'l', label: '层的位置', nowrap: true },
            { key: 'do', label: '大致在处理' },
          ]}
          rows={[
            { l: '靠前的层', do: '词语搭配、语法：“很”后面接形容词，“天气”是名词' },
            { l: '中间的层', do: '词义和关系：谁在形容谁，“苹果”是水果还是手机' },
            { l: '靠后的层', do: '更抽象的推理，并把结果整理成“下一个字该是什么”的形状' },
          ]}
        />
        <p>
          每一层都把结果<strong>加回</strong>原来的特征表，而不是推倒重写，这就是<Term id="residual">残差连接</Term>。
          好处有两个：前面的信息不会在几十层加工中丢失；训练时，“该往哪拧”的信号也能顺着这条“直通路”传回最前面的层，几十层叠起来依然好训练。
        </p>
        <p className="text-[0.93rem] text-ink-3">
          本节我们只算了一层。为了让数字前后衔接，下一节假设其余各层没有再改动“很”的特征表；真实模型里每一层都会继续加工它。
        </p>

        <h3>Transformer 全貌</h3>
        <p>
          到这里，接龙机内部的结构就齐了：切词 → 查特征表 → <b>[自注意力 + FFN] × 几十层</b> → 第 ⑥ 站猜下一个字。
          中间那一段，就是大名鼎鼎的 Transformer。主线例句的“很”走完它，带着
          <span className="mx-1 inline-flex align-middle"><TokenChip text="很" tone={3} size="sm" /></span>
          <code>[0.6, 0.32, 0.0, 1.2, 2.0, 0.8]</code> 来到了最后一站。
        </p>
      </Board>

      {/* ══════════════ 四、Python 说明书 ══════════════ */}
      <Board n={4} title="三张便签的 FFN，20 行出头">
        <p>
          <code>relu</code> 还是第 3 节那道筛子。每张便签用一个字典表示：暗号 <code>key</code>、门槛 <code>bias</code>、内容 <code>value</code>。
          循环里的三步，就是表 8-3 和图 8-2 的计算。
        </p>
        <CodeBlock
          title="FFN：逐张便签对暗号、过筛子、补充知识"
          code={`
def relu(number):                                          # 第 3 节的筛子：负数变 0
    if number < 0:                                         # 负数
        return 0                                           #   变成 0（便签不亮）
    return number                                          # 正数原样返回
features = [0.6, 0.32, 0.0, 1.2, 0.0, 0.0]                 # “很”经过注意力后的特征表：[天气, 时间, 食物, 程度, 正面, 冷热]
notes = [                                                  # 三张“知识便签”：暗号 key、门槛 bias、要补充的内容 value
    {"name": "天气+程度→正面评价", "key": [1, 0, 0, 1, 0, 0], "bias": -1.0, "value": [0, 0, 0, 0, 2.5, 0]},  # 便签 A
    {"name": "说天气→常谈冷热", "key": [1, 0, 0, 0, 0, 0], "bias": -0.2, "value": [0, 0, 0, 0, 0, 2.0]},  # 便签 B
    {"name": "食物→好吃", "key": [0, 0, 1, 0, 0, 0], "bias": -0.5, "value": [0, 0, 0, 0, 1.0, 0]},  # 便签 C
]                                                          # 真实 FFN 有上万张这样的便签
new_features = features[:]                                 # 复制一份，准备往里补充内容
for note in notes:                                         # 逐张便签检查
    match = note["bias"]                                   # 从门槛开始
    for d in range(6):                                     # 加权求和：特征表 × 暗号
        match = match + features[d] * note["key"][d]       #   逐格相乘再累加
    brightness = relu(match)                               # 过筛子：对不上暗号就是 0
    for d in range(6):                                     # 亮度 × 便签内容，加进特征表（残差连接）
        new_features[d] = new_features[d] + brightness * note["value"][d]  #   逐格累加
    print(note["name"], "：匹配分", round(match, 2), "→ 亮度", round(brightness, 2))  # 打印每张便签
rounded = []                                               # 整理成两位小数，方便阅读
for x in new_features:                                     # 逐格
    rounded.append(round(x, 2))                            # 四舍五入
print("FFN 之后的“很”：", rounded)                          # 打印加工后的特征表
`}
          output={`
天气+程度→正面评价 ：匹配分 0.8 → 亮度 0.8
说天气→常谈冷热 ：匹配分 0.4 → 亮度 0.4
食物→好吃 ：匹配分 -0.5 → 亮度 0
FFN 之后的“很”： [0.6, 0.32, 0.0, 1.2, 2.0, 0.8]
`}
        />
        <p>
          <code>features[:]</code> 的意思是“复制一份列表”，这样对暗号时用的始终是原来的特征表，补充的内容写进副本。
          把这段代码和上一节的注意力代码放进一个 <code>for layer in range(32)</code> 循环里轮流执行，就是一个 32 层 Transformer 的骨架。
        </p>
      </Board>

      {/* ══════════════ 五、黑话对照 ══════════════ */}
      <Board n={5} title="FFN 与 Transformer 的黑话">
        <JargonTable
          rows={[
            { term: '前馈网络 FFN / MLP', plain: '每层里注意力后面的那个神经网络，对每个词单独加工', step: '三 · 整个便签墙' },
            { term: 'FFN 的计算', formula: 'FFN(x) = W₂ · ReLU(W₁·x + b)', plain: '对暗号（W₁ 和门槛 b）→ 过筛子 → 乘内容（W₂）', step: '三 · 第一、二步' },
            { term: '隐藏层宽度', formula: 'd_ff ≈ 4 × d_model', plain: '便签的数量，通常是特征表格数的 4 倍左右', step: '二 · 类比边界' },
            { term: '键值记忆 Key-Value Memory', plain: '把 FFN 看成“暗号 → 内容”记忆的一种研究解读', step: '二 · 便签墙' },
            { term: 'Transformer 层 / 块 Block', plain: '注意力 + FFN（各带一次“加回”）', step: '三 · 图 8-3' },
            { term: '残差连接 Residual Connection', formula: 'x + f(x)', plain: '结果加回原特征表，不推倒重写', step: '三 · 第二步、图 8-3' },
            { term: '残差流 Residual Stream', plain: '那排被各层不断“加一点”的特征表', step: '三 · 图 8-2' },
            { term: '层归一化 LayerNorm', plain: '每层开头把特征表的数值大小拉回正常范围，防止越加越大（不影响理解）', step: '三 · 图 8-3 的细节' },
            { term: '层数 Number of Layers', formula: 'n_layers = 32 / 80 …', plain: '同样的层叠了多少次', step: '三 · 为什么要叠几十层' },
            { term: 'GELU / SwiGLU', plain: '比 ReLU 更平滑的筛子改良版，作用相同', step: '三 · 数学补给' },
            { term: '仅解码器 Decoder-only', plain: 'GPT 这类接龙模型的结构：只往前看的 Transformer 层叠起来', step: '三 · Transformer 全貌' },
          ]}
        />
      </Board>

      {/* ══════════════ 六、费曼自测 ══════════════ */}
      <Board n={6} title="你能讲清楚“知识存在哪”吗？">
        <Feynman
          items={[
            {
              q: '朋友问：“Transformer 里的注意力和 FFN 有什么区别？”你能用两句话讲清楚吗？',
              answer: (
                <p>
                  注意力负责“词和词之间交换信息”，让每个词知道上下文；FFN 负责“每个词自己查知识”，把背过的常识补进特征表。
                  一个像读题，一个像回忆，两者轮流做，组成一层。
                </p>
              ),
              pitfalls: [
                {
                  wrong: 'FFN 也会看句子里的其他词。',
                  right: 'FFN 对每个词单独计算，只看这个词自己的特征表。词与词之间的交流只发生在注意力里。',
                },
              ],
            },
            {
              q: '大模型“背过”的知识，比如“中国的首都是北京”，存在哪里？',
              answer: (
                <p>
                  存在旋钮里，尤其是各层 FFN 的旋钮（暗号和内容），它们占了每层约三分之二的旋钮。
                  但知识不是一条条记录：一条知识分散在许多旋钮里，一个旋钮也参与很多条知识。
                </p>
              ),
              pitfalls: [
                {
                  wrong: '模型里有一个知识库，“北京”这条知识存在某个固定位置，可以直接查到或删掉。',
                  right: '知识是“揉”进几十亿个旋钮里的，没有一条条的记录。所以想精确地删除或修改某条知识，至今都很难。',
                },
              ],
            },
            {
              q: '为什么要叠几十层？每一层都把特征表重新算一遍吗？',
              answer: (
                <p>
                  一层只能做一点加工，复杂的理解和推理需要很多道工序接力完成。每一层都不是重写，而是把自己的结果“加”到原来的特征表上（残差连接），
                  所以前面的信息不会丢，几十层叠起来也能稳定训练。
                </p>
              ),
              pitfalls: [
                {
                  wrong: '层数越多，模型一定越聪明。',
                  right: '层数多能做更多道加工，但还要配合足够的训练数据和合适的宽度；而且层数越多，运行越慢、越贵（第 12 节）。',
                },
              ],
            },
          ]}
        />
      </Board>
    </>
  )
}
