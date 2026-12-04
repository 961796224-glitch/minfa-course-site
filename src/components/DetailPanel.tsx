import { useEffect, useState } from 'react'
import { CHAPTER_COLORS, type KnowledgeNode } from '../data/knowledge'
import type { CaseItem } from '../data/cases'
import type { QuestionItem } from '../data/questions'

interface Props {
  node: KnowledgeNode
  path: KnowledgeNode[]
  cases: CaseItem[]
  questions: QuestionItem[]
  onClose: () => void
  onExpand: (id: string) => void
  onCollapse: (id: string) => void
  onLocate: (id: string) => void
  onSelectChild: (node: KnowledgeNode) => void
}

const LEVEL_NAMES = ['核心', '章节', '知识点', '要点']

interface SlideRef { course: string; page: number; title: string }
interface CourseRef { id: string; title: string; url: string; count: number }
interface SlidesData { courses: CourseRef[]; nodePages: Record<string, SlideRef[]> }
let slidesCache: SlidesData | null = null
let slidesPromise: Promise<SlidesData> | null = null

function loadSlides(): Promise<SlidesData> {
  if (slidesCache) return Promise.resolve(slidesCache)
  if (!slidesPromise) {
    slidesPromise = fetch('./slides-data.json')
      .then((r) => (r.ok ? r.json() as Promise<SlidesData> : Promise.resolve({ courses: [], nodePages: {} } as SlidesData)))
      .then((j: SlidesData) => (slidesCache = j))
      .catch(() => (slidesCache = { courses: [], nodePages: {} }))
  }
  return slidesPromise
}

function fmtFileName(title: string): string {
  return title.replace(/_/g, ' ')
}

function caseTypeStyle(type: string): { bg: string; text: string; label: string } {
  if (type.includes('真实') && type.includes('经典'))
    return { bg: '#f3e8f7', text: '#7b5ea7', label: '经典·真实' }
  if (type.includes('真实')) return { bg: '#fdeaea', text: '#a63d40', label: '真实案例' }
  if (type.includes('经典')) return { bg: '#e8ecf7', text: '#4a4e8f', label: '经典教学案例' }
  if (type.includes('改编') || type.includes('改写'))
    return { bg: '#eef2e8', text: '#5b7f3c', label: '教学改编' }
  return { bg: '#f2eee3', text: '#8a8270', label: type || '案例' }
}

