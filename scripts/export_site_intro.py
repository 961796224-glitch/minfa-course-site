# -*- coding: utf-8 -*-
"""生成《民事法律诊所》项目式课程群课程网站介绍 Word 文档（附页面截图）"""
from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor

OUT = '/Users/landywang/kimi工作/课程群课程网站介绍.docx'
SHOTS = '/Users/landywang/kimi工作/site-shots'

NAVY = RGBColor(0x16, 0x23, 0x3F)
GRAY = RGBColor(0x6B, 0x64, 0x55)
AMBER = RGBColor(0xC0, 0x8A, 0x2E)

def set_font(run, size=12, bold=False, color=None, ea='宋体', ascii_='Times New Roman'):
    run.font.name = ascii_
    run.font.size = Pt(size)
    run.font.bold = bold
    if color is not None:
        run.font.color.rgb = color
    rPr = run._element.get_or_add_rPr()
    rFonts = rPr.find(qn('w:rFonts'))
    if rFonts is None:
        rFonts = OxmlElement('w:rFonts')
        rPr.append(rFonts)
    rFonts.set(qn('w:eastAsia'), ea)

def para(doc, text='', size=12, bold=False, color=None, ea='宋体',
         align=None, indent_first=False, before=0, after=6):
    p = doc.add_paragraph()
    if align is not None:
        p.alignment = align
    pf = p.paragraph_format
    pf.space_before = Pt(before)
    pf.space_after = Pt(after)
    pf.line_spacing = 1.4
    if indent_first:
        pf.first_line_indent = Pt(size * 2)
    if text:
        set_font(p.add_run(text), size=size, bold=bold, color=color, ea=ea)
    return p

doc = Document()
sec0 = doc.sections[0]
sec0.page_width, sec0.page_height = Cm(21.0), Cm(29.7)
sec0.top_margin = sec0.bottom_margin = Cm(2.54)
sec0.left_margin = sec0.right_margin = Cm(2.8)

# 页脚页码
fp = sec0.footer.paragraphs[0]
fp.alignment = WD_ALIGN_PARAGRAPH.CENTER
fld = OxmlElement('w:fldSimple')
fld.set(qn('w:instr'), ' PAGE ')
fp._element.append(fld)

# 标题
para(doc, '《民事法律诊所》项目式课程群课程网站简介', size=20, bold=True,
     color=NAVY, ea='黑体', align=WD_ALIGN_PARAGRAPH.CENTER, before=6, after=6)
para(doc, '桂林电子科技大学法学院 · 项目式课程（群）教学改革建设立项项目', size=11,
     color=GRAY, align=WD_ALIGN_PARAGRAPH.CENTER, after=4)
p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
set_font(p.add_run('网站地址：'), size=11, color=GRAY)
set_font(p.add_run('http://localhost:7100/'), size=11, bold=True, color=AMBER)
set_font(p.add_run('（校园本地预览，知识图谱入口：http://localhost:7100/graph）'), size=10, color=GRAY)
p.paragraph_format.space_after = Pt(14)

BODY = [
    ('《民事法律诊所》项目式课程群课程网站是桂林电子科技大学法学院项目式课程（群）教学改革建设立项项目的配套数字资源平台。课程群以"法律援助中心真实民事案件全流程代理"为贯穿式大项目（一干），以《民事法律诊所（实践）》为核心枢纽，以《民法学1》《民法学2》《民事诉讼法学》三门理论课程为分层支撑（多支），构成"一干多支"的贯通式课程体系。网站集中承载课程群建设成果，并为学生提供可交互的自主学习工具。', False),
    ('网站首页展示课程群整体架构、"五阶子项目"递进式培养路径与已上线资源。课程群适用于法学、知识产权、国际经贸规则等专业，建设周期为 2026 年 6 月至 2028 年 12 月，采用"大班理论精讲＋小班对抗研讨＋朋辈共育"的三级组织模式，学生自大一下学期进入案件项目组，跨两学期持续参与同一真实案件，逐阶完成从"案件研习者"到"准律师"的能力进阶。目前已建成民法学1（民法总论）的全部数字资源；民法学2、民事诉讼法学、民事法律诊所（实践）三门课程已在首页预留入口，标注"正在建设中"，随课程群建设陆续上线。', False),
    ('民法学1 子页面提供课程简介、学时结构、考核方式与十一章课程内容导览，并直通三大核心资源。其一为交互式知识图谱：以"民法总论"为核心，依据马工程重点教材《民法学》（第二版）第一编构建 11 章 214 个知识节点的力导向图谱，支持缩放、拖拽、章节聚焦与全文检索；每个节点附要点释义与《民法典》条文依据，节点上的"案""题"角标分别标注关联案例数与习题数，点击即可查看详情。其二为教学案例库：收录 68 个案例，覆盖七章全部节级知识点，含最高人民法院指导性案例、公报案例与世界经典教学案例，每案附案情、争议焦点、解析要点与参考法条，支持按章节、类型筛选与关键词检索。其三为民法总论题库与在线自测：题库收录 277 道试题，涵盖单选、多选、判断、名词解释、简答、辨析、论述、案例分析八种题型，全部附参考答案与评分要点；学生可在题库页直接作答选择题并即时获得正误反馈与解析，也可进入"在线自测"按章节、题型、题量随机组卷，客观题交卷后自动判分生成成绩单，错题与未掌握题可一键组卷重练。', False),
    ('网站视觉设计融入法律文化元素：导航栏与各页标题采用司法天平线描图标，首页与课程页横幅衬以法律神兽獬豸剪纸纹样水印，并饰以古体"灋"字印章与回纹饰带，取《说文解字》"灋，平之如水，廌触不直者去之"之意，体现德法兼修的育人导向。', False),
    ('网站将知识、案例、习题三类资源按知识点相互锚定、彼此直达，贯通课前预习、课堂研讨与课后自测各环节。网站采用响应式设计，本地一键启动即可访问，无需联网与账号注册；题库、案例库另配套可打印的 Word 汇编文本，线上交互与线下研读互为补充。本网站是课程群"五步脚手架"教学闭环与过程性考核的重要支撑，也为后续三门课程的资源建设确立了统一范式。', False),
]
for text, _ in BODY:
    para(doc, text, size=12, indent_first=True, after=10)

# 页面图
para(doc, '网站页面图', size=14, bold=True, color=NAVY, ea='黑体', before=10, after=8)
FIGS = [
    ('01-home.png', '图 1　课程群首页：课程群架构与獬豸纹样横幅'),
    ('02-minfa1.png', '图 2　民法学1 课程页：课程简介与十一章导览'),
    ('03-graph.png', '图 3　民法总论交互式知识图谱（含"案""题"角标）'),
    ('04-cases.png', '图 4　教学案例库'),
    ('05-quiz.png', '图 5　民法总论题库（可在线作答）'),
    ('06-exam.png', '图 6　在线自测 · 随机组卷'),
]
for fn, cap in FIGS:
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.add_run().add_picture(f'{SHOTS}/{fn}', width=Cm(15.2))
    para(doc, cap, size=10, color=GRAY, align=WD_ALIGN_PARAGRAPH.CENTER, before=4, after=12)

doc.save(OUT)
print('saved:', OUT)
