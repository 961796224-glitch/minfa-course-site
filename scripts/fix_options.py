import re
path = '/Users/landywang/kimi工作/minfa-graph/src/data/questions.ts'
src = open(path, encoding='utf-8').read()

fixed_ids = []

def fix_block(m):
    block = m.group(0)
    om = re.search(r'("options": \[)(.*?)(\n  \],)', block, re.S)
    if not om:
        return block
    opts = re.findall(r'"((?:[^"\\]|\\.)*)"', om.group(2))
    if not opts:
        return block
    new_opts = []
    changed = False
    for o in opts:
        parts = [p.strip() for p in re.split(r'[\s　]+(?=[A-E][.、．]\s*\S)', o) if p.strip()]
        if len(parts) > 1:
            changed = True
            new_opts.extend(parts)
        else:
            new_opts.append(o)
    if not changed:
        return block
    qid = re.search(r'"id": "([^"]*)"', block).group(1)
    fixed_ids.append((qid, len(new_opts)))
    body = ',\n'.join('   "%s"' % p for p in new_opts)
    return block[:om.start(2)] + '\n' + body + block[om.end(2):]

out = re.sub(r'\{\s*"id".*?\n \}', fix_block, src, flags=re.S)
open(path, 'w', encoding='utf-8').write(out)
print('修复题数:', len(fixed_ids))
print(fixed_ids)

blocks = re.findall(r'\{\s*"id".*?\n \}', out, re.S)
warn = 0
for b in blocks:
    qid = re.search(r'"id": "([^"]*)"', b).group(1)
    qt = re.search(r'"qtype": "([^"]*)"', b).group(1)
    om = re.search(r'"options": \[(.*?)\]', b, re.S)
    opts = re.findall(r'"((?:[^"\\]|\\.)*)"', om.group(1)) if om and om.group(1).strip() else []
    if qt in ('单选', '多选') and opts and not (3 <= len(opts) <= 5):
        print('选项数异常', qid, qt, len(opts)); warn += 1
    if qt in ('单选', '多选') and opts:
        ans = re.search(r'"answer": "((?:[^"\\]|\\.)*)"', b).group(1)
        mm = re.match(r'^([A-E]{1,5})', ans)
        if mm and max(mm.group(1)) >= chr(65 + len(opts)):
            print('答案超出选项范围', qid, mm.group(1), len(opts)); warn += 1
print('校验警告:', warn)
