import { Link } from 'react-router'
import { cases } from '../data/cases'
import { countNodes, knowledgeTree } from '../data/knowledge'
import { useMemo } from 'react'
import { LawSeal, MeanderBand, ScalesIcon } from '../components/LawMotif'

const COURSES = [
  {
    name: '民法学1',
    sub: '民法总论',
    term: '大一下 · 第2学期',
    hours: '56 学时（理论 36 / 研讨 12 / 项目 8）',
    project: '主导子项目一：案件事实整理与法律关系识别',
    status: 'online' as const,
    to: '/minfa1',
  },
  {
    name: '民法学2',
    sub: '民法分论',
    term: '大二上 · 第1学期',
    hours: '56 学时（理论 36 / 研讨 12 / 项目 8）',
    project: '主导子项目二：请求权基础分析与类案大数据检索',
    status: 'building' as const,
  },
  {
    name: '民事诉讼法学',
    sub: 'Civil Procedure',
    term: '大二上 · 第1学期',
    hours: '48 学时（理论 30 / 研讨 10 / 项目 8）',
    project: '主导子项目三：诉讼策略制定与证据链体系化组织',
    status: 'building' as const,
  },
  {
    name: '民事法律诊所（实践）',
    sub: 'Legal Clinic',
    term: '大二上 · 第1学期',
    hours: '16 学时（全项目式）',
    project: '主导子项目四、五：法律文书撰写 · 实案代理与模拟法庭',
    status: 'building' as const,
  },
]

const SUB_PROJECTS = [
  { n: '一', title: '案件事实整理与法律关系识别', course: '民法学1', time: '大一下学期后 8 周', review: 'R1 评审 · 第16周' },
  { n: '二', title: '请求权基础分析与类案大数据检索', course: '民法学2', time: '大二上学期后 8 周', review: 'R2 评审 · 第16周' },
  { n: '三', title: '诉讼策略制定与证据链体系化组织', course: '民事诉讼法学', time: '大二上学期全 16 周', review: 'R3 评审 · 第12周' },
  { n: '四', title: '法律文书体系化撰写与 AI 协同优化', course: '民事法律诊所', time: '大二上诊所前 8 周', review: 'R4 文书终审 · 诊所第8周' },
  { n: '五', title: '法律援助实案代理与模拟法庭展示', course: '民事法律诊所', time: '大二上诊所后 8 周', review: 'R5 终期答辩与成果展' },
]

