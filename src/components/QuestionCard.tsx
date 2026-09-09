import { useState } from 'react'
import type { QuestionItem } from '../data/questions'
import {
  gradeObjective,
  optionLetter,
  parseCorrect,
  stripOptionPrefix,
} from '../utils/quiz'

export interface ExamRecord {
  ans: string[] | boolean | null
  correct: boolean | null // null = 主观题未自评/未作答
}

interface Props {
  q: QuestionItem
  index?: number
  mode: 'practice' | 'exam' | 'review'
  record?: ExamRecord
  onAnswer?: (qid: string, ans: string[] | boolean | null, correct: boolean | null) => void
}

export function qtypeStyle(qtype: string): { bg: string; text: string } {
  if (qtype === '单选' || qtype === '多选') return { bg: '#e2eaf5', text: '#3f6ea5' }
  if (qtype === '判断') return { bg: '#eef2e8', text: '#5b7f3c' }
  if (qtype === '名词解释') return { bg: '#f2eee3', text: '#8a6d2f' }
  if (qtype.includes('简答')) return { bg: '#e8ecf7', text: '#4a4e8f' }
  if (qtype.includes('辨析')) return { bg: '#f3e8f7', text: '#7b5ea7' }
  if (qtype === '论述') return { bg: '#fdeaea', text: '#a63d40' }
  if (qtype === '案例分析') return { bg: '#fbecd8', text: '#b5651d' }
  return { bg: '#f2eee3', text: '#8a8270' }
}

