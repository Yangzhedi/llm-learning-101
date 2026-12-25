"""全站一致性体检：检查已完成章节是否守住全书的结构与数字约定。

用法：npm run audit（或 python3 scripts/audit.py）
检查项：
  1. 已完成章节必须按顺序包含 6 个板块（Board n=1..6，各一次）
  2. <Term id> 必须在词典里；<MathBoost topic> 必须在数学小抄里
  3. Python 说明书（第四板块的代码）10~25 行，每行带 # 注释，不用数学缩写变量名
  4. 图 / 表编号在每节内连续、不重复，且以本节编号开头
  5. 费曼自测 2~3 题，每题 1~2 条易混误区
  6. 主线数字链：Token 编号、特征表、注意力输出、FFN 输出、打分、概率在各节之间完全一致
"""
import glob
import re
import sys

problems = []


def fail(msg):
    problems.append(msg)


src_glossary = open("src/data/glossary.ts", encoding="utf-8").read()
glossary_ids = set(re.findall(r"id: '([\w-]+)'", src_glossary))
src_math = open("src/pages/MathSheet.tsx", encoding="utf-8").read()
math_ids = set(re.findall(r"^\s+id: '([\w-]+)'", src_math, re.M))
src_cur = open("src/data/curriculum.ts", encoding="utf-8").read()
done = re.findall(r"id: '(\d\d)'(?:(?!id: ').)*?status: 'done'", src_cur, re.S)

BANNED = re.compile(r"\b(W_\w+|x_i|\w+_t|logits\w*|[A-Z])\s*=")

for cid in done:
    path = f"src/chapters/ch{cid}.tsx"
    s = open(path, encoding="utf-8").read()
    # 1. 六板块
    boards = [int(n) for n in re.findall(r"<Board n=\{(\d)\}", s)]
    if boards != [1, 2, 3, 4, 5, 6]:
        fail(f"ch{cid}: 板块顺序应为 1..6，实际 {boards}")
    # 2. 术语与数学补给
    for t in re.findall(r'<Term id="([\w-]+)"', s):
        if t not in glossary_ids:
            fail(f"ch{cid}: 词典里没有 Term id={t}")
    for t in re.findall(r'<MathBoost topic="([\w-]+)"', s):
        if t not in math_ids:
            fail(f"ch{cid}: 数学小抄里没有 topic={t}")
    # 3. Python 说明书
    b4 = s.split("<Board n={4}")[1].split("<Board n={5}")[0] if "<Board n={4}" in s else ""
    codes = re.findall(r"code=\{`(.*?)`\}", b4, re.S)
    if len(codes) != 1:
        fail(f"ch{cid}: 第四板块应有且只有 1 段代码，实际 {len(codes)}")
    for code in codes:
        lines = [l for l in code.strip("\n").splitlines() if l.strip()]
        if not 10 <= len(lines) <= 25:
            fail(f"ch{cid}: Python 说明书 {len(lines)} 行，应为 10~25 行")
        for l in lines:
            if "#" not in l:
                fail(f"ch{cid}: 代码行缺中文注释 → {l.strip()[:50]}")
            m = BANNED.search(re.sub(r'"[^"]*"', '""', l.split("#")[0]))
            if m:
                fail(f"ch{cid}: 疑似数学缩写变量名 {m.group(1)} → {l.strip()[:50]}")
        if "import " in code:
            fail(f"ch{cid}: Python 说明书不应 import 任何库")
    # 4. 图表编号
    for kind, tag in (("图", "Figure"), ("表", "DataTable")):
        nums = re.findall(rf'<{tag}\s[^>]*?no="(\d+)-(\d+)"', s, re.S)
        seq = [int(b) for a, b in nums]
        if any(a != str(int(cid)) for a, b in nums):
            fail(f"ch{cid}: {kind}编号前缀应为 {int(cid)}，实际 {nums}")
        if seq != list(range(1, len(seq) + 1)):
            fail(f"ch{cid}: {kind}编号不连续 {seq}")
    # 5. 费曼自测
    b6 = s.split("<Board n={6}")[1] if "<Board n={6}" in s else ""
    qs = b6.count("q: ")
    if not 2 <= qs <= 3:
        fail(f"ch{cid}: 费曼自测应 2~3 题，实际 {qs}")
    for block in b6.split("q: ")[1:]:
        n = block.count("wrong:")
        if not 1 <= n <= 2:
            fail(f"ch{cid}: 某道费曼题的误区数为 {n}，应为 1~2")

# 6. 主线数字链
def read(cid):
    return open(f"src/chapters/ch{cid}.tsx", encoding="utf-8").read()

CHAIN = [
    ("Token 编号", ["05", "06", "09"], ["1234", "5678", "90"]),
    ("“今天”特征表", ["06", "07"], ["[0.0, 1.0, 0.0, 0.0]"]),
    ("“天气”特征表", ["06", "07"], ["[1.0, 0.2, 0.0, 0.0]"]),
    ("“很”特征表", ["06", "07", "09"], ["[0.0, 0.0, 0.0, 1.0]"]),
    ("注意力输出", ["07", "08", "09"], ["[0.6, 0.32, 0.0, 1.2]"]),
    ("FFN 输出", ["08", "09"], ["[0.6, 0.32, 0.0, 1.2, 2.0, 0.8]"]),
    ("“好”的编号", ["05", "09"], ["321"]),
    ("默认概率表回扣", ["04", "09", "11", "13"], ["0.62", "0.15"]),
    ("主线 3 词注意力次数", ["12"], ["pair_checks / 6"]),
]

expected_all = [f"{i:02d}" for i in range(1, 16)]
if done != expected_all:
    fail(f"全书 15 节应全部为 done，当前 done={done}")
for name, chapters, needles in CHAIN:
    for cid in chapters:
        if cid not in done:
            continue
        s = read(cid)
        for n in needles:
            if n not in s:
                fail(f"数字链断裂：{name} {n} 没有出现在 ch{cid}")

pipe = open("src/data/pipeline.ts", encoding="utf-8").read()
for n in ["1234", "5678", "90", "321", "[1.0, 0.2, 0.0, 0.0]", "60%", "2.0", "好 62%"]:
    if n not in pipe:
        fail(f"pipeline.ts 的站点示例缺少 {n}")
ch04 = read("04")
for n in ["['好', 62]", "['热', 15]", "['冷', 10]", "['不', 5]", "['差', 3]"]:
    if n not in ch04:
        fail(f"第 4 节图 4-1 的概率与第 9 节表 9-4 对不上：缺 {n}")

print(f"已完成章节：{', '.join(done)}")
if problems:
    print(f"发现 {len(problems)} 个问题：")
    for p in problems:
        print("  ✗", p)
    sys.exit(1)
print("✓ 全部通过")
