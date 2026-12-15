import { useEffect, useRef, useState } from 'react'
import { solveMaze, type Grid, type Storage } from './maze'
import { Timeline } from './timeline'

export function useSolver(grid: Grid, onError: (message: string) => void) {
  const [storage, setStorage] = useState<Storage>('LINKED')
  const [speed, setSpeed] = useState(1)
  const [running, setRunning] = useState(false)
  const [loading, setLoading] = useState(false)
  const [timeline, setTimeline] = useState<Timeline | null>(null)
  const [position, setPosition] = useState(0)
  const controller = useRef<AbortController | null>(null)

  useEffect(() => () => controller.current?.abort(), [])

  function reset() {
    controller.current?.abort()
    controller.current = null
    setRunning(false)
    setLoading(false)
    setTimeline(null)
    setPosition(0)
    onError('')
  }

  function seek(target: number) {
    setRunning(false)
    if (!timeline) return
    timeline.seek(target)
    setPosition(timeline.position)
  }

  async function start(auto: boolean) {
    if (controller.current) return
    if (running) {
      setRunning(false)
      return
    }
    let playback = timeline
    if (!playback) {
      const pending = new AbortController()
      controller.current = pending
      setLoading(true)
      onError('')
      try {
        const data = await solveMaze(grid, storage, pending.signal)
        if (pending.signal.aborted) return
        playback = new Timeline(data)
        setTimeline(playback)
      } catch (e) {
        if (!pending.signal.aborted) onError((e as Error).message)
        return
      } finally {
        if (controller.current === pending) {
          controller.current = null
          setLoading(false)
        }
      }
    }
    if (playback.done) playback.seek(0)
    playback.seek(playback.position + 1)
    setPosition(playback.position)
    setRunning(auto && !playback.done)
  }

  useEffect(() => {
    if (!running || !timeline) return
    const delay = 85 / speed
    let last = performance.now(),
      frame = 0
    const tick = (now: number) => {
      const steps = Math.min(10, Math.floor((now - last) / delay))
      if (steps > 0) {
        timeline.seek(timeline.position + steps)
        setPosition(timeline.position)
        last = Math.max(last + steps * delay, now - delay)
      }
      if (timeline.done) setRunning(false)
      else frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [running, timeline, speed])

  return {
    timeline,
    position,
    running,
    loading,
    storage,
    speed,
    setSpeed,
    reset,
    start,
    seek,
    pause: () => setRunning(false),
    chooseStorage: (next: Storage) => {
      if (next !== storage) {
        reset()
        setStorage(next)
      }
    },
  }
}

export type Solver = ReturnType<typeof useSolver>
