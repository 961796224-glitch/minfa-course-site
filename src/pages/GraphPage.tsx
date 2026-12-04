import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import KnowledgeGraph, { type GraphApi } from '../components/KnowledgeGraph'
import DetailPanel from '../components/DetailPanel'
import {
  CHAPTER_COLORS,
  knowledgeTree,
  type KnowledgeNode,
} from '../data/knowledge'
import { cases, casesByNode, type CaseItem } from '../data/cases'
import { questions, questionsByNode, type QuestionItem } from '../data/questions'
import { ScalesIcon } from '../components/LawMotif'

const CN_NUM = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一']

export default function GraphPage() {
  const graphApi = useRef<GraphApi>(null)
  const [searchParams] = useSearchParams()
  const initialChapter = (() => {
    const n = Number(searchParams.get('chapter'))
    return n >= 1 && n <= 11 ? n : null
  })()
  const [selected, setSelected] = useState<KnowledgeNode | null>(null)
  const [search, setSearch] = useState('')
  const [focusChapter, setFocusChapter] = useState<number | null>(initialChapter)
  const chapters = knowledgeTree.children ?? []

  const caseIndex = useMemo(() => new Map(cases.map((c) => [c.id, c])), [])
  // 收集节点及其全部子孙节点挂载的案例
  const collectCases = (n: KnowledgeNode): CaseItem[] => {
    const acc: CaseItem[] = []
    const seen = new Set<string>()
    const dfs = (node: KnowledgeNode) => {
      for (const cid of casesByNode[node.id] ?? []) {
        if (!seen.has(cid)) {
          seen.add(cid)
          const c = caseIndex.get(cid)
          if (c) acc.push(c)
        }
      }
      node.children?.forEach(dfs)
    }
    dfs(n)
    return acc
  }

  const questionIndex = useMemo(() => new Map(questions.map((t) => [t.id, t])), [])
  // 收集节点及其全部子孙节点挂载的习题
  const collectQuestions = (n: KnowledgeNode): QuestionItem[] => {
    const acc: QuestionItem[] = []
    const seen = new Set<string>()
    const dfs = (node: KnowledgeNode) => {
      for (const qid of questionsByNode[node.id] ?? []) {
        if (!seen.has(qid)) {
          seen.add(qid)
          const t = questionIndex.get(qid)
          if (t) acc.push(t)
        }
      }
      node.children?.forEach(dfs)
    }
    dfs(n)
    return acc
  }

  const findPath = (id: string): KnowledgeNode[] => {
    const path: KnowledgeNode[] = []
    const dfs = (n: KnowledgeNode): boolean => {
      path.push(n)
      if (n.id === id) return true
      for (const c of n.children ?? []) {
        if (dfs(c)) return true
      }
      path.pop()
      return false
    }
    dfs(knowledgeTree)
    return path
  }

  const handleSelectChild = (c: KnowledgeNode) => {
    graphApi.current?.expandNode(c.id)
    graphApi.current?.locate(c.id)
    setSelected(c)
  }

  // 支持从课件阅读器 ?node=xxx 跳回并自动选中定位
  useEffect(() => {
    const nid = searchParams.get('node')
    if (!nid) return
    const find = (n: KnowledgeNode): KnowledgeNode | null => {
      if (n.id === nid) return n
      for (const c of n.children ?? []) {
        const r = find(c)
        if (r) return r
      }
      return null
    }
    const target = find(knowledgeTree)
    if (target) {
      setSelected(target)
      const t = setTimeout(() => {
        graphApi.current?.expandNode(target.id)
        graphApi.current?.locate(target.id)
      }, 300)
      return () => clearTimeout(t)
    }
  }, [searchParams])

  return (
    <div className="flex h-full flex-col bg-[#f7f5f0] text-[#1c2437]">
      {/* 工具栏 */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#e3ddcf] bg-white px-4 py-2">
        <h1 className="mr-2 flex items-center gap-2 font-serif text-sm font-bold text-[#16233f]">
          <ScalesIcon size={20} color="#c08a2e" strokeWidth={2.4} />
          民法总论 · 交互式知识图谱
        </h1>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="搜索知识点 / 案例，如：表见代理、跳单、宣告死亡…"
          className="w-72 rounded-md border border-[#d8d2bf] bg-[#fbf9f3] px-3 py-1.5 text-sm placeholder:text-[#b3ab94] focus:border-[#e2a23b] focus:outline-none"
        />
        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={() => graphApi.current?.expandAll()}
            className="rounded-md bg-[#16233f] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#243456]"
          >
            全部展开
          </button>
          <button
            onClick={() => graphApi.current?.collapseAll()}
            className="rounded-md border border-[#d8d2bf] px-3 py-1.5 text-xs text-[#4a4436] hover:bg-[#f5f1e6]"
          >
            收起为章节
          </button>
          <button
            onClick={() => graphApi.current?.resetView()}
            className="rounded-md border border-[#d8d2bf] px-3 py-1.5 text-xs text-[#4a4436] hover:bg-[#f5f1e6]"
          >
            重置视图
          </button>
        </div>
      </div>

      {/* 章节筛选 */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-[#e3ddcf] bg-[#efece2] px-4 py-2">
        <span className="mr-1 text-xs font-semibold text-[#8a8270]">章节聚焦：</span>
        <button
          onClick={() => setFocusChapter(null)}
          className={`rounded-full px-3 py-1 text-xs transition ${
            focusChapter == null
              ? 'bg-[#16233f] text-white'
              : 'bg-white text-[#4a4436] hover:bg-[#e7e1d0]'
          }`}
        >
          全部
        </button>
        {chapters.map((c) => (
          <button
            key={c.id}
            onClick={() =>
              setFocusChapter(focusChapter === c.chapter ? null : c.chapter ?? null)
            }
            className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs transition ${
              focusChapter === c.chapter
                ? 'text-white'
                : 'bg-white text-[#4a4436] hover:bg-[#e7e1d0]'
            }`}
            style={
              focusChapter === c.chapter
                ? { backgroundColor: CHAPTER_COLORS[(c.chapter ?? 1) - 1] }
                : undefined
            }
          >
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{ backgroundColor: CHAPTER_COLORS[(c.chapter ?? 1) - 1] }}
            />
            第{CN_NUM[(c.chapter ?? 1) - 1]}章 {c.label.replace(/^第.+?章\s*/, '')}
          </button>
        ))}
      </div>

      {/* 主区域 */}
      <div className="flex min-h-0 flex-1">
        <div className="relative min-w-0 flex-1">
          <KnowledgeGraph
            ref={graphApi}
            root={knowledgeTree}
            selectedId={selected?.id ?? null}
            onSelect={setSelected}
            search={search}
            focusChapter={focusChapter}
          />
          <div className="pointer-events-none absolute bottom-3 left-4 rounded-md bg-white/85 px-3 py-2 text-xs leading-5 text-[#6b6455] shadow-sm backdrop-blur">
            <span className="font-semibold">操作提示</span>：拖拽平移 · 滚轮缩放 · 拖动节点调整布局
            <br />
            点击节点展开/收起并查看详情，带 <span className="font-bold text-[#b5651d]">+</span> 的节点含有下级知识点，
            <span className="mx-0.5 inline-flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#e2a23b] text-[9px] font-bold text-white">案</span>
            角标为关联案例数，
            <span className="mx-0.5 inline-flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#3f6ea5] text-[9px] font-bold text-white">题</span>
            角标为关联习题数，搜索可匹配知识点、案例与习题内容
          </div>
        </div>

        {selected && (
          <DetailPanel
            key={selected.id}
            node={selected}
            path={findPath(selected.id)}
            cases={collectCases(selected)}
            questions={collectQuestions(selected)}
            onClose={() => setSelected(null)}
            onExpand={(id) => graphApi.current?.expandNode(id)}
            onCollapse={(id) => graphApi.current?.collapseNode(id)}
            onLocate={(id) => {
              graphApi.current?.expandNode(id)
              graphApi.current?.locate(id)
            }}
            onSelectChild={handleSelectChild}
          />
        )}
      </div>
    </div>
  )
}
