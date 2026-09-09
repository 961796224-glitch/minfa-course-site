import re
src = open('/Users/landywang/kimi工作/minfa-graph/src/data/questions.ts', encoding='utf-8').read()
blocks = re.findall(r'\{\s*"id".*?\n \}', src, re.S)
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
        if not mm:
            print('答案无法解析', qid); warn += 1
print('题目总数:', len(blocks), '| 校验警告:', warn)