export default function DetailPanel({
  node,
  path,
  cases,
  questions,
  onClose,
  onExpand,
  onCollapse,
  onLocate,
  onSelectChild,
}: Props) {
  const color = node.level === 0 ? '#16233f' : CHAPTER_COLORS[(node.chapter ?? 1) - 1]
  const [openCase, setOpenCase] = useState<string | null>(null)
  const [openQ, setOpenQ] = useState<string | null>(null)
  const [showAns, setShowAns] = useState<string | null>(null)
  const [sdata, setSdata] = useState<SlidesData | null>(null)

  useEffect(() => {
    let alive = true
    loadSlides().then((d) => { if (alive) setSdata(d) })
    return () => { alive = false }
  }, [])

  const slideRefs = sdata?.nodePages[node.id] || []
  const pptList = slideRefs.length
    ? slideRefs
    : (sdata?.courses || []).filter((c) => c.title.replace(/_/g, ' ') === node.label).map((c) => ({ course: c.id, page: 1, title: c.title }))

  return (
    <aside className="flex w-[380px] shrink-0 flex-col border-l border-[#e3ddcf] bg-white/90 backdrop-blur">
      <div className="flex items-start justify-between gap-3 border-b border-[#eee8da] px-5 py-4">
        <div>
          <div
            className="mb-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold text-white"
            style={{ backgroundColor: color }}
          >
            {LEVEL_NAMES[node.level]}
            {node.chapter
              ? ` · 第${['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一'][node.chapter - 1]}章`
              : ''}
          </div>
          <h2 className="font-serif text-lg font-bold leading-snug text-[#1c2437]">{node.label}</h2>
        </div>
        <button
          onClick={onClose}
          className="rounded-md px-2 py-1 text-lg leading-none text-[#9a9382] hover:bg-[#f2eee3] hover:text-[#4a4436]"
          aria-label="关闭"
        >
          ×
        </button>
      </div>

      {path.length > 1 && (
        <div className="border-b border-[#eee8da] px-5 py-2 text-xs leading-relaxed text-[#8a8270]">
          {path.map((p, i) => (
            <span key={p.id}>
              {i > 0 && <span className="mx-1 text-[#c8c0ab]">›</span>}
              {p.label}
            </span>
          ))}
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-5 py-4">
        {node.detail && (
          <section className="mb-4">
            <h3 className="mb-1.5 text-xs font-bold tracking-widest text-[#9a8f6f]">要点释义</h3>
            <p className="text-sm leading-7 text-[#333a4a]">{node.detail}</p>
          </section>
        )}

        {node.law && (
          <section className="mb-4">
            <h3 className="mb-1.5 text-xs font-bold tracking-widest text-[#9a8f6f]">法条依据</h3>
            <p className="rounded-lg border border-[#e9dfc4] bg-[#fbf7ea] px-3 py-2 text-sm leading-6 text-[#6b5b2e]">
              {node.law}
            </p>
          </section>
        )}

        {pptList.length > 0 && (
          <section className="mb-4">
            <h3 className="mb-1.5 text-xs font-bold tracking-widest text-[#9a8f6f]">
              关联课件 · 可在线逐页阅读（{new Set(pptList.map((r) => r.course)).size} 份）
            </h3>
            <div className="space-y-2">
              {Array.from(new Set(pptList.map((r) => r.course))).map((cid) => {
                const refs = pptList.filter((r) => r.course === cid)
                const course = sdata?.courses.find((c) => c.id === cid)
                const pages = Array.from(new Set(refs.map((r) => r.page))).sort((a, b) => a - b)
                const href = `#/slides?course=${encodeURIComponent(cid)}&page=${pages[0] || 1}`
                return (
                  <div key={cid} className="overflow-hidden rounded-lg border border-[#e8e2d2]">
                    <a
                      href={href}
                      className="flex items-center gap-2 bg-[#fbf8ef] px-3 py-2 hover:bg-[#f6f1e0]"
                    >
                      <span className="inline-block shrink-0 rounded bg-[#c08a2e] px-1.5 py-0.5 text-[10px] font-semibold text-white">
                        PPT
                      </span>
                      <span className="flex-1 text-[13px] font-medium leading-5 text-[#333a4a]">
                        {fmtFileName(course?.title || refs[0].title)}
                      </span>
                      <span className="shrink-0 text-xs text-[#c08a2e]">在线阅读 ↗</span>
                    </a>
                    {pages.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1 border-t border-[#eee6cf] bg-white px-3 py-2">
                        <span className="mr-1 text-[11px] text-[#a89f88]">本知识点页码</span>
                        {pages.slice(0, 12).map((p) => (
                          <a
                            key={p}
                            href={`#/slides?course=${encodeURIComponent(cid)}&page=${p}`}
                            className="rounded border border-[#d8d2bf] px-1.5 py-0.5 text-[11px] text-[#6b5b2e] hover:bg-[#fbf7ea]"
                          >
                            P{p}
                          </a>
                        ))}
                        {pages.length > 12 && <span className="text-[11px] text-[#a89f88]">+{pages.length - 12}</span>}
                      </div>
                    )}
                    {course?.url && (
                      <div className="border-t border-[#eee6cf] bg-white px-3 py-1.5 text-right">
                        <a href={course.url} target="_blank" rel="noopener noreferrer" className="text-[11px] text-[#a89f88] hover:text-[#c08a2e]">
                          下载原版 ↗
                        </a>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </section>
        )}

        {node.children && node.children.length > 0 && (
          <section className="mb-4">
            <h3 className="mb-1.5 text-xs font-bold tracking-widest text-[#9a8f6f]">
              下级知识点（{node.children.length}）
            </h3>
            <ul className="space-y-1">
              {node.children.map((c) => (
                <li key={c.id}>
                  <button
                    onClick={() => onSelectChild(c)}
                    className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm text-[#333a4a] hover:bg-[#f5f1e6]"
                  >
                    <span
                      className="inline-block h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: color }}
                    />
                    <span className="flex-1">{c.label}</span>
                    {c.children && <span className="text-xs text-[#a89f88]">{c.children.length} 项</span>}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        {cases.length > 0 && (
          <section className="mb-4">
            <h3 className="mb-1.5 text-xs font-bold tracking-widest text-[#9a8f6f]">
              相关案例（{cases.length}）
            </h3>
            <div className="space-y-2">
              {cases.map((c) => {
                const st = caseTypeStyle(c.type)
                const open = openCase === c.id
                return (
                  <div key={c.id} className="overflow-hidden rounded-lg border border-[#e8e2d2]">
                    <button
                      onClick={() => setOpenCase(open ? null : c.id)}
                      className="flex w-full items-start gap-2 bg-[#fbf8ef] px-3 py-2 text-left hover:bg-[#f6f1e0]"
                    >
                      <span
                        className="mt-0.5 inline-block shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold"
                        style={{ backgroundColor: st.bg, color: st.text }}
                      >
                        {st.label}
                      </span>
                      <span className="flex-1 text-[13px] font-medium leading-5 text-[#333a4a]">
                        <span className="mr-1 text-[#a89f88]">{c.num}</span>
                        {c.title}
                        {c.difficulty && (
                          <span className="ml-1 text-[10px] text-[#c08a2e]">{c.difficulty}</span>
                        )}
                      </span>
                      <span className="mt-0.5 shrink-0 text-xs text-[#a89f88]">{open ? '▲' : '▼'}</span>
                    </button>
                    {open && (
                      <div className="space-y-2.5 border-t border-[#eee6cf] bg-white px-3 py-2.5 text-[13px] leading-6 text-[#333a4a]">
                        {c.abstract && (
                          <p>
                            <span className="font-semibold text-[#9a8f6f]">摘要：</span>
                            {c.abstract}
                          </p>
                        )}
                        {c.facts && (
                          <p>
                            <span className="font-semibold text-[#9a8f6f]">案例事实：</span>
                            {c.facts}
                          </p>
                        )}
                        {c.focus && (
                          <p>
                            <span className="font-semibold text-[#9a8f6f]">争议焦点·思考题：</span>
                            {c.focus}
                          </p>
                        )}
                        {c.analysis && (
                          <p>
                            <span className="font-semibold text-[#9a8f6f]">解析要点：</span>
                            {c.analysis}
                          </p>
                        )}
                        {c.laws && (
                          <p className="rounded-md border border-[#e9dfc4] bg-[#fbf7ea] px-2 py-1 text-[12px] leading-5 text-[#6b5b2e]">
                            {c.laws}
                          </p>
                        )}
                        {c.source && (
                          <p className="text-[11px] leading-5 text-[#a89f88]">来源：{c.source}</p>
                        )}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </section>
        )}
        {questions.length > 0 && (
          <section className="mb-4">
            <h3 className="mb-1.5 text-xs font-bold tracking-widest text-[#9a8f6f]">
              相关习题（{questions.length}）
            </h3>
            <div className="space-y-2">
              {questions.map((t) => {
                const open = openQ === t.id
                const ansOpen = showAns === t.id
                return (
                  <div key={t.id} className="overflow-hidden rounded-lg border border-[#dde3ec]">
                    <button
                      onClick={() => setOpenQ(open ? null : t.id)}
                      className="flex w-full items-start gap-2 bg-[#f4f7fb] px-3 py-2 text-left hover:bg-[#eaf0f8]"
                    >
                      <span className="mt-0.5 inline-block shrink-0 rounded bg-[#e2eaf5] px-1.5 py-0.5 text-[10px] font-semibold text-[#3f6ea5]">
                        {t.qtype}
                      </span>
                      <span className="flex-1 text-[13px] font-medium leading-5 text-[#333a4a]">
                        <span className="mr-1 text-[#a89f88]">{t.id}</span>
                        {open ? t.stem : t.stem.length > 46 ? `${t.stem.slice(0, 46)}……` : t.stem}
                      </span>
                      <span className="mt-0.5 shrink-0 text-xs text-[#a89f88]">{open ? '▲' : '▼'}</span>
                    </button>
                    {open && (
                      <div className="space-y-2 border-t border-[#dde3ec] bg-white px-3 py-2.5 text-[13px] leading-6 text-[#333a4a]">
                        {t.options.length > 0 && (
                          <ul className="space-y-1">
                            {t.options.map((op, i) => (
                              <li key={i} className="text-[13px] leading-5 text-[#333a4a]">
                                {op}
                              </li>
                            ))}
                          </ul>
                        )}
                        <button
                          onClick={() => setShowAns(ansOpen ? null : t.id)}
                          className="rounded border border-[#c8d5e6] px-2 py-0.5 text-[11px] font-semibold text-[#3f6ea5] hover:bg-[#eef3fa]"
                        >
                          {ansOpen ? '收起答案' : '查看答案'}
                        </button>
                        {ansOpen && (
                          <p className="rounded-md border border-[#dde3ec] bg-[#f4f7fb] px-2 py-1.5 text-[12px] leading-5 text-[#2c4a70]">
                            <span className="font-semibold">参考答案：</span>
                            {t.answer}
                          </p>
                        )}
                        {t.source && (
                          <p className="text-[11px] leading-5 text-[#a89f88]">出处：{t.source}</p>
                        )}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </section>
        )}
      </div>

      <div className="flex gap-2 border-t border-[#eee8da] px-5 py-3">
        <button
          onClick={() => onLocate(node.id)}
          className="flex-1 rounded-md border border-[#d8d2bf] px-3 py-1.5 text-sm text-[#4a4436] hover:bg-[#f5f1e6]"
        >
          在图中定位
        </button>
        {node.children && node.children.length > 0 && (
          <>
            <button
              onClick={() => onExpand(node.id)}
              className="flex-1 rounded-md px-3 py-1.5 text-sm text-white hover:opacity-90"
              style={{ backgroundColor: color }}
            >
              展开子节点
            </button>
            <button
              onClick={() => onCollapse(node.id)}
              className="flex-1 rounded-md border border-[#d8d2bf] px-3 py-1.5 text-sm text-[#4a4436] hover:bg-[#f5f1e6]"
            >
              收起
            </button>
          </>
        )}
      </div>
    </aside>
  )
}
