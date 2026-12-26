import { MathUtils, Vector2, Vector3, Vector4 } from 'three/webgpu'

/**
 * Where the bubbles go as the page moves on. First the mass gathers in one large bubble over
 * the drawing of the angel; then it splits into seven, one for each project. The two that are left over
 * stretch the project that is open into a wide shape.
 */
const PROJECTS = 7
const PORTRAIT = { bubble: 8, x: -0.9, radius: 0.62, wings: 0.83 }
export const PICTURES = PROJECTS
const SPARE = [7, 8] as const

/** What each picture needs to sit well in a circle: its centre of interest, and whether it is a white page. */
const CROPS: [focus: number, page: number][] = [[0.42, 0], [0.33, 0], [0.5, 0], [0.55, 1], [0.44, 1], [0.5, 1], [0.27, 0]]

const WIDE: [x: number, y: number, radius: number][] = [
  [-0.5, 0.36, 0.35],
  [0.38, 0.42, 0.33],
  [1.24, 0.3, 0.33],
  [-1.27, -0.2, 0.31],
  [-0.4, -0.52, 0.28],
  [0.44, -0.44, 0.3],
  [1.24, -0.52, 0.28],
]
/** What stays around the portrait: angle, distance to its centre and radius. */
const AROUND: [angle: number, distance: number, radius: number][] = [
  [2.35, 0.71, 0.17],
  [-0.78, 0.69, 0.15],
  [3.8, 0.75, 0.11],
  [0.45, 0.85, 0.075],
  [3.0, 0.79, 0.06],
  [-0.2, 0.83, 0.05],
  [1.25, 0.83, 0.065],
  [-1.75, 0.84, 0.055],
]

/** Over the skills: radius, and the four rhythms of its path, which never repeat together. */
const STRAY: [radius: number, a: number, b: number, c: number, d: number][] = [
  [0.31, 0.21, 0.29, 0.47, 0.41],
  [0.23, 0.31, 0.23, 0.53, 0.61],
  [0.27, 0.26, 0.37, 0.43, 0.51],
  [0.17, 0.41, 0.31, 0.67, 0.73],
  [0.2, 0.34, 0.43, 0.59, 0.47],
  [0.13, 0.47, 0.39, 0.79, 0.83],
  [0.24, 0.23, 0.33, 0.39, 0.57],
  [0.11, 0.53, 0.49, 0.89, 0.71],
  [0.16, 0.37, 0.45, 0.71, 0.63],
]

/** Around the eye of the angel, before running down: position and radius. */
const VEIL: [x: number, y: number, radius: number][] = [
  [0, 0, 0.45],
  [0.58, 0.3, 0.36],
  [0.54, -0.4, 0.36],
  [-0.4, -0.42, 0.29],
  [0.92, -0.04, 0.28],
  [-0.32, 0.48, 0.26],
  [0.2, 0.68, 0.21],
  [0.14, -0.74, 0.21],
  [-0.62, 0.06, 0.2],
]
/** Order in which they lie along the bottom, so that they do not cross on the way down. */
const POOL = [8, 3, 5, 7, 0, 6, 2, 1, 4]

const TALL: [x: number, y: number, radius: number][] = [
  [-0.2, 0.5, 0.165],
  [0.21, 0.4, 0.16],
  [-0.2, 0.06, 0.16],
  [0.21, -0.04, 0.16],
  [-0.2, -0.37, 0.155],
  [0.21, -0.47, 0.155],
  [-0.19, -0.78, 0.13],
]

