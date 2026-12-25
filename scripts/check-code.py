"""校验所有 CodeBlock：运行 code，比对 output 是否与真实打印结果一字不差。

支持两种写法（code 与 output 必须相邻）：
  <CodeBlock code={`...`} output={`...`} />
  { code: `...`, output: `...` }
"""
import glob
import re
import subprocess
import sys

PATTERN = re.compile(r"code(?:=\{|:\s*)`(.*?)`\}?\s*,?\s*output(?:=\{|:\s*)`(.*?)`", re.S)
bad = 0
total = 0
for f in sorted(glob.glob("src/**/*.tsx", recursive=True)):
    src = open(f, encoding="utf-8").read()
    for m in PATTERN.finditer(src):
        code = m.group(1).replace("\\\\", "\\").replace("\\`", "`").strip("\n")
        expected = m.group(2).replace("\\\\", "\\").strip()
        r = subprocess.run([sys.executable, "-c", code], capture_output=True, text=True)
        got = (r.stdout + r.stderr).strip()
        total += 1
        ok = got == expected
        bad += not ok
        lines = len(code.strip().splitlines())
        print(("OK  " if ok else "FAIL"), f"{lines:>2} 行", f, "|", code.strip().splitlines()[0][:44])
        if not ok:
            print("--- expected\n" + expected + "\n--- got\n" + got + "\n---")
print(f"checked: {total}, failures: {bad}")
sys.exit(1 if bad else 0)
