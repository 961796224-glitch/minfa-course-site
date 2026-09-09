# -*- coding: utf-8 -*-
"""从 questions.ts 生成《民法总论题库》Word 文档（277 题，附答案解析）"""
import json
import re
import sys

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor

SRC = '/Users/landywang/kimi工作/minfa-graph/src/data/questions.ts'
OUT = '/Users/landywang/kimi工作/民法总论题库（附答案解析·277题）.docx'

# ---------- 解析 questions.ts ----------
lines = open(SRC, encoding='utf-8').read().splitlines()

def extract_array(start_marker):
    start = next(i for i, l in enumerate(lines) if l.startswith(start_marker))
    end = next(i for i in range(start + 1, len(lines)) if lines[i].rstrip() == ']')
    text = lines[start]
    text = text[text.rindex('['):]
    return json.loads('\n'.join([text] + lines[start + 1:end + 1]))

questions = extract_array('export const questions: QuestionItem[]')
sec_list = extract_array('export const sectionMeta: SectionMeta[]')
sec_meta = {s['sec']: s for s in sec_list}

CN_NUM = ['一', '二', '三', '四', '五', '六', '七']
chapters = {}
for q in questions:
    ch = q['sec'].split('.')[0]
    chapters.setdefault(ch, []).append(q)

# ---------- 样式辅助 ----------
NAVY = RGBColor(0x16, 0x23, 0x3F)
BLUE = RGBColor(0x2C, 0x4A, 0x70)
GRAY = RGBColor(0x6B, 0x64, 0x55)

def set_font(run, name_ascii='Times New Roman', name_ea='宋体', size=12, bold=False, color=None):
    run.font.name = name_ascii
    run.font.size = Pt(size)
    run.font.bold = bold
    if color is not None:
        run.font.color.rgb = color
    rPr = run._element.get_or_add_rPr()
    rFonts = rPr.find(qn('w:rFonts'))
    if rFonts is None:
        rFonts = OxmlElement('w:rFonts')
        rPr.append(rFonts)
    rFonts.set(qn('w:eastAsia'), name_ea)

def para(doc, text='', size=12, bold=False, color=None, ea='宋体', align=None,
         indent_first=False, space_before=0, space_after=6, style=None):
    p = doc.add_paragraph(style=style)
    if align is not None:
        p.alignment = align
    pf = p.paragraph_format
    pf.space_before = Pt(space_before)
    pf.space_after = Pt(space_after)
    pf.line_spacing = 1.3
    if indent_first:
        pf.first_line_indent = Pt(size * 2)
    if text:
        r = p.add_run(text)
        set_font(r, size=size, bold=bold, color=color, name_ea=ea)
    return p

def heading(doc, text, level, size, color=NAVY):
    p = doc.add_heading('', level=level)
    p.paragraph_format.space_before = Pt(18 if level == 1 else 12)
    p.paragraph_format.space_after = Pt(8)
    r = p.add_run(text)
    set_font(r, name_ascii='Times New Roman', name_ea='黑体', size=size, bold=True, color=color)
    return p

# ---------- 文档 ----------
doc = Document()
# A4
sec0 = doc.sections[0]
sec0.page_width, sec0.page_height = Cm(21.0), Cm(29.7)
sec0.top_margin = sec0.bottom_margin = Cm(2.54)
sec0.left_margin = sec0.right_margin = Cm(2.8)

# 页脚页码
footer_p = sec0.footer.paragraphs[0]
footer_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
fld = OxmlElement('w:fldSimple')
fld.set(qn('w:instr'), ' PAGE ')
footer_p._element.append(fld)
# 页眉
header_p = sec0.header.paragraphs[0]
header_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
hr = header_p.add_run('民法总论题库 · 桂林电子科技大学法学院《民事法律诊所》项目式课程群')
set_font(hr, size=9, color=GRAY)

# ---------- 封面 ----------
for _ in range(6):
    para(doc, '')
para(doc, '民法总论题库', size=36, bold=True, color=NAVY, ea='黑体',
     align=WD_ALIGN_PARAGRAPH.CENTER, space_after=12)
para(doc, '（知识点全覆盖增强版 · 附参考答案与解析）', size=16, color=NAVY, ea='楷体',
     align=WD_ALIGN_PARAGRAPH.CENTER, space_after=24)
