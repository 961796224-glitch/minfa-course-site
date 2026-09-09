import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { questions, sectionMeta, type QuestionItem } from '../data/questions'
import QuestionCard from '../components/QuestionCard'
import { ScalesIcon } from '../components/LawMotif'

const CN_NUM = ['一', '二', '三', '四', '五', '六', '七']

const CHAPTERS = Array.from(new Map(sectionMeta.map((s) => [s.chapter, s.chapterTitle])).entries())
  .sort((a, b) => Number(a[0]) - Number(b[0]))
  .map(([k, title]) => ({ key: k, label: `第${CN_NUM[Number(k) - 1]}章 ${title}` }))

const QTYPE_FILTERS = [
  { key: 'all', label: '全部题型' },
  { key: '单选', label: '单选' },
  { key: '多选', label: '多选' },
  { key: '判断', label: '判断' },
  { key: '名词解释', label: '名词解释' },
  { key: '简答', label: '简答' },
  { key: '辨析', label: '辨析' },
  { key: '论述', label: '论述' },
  { key: '案例分析', label: '案例分析' },
  { key: 'other', label: '其他' },
]
const KNOWN_TYPES = QTYPE_FILTERS.slice(1, -1).map((t) => t.key)

function qtypeStyle(qtype: string): { bg: string; text: string } {
  if (qtype === '单选' || qtype === '多选') return { bg: '#e2eaf5', text: '#3f6ea5' }
  if (qtype === '判断') return { bg: '#eef2e8', text: '#5b7f3c' }
  if (qtype === '名词解释') return { bg: '#f2eee3', text: '#8a6d2f' }
  if (qtype === '简答' || qtype.includes('简答')) return { bg: '#e8ecf7', text: '#4a4e8f' }
  if (qtype === '辨析' || qtype.includes('辨析')) return { bg: '#f3e8f7', text: '#7b5ea7' }
  if (qtype === '论述') return { bg: '#fdeaea', text: '#a63d40' }
  if (qtype === '案例分析') return { bg: '#fbecd8', text: '#b5651d' }
  return { bg: '#f2eee3', text: '#8a8270' }
}

function secTitle(sec: string): string {
  const m = sectionMeta.find((s) => s.sec === sec)
  return m ? `${sec} ${m.title || m.chapterTitle}` : sec
}

