import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import type { KnowledgeNode } from '../data/knowledge'
import { knowledgeTree } from '../data/knowledge'

interface Slide { p: number; lines: string[]; nodes: string[] }
interface Course { id: string; title: string; url: string; count: number; source?: string; pages: Slide[] }
interface SlidesData { base: string; sharecode: string; courses: Course[]; nodePages: Record<string, { course: string; page: number; title: string }[]> }

const CN_NUM = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一']
const fmtTitle = (t: string) => t.replace(/_/g, ' ')

function flattenNodes(): { id: string; label: string }[] {
  const out: { id: string; label: string }[] = []
  const dfs = (n: KnowledgeNode) => {
    if (n.level >= 2 && n.label) out.push({ id: n.id, label: n.label })
    n.children?.forEach(dfs)
  }
  dfs(knowledgeTree)
  return out
}

export default function SlidesPage() {
  const navigate = useNavigate()
  const [sp, setSp] = useSearchParams()
  const [data, setData] = useState<SlidesData | null>(null)
  const [courseId, setCourseId] = useState(sp.get('course') || '')
  const [page, setPage] = useState(Math.max(1, Number(sp.get('page')) || 1))
  const [showList, setShowList] = useState(true)
  const nodeLabels = useMemo(flattenNodes, [])

  useEffect(() => {
    fetch('./slides-data.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((j: SlidesData | null) => {
        if (!j) return
        setData(j)
        if (!courseId && j.courses.length) setCourseId(j.courses[0].id)
      })
      .catch(() => {})
  }, [])

  const course = data?.courses.find((c) => c.id === courseId)
  const total = course?.count || 0
  const slide = course?.pages.find((p) => p.p === page)

  useEffect(() => {
    if (!courseId || !data) return
    setSp({ course: courseId, page: String(page) }, { replace: true })
  }, [courseId, page, data, setSp])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') setPage((p) => Math.max(1, p - 1))
      if (e.key === 'ArrowRight' || e.key === 'PageDown') setPage((p) => Math.min(total || 1, p + 1))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [total])

  const switchCourse = (id: string) => {
    setCourseId(id)
    setPage(1)
  }
  const gotoNode = (nid: string) => navigate(`/graph?node=${encodeURIComponent(nid)}`)

  if (!data) {
    return <div className="flex h-full items-center justify-center text-sm text-[#8a8270]">课件加载中…</div>
  }

  return (
    <div className="flex h-full flex-col bg-[#f7f5f0] text-[#1c2437]">
      {/* 顶部工具条 */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#e3ddcf] bg-white px-4 py-2.5">
        <h1 className="mr-3 flex items-center gap-2 font-serif text-sm font-bold text-[#16233f]">
          <span className="rounded bg-[#c08a2e] px-1.5 py-0.5 text-[10px] text-white">PPT</span>
          课件逐页阅读
        </h1>
        <button
          onClick={() => setShowList((v) => !v)}
          className="rounded-md border border-[#d8d2bf] px-2.5 py-1 text-xs text-[#4a4436] hover:bg-[#f5f1e6]"
        >
          {showList ? '隐藏课件列表' : '显示课件列表'}
        </button>
        <select
          value={courseId}
          onChange={(e) => switchCourse(e.target.value)}
          className="rounded-md border border-[#d8d2bf] bg-[#fbf9f3] px-2 py-1 text-sm"
        >
          {data.courses.map((c) => (
            <option key={c.id} value={c.id}>{fmtTitle(c.title)}（{c.count}页）</option>
          ))}
        </select>
        <a
          href={course?.url || '#'}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-md border border-[#c08a2e] px-2.5 py-1 text-xs text-[#8a621a] hover:bg-[#faf4e4]"
        >
          下载原版 PPT ↗
        </a>
        <span className="ml-auto text-xs text-[#8a8270]">← → 键翻页</span>
      </div>

      <div className="flex min-h-0 flex-1">
        {/* 课件列表 */}
        {showList && (
          <aside className="w-56 shrink-0 overflow-y-auto border-r border-[#e3ddcf] bg-white px-2 py-3">
            <div className="mb-2 px-2 text-[11px] font-bold tracking-widest text-[#9a8f6f]">课程课件</div>
            {data.courses.map((c, i) => (
              <button
                key={c.id}
                onClick={() => switchCourse(c.id)}
                className={`mb-1 flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-[13px] leading-5 transition ${
                  c.id === courseId ? 'bg-[#16233f] text-white' : 'text-[#4a4436] hover:bg-[#f5f1e6]'
                }`}
              >
                <span className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] ${c.id === courseId ? 'bg-[#e2a23b] text-[#16233f]' : 'bg-[#efece2] text-[#8a8270]'}`}>
                  {i + 1 < 10 ? CN_NUM[i] : i + 1}
                </span>
                <span className="flex-1">{fmtTitle(c.title)}</span>
                <span className={`text-[10px] ${c.id === courseId ? 'text-[#c4cde0]' : 'text-[#a89f88]'}`}>{c.count}</span>
              </button>
            ))}
          </aside>
        )}

        {/* 主阅读区 */}
        <main className="min-w-0 flex-1 overflow-y-auto px-6 py-5">
          <div className="mx-auto max-w-4xl">
            {/* 幻灯片卡片 */}
            <div className="relative aspect-video overflow-hidden rounded-xl border border-[#d8d2bf] bg-white shadow-sm">
              <div className="absolute left-0 top-0 h-full w-1.5 bg-[#c08a2e]" />
              <div className="flex h-full flex-col px-10 py-9">
                <div className="mb-4 flex items-center justify-between text-[11px] tracking-widest text-[#a89f88]">
                  <span>民法学 1 · 项目式课程</span>
                  <span className="font-serif">{fmtTitle(course?.title || '')}</span>
                </div>
                <div className="min-h-0 flex-1 overflow-y-auto pr-2">
                  {slide?.lines.map((line, i) => {
                    const isHeading = i === 0 || /^(第[一二三四五六七八九十\d]+[章节部分]|\d+[.、]|[A-Z][A-Z\s]+|CONTENTS|LECTURE|CASE|SUMMARY|案例|本讲|学习)/.test(line)
                    return (
                      <p
                        key={i}
                        className={
                          isHeading
                            ? 'mb-2 mt-3 font-serif text-xl font-bold text-[#16233f]'
                            : 'mb-1.5 text-[15px] leading-7 text-[#333a4a]'
                        }
                      >
                        {line}
                      </p>
                    )
                  })}
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-[#eee8da] pt-2 text-[11px] text-[#a89f88]">
                  <span>桂电法学院 · 民事法律诊所课程群</span>
                  <span>{String(page).padStart(2, '0')} / {total}</span>
                </div>
              </div>
            </div>

            {/* 翻页控制 */}
            <div className="mt-4 flex items-center justify-center gap-3">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="rounded-md border border-[#d8d2bf] bg-white px-4 py-1.5 text-sm text-[#4a4436] hover:bg-[#f5f1e6] disabled:opacity-40"
              >
                ← 上一页
              </button>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min={1}
                  max={total}
                  value={page}
                  onChange={(e) => {
                    const v = Number(e.target.value)
                    if (v >= 1 && v <= total) setPage(v)
                  }}
                  className="w-16 rounded-md border border-[#d8d2bf] bg-white px-2 py-1.5 text-center text-sm"
                />
                <span className="text-sm text-[#8a8270]">/ {total}</span>
              </div>
              <button
                onClick={() => setPage((p) => Math.min(total, p + 1))}
                disabled={page >= total}
                className="rounded-md border border-[#d8d2bf] bg-white px-4 py-1.5 text-sm text-[#4a4436] hover:bg-[#f5f1e6] disabled:opacity-40"
              >
                下一页 →
              </button>
            </div>
            <input
              type="range"
              min={1}
              max={total}
              value={page}
              onChange={(e) => setPage(Number(e.target.value))}
              className="mx-auto mt-3 block w-full max-w-xl accent-[#c08a2e]"
            />

            {/* 本页知识点 */}
            <div className="mt-5 rounded-xl border border-[#e8e2d2] bg-white px-5 py-4">
              <h3 className="mb-3 text-xs font-bold tracking-widest text-[#9a8f6f]">本页关联知识点 · 点击回图谱</h3>
              {slide?.nodes && slide.nodes.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {slide.nodes.map((nid) => {
                    const lab = nodeLabels.find((n) => n.id === nid)?.label || nid
                    return (
                      <button
                        key={nid}
                        onClick={() => gotoNode(nid)}
                        className="rounded-full border border-[#c9b98a] bg-[#fbf7ea] px-3 py-1 text-[13px] text-[#6b5b2e] hover:bg-[#f3ead1]"
                      >
                        {lab} ↗
                      </button>
                    )
                  })}
                </div>
              ) : (
                <p className="text-[13px] text-[#a89f88]">本页为过渡/目录页，暂无直接关联知识点</p>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
