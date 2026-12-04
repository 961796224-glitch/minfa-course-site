import { NavLink } from 'react-router'
import { ScalesIcon } from './LawMotif'

const links = [
  { to: '/', label: '课程群首页', end: true },
  { to: '/minfa1', label: '民法学1' },
  { to: '/graph', label: '知识图谱' },
  { to: '/slides', label: '课件浏览' },
  { to: '/cases', label: '案例库' },
  { to: '/quiz', label: '题库' },
  { to: '/exam', label: '在线自测' },
]

export default function SiteNav() {
  return (
    <nav className="flex shrink-0 items-center gap-1 bg-[#16233f] px-5 py-2.5 text-white shadow-md">
      <div className="mr-6 flex items-center gap-2.5">
        <ScalesIcon size={26} color="#e2a23b" strokeWidth={2.2} />
        <div>
          <span className="font-serif text-base font-bold tracking-wide">《民事法律诊所》项目式课程群</span>
          <span className="ml-2 hidden text-[11px] text-[#93a0bd] md:inline">
            桂林电子科技大学法学院
          </span>
        </div>
      </div>
      {links.map((l) => (
        <NavLink
          key={l.to}
          to={l.to}
          end={l.end}
          className={({ isActive }) =>
            `rounded-md px-3 py-1.5 text-sm transition ${
              isActive ? 'bg-[#e2a23b] font-semibold text-[#16233f]' : 'text-[#c4cde0] hover:bg-white/10 hover:text-white'
            }`
          }
        >
          {l.label}
        </NavLink>
      ))}
    </nav>
  )
}
