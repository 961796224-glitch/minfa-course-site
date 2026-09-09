import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
} from 'react'
import * as d3 from 'd3'
import { CHAPTER_COLORS, type KnowledgeNode } from '../data/knowledge'
import { cases, casesByNode } from '../data/cases'
import { questions, questionsByNode } from '../data/questions'

export interface GraphApi {
  expandNode: (id: string) => void
  collapseNode: (id: string) => void
  locate: (id: string) => void
  expandAll: () => void
  collapseAll: () => void
  resetView: () => void
}

interface Props {
  root: KnowledgeNode
  selectedId: string | null
  onSelect: (node: KnowledgeNode | null) => void
  search: string
  focusChapter: number | null
}

interface DNode extends d3.SimulationNodeDatum {
  kn: KnowledgeNode
  parent: DNode | null
  kids: DNode[]
  collapsed: boolean
}

interface DLink extends d3.SimulationLinkDatum<DNode> {}

const R = [30, 17, 9, 5.5] // radius by level
const FS = [20, 14, 12, 11] // label font size by level

function chapterColor(kn: KnowledgeNode): string {
  if (kn.level === 0) return '#16233f'
  return CHAPTER_COLORS[(kn.chapter ?? 1) - 1] ?? '#16233f'
}

function labelRadius(n: DNode): number {
  const w = n.kn.label.length * FS[n.kn.level]
  return Math.max(R[n.kn.level], w / 2 + 6)
}

function buildMap(root: KnowledgeNode): Map<string, DNode> {
  const map = new Map<string, DNode>()
  const walk = (kn: KnowledgeNode, parent: DNode | null, angle0: number, angle1: number) => {
    const dn: DNode = { kn, parent, kids: [], collapsed: kn.level >= 1 }
    map.set(kn.id, dn)
    if (parent) parent.kids.push(dn)
    const kids = kn.children ?? []
    kids.forEach((c, i) => {
      const a = angle0 + ((angle1 - angle0) * (kids.length === 1 ? 0.5 : i / (kids.length - 1)))
      walk(c, dn, a - 0.6, a + 0.6)
    })
    // 初始位置：沿父节点方向放射排布
    if (parent) {
      const a = (angle0 + angle1) / 2
      const dist = 140 + kn.level * 40
      dn.x = (parent.x ?? 0) + Math.cos(a) * dist
      dn.y = (parent.y ?? 0) + Math.sin(a) * dist
    } else {
      dn.x = 0
      dn.y = 0
    }
  }
  walk(root, null, 0, Math.PI * 2)
  return map
}