export default function QuizPage() {
  const [searchParams] = useSearchParams()
  const initialQ = searchParams.get('q')
  const [chapter, setChapter] = useState<string>('all')
  const [qtypeFilter, setQtypeFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<QuestionItem | null>(
    questions.find((t) => t.id === initialQ) ?? null,
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return questions.filter((t) => {
      if (chapter !== 'all' && !t.sec.startsWith(chapter + '.')) return false
      if (qtypeFilter === 'other') {
        if (KNOWN_TYPES.some((k) => t.qtype === k || t.qtype.includes(k))) return false
      } else if (qtypeFilter !== 'all' && !t.qtype.includes(qtypeFilter)) return false
      if (q && !`${t.stem} ${t.point} ${t.options.join(' ')}`.toLowerCase().includes(q))
        return false
      return true
    })
  }, [chapter, qtypeFilter, query])

  const counts = useMemo(() => {
    const m = new Map<string, number>()
    for (const t of questions) m.set(t.sec, (m.get(t.sec) ?? 0) + 1)
    return m
  }, [])

  const pick = (t: QuestionItem) => {
    setSelected(t)
  }

  return (
    <div className="flex h-full flex-col bg-[#f7f5f0] text-[#1c2437]">
      {/* 筛选栏 */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#e3ddcf] bg-white px-4 py-2">
        <h1 className="mr-2 flex items-center gap-2 font-serif text-sm font-bold text-[#16233f]">
          <ScalesIcon size={20} color="#c08a2e" strokeWidth={2.4} />
          民法总论题库（{questions.length} 题）
        </h1>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="搜索题干 / 知识点 / 选项…"
          className="w-64 rounded-md border border-[#d8d2bf] bg-[#fbf9f3] px-3 py-1.5 text-sm placeholder:text-[#b3ab94] focus:border-[#3f6ea5] focus:outline-none"
        />
        <div className="flex flex-wrap items-center gap-1">
          {QTYPE_FILTERS.map((t) => (
            <button
              key={t.key}
              onClick={() => setQtypeFilter(t.key)}
              className={`rounded-full px-2.5 py-1 text-xs transition ${
                qtypeFilter === t.key
                  ? 'bg-[#16233f] text-white'
                  : 'bg-[#f0ecdf] text-[#4a4436] hover:bg-[#e7e1d0]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <select
          value={chapter}
          onChange={(e) => setChapter(e.target.value)}
          className="ml-auto rounded-md border border-[#d8d2bf] bg-[#fbf9f3] px-2 py-1.5 text-xs text-[#4a4436] focus:outline-none"
        >
          <option value="all">全部章节</option>
          {CHAPTERS.map((c) => (
            <option key={c.key} value={c.key}>
              {c.label}
            </option>
          ))}
        </select>
        <Link
          to="/exam"
          className="rounded-md bg-[#3f6ea5] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#355e8f]"
        >
          随机组卷自测 →
        </Link>
      </div>

      <div className="flex min-h-0 flex-1">
        {/* 题目列表（按节分组） */}
        <div className="w-[430px] shrink-0 overflow-y-auto border-r border-[#e3ddcf] bg-[#fbf9f3] p-3">
          <p className="px-1 pb-2 text-xs text-[#a89f88]">共 {filtered.length} 题</p>
          <div className="space-y-2">
            {filtered.map((t, i) => {
              const st = qtypeStyle(t.qtype)
              const active = selected?.id === t.id
              const prev = filtered[i - 1]
              const newSec = !prev || prev.sec !== t.sec
              return (
                <div key={t.id}>
                  {newSec && (
                    <p className="px-1 pb-1 pt-2 text-[11px] font-bold tracking-wider text-[#9a8f6f]">
                      {secTitle(t.sec)}（{counts.get(t.sec) ?? 0} 题）
                    </p>
                  )}
                  <button
                    onClick={() => pick(t)}
                    className={`w-full rounded-lg border p-3 text-left transition ${
                      active
                        ? 'border-[#3f6ea5] bg-white shadow-sm'
                        : 'border-[#e8e2d2] bg-white hover:border-[#a9bcd4]'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-[10px]">
                      <span
                        className="rounded px-1.5 py-0.5 font-semibold"
                        style={{ backgroundColor: st.bg, color: st.text }}
                      >
                        {t.qtype}
                      </span>
                      <span className="text-[#a89f88]">{t.id}</span>
                      {t.source && (
                        <span className="ml-auto truncate text-[#a89f88]">{t.source}</span>
                      )}
                    </div>
                    <h3 className="mt-1.5 line-clamp-2 text-[13px] font-medium leading-5 text-[#333a4a]">
                      {t.stem}
                    </h3>
                    {t.point && (
                      <p className="mt-1 text-[11px] text-[#9a8f6f]">考点：{t.point}</p>
                    )}
                  </button>
                </div>
              )
            })}
            {filtered.length === 0 && (
              <p className="py-10 text-center text-sm text-[#a89f88]">没有符合条件的题目</p>
            )}
          </div>
        </div>

        {/* 题目详情（可作答） */}
        <div className="min-w-0 flex-1 overflow-y-auto">
          {selected ? (
            <div className="mx-auto max-w-3xl px-8 py-6">
              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <span className="text-[#a89f88]">{selected.id}</span>
                <span className="ml-auto text-[#a89f88]">{secTitle(selected.sec)}</span>
              </div>

              <div className="mt-4">
                <QuestionCard key={selected.id} q={selected} mode="practice" />
              </div>

              <div className="mt-6 space-y-1 border-t border-[#eee8da] pt-4 text-[13px] leading-6 text-[#6b6455]">
                {selected.point && <p>对应知识点：{selected.point}</p>}
                {selected.source && <p>题目出处：{selected.source}</p>}
              </div>
            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center text-[#a89f88]">
              <img
                src={`${import.meta.env.BASE_URL}xiezhi-blue.png`}
                alt="獬豸"
                className="h-28 w-28 opacity-50"
                style={{ mixBlendMode: 'multiply' }}
              />
              <p className="mt-3 text-sm">从左侧列表选择一道题目查看题干与答案</p>
              <p className="mt-1 text-xs">支持按章节、题型筛选，或搜索题干与考点</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
