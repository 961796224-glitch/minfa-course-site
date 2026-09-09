import { useId } from 'react'

/** 天平图标（司法天平均线画） */
export function ScalesIcon({
  size = 24,
  color = 'currentColor',
  strokeWidth = 2,
  className = '',
}: {
  size?: number
  color?: string
  strokeWidth?: number
  className?: string
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {/* 立柱与底座 */}
      <line x1="24" y1="7" x2="24" y2="37" />
      <circle cx="24" cy="5" r="2" fill={color} stroke="none" />
      <path d="M15 41 H33" />
      <path d="M18 37 H30 L33 41 H15 Z" fill={color} stroke="none" opacity="0.9" />
      {/* 横梁 */}
      <line x1="9" y1="11" x2="39" y2="11" />
      {/* 左盘 */}
      <line x1="9" y1="11" x2="5" y2="21" />
      <line x1="9" y1="11" x2="9" y2="21" />
      <line x1="9" y1="11" x2="13" y2="21" />
      <path d="M3 21 A6 6 0 0 0 15 21" />
      {/* 右盘 */}
      <line x1="39" y1="11" x2="35" y2="21" />
      <line x1="39" y1="11" x2="39" y2="21" />
      <line x1="39" y1="11" x2="43" y2="21" />
      <path d="M33 21 A6 6 0 0 0 45 21" />
    </svg>
  )
}

/**
 * 法字印章：古体「灋」——《说文解字》："灋，刑也。平之如水，从水；
 * 廌（獬豸）所以触不直者去之，从去。" 一枚印章同时承载天平（平之如水）与獬豸意象。
 */
export function LawSeal({
  size = 56,
  color = '#a63d40',
  className = '',
}: {
  size?: number
  color?: string
  className?: string
}) {
  return (
    <span
      className={`relative inline-flex items-center justify-center rounded-[6px] font-serif font-bold select-none ${className}`}
      style={{
        width: size,
        height: size,
        color,
        border: `${Math.max(1.5, size / 28)}px solid ${color}`,
        boxShadow: `inset 0 0 0 ${Math.max(1, size / 48)}px ${color}`,
        fontSize: size * 0.58,
        lineHeight: 1,
      }}
      aria-hidden="true"
      title="灋（古体法字）：平之如水；廌（獬豸）触不直者去之"
    >
      灋
    </span>
  )
}

/** 回纹饰带（连绵回纹横带，用作分节装饰） */
export function MeanderBand({
  color = '#c8c2b4',
  height = 14,
  className = '',
}: {
  color?: string
  height?: number
  className?: string
}) {
  const pid = useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <svg
      width="100%"
      height={height}
      className={`block ${className}`}
      aria-hidden="true"
    >
      <defs>
        <pattern id={pid} width="18" height={height} patternUnits="userSpaceOnUse">
          <path
            d={`M1 ${height - 1.5} H17 M1 ${height - 5.5} H13 V3 H5 V${height - 8.5} H9 V6`}
            fill="none"
            stroke={color}
            strokeWidth="1.3"
          />
        </pattern>
      </defs>
      <rect width="100%" height={height} fill={`url(#${pid})`} />
    </svg>
  )
}

/** 獬豸纹饰标题：天平图标 + 标题文字组合 */
export function MotifTitle({
  text,
  color = '#16233f',
  iconColor = '#c08a2e',
  className = '',
}: {
  text: string
  color?: string
  iconColor?: string
  className?: string
}) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <ScalesIcon size={20} color={iconColor} strokeWidth={2.4} />
      <span style={{ color }}>{text}</span>
    </span>
  )
}