export function createGallery() {
  /** Target of every bubble of the mass: position and radius. */
  const slots = Array.from({ length: PROJECTS + SPARE.length }, () => new Vector3())
  /** Centre and half size of every picture. */
  const frames = Array.from({ length: PICTURES }, () => new Vector4(0, 0, 0.1, 0.1))
  /** Own colour shown, visibility, white page or not, and horizontal centre of the crop. */
  const moods = Array.from({ length: PICTURES }, (_, i) => new Vector4(0, 0, CROPS[i]![1], CROPS[i]![0]))
  const opened = new Array<number>(PICTURES).fill(0)
  const state = { open: -1, hover: -1 }
  const middle = new Vector2()
  /** The drawing: where its eye is and half its width. It belongs to the page as well. */
  const drawing = new Vector3()
  /** Places of the project names: they belong to the page, not to the liquid. */
  const names = Array.from({ length: PROJECTS }, () => new Vector3())

  /**
   * `portrait`, `projects` and `skills` say how far up each section has gone, in half screens;
   * `split` and `reveal`, how much of the way there is from each one to the next.
   */
  const arrange = (page: {
    aspect: number
    narrow: boolean
    time: number
    portrait: number
    projects: number
    skills: number
    split: number
    reveal: number
    /** The end: how far in it is, how far up it has gone, and where the angel waits. */
    farewell: number
    contact: number
    angel: Vector2
    size: number
  }) => {
    const { aspect, narrow, time, portrait, projects, split, reveal } = page
    const side = narrow ? aspect / 0.462 : Math.min(1.15, aspect / 1.78)
    const size = narrow ? Math.min(1, side) : Math.min(1, side)
    const { open, hover } = state
    let queue = 0
    for (let i = 0; i < PROJECTS; i++) {
      const slot = slots[i]!
      if (open < 0) {
        const [x, y, radius] = (narrow ? TALL : WIDE)[i]!
        slot.set(x * side, y, radius * size)
      } else if (open === i) {
        slot.set(narrow ? 0 : -0.8 * side, narrow ? 0.42 : 0.08, (narrow ? 0.25 : 0.47) * size)
      } else {
        // The others wait in a row, still within reach.
        const step = narrow ? 0.142 : 0.235
        const start = narrow ? -0.355 : 0.32
        slot.set((start + queue++ * step) * side, narrow ? -0.86 : -0.78, (narrow ? 0.055 : 0.088) * size)
      }
      names[i]!.copy(slot)
      if (hover === i && open !== i) slot.z *= 1.09
    }
    SPARE.forEach((index, k) => {
      const slot = slots[index]!
      const sign = k ? 1 : -1
      if (open < 0) slot.set((k ? 1.66 : -1.62) * side, k ? -0.12 : -0.8, narrow ? 0.0001 : 0.05)
      else slot.copy(slots[open]!).setX(slots[open]!.x + sign * (narrow ? 0.13 : 0.34) * size)
    })

    const grow = narrow ? (0.3 / PORTRAIT.radius) * Math.min(1.25, side) : size
    const cx = narrow ? 0 : PORTRAIT.x * side
    const cy = narrow ? 0.46 : -0.02
    drawing.set(cx, cy + portrait, narrow ? aspect * 0.95 : PORTRAIT.wings * side)
    slots.forEach((slot, i) => {
      slot.y += projects
      if (split >= 1) return
      let [x, y, z] = [cx, cy, PORTRAIT.radius * grow]
      if (i !== PORTRAIT.bubble) {
        const [angle, distance, radius] = AROUND[i]!
        const turn = angle + time * 0.045
        x += Math.cos(turn) * distance * grow
        y += Math.sin(turn) * distance * grow
        z = radius * grow
      }
      slot.x = MathUtils.lerp(x, slot.x, split)
      slot.y = MathUtils.lerp(y + portrait, slot.y, split)
      slot.z = MathUtils.lerp(z, slot.z, split)
    })

    // Over the skills there is no order: each bubble crosses the words on a path of its own,
    // and they run into each other all the time. On narrow screens they stay in sight while
    // the page goes by.
    if (reveal <= 0) return
    const pace = time * 0.42
    slots.forEach((slot, i) => {
      const [size, a, b, c, d] = STRAY[i]!
      const x = aspect * (0.6 * Math.sin(pace * a + i * 2.4) + 0.36 * Math.sin(pace * c + i * 4.1) - 0.05)
      const y = 0.52 * Math.sin(pace * b + i * 1.7) + 0.4 * Math.cos(pace * d + i * 3.3) - 0.04
      slot.x = MathUtils.lerp(slot.x, x, reveal)
      slot.y = MathUtils.lerp(slot.y, narrow ? y : y + page.skills, reveal)
      slot.z = MathUtils.lerp(slot.z, size * (narrow ? 0.58 : 1), reveal)
    })

    // At the end the liquid gathers over the angel one last time, runs down and stays as a
    // pool at the bottom of the page.
    const { farewell, contact, angel } = page
    if (farewell <= 0) return
    const gathered = MathUtils.smootherstep(farewell, 0.08, 0.52)
    slots.forEach((slot, i) => {
      const [x, y, radius] = VEIL[i]!
      slot.x = MathUtils.lerp(slot.x, angel.x + x * page.size, gathered)
      slot.y = MathUtils.lerp(slot.y, angel.y + y * page.size, gathered)
      slot.z = MathUtils.lerp(slot.z, radius * page.size, gathered)
      // The lowest ones leave first.
      const late = (y + 0.8) * 0.1
      const fallen = MathUtils.smootherstep(farewell, 0.5 + late, 0.84 + late)
      const place = ((POOL.indexOf(i) + 0.5) / POOL.length) * 2 - 1
      slot.x = MathUtils.lerp(slot.x, place * aspect * 1.04 + Math.sin(time * 0.3 + i) * 0.05, fallen ** 2)
      slot.y = MathUtils.lerp(slot.y, contact - (narrow ? 1.04 : 1.13) + Math.sin(time * 0.42 + i * 1.9) * 0.025, fallen)
      slot.z = MathUtils.lerp(slot.z, aspect * 0.152, fallen)
    })
  }

  /** Pictures follow the liquid, wherever it really is. */
  const follow = (bodies: Vector4[], delta: number, shown: number, size: number) => {
    for (let i = 0; i < PROJECTS; i++) {
      const body = bodies[i]!
      opened[i]! += ((state.open === i ? 1 : 0) - opened[i]!) * (1 - Math.exp(-4.5 * delta))
      const wide = opened[i]!
      middle.set(body.x, body.y)
      if (state.open === i) {
        const [a, b] = [bodies[SPARE[0]]!, bodies[SPARE[1]]!]
        middle.x = MathUtils.lerp(body.x, (a.x + b.x + body.x) / 3, wide)
        middle.y = MathUtils.lerp(body.y, (a.y + b.y + body.y) / 3, wide)
      }
      frames[i]!.set(middle.x, middle.y, body.z * MathUtils.lerp(1.02, 1.9, wide), body.z * MathUtils.lerp(1.02, 1.12, wide))
      const mood = moods[i]!
      const vivid = state.open === i ? 1 : state.hover === i ? 0.35 : 0
      mood.x += (vivid - mood.x) * (1 - Math.exp(-4 * delta))
      mood.w = MathUtils.lerp(CROPS[i]![0], 0.5, wide)
      mood.y = shown * MathUtils.smoothstep(body.z / size, 0.02, 0.05)
    }
  }

  return { slots, names, drawing, frames, moods, state, arrange, follow }
}