const KnowledgeGraph = forwardRef<GraphApi, Props>(function KnowledgeGraph(
  { root, selectedId, onSelect, search, focusChapter },
  ref,
) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const nodesMap = useMemo(() => buildMap(root), [root])
  // 每个节点（含子孙）挂载的案例数
  const caseCount = useMemo(() => {
    const counts = new Map<string, number>()
    const dfs = (dn: DNode): number => {
      const total =
        (casesByNode[dn.kn.id]?.length ?? 0) + dn.kids.reduce((s, k) => s + dfs(k), 0)
      counts.set(dn.kn.id, total)
      return total
    }
    dfs(nodesMap.get('root')!)
    return counts
  }, [nodesMap])
  // 每个节点（含子孙）挂载的习题数
  const questionCount = useMemo(() => {
    const counts = new Map<string, number>()
    const dfs = (dn: DNode): number => {
      const total =
        (questionsByNode[dn.kn.id]?.length ?? 0) + dn.kids.reduce((s, k) => s + dfs(k), 0)
      counts.set(dn.kn.id, total)
      return total
    }
    dfs(nodesMap.get('root')!)
    return counts
  }, [nodesMap])
  // 节点关联案例的检索文本
  const caseTextByNode = useMemo(() => {
    const idx = new Map(cases.map((c) => [c.id, `${c.title} ${c.keywords} ${c.abstract}`]))
    const m = new Map<string, string>()
    for (const [nid, ids] of Object.entries(casesByNode)) {
      m.set(nid, ids.map((id) => idx.get(id) ?? '').join(' '))
    }
    return m
  }, [])
  // 节点关联习题的检索文本
  const questionTextByNode = useMemo(() => {
    const idx = new Map(questions.map((t) => [t.id, `${t.stem} ${t.point} ${t.qtype}`]))
    const m = new Map<string, string>()
    for (const [nid, ids] of Object.entries(questionsByNode)) {
      m.set(nid, ids.map((id) => idx.get(id) ?? '').join(' '))
    }
    return m
  }, [])
  const selRef = useRef<{
    sim: d3.Simulation<DNode, DLink>
    g: d3.Selection<SVGGElement, unknown, null, undefined>
    zoom: d3.ZoomBehavior<SVGSVGElement, unknown>
    rebuild: (fit?: boolean) => void
    locate: (id: string) => void
  } | null>(null)
  const onSelectRef = useRef(onSelect)
  onSelectRef.current = onSelect
  const selectedRef = useRef(selectedId)
  selectedRef.current = selectedId
  const searchRef = useRef(search)
  searchRef.current = search
  const focusRef = useRef(focusChapter)
  focusRef.current = focusChapter

  const computeVisible = (): { nodes: DNode[]; links: DLink[] } => {
    const nodes: DNode[] = []
    const links: DLink[] = []
    const fc = focusRef.current
    const walk = (dn: DNode) => {
      nodes.push(dn)
      if (dn.collapsed) return
      for (const kid of dn.kids) {
        if (fc != null && kid.kn.level === 1 && kid.kn.chapter !== fc) continue
        links.push({ source: dn, target: kid })
        walk(kid)
      }
    }
    walk(nodesMap.get('root')!)
    return { nodes, links }
  }

  useEffect(() => {
    const svg = d3.select(svgRef.current!)
    const g = svg.append('g')
    const gLink = g.append('g')
    const gNode = g.append('g')

    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.15, 5])
      .on('zoom', (e) => g.attr('transform', e.transform))
    svg.call(zoom)

    // 点击空白处取消选中（区分拖拽平移）
    let downPos: [number, number] | null = null
    svg.on('pointerdown', (e) => {
      downPos = [e.clientX, e.clientY]
    })
    svg.on('click', (e) => {
      if (!downPos) return
      const moved = Math.hypot(e.clientX - downPos[0], e.clientY - downPos[1])
      if (moved < 5 && (e.target as Element).tagName === 'svg') onSelectRef.current(null)
    })

    const sim = d3
      .forceSimulation<DNode, DLink>()
      .force(
        'link',
        d3
          .forceLink<DNode, DLink>()
          .id((d) => d.kn.id)
          .distance((l) => [170, 130, 95][(l.target as DNode).kn.level - 1] ?? 80)
          .strength(0.9),
      )
      .force('charge', d3.forceManyBody<DNode>().strength((d) => -(80 + (3 - d.kn.level) * 160)))
      .force('collide', d3.forceCollide<DNode>().radius((d) => labelRadius(d)).strength(0.9))
      .force('x', d3.forceX<DNode>(0).strength(0.04))
      .force('y', d3.forceY<DNode>(0).strength(0.04))
      .alphaDecay(0.022)

    let fitTimer: ReturnType<typeof setTimeout> | undefined
    // 静态截图模式（?static=1）：同步跑完力导向布局并立即适配视图，供无头截图/海报使用
    const STATIC = new URLSearchParams(window.location.search).has('static')
    // 首次布局冷却后再适配一次视图，避免力导向布局扩散后偏离视野
    let refitOnEnd = true
    sim.on('end.refit', () => {
      if (STATIC) return
      if (refitOnEnd) {
        refitOnEnd = false
        fitView()
      }
    })

    const fitView = (instant = false) => {
      const wrap = wrapRef.current
      if (!wrap) return
      const { width, height } = wrap.getBoundingClientRect()
      const { nodes } = computeVisible()
      if (!nodes.length) return
      const xs = nodes.map((n) => n.x ?? 0)
      const ys = nodes.map((n) => n.y ?? 0)
      const x0 = Math.min(...xs) - 80
      const x1 = Math.max(...xs) + 80
      const y0 = Math.min(...ys) - 60
      const y1 = Math.max(...ys) + 60
      const k = Math.min(width / (x1 - x0), height / (y1 - y0), 1.2) * 0.92
      const t = d3.zoomIdentity
        .translate(width / 2, height / 2)
        .scale(k)
        .translate(-(x0 + x1) / 2, -(y0 + y1) / 2)
      if (instant) svg.call(zoom.transform, t)
      else svg.transition().duration(500).call(zoom.transform, t)
    }

    const locate = (id: string) => {
      const wrap = wrapRef.current
      const dn = nodesMap.get(id)
      if (!wrap || !dn || dn.x == null) return
      const { width, height } = wrap.getBoundingClientRect()
      const cur = d3.zoomTransform(svg.node()!)
      const k = Math.max(cur.k, 0.9)
      const t = d3.zoomIdentity.translate(width / 2, height / 2).scale(k).translate(-dn.x, -(dn.y ?? 0))
      svg.transition().duration(600).call(zoom.transform, t)
    }

    const rebuild = (fit = false) => {
      const { nodes, links } = computeVisible()
      const q = searchRef.current.trim().toLowerCase()
      const matched = new Set<string>()
      if (q) {
        for (const dn of nodesMap.values()) {
          if (
            dn.kn.label.toLowerCase().includes(q) ||
            dn.kn.detail?.toLowerCase().includes(q) ||
            caseTextByNode.get(dn.kn.id)?.toLowerCase().includes(q) ||
            questionTextByNode.get(dn.kn.id)?.toLowerCase().includes(q)
          ) {
            let p: DNode | null = dn
            while (p) {
              matched.add(p.kn.id)
              p = p.parent
            }
          }
        }
      }

      const linkSel = gLink
        .selectAll<SVGLineElement, DLink>('line')
        .data(links, (l) => `${(l.source as DNode).kn.id}-${(l.target as DNode).kn.id}`)
      linkSel.exit().remove()
      linkSel
        .enter()
        .append('line')
        .attr('stroke', '#c8c2b4')
        .attr('stroke-width', (l) => Math.max(0.8, 2.2 - (l.target as DNode).kn.level * 0.5))
        .attr('stroke-opacity', 0.8)

      const nodeSel = gNode
        .selectAll<SVGGElement, DNode>('g.node')
        .data(nodes, (d) => d.kn.id)
      nodeSel.exit().remove()
      const enter = nodeSel
        .enter()
        .append('g')
        .attr('class', 'node')
        .style('cursor', 'pointer')
        .call(
          d3
            .drag<SVGGElement, DNode>()
            .clickDistance(4)
            .on('start', (e, d) => {
              if (!e.active) sim.alphaTarget(0.25).restart()
              d.fx = d.x
              d.fy = d.y
            })
            .on('drag', (e, d) => {
              d.fx = e.x
              d.fy = e.y
            })
            .on('end', (e, d) => {
              if (!e.active) sim.alphaTarget(0)
              d.fx = null
              d.fy = null
            }),
        )
        .on('click', (e, d) => {
          e.stopPropagation()
          if (d.kids.length) d.collapsed = !d.collapsed
          onSelectRef.current(d.kn)
          rebuild()
        })

      enter.append('circle').attr('class', 'halo')
      enter.append('circle').attr('class', 'body')
      enter.append('text').attr('class', 'badge')
      enter.append('text').attr('class', 'label')
      const cb = enter.append('g').attr('class', 'casebadge')
      cb.append('circle')
      cb.append('text')
      const qb = enter.append('g').attr('class', 'quizbadge')
      qb.append('circle')
      qb.append('text')

      const all = gNode.selectAll<SVGGElement, DNode>('g.node')
      all.select<SVGCircleElement>('circle.halo')
        .attr('r', (d) => R[d.kn.level] + 4)
        .attr('fill', 'none')
        .attr('stroke', (d) =>
          d.kn.id === selectedRef.current ? chapterColor(d.kn) : q && matched.has(d.kn.id) ? '#e2a23b' : 'none',
        )
        .attr('stroke-width', 2.5)
        .attr('stroke-dasharray', (d) => (q && matched.has(d.kn.id) && d.kn.id !== selectedRef.current ? '4 3' : null))
      all.select<SVGCircleElement>('circle.body')
        .attr('r', (d) => R[d.kn.level])
        .attr('fill', (d) => chapterColor(d.kn))
        .attr('fill-opacity', (d) => {
          if (q && !matched.has(d.kn.id)) return 0.15
          return [1, 0.92, 0.8, 0.68][d.kn.level]
        })
        .attr('stroke', '#fff')
        .attr('stroke-width', (d) => (d.kn.level <= 1 ? 2 : 1.2))
      all.select<SVGTextElement>('text.badge')
        .text((d) => (d.kids.length && d.collapsed ? '+' : ''))
        .attr('text-anchor', 'middle')
        .attr('dy', (d) => (d.kn.level <= 1 ? '0.32em' : -R[d.kn.level] - 3))
        .attr('font-size', (d) => (d.kn.level <= 1 ? 15 : 10))
        .attr('font-weight', 700)
        .attr('fill', (d) => (d.kn.level <= 1 ? '#fff' : chapterColor(d.kn)))
      all.select<SVGTextElement>('text.label')
        .text((d) => d.kn.label)
        .attr('text-anchor', 'middle')
        .attr('y', (d) => R[d.kn.level] + 4 + FS[d.kn.level])
        .attr('font-size', (d) => FS[d.kn.level])
        .attr('font-weight', (d) => (d.kn.level <= 1 ? 700 : 500))
        .attr('fill', (d) => (d.kn.level === 0 ? '#16233f' : chapterColor(d.kn)))
        .attr('fill-opacity', (d) => (q && !matched.has(d.kn.id) ? 0.15 : 1))
        .attr('paint-order', 'stroke')
        .attr('stroke', '#f7f5f0')
        .attr('stroke-width', 3)
        .attr('stroke-linejoin', 'round')

      // 案例徽标：琥珀色圆点 + 案例数
      const badgeR = (d: DNode) => (d.kn.level <= 1 ? 8.5 : d.kn.level === 2 ? 7 : 6)
      all
        .select<SVGGElement>('g.casebadge')
        .attr('display', (d) => ((caseCount.get(d.kn.id) ?? 0) > 0 ? null : 'none'))
        .attr('opacity', (d) => (q && !matched.has(d.kn.id) ? 0.15 : 1))
        .attr(
          'transform',
          (d) => `translate(${R[d.kn.level] * 0.85 + badgeR(d) * 0.4},${-R[d.kn.level] * 0.85 - badgeR(d) * 0.4})`,
        )
      all
        .select<SVGCircleElement>('g.casebadge circle')
        .attr('r', badgeR)
        .attr('fill', '#e2a23b')
        .attr('stroke', '#fff')
        .attr('stroke-width', 1.2)
      all
        .select<SVGTextElement>('g.casebadge text')
        .text((d) => caseCount.get(d.kn.id) ?? '')
        .attr('text-anchor', 'middle')
        .attr('dy', '0.34em')
        .attr('font-size', (d) => badgeR(d) * 1.05)
        .attr('font-weight', 700)
        .attr('fill', '#fff')
        .attr('pointer-events', 'none')

      // 习题徽标：蓝色圆点 + 习题数（左上角，与案例徽标对称）
      all
        .select<SVGGElement>('g.quizbadge')
        .attr('display', (d) => ((questionCount.get(d.kn.id) ?? 0) > 0 ? null : 'none'))
        .attr('opacity', (d) => (q && !matched.has(d.kn.id) ? 0.15 : 1))
        .attr(
          'transform',
          (d) => `translate(${-R[d.kn.level] * 0.85 - badgeR(d) * 0.4},${-R[d.kn.level] * 0.85 - badgeR(d) * 0.4})`,
        )
      all
        .select<SVGCircleElement>('g.quizbadge circle')
        .attr('r', badgeR)
        .attr('fill', '#3f6ea5')
        .attr('stroke', '#fff')
        .attr('stroke-width', 1.2)
      all
        .select<SVGTextElement>('g.quizbadge text')
        .text((d) => questionCount.get(d.kn.id) ?? '')
        .attr('text-anchor', 'middle')
        .attr('dy', '0.34em')
        .attr('font-size', (d) => badgeR(d) * 1.05)
        .attr('font-weight', 700)
        .attr('fill', '#fff')
        .attr('pointer-events', 'none')

      sim.nodes(nodes)
      sim.force<d3.ForceLink<DNode, DLink>>('link')!.links(links)

      if (STATIC && fit) {
        // 静态模式：同步迭代至布局稳定，立即适配视图
        sim.stop()
        for (let i = 0; i < 500; i++) sim.tick()
        fitView(true)
      } else {
        sim.alpha(fit ? 0.85 : 0.4).restart()
        clearTimeout(fitTimer)
        if (fit) fitTimer = setTimeout(() => fitView(), 650)
      }
    }

    sim.on('tick', () => {
      gLink
        .selectAll<SVGLineElement, DLink>('line')
        .attr('x1', (l) => (l.source as DNode).x ?? 0)
        .attr('y1', (l) => (l.source as DNode).y ?? 0)
        .attr('x2', (l) => (l.target as DNode).x ?? 0)
        .attr('y2', (l) => (l.target as DNode).y ?? 0)
      gNode.selectAll<SVGGElement, DNode>('g.node').attr('transform', (d) => `translate(${d.x ?? 0},${d.y ?? 0})`)
    })

    selRef.current = { sim, g, zoom, rebuild, locate }
    rebuild(true)

    return () => {
      clearTimeout(fitTimer)
      sim.stop()
      svg.selectAll('*').remove()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodesMap])

  // 选中高亮更新
  useEffect(() => {
    selRef.current?.rebuild()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId])

  // 搜索：展开命中节点的祖先并重建（含案例标题/关键词命中）
  useEffect(() => {
    const q = search.trim().toLowerCase()
    if (q) {
      for (const dn of nodesMap.values()) {
        if (
          dn.kn.label.toLowerCase().includes(q) ||
          dn.kn.detail?.toLowerCase().includes(q) ||
          caseTextByNode.get(dn.kn.id)?.toLowerCase().includes(q) ||
          questionTextByNode.get(dn.kn.id)?.toLowerCase().includes(q)
        ) {
          let p = dn.parent
          while (p) {
            p.collapsed = false
            p = p.parent
          }
        }
      }
    }
    selRef.current?.rebuild()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search])

  // 章节聚焦
  useEffect(() => {
    if (focusChapter != null) {
      const root = nodesMap.get('root')!
      root.collapsed = false
      for (const ch of root.kids) {
        if (ch.kn.chapter === focusChapter) ch.collapsed = false
      }
    }
    selRef.current?.rebuild(focusChapter != null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusChapter])

  useImperativeHandle(ref, () => ({
    expandNode(id) {
      const dn = nodesMap.get(id)
      if (dn) {
        dn.collapsed = false
        let p = dn.parent
        while (p) {
          p.collapsed = false
          p = p.parent
        }
        selRef.current?.rebuild()
      }
    },
    collapseNode(id) {
      const dn = nodesMap.get(id)
      if (dn) {
        dn.collapsed = true
        selRef.current?.rebuild()
      }
    },
    locate(id) {
      selRef.current?.locate(id)
    },
    expandAll() {
      for (const dn of nodesMap.values()) dn.collapsed = false
      selRef.current?.rebuild(true)
    },
    collapseAll() {
      for (const dn of nodesMap.values()) dn.collapsed = dn.kn.level >= 1
      nodesMap.get('root')!.collapsed = false
      selRef.current?.rebuild(true)
    },
    resetView() {
      selRef.current?.rebuild(true)
    },
  }))

  return (
    <div ref={wrapRef} className="absolute inset-0">
      <svg ref={svgRef} className="h-full w-full" />
    </div>
  )
})

export default KnowledgeGraph
