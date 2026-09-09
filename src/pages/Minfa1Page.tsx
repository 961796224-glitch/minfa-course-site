import { Link } from 'react-router'
import { useMemo } from 'react'
import { CHAPTER_COLORS, countNodes, knowledgeTree } from '../data/knowledge'
import { cases, casesByNode } from '../data/cases'
import { questions, questionsByNode } from '../data/questions'
import { LawSeal, MeanderBand } from '../components/LawMotif'

const CN_NUM = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一']

export default function Minfa1Page() {
  const total = useMemo(() => countNodes(knowledgeTree), [])
  const chapters = knowledgeTree.children ?? []

  const caseCountByChapter = useMemo(() => {
    const idx = new Map<string, number>()
    const dfs = (n: typeof knowledgeTree): number => {
      const own = casesByNode[n.id]?.length ?? 0
      const sum = own + (n.children ?? []).reduce((s, c) => s + dfs(c), 0)
      idx.set(n.id, sum)
      return sum
    }
    dfs(knowledgeTree)
    return idx
  }, [])

  const qCountByChapter = useMemo(() => {
    const idx = new Map<string, number>()
    const dfs = (n: typeof knowledgeTree): number => {
      const own = questionsByNode[n.id]?.length ?? 0
      const sum = own + (n.children ?? []).reduce((s, c) => s + dfs(c), 0)
      idx.set(n.id, sum)
      return sum
    }
    dfs(knowledgeTree)
    return idx
  }, [])

  const infoItems = [
    { label: '课程性质', value: '课程群三门核心理论课之首，专业必修课' },
    { label: '开课学期', value: '大一下学期（2026级试点年级过渡安排：第6周开课）' },
    { label: '学时结构', value: '56 学时：理论讲授 36 + 研讨式教学 12 + 项目式教学 8' },
    { label: '主导项目', value: '子项目一"案件事实整理与法律关系识别"（第 9–16 周）' },
    { label: '考核方式', value: '过程性考核 40% + 闭卷考试 60%（含请求权基础案例分析题），子项目一成果计入平时成绩' },
    { label: '使用教材', value: '马工程重点教材《民法学》（第二版），高等教育出版社2022年版' },
  ]

  return (
    <div className="h-full overflow-y-auto bg-[#f7f5f0] text-[#1c2437]">
      {/* 课程简介 */}
      <section className="relative overflow-hidden bg-[#16233f] px-6 py-12 text-white">
        {/* 獬豸水印 */}
        <img
          src={`${import.meta.env.BASE_URL}xiezhi-blue.png`}
          alt=""
          className="pointer-events-none absolute -right-10 -top-6 w-[300px] opacity-[0.15]"
          style={{ filter: 'invert(1)', mixBlendMode: 'screen' }}
        />
        <div className="relative mx-auto max-w-5xl">
          <div className="mb-2 flex items-center gap-3">
            <LawSeal size={44} color="#c4574e" />
            <p className="text-xs tracking-[0.3em] text-[#e2a23b]">《民事法律诊所》项目式课程群 · 核心课程</p>
          </div>
          <h1 className="font-serif text-3xl font-bold">民法学1 · 民法总论</h1>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-[#c4cde0]">
            民法学1（民法总论）是课程群的理论基石课程，以《民法典》第一编"总则"为内容主线，
            系统讲授民法基本原理、民事主体、民事权利、民事法律行为、代理、民事责任与时效制度。
            课程按"案件处理流程"重构知识点组织方式，从总学时中抽出 12 学时开展小班案例对抗式研讨、
            8 学时开展项目式教学，直接支撑子项目一"案件事实整理与法律关系识别"：
            学生签署保密承诺书后领取经脱敏处理的真实案卷，运用民事法律关系三要素理论区分"生活事实"与"法律事实"，
            完成案件事实时间线图表与案件事实摘要。
          </p>
          <dl className="mt-8 grid gap-x-8 gap-y-4 md:grid-cols-2">
            {infoItems.map((it) => (
              <div key={it.label} className="rounded-lg border border-white/15 bg-white/5 px-4 py-3">
                <dt className="text-[11px] font-semibold tracking-wider text-[#e2a23b]">{it.label}</dt>
                <dd className="mt-1 text-[13px] leading-6 text-[#dbe1ee]">{it.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 max-w-3xl text-[13px] leading-6 text-[#93a0bd]">
            配套教学资源：交互式知识图谱（{total} 个知识节点）· 教学案例库（{cases.length} 案）·
            民法总论题库（{questions.length} 题，含单选、多选、判断、名词解释、简答、辨析、论述、案例分析等题型，均附参考答案与评分要点）。
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/graph"
              className="rounded-md bg-[#e2a23b] px-5 py-2 text-sm font-semibold text-[#16233f] transition hover:bg-[#efb85e]"
            >
              进入知识图谱 →
            </Link>
            <Link
              to="/cases"
              className="rounded-md border border-white/30 px-5 py-2 text-sm text-white transition hover:bg-white/10"
            >
              浏览案例库 →
            </Link>
            <Link
              to="/quiz"
              className="rounded-md border border-white/30 px-5 py-2 text-sm text-white transition hover:bg-white/10"
            >
              练习题库 →
            </Link>
            <Link
              to="/exam"
              className="rounded-md border border-white/30 px-5 py-2 text-sm text-white transition hover:bg-white/10"
            >
              在线自测 →
            </Link>
          </div>
        </div>
        <MeanderBand color="#31435f" height={16} className="absolute bottom-0 left-0" />
      </section>

      {/* 章节导航 */}
      <section className="mx-auto max-w-5xl px-6 py-12">
        <h2 className="font-serif text-2xl font-bold">课程内容 · 十一章</h2>
        <p className="mt-2 text-sm text-[#6b6455]">
          依据马工程《民法学》（第二版）第一编，共 {total} 个知识节点。点击任意章节进入知识图谱对应分支。
        </p>
        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {chapters.map((c) => {
            const color = CHAPTER_COLORS[(c.chapter ?? 1) - 1]
            const cnt = caseCountByChapter.get(c.id) ?? 0
            const qcnt = qCountByChapter.get(c.id) ?? 0
            return (
              <Link
                key={c.id}
                to={`/graph?chapter=${c.chapter}`}
                className="group rounded-lg border border-[#e3ddcf] bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-white"
                    style={{ backgroundColor: color }}
                  >
                    第{CN_NUM[(c.chapter ?? 1) - 1]}章
                  </span>
                  <span className="flex items-center gap-3">
                    {cnt > 0 && (
                      <span className="inline-flex items-center gap-1 text-xs text-[#c08a2e]">
                        <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#e2a23b] text-[10px] font-bold text-white">
                          案
                        </span>
                        {cnt} 案
                      </span>
                    )}
                    {qcnt > 0 && (
                      <span className="inline-flex items-center gap-1 text-xs text-[#3f6ea5]">
                        <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#3f6ea5] text-[10px] font-bold text-white">
                          题
                        </span>
                        {qcnt} 题
                      </span>
                    )}
                  </span>
                </div>
                <h3 className="mt-3 font-serif text-lg font-bold group-hover:underline" style={{ color }}>
                  {c.label.replace(/^第.+?章\s*/, '')}
                </h3>
                <p className="mt-2 line-clamp-3 text-[13px] leading-6 text-[#6b6455]">{c.detail}</p>
                <p className="mt-3 text-xs text-[#a89f88]">
                  {c.children?.length ?? 0} 个知识点 ·{' '}
                  {(c.children ?? []).reduce((s, x) => s + (x.children?.length ?? 0), 0)} 个细分要点
                </p>
              </Link>
            )
          })}
        </div>
      </section>

      {/* 代表性案例 */}
      <section className="border-t border-[#e3ddcf] bg-[#efece2] px-6 py-12">
        <div className="mx-auto max-w-5xl">
          <h2 className="font-serif text-2xl font-bold">代表性案例</h2>
          <p className="mt-2 text-sm text-[#6b6455]">
            案例库覆盖七章全部节级知识点，重点难点配置 2–4 案；以下为课堂高频使用案例。
          </p>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {cases
              .filter((c) => ['1-2', '2-9', '3-4', '4-6', '5-1', '7-2'].includes(c.num))
              .map((c) => (
                <Link
                  key={c.id}
                  to={`/cases?case=${c.num}`}
                  className="rounded-lg border border-[#e0d9c6] bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="flex items-center gap-2 text-[11px]">
                    <span className="rounded bg-[#fdeaea] px-1.5 py-0.5 font-semibold text-[#a63d40]">
                      {c.type.includes('经典') ? '经典·真实' : '真实案例'}
                    </span>
                    <span className="text-[#c08a2e]">{c.difficulty}</span>
                    <span className="ml-auto text-[#a89f88]">案例 {c.num}</span>
                  </div>
                  <h3 className="mt-2 font-serif text-base font-bold leading-6">{c.title}</h3>
                  <p className="mt-2 line-clamp-2 text-[13px] leading-6 text-[#6b6455]">{c.abstract}</p>
                </Link>
              ))}
          </div>
        </div>
      </section>

      <footer className="bg-[#16233f] px-6 pb-6 pt-0 text-center text-xs text-[#93a0bd]">
        <MeanderBand color="#31435f" height={16} className="mb-5" />
        桂林电子科技大学法学院 · 《民事法律诊所》项目式课程群 · 民法学1（民法总论）
      </footer>
    </div>
  )
}
