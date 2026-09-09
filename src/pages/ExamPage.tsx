import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { questions, sectionMeta, type QuestionItem } from '../data/questions'
import QuestionCard, { type ExamRecord } from '../components/QuestionCard'
import { isObjective, parseCorrect, sample, shuffle } from '../utils/quiz'
import { LawSeal, ScalesIcon } from '../components/LawMotif'

const CN_NUM = ['一', '二', '三', '四', '五', '六', '七']

const CHAPTERS = Array.from(new Map(sectionMeta.map((s) => [s.chapter, s.chapterTitle])).entries())
  .sort((a, b) => Number(a[0]) - Number(b[0]))
  .map(([k, title]) => ({ key: k, label: `第${CN_NUM[Number(k) - 1]}章 ${title}` }))

const TYPE_CHOICES = ['单选', '多选', '判断', '名词解释', '简答', '辨析', '论述', '案例分析']
const COUNT_CHOICES = [10, 20, 30, 50]

type Phase = 'config' | 'exam' | 'result'

export default function ExamPage() {
  const [phase, setPhase] = useState<Phase>('config')
  const [chapter, setChapter] = useState('all')
  const [types, setTypes] = useState<string[]>(['单选', '多选', '判断'])
  const [count, setCount] = useState(20)
  const [paper, setPaper] = useState<QuestionItem[]>([])
  const [records, setRecords] = useState<Record<string, ExamRecord>>({})

  const pool = useMemo(
    () =>
      questions.filter(
        (t) =>
          (chapter === 'all' || t.sec.startsWith(chapter + '.')) &&
          types.some((ty) => t.qtype.includes(ty)),
      ),
    [chapter, types],
  )
  const objectivePool = pool.filter(isObjective)

  const toggleType = (ty: string) =>
    setTypes((prev) => (prev.includes(ty) ? prev.filter((x) => x !== ty) : [...prev, ty]))

  const start = (qs?: QuestionItem[]) => {
    const list = qs ?? sample(pool, count)
    if (!list.length) return
    setPaper(shuffle(list))
    setRecords({})
    setPhase('exam')
  }

  const onAnswer = (qid: string, ans: string[] | boolean | null, correct: boolean | null) =>
    setRecords((prev) => ({ ...prev, [qid]: { ans, correct } }))

  // —— 统计 ——
  const objQuestions = paper.filter(isObjective)
  const subQuestions = paper.filter((t) => !isObjective(t))
  const answeredObj = objQuestions.filter((t) => {
    const r = records[t.id]
    return r && r.ans != null && (!Array.isArray(r.ans) || r.ans.length > 0)
  })
  const answeredSub = subQuestions.filter((t) => records[t.id]?.correct != null)
  const answeredCount = answeredObj.length + answeredSub.length

  const correctObj = answeredObj.filter((t) => records[t.id]?.correct === true)
  const wrongObj = objQuestions.filter((t) => records[t.id]?.correct !== true) // 含未答
  const wrongSub = subQuestions.filter((t) => records[t.id]?.correct === false)
  const wrongList = [...wrongObj, ...wrongSub]
  const score = objQuestions.length
    ? Math.round((correctObj.length / objQuestions.length) * 100)
    : null

  const submit = () => {
    const unanswered = paper.length - answeredCount
    if (unanswered > 0 && !window.confirm(`还有 ${unanswered} 题未作答，确定交卷吗？`)) return
    setPhase('result')
  }

  /* ---------- 组卷配置 ---------- */
  if (phase === 'config') {
    return (
      <div className="h-full overflow-y-auto bg-[#f7f5f0] text-[#1c2437]">
        <div className="mx-auto max-w-2xl px-6 py-10">
          <div className="flex items-center gap-3">
            <LawSeal size={48} />
            <h1 className="font-serif text-2xl font-bold">随机组卷 · 在线自测</h1>
          </div>
          <p className="mt-2 text-sm leading-6 text-[#6b6455]">
            从民法总论题库（{questions.length} 题）中随机抽题组卷。客观题（单选 / 多选 / 判断）交卷后自动判分，
            主观题对照参考答案自行评定。当前条件下可抽题目：
            <span className="font-semibold text-[#3f6ea5]">{pool.length}</span> 题
            （其中可自动判分 {objectivePool.length} 题）。
          </p>

          <div className="mt-8 space-y-6 rounded-xl border border-[#e3ddcf] bg-white p-6">
            <section>
              <h3 className="mb-2 text-xs font-bold tracking-widest text-[#9a8f6f]">考查范围</h3>
              <select
                value={chapter}
                onChange={(e) => setChapter(e.target.value)}
                className="w-full rounded-md border border-[#d8d2bf] bg-[#fbf9f3] px-3 py-2 text-sm text-[#4a4436] focus:outline-none"
              >
                <option value="all">全部七章</option>
                {CHAPTERS.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.label}
                  </option>
                ))}
              </select>
            </section>

            <section>
              <h3 className="mb-2 text-xs font-bold tracking-widest text-[#9a8f6f]">题型（可多选）</h3>
              <div className="flex flex-wrap gap-2">
                {TYPE_CHOICES.map((ty) => (
                  <button
                    key={ty}
                    onClick={() => toggleType(ty)}
                    className={`rounded-full px-3.5 py-1.5 text-sm transition ${
                      types.includes(ty)
                        ? 'bg-[#3f6ea5] font-semibold text-white'
                        : 'bg-[#f0ecdf] text-[#4a4436] hover:bg-[#e7e1d0]'
                    }`}
                  >
                    {ty}
                  </button>
                ))}
              </div>
            </section>

            <section>
              <h3 className="mb-2 text-xs font-bold tracking-widest text-[#9a8f6f]">抽题数量</h3>
              <div className="flex flex-wrap gap-2">
                {COUNT_CHOICES.map((n) => (
                  <button
                    key={n}
                    onClick={() => setCount(n)}
                    className={`rounded-full px-4 py-1.5 text-sm transition ${
                      count === n
                        ? 'bg-[#3f6ea5] font-semibold text-white'
                        : 'bg-[#f0ecdf] text-[#4a4436] hover:bg-[#e7e1d0]'
                    }`}
                  >
                    {n} 题
                  </button>
                ))}
                <button
                  onClick={() => setCount(pool.length || 1)}
                  className={`rounded-full px-4 py-1.5 text-sm transition ${
                    count > 50 ? 'bg-[#3f6ea5] font-semibold text-white' : 'bg-[#f0ecdf] text-[#4a4436] hover:bg-[#e7e1d0]'
                  }`}
                >
                  全部（{pool.length} 题）
                </button>
              </div>
            </section>

            <button
              onClick={() => start()}
              disabled={!pool.length || !types.length}
              className="w-full rounded-lg bg-[#16233f] py-3 text-sm font-bold text-white transition hover:bg-[#243456] disabled:cursor-not-allowed disabled:opacity-40"
            >
              开始自测 →
            </button>
            {!types.length && (
              <p className="text-center text-xs text-[#a63d40]">请至少选择一种题型</p>
            )}
          </div>

          <p className="mt-6 text-center text-xs text-[#a89f88]">
            想逐题练习？<Link to="/quiz" className="text-[#3f6ea5] underline">返回题库浏览模式</Link>
          </p>
        </div>
      </div>
    )
  }

  /* ---------- 答题 ---------- */
  if (phase === 'exam') {
    return (
      <div className="flex h-full flex-col bg-[#f7f5f0] text-[#1c2437]">
        <div className="flex flex-wrap items-center gap-3 border-b border-[#e3ddcf] bg-white px-4 py-2">
          <h1 className="font-serif text-sm font-bold text-[#16233f]">
            <span className="flex items-center gap-2">
              <ScalesIcon size={20} color="#c08a2e" strokeWidth={2.4} />
              自测进行中 · 共 {paper.length} 题
            </span>
          </h1>
          <span className="text-xs text-[#6b6455]">
            已答 <span className="font-bold text-[#3f6ea5]">{answeredCount}</span> / {paper.length}
            {subQuestions.length > 0 && `（含主观题 ${subQuestions.length} 题，需自评）`}
          </span>
          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={() => {
                if (window.confirm('确定放弃本次自测并重新组卷吗？')) setPhase('config')
              }}
              className="rounded-md border border-[#d8d2bf] px-3 py-1.5 text-xs text-[#4a4436] hover:bg-[#f5f1e6]"
            >
              放弃并重新组卷
            </button>
            <button
              onClick={submit}
              className="rounded-md bg-[#3f6ea5] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#355e8f]"
            >
              交卷判分
            </button>
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-3xl space-y-4 px-6 py-6">
            {paper.map((t, i) => (
              <div key={t.id} className="rounded-xl border border-[#e3ddcf] bg-white p-5">
                <QuestionCard q={t} index={i + 1} mode="exam" record={records[t.id]} onAnswer={onAnswer} />
                <p className="mt-3 border-t border-[#f0ecdf] pt-2 text-[11px] text-[#a89f88]">
                  {t.id} · 考点：{t.point || '—'}
                </p>
              </div>
            ))}
            <div className="flex justify-center py-4">
              <button
                onClick={submit}
                className="rounded-lg bg-[#3f6ea5] px-10 py-2.5 text-sm font-bold text-white hover:bg-[#355e8f]"
              >
                交卷判分
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  /* ---------- 成绩单 ---------- */
  return (
    <div className="h-full overflow-y-auto bg-[#f7f5f0] text-[#1c2437]">
      <div className="mx-auto max-w-3xl px-6 py-8">
        <div className="rounded-xl border border-[#e3ddcf] bg-white p-6">
          <div className="flex items-center gap-3">
            <LawSeal size={44} />
            <h1 className="font-serif text-xl font-bold">自测成绩</h1>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg bg-[#f4f7fb] px-4 py-3 text-center">
              <p className="text-2xl font-bold text-[#3f6ea5]">
                {score != null ? `${score} 分` : '—'}
              </p>
              <p className="mt-1 text-xs text-[#6b6455]">
                客观题得分（{correctObj.length} / {objQuestions.length} 题正确）
              </p>
            </div>
            <div className="rounded-lg bg-[#eef2e8] px-4 py-3 text-center">
              <p className="text-2xl font-bold text-[#3d5c26]">{answeredCount}</p>
              <p className="mt-1 text-xs text-[#6b6455]">已作答 / 已自评（共 {paper.length} 题）</p>
            </div>
            <div className="rounded-lg bg-[#fdeaea] px-4 py-3 text-center">
              <p className="text-2xl font-bold text-[#7d2f32]">{wrongList.length}</p>
              <p className="mt-1 text-xs text-[#6b6455]">错题 / 未掌握（含未作答）</p>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <button
              onClick={() => start()}
              className="rounded-md bg-[#16233f] px-4 py-2 text-sm font-semibold text-white hover:bg-[#243456]"
            >
              重新组卷
            </button>
            {wrongList.length > 0 && (
              <button
                onClick={() => start(wrongList)}
                className="rounded-md bg-[#a63d40] px-4 py-2 text-sm font-semibold text-white hover:bg-[#8d3235]"
              >
                错题重练（{wrongList.length} 题）
              </button>
            )}
            <button
              onClick={() => setPhase('config')}
              className="rounded-md border border-[#d8d2bf] px-4 py-2 text-sm text-[#4a4436] hover:bg-[#f5f1e6]"
            >
              返回组卷设置
            </button>
          </div>
        </div>

        <h2 className="mb-3 mt-8 font-serif text-lg font-bold">逐题回顾</h2>
        <div className="space-y-4 pb-10">
          {paper.map((t, i) => {
            const r = records[t.id]
            const wrong = wrongList.some((w) => w.id === t.id)
            const obj = parseCorrect(t) !== null
            return (
              <div
                key={t.id}
                className={`rounded-xl border bg-white p-5 ${
                  wrong ? 'border-[#e0b6b8]' : 'border-[#c4d2b8]'
                }`}
              >
                <p className="mb-2 text-[11px] font-semibold">
                  {obj ? (
                    wrong ? (
                      <span className="text-[#a63d40]">✗ 答错{r?.ans == null ? '（未作答）' : ''}</span>
                    ) : (
                      <span className="text-[#5b7f3c]">✓ 答对</span>
                    )
                  ) : (
                    <span className="text-[#8a6d2f]">主观题 · {r?.correct == null ? '未自评' : r.correct ? '自评掌握' : '自评未掌握'}</span>
                  )}
                </p>
                <QuestionCard q={t} index={i + 1} mode="review" record={r} />
                <p className="mt-3 border-t border-[#f0ecdf] pt-2 text-[11px] text-[#a89f88]">
                  {t.id} · 考点：{t.point || '—'}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
