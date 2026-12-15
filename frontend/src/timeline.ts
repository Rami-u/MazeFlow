import { key, type Cell, type Result, type Step } from './maze.ts'

type Link = { event: Step; previous?: Link; next?: Link }

/** A separate, reversible display of Java's trace. No search decisions are made here. */
export class Timeline {
  readonly result: Result
  readonly stack: Cell[] = []
  readonly seen = new Set<number>()
  readonly removed = new Set<number>()
  private current?: Link
  private first?: Link
  position = 0

  constructor(result: Result) {
    this.result = result
    let last: Link | undefined
    for (const event of result.steps) {
      const link: Link = { event, previous: last }
      if (last) last.next = link
      else this.first = link
      last = link
    }
  }

  get length() {
    return this.result.steps.length
  }
  get done() {
    return this.position === this.length
  }
  get event() {
    return this.current?.event
  }
  get path() {
    return this.done ? this.result.path : []
  }

  seek(target: number) {
    const goal = Math.min(this.length, Math.max(0, Math.trunc(target)))
    while (this.position < goal) {
      const next = this.current ? this.current.next! : this.first!
      const { action, cell } = next.event
      if (action === 'PUSH') {
        this.stack.push(cell)
        this.seen.add(key(cell))
      } else {
        this.stack.pop()
        this.removed.add(key(cell))
      }
      this.current = next
      this.position++
    }
    while (this.position > goal) {
      const { action, cell } = this.current!.event
      if (action === 'PUSH') {
        this.stack.pop()
        this.seen.delete(key(cell))
      } else {
        this.stack.push(cell)
        this.removed.delete(key(cell))
      }
      this.current = this.current!.previous
      this.position--
    }
  }
}
