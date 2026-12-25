/** Text search over the host's rendered transcript, without rewriting React-managed DOM. */
export const HIGHLIGHT_ALL = 'better-shortcut-find-all'
export const HIGHLIGHT_CURRENT = 'better-shortcut-find-current'

const EXCLUDED =
  'button, input, textarea, select, svg, [contenteditable="true"], [aria-hidden="true"], [hidden], [data-turn-process-hidden="true"]'
const BLOCKS = 'p, div, li, h1, h2, h3, h4, h5, h6, pre, td, th, blockquote, br, hr'

/** Build literal, case-insensitive matches across inline formatting, but not across blocks. */
export function findRanges(root: HTMLElement, query: string): Range[] {
  if (query.trim() === '' || root.closest('[hidden], [aria-hidden="true"]')) return []
  const pattern = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&'), 'giu')
  const ranges: Range[] = []
  let group: Text[] = []
  let block: Element | null = null
  const flush = (): void => {
    const nodes = group
    group = []
    if (nodes.length === 0) return
    const pieces = nodes.map((node) => node.data)
    const text = pieces.join('')
    const starts: number[] = []
    let offset = 0
    for (const piece of pieces) {
      starts.push(offset)
      offset += piece.length
    }
    for (const match of text.matchAll(pattern)) {
      const start = match.index
      const end = start + match[0].length
      let first = 0
      while ((starts[first + 1] ?? Infinity) <= start) first++
      let last = first
      while ((starts[last + 1] ?? Infinity) < end) last++
      const firstNode = nodes[first]
      const lastNode = nodes[last]
      if (!firstNode || !lastNode) continue
      const range = root.ownerDocument.createRange()
      range.setStart(firstNode, start - (starts[first] ?? 0))
      range.setEnd(lastNode, end - (starts[last] ?? 0))
      ranges.push(range)
    }
  }
  const rootStyle = getComputedStyle(root)
  if (rootStyle.display === 'none' || rootStyle.visibility === 'hidden' || root.getClientRects().length === 0)
    return []
  const walker = root.ownerDocument.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (node instanceof Element) {
        const style = getComputedStyle(node)
        if (node.matches(EXCLUDED) || style.display === 'none' || style.visibility === 'hidden') {
          flush()
          return NodeFilter.FILTER_REJECT
        }
        if (node.matches('br, hr')) flush()
        return NodeFilter.FILTER_SKIP
      }
      return node instanceof Text && node.length > 0 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP
    },
  })
  for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
    if (!(node instanceof Text)) continue
    const nextBlock = node.parentElement?.closest(BLOCKS) ?? root
    if (nextBlock !== block) {
      flush()
      block = nextBlock
    }
    group.push(node)
  }
  flush()
  return ranges
}

export function findTranscriptRanges(flow: HTMLElement, query: string): Range[] {
  const rows = flow.querySelectorAll<HTMLElement>(
    '[data-chat-flow-kind="input-message"], [data-chat-flow-kind="assistant-step"]',
  )
  return Array.from(rows).flatMap((row) => findRanges(row, query))
}

export function clearHighlights(): void {
  CSS.highlights?.delete(HIGHLIGHT_ALL)
  CSS.highlights?.delete(HIGHLIGHT_CURRENT)
}

export function paintHighlights(ranges: readonly Range[], active: number): void {
  if (typeof Highlight === 'undefined' || CSS.highlights === undefined) return
  const others = new Highlight()
  for (let i = 0; i < ranges.length; i++) {
    const range = ranges[i]
    if (i !== active && range) others.add(range)
  }
  CSS.highlights.set(HIGHLIGHT_ALL, others)
  const current = ranges[active]
  CSS.highlights.set(HIGHLIGHT_CURRENT, new Highlight(...(current === undefined ? [] : [current])))
}

/** Scroll to the actual text range, rather than the start of a possibly very long answer. */
export function revealRange(scroller: HTMLElement, range: Range, toolbarHeight: number): void {
  const rect = range.getBoundingClientRect()
  const viewport = scroller.getBoundingClientRect()
  const offset =
    rect.top + rect.height / 2 - (viewport.top + toolbarHeight + (viewport.height - toolbarHeight) / 2)
  scroller.scrollBy({ top: offset, behavior: 'instant' })
}
