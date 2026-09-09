import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { cases, type CaseItem } from '../data/cases'
import { ScalesIcon } from '../components/LawMotif'

const CHAPTER_TITLES: Record<string, string> = {
  '1': '第一章 民法的基本原理',
  '2': '第二章 民事主体',
  '3': '第三章 民事权利',
  '4': '第四章 民事法律行为',
  '5': '第五章 代理',
  '6': '第六章 民事责任',
  '7': '第七章 诉讼时效与期间',
}

const TYPE_FILTERS = [
  { key: 'all', label: '全部类型' },
  { key: '真实', label: '真实案例' },
  { key: '经典', label: '经典教学' },
  { key: '改编', label: '教学改编' },
]

function typeBadge(type: string): { bg: string; text: string; label: string } {
  if (type.includes('真实') && type.includes('经典'))
    return { bg: '#f3e8f7', text: '#7b5ea7', label: '经典·真实' }
  if (type.includes('真实')) return { bg: '#fdeaea', text: '#a63d40', label: '真实案例' }
  if (type.includes('经典')) return { bg: '#e8ecf7', text: '#4a4e8f', label: '经典教学案例' }
  if (type.includes('改编') || type.includes('改写'))
    return { bg: '#eef2e8', text: '#5b7f3c', label: '教学改编' }
  return { bg: '#f2eee3', text: '#8a8270', label: type || '案例' }
}

export default function CasesPage() {
  const [searchParams] = useSearchParams()
  const initialCase = searchParams.get('case')
  const [chapter, setChapter] = useState<string>('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<CaseItem | null>(
    cases.find((c) => c.num === initialCase) ?? null,
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return cases.filter((c) => {
      if (chapter !== 'all' && !c.num.startsWith(chapter + '-')) return false
      if (typeFilter !== 'all' && !c.type.includes(typeFilter)) return false
      if (
        q &&
        !`${c.title} ${c.keywords} ${c.abstract} ${c.focus}`
          .toLowerCase()
          .includes(q)
      )
        return false
      return true
    })
  }, [chapter, typeFilter, query])

  return (
    <div className="flex h-full flex-col bg-[#f7f5f0] text-[#1c2437]">
      {/* 筛选栏 */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#e3ddcf] bg-white px-4 py-2">
        <h1 className="mr-2 flex items-center gap-2 font-serif text-sm font-bold text-[#16233f]">
          <ScalesIcon size={20} color="#c08a2e" strokeWidth={2.4} />
          教学案例库（{cases.length} 案）
        </h1>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="搜索案例名称 / 关键词 / 摘要…"
          className="w-64 rounded-md border border-[#d8d2bf] bg-[#fbf9f3] px-3 py-1.5 text-sm placeholder:text-[#b3ab94] focus:border-[#e2a23b] focus:outline-none"
        />
        <div className="flex items-center gap-1">
          {TYPE_FILTERS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTypeFilter(t.key)}
              className={`rounded-full px-2.5 py-1 text-xs transition ${
                typeFilter === t.key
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
          {Object.entries(CHAPTER_TITLES).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </div>

      <div className="flex min-h-0 flex-1">
        {/* 案例列表 */}
        <div className="w-[430px] shrink-0 overflow-y-auto border-r border-[#e3ddcf] bg-[#fbf9f3] p-3">
          <p className="px-1 pb-2 text-xs text-[#a89f88]">共 {filtered.length} 个案例</p>
          <div className="space-y-2">
            {filtered.map((c) => {
              const b = typeBadge(c.type)
              const active = selected?.id === c.id
              return (
                <button
                  key={c.id}
                  onClick={() => setSelected(c)}
                  className={`w-full rounded-lg border p-3 text-left transition ${
                    active
                      ? 'border-[#16233f] bg-white shadow-sm'
                      : 'border-[#e8e2d2] bg-white hover:border-[#c9c0a5]'
                  }`}
                >
                  <div className="flex items-center gap-2 text-[10px]">
                    <span
                      className="rounded px-1.5 py-0.5 font-semibold"
                      style={{ backgroundColor: b.bg, color: b.text }}
                    >
                      {b.label}
                    </span>
                    <span className="text-[#c08a2e]">{c.difficulty}</span>
                    <span className="ml-auto text-[#a89f88]">
                      {CHAPTER_TITLES[c.num.split('-')[0]]?.slice(0, 3)} · {c.num}
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-serif text-[14px] font-bold leading-5">{c.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#6b6455]">{c.abstract}</p>
                </button>
              )
            })}
            {filtered.length === 0 && (
              <p className="py-10 text-center text-sm text-[#a89f88]">没有符合条件的案例</p>
            )}
          </div>
        </div>

        {/* 案例详情 */}
        <div className="min-w-0 flex-1 overflow-y-auto">
          {selected ? (
            <div className="mx-auto max-w-3xl px-8 py-6">
              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <span
                  className="rounded px-2 py-0.5 font-semibold"
                  style={{
                    backgroundColor: typeBadge(selected.type).bg,
                    color: typeBadge(selected.type).text,
                  }}
                >
                  {typeBadge(selected.type).label}
                </span>
                {selected.difficulty && (
                  <span className="text-[#c08a2e]">难度 {selected.difficulty}</span>
                )}
                <span className="ml-auto text-[#a89f88]">
                  {CHAPTER_TITLES[selected.num.split('-')[0]]} · 案例 {selected.num}
                </span>
              </div>
              <h2 className="mt-3 font-serif text-2xl font-bold leading-9">{selected.title}</h2>

              <div className="mt-5 space-y-5 text-[14px] leading-7 text-[#333a4a]">
                {[
                  ['案例来源', selected.source],
                  ['对应知识点', selected.point],
                  ['关键词', selected.keywords],
                  ['适用课程与教学环节', selected.usage],
                  ['摘要', selected.abstract],
                  ['案例事实', selected.facts],
                  ['争议焦点 · 思考题', selected.focus],
                  ['解析（要点）', selected.analysis],
                  ['案例使用说明', selected.note],
                ]
                  .filter(([, v]) => v)
                  .map(([label, value]) => (
                    <section key={label}>
                      <h3 className="mb-1 text-xs font-bold tracking-widest text-[#9a8f6f]">{label}</h3>
                      <p className="whitespace-pre-wrap">{value}</p>
                    </section>
                  ))}

                {selected.laws && (
                  <section>
                    <h3 className="mb-1 text-xs font-bold tracking-widest text-[#9a8f6f]">参考法条</h3>
                    <p className="rounded-lg border border-[#e9dfc4] bg-[#fbf7ea] px-4 py-3 text-[13px] leading-6 text-[#6b5b2e]">
                      {selected.laws}
                    </p>
                  </section>
                )}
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
              <p className="mt-3 text-sm">从左侧列表选择一个案例查看完整内容</p>
              <p className="mt-1 text-xs">支持按章节、类型筛选，或搜索案例名称与关键词</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