export default function Home() {
  const total = useMemo(() => countNodes(knowledgeTree), [])

  const stats = [
    { num: '3+1', label: '课程架构', note: '三门理论课 + 一门实践课' },
    { num: '176', label: '总学时', note: '理论 102 / 研讨 34 / 项目 40' },
    { num: '5', label: '递进子项目', note: '两学期贯通式培养' },
    { num: '1', label: '贯穿式大项目', note: '法律援助真实案件全流程代理' },
  ]

  return (
    <div className="h-full overflow-y-auto bg-[#f7f5f0] text-[#1c2437]">
      {/* Hero：课程群整体介绍 */}
      <section className="relative overflow-hidden bg-[#16233f] px-6 py-14 text-white">
        {/* 獬豸水印 */}
        <img
          src={`${import.meta.env.BASE_URL}xiezhi-blue.png`}
          alt=""
          className="pointer-events-none absolute -right-14 -top-8 w-[400px] opacity-[0.15]"
          style={{ filter: 'invert(1)', mixBlendMode: 'screen' }}
        />
        <div className="relative mx-auto max-w-5xl">
          <div className="mb-3 flex items-center gap-3">
            <LawSeal size={52} color="#c4574e" />
            <p className="text-sm font-medium tracking-wide text-[#e2a23b]">
              桂林电子科技大学法学院 · 项目式课程（群）教学改革建设立项项目
            </p>
          </div>
          <h1 className="font-serif text-4xl font-bold leading-snug">《民事法律诊所》项目式课程群</h1>
          <p className="mt-1 text-sm text-[#93a0bd]">Civil Legal Clinic Project-Based Course Group</p>
          <p className="mt-5 max-w-3xl text-sm leading-7 text-[#c4cde0]">
            课程群以"法律援助中心真实民事案件全流程代理"为贯穿式大项目（一干），以《民事法律诊所（实践）》为核心枢纽，
            以《民法学1》《民法学2》《民事诉讼法学》三门课程为分层支撑（多支），构成"一干多支"的贯通式课程体系。
            课程群集中于大一下学期至大二上学期两学期贯通实施，通过"大班理论精讲 + 小班对抗研讨 + 朋辈共育"的三级组织模式
            与"五步脚手架"教学闭环，让学生完成从"案件研习者→法律分析者→策略设计者→准律师"的角色成长，
            最终以团队形式独立承接一宗法律援助真实民事案件。
          </p>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-xs text-[#93a0bd]">
            <span>适用专业：法学 / 知识产权 / 国际经贸规则</span>
            <span>建设周期：2026年6月—2028年12月</span>
            <span>项目负责人：王雯雯</span>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/minfa1"
              className="rounded-md bg-[#e2a23b] px-6 py-2.5 text-sm font-semibold text-[#16233f] transition hover:bg-[#efb85e]"
            >
              进入民法学1课程 →
            </Link>
            <a href="#courses" className="rounded-md border border-white/30 px-6 py-2.5 text-sm text-white transition hover:bg-white/10">
              查看课程群架构 ↓
            </a>
          </div>
          <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="rounded-lg border border-white/15 bg-white/5 px-5 py-4">
                <div className="font-serif text-3xl font-bold text-[#e2a23b]">{s.num}</div>
                <div className="mt-1 text-sm font-medium">{s.label}</div>
                <div className="mt-0.5 text-xs text-[#93a0bd]">{s.note}</div>
              </div>
            ))}
          </div>
        </div>
        <MeanderBand color="#31435f" height={16} className="absolute bottom-0 left-0" />
      </section>

      {/* 课程群架构（一干多支） */}
      <section id="courses" className="border-b border-[#e3ddcf] bg-[#efece2] px-6 py-12">
        <div className="mx-auto max-w-5xl">
          <h2 className="font-serif text-2xl font-bold">课程群架构 · 一干多支</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-[#6b6455]">
            主干项目依托法学院与桂林市法律援助中心及合作律师事务所共建的法律援助实践基地，
            案件类型覆盖合同纠纷、侵权纠纷、婚姻家庭纠纷与劳动争议；四门课程按案件处理流程（而非法条编章顺序）
            重构教学内容，各自主导一个递进子项目。
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {COURSES.map((c) =>
              c.status === 'online' ? (
                <Link
                  key={c.name}
                  to={c.to!}
                  className="relative block rounded-lg border-2 border-[#e2a23b] bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <span className="absolute -top-2.5 left-3 rounded-full bg-[#e2a23b] px-2 py-0.5 text-[10px] font-bold text-[#16233f]">
                    已上线 · 点击进入
                  </span>
                  <h3 className="mt-1.5 font-serif text-base font-bold text-[#16233f]">{c.name}</h3>
                  <p className="text-xs text-[#8a8270]">{c.sub} · {c.term}</p>
                  <p className="mt-2 text-[12px] leading-5 text-[#6b6455]">{c.hours}</p>
                  <p className="mt-1 text-[12px] leading-5 text-[#6b6455]">{c.project}</p>
                </Link>
              ) : (
                <div
                  key={c.name}
                  className="relative rounded-lg border-2 border-dashed border-[#c9c0a5] bg-[#f5f2e9]/60 p-4 opacity-85"
                >
                  <span className="absolute -top-2.5 left-3 rounded-full bg-[#a89f88] px-2 py-0.5 text-[10px] font-bold text-white">
                    正在建设中
                  </span>
                  <h3 className="mt-1.5 font-serif text-base font-bold text-[#8a8270]">{c.name}</h3>
                  <p className="text-xs text-[#b3ab94]">{c.sub} · {c.term}</p>
                  <p className="mt-2 text-[12px] leading-5 text-[#a89f88]">{c.hours}</p>
                  <p className="mt-1 text-[12px] leading-5 text-[#a89f88]">{c.project}</p>
                </div>
              ),
            )}
          </div>
        </div>
      </section>

      {/* 五阶子项目路径 */}
      <section className="px-6 py-12">
        <div className="mx-auto max-w-5xl">
          <h2 className="font-serif text-2xl font-bold">五阶子项目 · 递进式培养路径</h2>
          <p className="mt-2 text-sm text-[#6b6455]">
            学生自大一下学期进入案件项目组后，跨两个学期持续参与同一真实案件，逐阶完成能力进阶，每阶设评审工作坊（R1–R5）。
          </p>
          <ol className="mt-6 space-y-3">
            {SUB_PROJECTS.map((p, i) => (
              <li
                key={p.n}
                className={`flex flex-wrap items-center gap-x-4 gap-y-1 rounded-lg border px-5 py-4 ${
                  i === 0 ? 'border-[#e2a23b] bg-white shadow-sm' : 'border-[#e3ddcf] bg-white/70'
                }`}
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-serif text-lg font-bold ${
                    i === 0 ? 'bg-[#e2a23b] text-[#16233f]' : 'bg-[#e7e1d0] text-[#8a8270]'
                  }`}
                >
                  {p.n}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-serif text-[15px] font-bold">
                    子项目{p.n} · {p.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#8a8270]">
                    主导课程：{p.course} · {p.time}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-[#f0ecdf] px-3 py-1 text-[11px] text-[#6b6455]">
                  {p.review}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 民法学1 已上线资源 */}
      <section className="border-t border-[#e3ddcf] bg-[#efece2] px-6 py-12">
        <div className="mx-auto max-w-5xl">
          <h2 className="font-serif text-2xl font-bold">已上线课程资源 · 民法学1</h2>
          <p className="mt-2 text-sm text-[#6b6455]">
            民法学1（民法总论）课程资源已建成：{total} 个知识节点的交互式知识图谱 + {cases.length} 个教学案例库，
            支撑子项目一"案件事实整理与法律关系识别"的教学实施。
          </p>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <Link
              to="/graph"
              className="rounded-lg border border-[#e0d9c6] bg-white p-6 transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <h3 className="font-serif text-lg font-bold text-[#16233f]">民法总论 · 交互式知识图谱</h3>
              <p className="mt-2 text-[13px] leading-6 text-[#6b6455]">
                11 章 {total} 个知识节点，力导向图可缩放拖拽，节点含要点释义与《民法典》条文依据，
                支持章节聚焦与案例联动检索。
              </p>
              <p className="mt-3 text-sm font-medium text-[#c08a2e]">进入图谱 →</p>
            </Link>
            <Link
              to="/cases"
              className="rounded-lg border border-[#e0d9c6] bg-white p-6 transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <h3 className="font-serif text-lg font-bold text-[#16233f]">民法总论 · 教学案例库</h3>
              <p className="mt-2 text-[13px] leading-6 text-[#6b6455]">
                {cases.length} 个案例覆盖七章全部节级知识点，含最高人民法院指导性案例、公报案例与世界经典教学案例，
                每案附案情、争议焦点、解析要点与参考法条。
              </p>
              <p className="mt-3 text-sm font-medium text-[#c08a2e]">浏览案例 →</p>
            </Link>
          </div>
        </div>
      </section>

      {/* 页脚 */}
      <footer className="bg-[#16233f] px-6 pb-6 pt-0 text-center text-xs leading-5 text-[#93a0bd]">
        <MeanderBand color="#31435f" height={16} className="mb-5" />
        <div className="mb-2 flex items-center justify-center gap-2">
          <ScalesIcon size={16} color="#5a6d94" strokeWidth={2.4} />
          <span>桂林电子科技大学法学院 · 《民事法律诊所》项目式课程群课程网站</span>
          <ScalesIcon size={16} color="#5a6d94" strokeWidth={2.4} />
        </div>
        以法律援助真实案件为贯穿主线 · 大班精讲 + 小班研讨 + 朋辈共育 · 德法兼修
      </footer>
    </div>
  )
}
