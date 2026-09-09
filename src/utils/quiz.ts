import type { QuestionItem } from '../data/questions'

export type ParsedAnswer =
  | { type: 'single'; letters: string[] }
  | { type: 'multi'; letters: string[] }
  | { type: 'judge'; value: boolean }
  | null

/** 从答案文本中解析客观题标准答案；解析失败返回 null（不可自动判分） */
export function parseCorrect(q: QuestionItem): ParsedAnswer {
  const ans = q.answer.trim()
  if (q.options.length > 0) {
    const m = ans.match(/^[A-E]{1,5}(?=[（(。，,．.、\s]|$)/)
    if (!m) return null
    const letters = [...new Set(m[0].split(''))].sort()
    if (q.qtype.includes('多选')) return { type: 'multi', letters }
    if (letters.length > 1) return { type: 'multi', letters }
    return { type: 'single', letters }
  }
  if (q.qtype === '判断' || q.qtype.includes('判断')) {
    if (ans.startsWith('正确')) return { type: 'judge', value: true }
    if (ans.startsWith('错误')) return { type: 'judge', value: false }
  }
  return null
}

/** 判分：用户答案是否正确（仅客观题） */
export function gradeObjective(
  parsed: Exclude<ParsedAnswer, null>,
  user: string[] | boolean,
): boolean {
  if (parsed.type === 'judge') return user === parsed.value
  if (!Array.isArray(user)) return false
  const u = [...user].sort()
  return u.length === parsed.letters.length && u.every((l, i) => l === parsed.letters[i])
}

/** 选项字母，如 ['A','B','C','D'] */
export function optionLetter(i: number): string {
  return String.fromCharCode(65 + i)
}

/** 去掉选项文本自带的前缀字母（如 "A. "） */
export function stripOptionPrefix(op: string): string {
  return op.replace(/^[A-E]\s*[.、．]\s*/, '')
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function sample<T>(arr: T[], n: number): T[] {
  return shuffle(arr).slice(0, Math.max(0, Math.min(n, arr.length)))
}

/** 客观题（可自动判分） */
export function isObjective(q: QuestionItem): boolean {
  return parseCorrect(q) !== null
}

/** 主观题大类（简答/辨析/论述/名词解释/案例分析等，无选项） */
export function isSubjective(q: QuestionItem): boolean {
  return parseCorrect(q) === null
}
