import { onBeforeUnmount, onMounted, ref } from 'vue'

/**
 * Clock of an animated drawing, in seconds. It runs only while the drawing is on the screen, and it starts by
 * itself only when the reader did not ask for less motion. `start` is the moment drawn before it runs.
 */
export function useClock(start = 0) {
  const el = ref<HTMLElement>()
  const time = ref(start)
  const playing = ref(false)
  let visible = false
  let frame = 0
  let last = 0

  function tick(now: number) {
    // after a pause of the page (e.g. another tab) it continues from where it was
    // the first frame can have a time a little before `last`: it never goes back
    time.value += Math.max(0, Math.min(now - last, 100)) / 1000
    last = now
    frame = requestAnimationFrame(tick)
  }
  function update() {
    cancelAnimationFrame(frame)
    if (!playing.value || !visible) return
    last = performance.now()
    frame = requestAnimationFrame(tick)
  }
  function toggle() {
    playing.value = !playing.value
    update()
  }

  let observer: IntersectionObserver | undefined
  onMounted(() => {
    playing.value = !matchMedia('(prefers-reduced-motion: reduce)').matches
    observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      update()
    })
    if (el.value) observer.observe(el.value)
  })
  onBeforeUnmount(() => {
    observer?.disconnect()
    cancelAnimationFrame(frame)
  })

  return { el, time, playing, toggle }
}
