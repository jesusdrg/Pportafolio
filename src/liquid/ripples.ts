import { Vector4 } from 'three/webgpu'

/** Stones thrown into the water: rings that spread, and a name that comes up with them. */
export const RIPPLES = 5

export function createRipples() {
  /** Centre, age in seconds and how much of the name is out. */
  const rings = Array.from({ length: RIPPLES }, () => new Vector4(0, 0, 99, 0))
  /** Half width of the name, and vertical distance from the centre to it. */
  const names = Array.from({ length: RIPPLES }, () => new Vector4())
  /** Height of each centre inside its section, in half screens below its top. */
  const depths = new Array<number>(RIPPLES).fill(0)
  let next = 0
  let held = -1
  /** Seconds until the name goes under again. */
  let left = Infinity

  const drop = (x: number, depth: number, halfWidth: number) => {
    next = (next + 1) % RIPPLES
    held = next
    left = Infinity
    rings[next]!.set(x, 0, 0, 0)
    names[next]!.set(halfWidth, 0, 0, 0)
    depths[next] = depth
  }
  const release = (after: number) => (left = after)

  const update = (delta: number, lift: number, motion: number) => {
    left -= delta
    if (left <= 0) held = -1
    rings.forEach((ring, i) => {
      ring.y = 1 - depths[i]! + lift
      ring.z = motion ? ring.z + delta : 99
      const wanted = held === i ? 1 : 0
      ring.w += (wanted - ring.w) * (1 - Math.exp(-(wanted ? 3.2 : 2.4) * delta))
    })
  }
  return { rings, names, drop, release, update }
}