para(doc, '共 277 题 · 覆盖民法总论七章全部节级知识点', size=13, color=GRAY,
     align=WD_ALIGN_PARAGRAPH.CENTER, space_after=4)
para(doc, '题型：单选 / 多选 / 判断 / 名词解释 / 简答 / 辨析 / 论述 / 案例分析', size=12, color=GRAY,
     align=WD_ALIGN_PARAGRAPH.CENTER, space_after=48)
para(doc, '桂林电子科技大学法学院', size=14, bold=True, color=NAVY, ea='黑体',
     align=WD_ALIGN_PARAGRAPH.CENTER, space_after=4)
para(doc, '《民事法律诊所》项目式课程群 · 民法学1（民法总论）配套教学资源', size=12, color=GRAY,
     align=WD_ALIGN_PARAGRAPH.CENTER, space_after=4)
para(doc, '2026 年 9 月', size=12, color=GRAY, align=WD_ALIGN_PARAGRAPH.CENTER)
doc.add_page_break()

# ---------- 使用说明 ----------
heading(doc, '使用说明', 1, 16)
notes = [
    '一、本题库依据马工程重点教材《民法学》（第二版）第一编"总则"编写，覆盖民法的基本原理、民事主体、民事权利、民事法律行为、代理、民事责任、诉讼时效与期间共七章。',
    '二、题目来源包括历年研究生入学考试题、法考改编题、期末试题（2324A/B、2122A 等卷别）及自编补充题，每题均标注对应考点与出处。',
    '三、客观题（单选、多选、判断）附标准答案及逐项解析；主观题（名词解释、简答、辨析、论述、案例分析）附参考答案与评分要点。',
    '四、本题库与课程网站"在线自测"模块同步：网站支持随机组卷、自动判分与错题重练，建议课前预习、课后自测配合使用。',
]
for t in notes:
    para(doc, t, size=12, indent_first=True, space_after=8)

# 章节总览
heading(doc, '章节总览', 1, 16)
for ch in sorted(chapters, key=int):
    qs = chapters[ch]
    title = sec_meta[qs[0]['sec']]['chapterTitle']
    para(doc, f'第{CN_NUM[int(ch)-1]}章　{title}（{len(qs)} 题）', size=12, indent_first=True, space_after=4)
doc.add_page_break()

# ---------- 正文 ----------
qn_global = 0
for ch in sorted(chapters, key=int):
    qs = chapters[ch]
    title = sec_meta[qs[0]['sec']]['chapterTitle']
    heading(doc, f'第{CN_NUM[int(ch)-1]}章　{title}', 1, 18)

    cur_sec = None
    for q in qs:
        if q['sec'] != cur_sec:
            cur_sec = q['sec']
            sm = sec_meta.get(cur_sec, {})
            sec_title = sm.get('title') or sm.get('chapterTitle', '')
            heading(doc, f'{cur_sec}　{sec_title}', 2, 14)
        qn_global += 1
        # 题干
        stem_p = para(doc, '', space_before=6, space_after=4)
        r1 = stem_p.add_run(f'{qn_global}．【{q["qtype"]}】')
        set_font(r1, size=12, bold=True, color=NAVY, name_ea='黑体')
        r2 = stem_p.add_run(q['stem'])
        set_font(r2, size=12)
        # 选项
        for op in q['options']:
            para(doc, op, size=12, space_after=2).paragraph_format.left_indent = Pt(21)
        # 考点与出处
        meta = []
        if q.get('point'):
            meta.append(f'考点：{q["point"]}')
        if q.get('source'):
            meta.append(f'出处：{q["source"]}')
        if meta:
            para(doc, '　'.join(meta), size=9, color=GRAY, space_after=2).paragraph_format.left_indent = Pt(21)
        # 答案
        ans_p = para(doc, '', space_after=10)
        ans_p.paragraph_format.left_indent = Pt(21)
        r3 = ans_p.add_run('【参考答案与解析】')
        set_font(r3, size=10.5, bold=True, color=BLUE)
        r4 = ans_p.add_run(q['answer'])
        set_font(r4, size=10.5, color=BLUE)

doc.save(OUT)
print('saved:', OUT, '| 题目数:', qn_global)