export default function QuestionCard({ q, index, mode, record, onAnswer }: Props) {
  const parsed = parseCorrect(q)
  const [sel, setSel] = useState<string[]>([])
  const [judgeSel, setJudgeSel] = useState<boolean | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const [ansOpen, setAnsOpen] = useState(mode === 'review')

  const revealed = mode === 'review' || (mode === 'practice' && submitted)
  const st = qtypeStyle(q.qtype)

  // —— 客观题作答（练习/考试） ——
  const clickSingle = (letter: string) => {
    if (mode === 'review') return
    if (mode === 'practice') {
      if (submitted) return
      setSel([letter])
      setSubmitted(true)
      setAnsOpen(true)
    } else {
      setSel([letter])
      if (parsed && parsed.type !== 'judge')
        onAnswer?.(q.id, [letter], gradeObjective(parsed, [letter]))
    }
  }
  const toggleMulti = (letter: string) => {
    if (mode === 'review' || (mode === 'practice' && submitted)) return
    const next = sel.includes(letter) ? sel.filter((l) => l !== letter) : [...sel, letter]
    setSel(next)
    if (mode === 'exam' && parsed && parsed.type !== 'judge') {
      onAnswer?.(q.id, next, next.length ? gradeObjective(parsed, next) : null)
    }
  }
  const clickJudge = (v: boolean) => {
    if (mode === 'review') return
    if (mode === 'practice') {
      if (submitted) return
      setJudgeSel(v)
      setSubmitted(true)
      setAnsOpen(true)
    } else {
      setJudgeSel(v)
      if (parsed && parsed.type === 'judge') onAnswer?.(q.id, v, gradeObjective(parsed, v))
    }
  }
  const submitMulti = () => {
    if (!sel.length) return
    setSubmitted(true)
    setAnsOpen(true)
  }

  // —— 选项样式 ——
  const userLetters: string[] =
    mode === 'review' && Array.isArray(record?.ans) ? (record!.ans as string[]) : sel
  const userJudge: boolean | null =
    mode === 'review' && typeof record?.ans === 'boolean' ? (record!.ans as boolean) : judgeSel

  const optionClass = (letter: string): string => {
    const chosen = userLetters.includes(letter)
    const correct = parsed && parsed.type !== 'judge' && parsed.letters.includes(letter)
    if (revealed && parsed && parsed.type !== 'judge') {
      if (correct && chosen) return 'border-[#5b7f3c] bg-[#eef2e8] text-[#3d5c26]'
      if (correct) return 'border-[#5b7f3c] bg-[#f6f9f0] text-[#3d5c26]'
      if (chosen) return 'border-[#a63d40] bg-[#fdeaea] text-[#7d2f32]'
      return 'border-[#e8e2d2] bg-white text-[#8a8270]'
    }
    if (chosen) return 'border-[#3f6ea5] bg-[#eef3fa] text-[#2c4a70]'
    return 'border-[#e8e2d2] bg-white text-[#333a4a] hover:border-[#a9bcd4]'
  }

  const judgeClass = (v: boolean): string => {
    const chosen = userJudge === v
    const correct = parsed?.type === 'judge' && parsed.value === v
    if (revealed && parsed?.type === 'judge') {
      if (correct) return 'border-[#5b7f3c] bg-[#eef2e8] text-[#3d5c26]'
      if (chosen) return 'border-[#a63d40] bg-[#fdeaea] text-[#7d2f32]'
      return 'border-[#e8e2d2] bg-white text-[#8a8270]'
    }
    if (chosen) return 'border-[#3f6ea5] bg-[#eef3fa] text-[#2c4a70]'
    return 'border-[#e8e2d2] bg-white text-[#333a4a] hover:border-[#a9bcd4]'
  }

  const resultBanner = () => {
    if (!parsed) return null
    const user: string[] | boolean | null =
      parsed.type === 'judge' ? userJudge : userLetters.length ? userLetters : null
    if (user == null || (Array.isArray(user) && !user.length)) return null
    const ok = gradeObjective(parsed, user)
    return (
      <p
        className={`rounded-md px-3 py-1.5 text-[13px] font-semibold ${
          ok ? 'bg-[#eef2e8] text-[#3d5c26]' : 'bg-[#fdeaea] text-[#7d2f32]'
        }`}
      >
        {ok ? '✓ 回答正确' : '✗ 回答错误'}
        {!ok && parsed.type !== 'judge' && ` · 正确答案：${parsed.letters.join('')}`}
        {!ok && parsed.type === 'judge' && ` · 正确答案：${parsed.value ? '正确' : '错误'}`}
      </p>
    )
  }

  return (
    <div>
      {/* 题干 */}
      <p className="whitespace-pre-wrap text-[15px] font-medium leading-8 text-[#1c2437]">
        {index != null && <span className="mr-1.5 text-[#3f6ea5]">{index}.</span>}
        <span
          className="mr-1.5 inline-block rounded px-1.5 py-0.5 align-middle text-[10px] font-semibold"
          style={{ backgroundColor: st.bg, color: st.text }}
        >
          {q.qtype}
        </span>
        {q.stem}
      </p>

      {/* 选项 */}
      {q.options.length > 0 && (
        <ul className="mt-4 space-y-2">
          {q.options.map((op, i) => {
            const letter = optionLetter(i)
            return (
              <li key={i}>
                <button
                  onClick={() =>
                    parsed?.type === 'multi' ? toggleMulti(letter) : clickSingle(letter)
                  }
                  disabled={mode === 'review' || (mode === 'practice' && submitted)}
                  className={`w-full rounded-lg border px-4 py-2.5 text-left text-[14px] leading-6 transition ${optionClass(letter)}`}
                >
                  <span className="mr-2 font-semibold">{letter}.</span>
                  {stripOptionPrefix(op)}
                  {revealed && parsed && parsed.type !== 'judge' && parsed.letters.includes(letter) && (
                    <span className="ml-2 text-[12px] font-bold">✓</span>
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      )}

      {/* 判断题按钮 */}
      {parsed?.type === 'judge' && (
        <div className="mt-4 flex gap-3">
          {[true, false].map((v) => (
            <button
              key={String(v)}
              onClick={() => clickJudge(v)}
              disabled={mode === 'review' || (mode === 'practice' && submitted)}
              className={`flex-1 rounded-lg border px-4 py-2.5 text-[14px] font-semibold transition ${judgeClass(v)}`}
            >
              {v ? '正确' : '错误'}
            </button>
          ))}
        </div>
      )}

      {/* 多选提交（练习模式） */}
      {mode === 'practice' && parsed?.type === 'multi' && !submitted && (
        <button
          onClick={submitMulti}
          disabled={!sel.length}
          className="mt-3 rounded-md bg-[#3f6ea5] px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-[#355e8f] disabled:cursor-not-allowed disabled:opacity-40"
        >
          提交答案
        </button>
      )}

      {/* 判分结果 */}
      {revealed && parsed && resultBanner()}

      {/* 主观题自评（考试模式） */}
      {mode === 'exam' && !parsed && (
        <div className="mt-4 flex items-center gap-2">
          <button
            onClick={() => setAnsOpen(!ansOpen)}
            className="rounded-md border border-[#c8d5e6] px-3 py-1.5 text-[13px] font-semibold text-[#3f6ea5] hover:bg-[#eef3fa]"
          >
            {ansOpen ? '收起参考答案' : '查看参考答案'}
          </button>
          {ansOpen && (
            <>
              <button
                onClick={() => onAnswer?.(q.id, null, true)}
                className={`rounded-md px-3 py-1.5 text-[13px] font-semibold transition ${
                  record?.correct === true
                    ? 'bg-[#5b7f3c] text-white'
                    : 'border border-[#b7c8a5] text-[#5b7f3c] hover:bg-[#eef2e8]'
                }`}
              >
                自评：掌握
              </button>
              <button
                onClick={() => onAnswer?.(q.id, null, false)}
                className={`rounded-md px-3 py-1.5 text-[13px] font-semibold transition ${
                  record?.correct === false
                    ? 'bg-[#a63d40] text-white'
                    : 'border border-[#d9b3b5] text-[#a63d40] hover:bg-[#fdeaea]'
                }`}
              >
                自评：未掌握
              </button>
            </>
          )}
        </div>
      )}

      {/* 答案与解析 */}
      <div className="mt-4">
        {mode === 'practice' && !parsed && (
          <button
            onClick={() => setAnsOpen(!ansOpen)}
            className={`rounded-md px-4 py-2 text-sm font-semibold transition ${
              ansOpen
                ? 'border border-[#c8d5e6] text-[#3f6ea5] hover:bg-[#eef3fa]'
                : 'bg-[#3f6ea5] text-white hover:bg-[#355e8f]'
            }`}
          >
            {ansOpen ? '收起答案与解析' : '查看答案与解析'}
          </button>
        )}
        {mode === 'review' && !parsed && record?.correct != null && (
          <p
            className={`mb-2 inline-block rounded px-2 py-0.5 text-[12px] font-semibold ${
              record.correct ? 'bg-[#eef2e8] text-[#3d5c26]' : 'bg-[#fdeaea] text-[#7d2f32]'
            }`}
          >
            自评：{record.correct ? '掌握' : '未掌握'}
          </p>
        )}
        {ansOpen && (
          <div className="mt-2 rounded-lg border border-[#dde3ec] bg-[#f4f7fb] px-4 py-3">
            <p className="whitespace-pre-wrap text-[13px] leading-7 text-[#2c4a70]">
              <span className="font-semibold">参考答案：</span>
              {q.answer}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
