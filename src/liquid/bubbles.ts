import { Vector2, Vector3, Vector4 } from 'three/webgpu'

/**
 * The liquid. One large mass turns slowly around the eye and lets go of a few medium
 * bubbles, which drift and come back. The visitor's drop drinks from anything it touches,
 * the mass included, and spills when it is shaken.
 *
 * One rule moves all of it: liquid only passes between two bodies that overlap, and how much
 * has passed follows from how far one has slid into the other. It is measured as area
 * (radius squared), so what one gives is what the other receives. The mass slowly makes up
 * for what it is missing, and slowly loses what it has in excess.
 * Units are half screen heights, y up.
 */
const CORE: [x: number, y: number, radius: number][] = [
  // The first one is the lens over the eye.
  [0, -0.01, 0.47],
  [0.78, 0.4, 0.39],
  [0.7, -0.5, 0.4],
  [-0.46, -0.53, 0.28],
  [1.12, -0.05, 0.33],
  [-0.3, 0.54, 0.25],
  [0.26, 0.82, 0.2],
  [0.28, -0.88, 0.21],
  [-0.68, 0.1, 0.16],
]
/** Bubbles the mass keeps outside, and room for the ones the visitor spills. */
const OUTSIDE = 4
const LOOSE = 18
/** How many more there may be when the liquid runs wild. */
const WILD = 5

/** Areas of the visitor's drop: empty, as much as it can draw from the mass, and full. */
const HAND = { empty: 0.075 ** 2, drawn: 0.34 ** 2, full: 0.4 ** 2 }
/** Faster than this, the hand shakes instead of drinking. */
const SHAKE = 1.7

/** The visitor's drop and the one that writes the name on arrival come last. */
export const BUBBLES = CORE.length + LOOSE + 2
const CURSOR = CORE.length + LOOSE
const SWEEP = CURSOR + 1

/** Anything that holds liquid. Its area does not depend on the size of the screen. */
interface Vessel {
  position: Vector2
  velocity: Vector2
  area: number
  radius: number
}

interface CoreBody extends Vessel {
  angle: number
  distance: number
  /** Area it tends to, and the least it can be left with. */
  rest: number
  least: number
  /** Area around the eye; `rest` changes on the way to the gallery. */
  natural: number
}

interface Drop extends Vessel {
  alive: boolean
  age: number
  life: number
  /** Let go by the mass, as opposed to spilt by the visitor. */
  native: boolean
  phase: number
  /** The body it is leaving or entering, for how long, and the area at stake. */
  outOf: Vessel | null
  into: Vessel | null
  passing: number
  whole: number
}

export interface LiquidFrame {
  time: number
  delta: number
  /** 0 while everything is one drop, 1 when the mass has spread out. */
  spread: number
  /** Radius of that first drop. */
  seed: number
  eye: Vector2
  scale: number
  /** How far the whirl may reach towards the name, 0 to 1. */
  room: number
  /** Half the width of the screen. */
  aspect: number
  pointer: Vector2
  pointerSpeed: Vector2
  /** 0 when there is no mouse on the page. */
  present: number
  /** Drop that sweeps the name: position and radius. */
  sweep: Vector4
  motion: number
  /** 0 around the eye, 1 when the mass has gone to its places in the gallery. */
  gallery: number
  /** How much the page has moved since the last frame, in half screens. */
  scrolled: number
  /** Radius the visitor's drop tends to away from the mass, before scaling. */
  lens: number
  /** 0 to 1: bubbles collide, burst and scatter on their own. */
  wild: number
  slots: Vector3[]
}

const IDLE_SPIN = 0.16
const ease = (x: number) => {
  const t = Math.min(1, Math.max(0, x))
  return t * t * (3 - 2 * t)
}

export function createBubbles() {
  const core: CoreBody[] = CORE.map(([x, y, radius], i) => ({
    position: new Vector2(),
    velocity: new Vector2(),
    angle: Math.atan2(y, x),
    distance: Math.hypot(x, y),
    area: radius ** 2,
    rest: radius ** 2,
    natural: radius ** 2,
    // The lens never gives so much that the eye is left without it.
    least: radius ** 2 * (i === 0 ? 0.72 : 0.36),
    radius: 0,
  }))
  const drops: Drop[] = Array.from({ length: LOOSE }, (_, i) => ({
    alive: false,
    position: new Vector2(),
    velocity: new Vector2(),
    area: 0,
    radius: 0,
    age: 0,
    life: 0,
    native: true,
    phase: i * 2.399,
    outOf: null,
    into: null,
    passing: 0,
    whole: 0,
  }))
  const hand = { position: new Vector2(), velocity: new Vector2(), area: HAND.empty, radius: 0, shaken: 0, thirst: 0, sated: 0 }
  const values = Array.from({ length: BUBBLES }, () => new Vector4(0, 0, 0.0001, 0))
  /** Only the bubbles that exist, one after another: what the shader goes through. */
  const awake = Array.from({ length: BUBBLES }, () => new Vector4(0, 0, 0.0001, 0))
  const home = new Vector2()
  const away = new Vector2()
  const focus = new Vector2()
  let spin = IDLE_SPIN
  let rest = 1.5
  let storm = 2

  /** A bubble starts to leave a body, from the inside and almost empty. */
  const part = (drop: Drop, from: Vessel, area: number, life: number, native: boolean) => {
    drop.alive = true
    drop.area = area * 0.12
    from.area -= drop.area
    drop.whole = area
    drop.outOf = from
    drop.into = null
    drop.passing = drop.age = 0
    drop.life = life
    drop.native = native
  }
  const enter = (drop: Drop, body: Vessel) => {
    drop.into = body
    drop.outOf = null
    drop.passing = 0
    drop.whole = drop.area
  }

  /** The mass lets one go: a neck stretches as it leaves. */
  const release = (drop: Drop, scale: number, wild = 0) => {
    const area = (wild > 0.5 ? 0.035 + Math.random() ** 1.6 * 0.085 : 0.085 + Math.random() * 0.055) ** 2
    const able = core.filter((body, i) => i > 0 && body.area - area > body.rest * 0.6)
    const parent = able[Math.floor(Math.random() * able.length)]
    if (!parent) return
    if (wild > 0.5) away.set(Math.random() - 0.5, Math.random() - 0.5).normalize()
    else away.subVectors(parent.position, core[0]!.position).normalize()
    drop.position.copy(parent.position).addScaledVector(away, parent.radius * 0.5)
    drop.velocity.copy(parent.velocity).multiplyScalar(0.5).addScaledVector(away, (0.12 + wild * Math.random() * 0.14) * scale)
    part(drop, parent, area, (9 + Math.random() * 9) * (1 - wild * 0.2), true)
  }

  const update = (input: LiquidFrame) => {
    const { time, delta, eye, scale, pointer, pointerSpeed, motion, spread, gallery, wild } = input
    /** Among the pictures nothing wanders; around them, everything does. */
    const calm = gallery * (1 - wild)
    const pace = pointerSpeed.length()
    const active = input.present > 0.5 && motion > 0 && spread > 0.95

    // Circling around the eye with the pointer winds the whole mass up; it unwinds by itself.
    away.subVectors(pointer, eye)
    const torque = (away.x * pointerSpeed.y - away.y * pointerSpeed.x) / (0.25 + away.lengthSq())
    const near = Math.exp(-Math.pow(away.length() / (1.3 * scale), 4))
    spin += (torque * near * input.present * 0.6 + (IDLE_SPIN - spin) * 0.8) * delta
    spin = Math.max(-1.4, Math.min(1.4, spin))

    // Small fixed steps keep the springs stable when a frame is late.
    const steps = Math.max(1, Math.ceil(delta / 0.012))
    const dt = delta / steps

    // Drinking from the mass: the flow opens gently and grows with the width of the contact.
    let contact = 0
    const touching = core.map((body) => {
      const overlap = body.radius + hand.radius - body.position.distanceTo(hand.position)
      const width = active && hand.radius > 0 ? ease(overlap / (hand.radius * 1.4)) : 0
      const share = width * Math.max(0, body.area - body.least)
      contact += share
      return { width, share }
    })
    // Just after spilling it does not drink, so that the liquid finds its way back to the mass.
    hand.sated = Math.max(0, hand.sated - delta)
    const thirsty = active && hand.sated === 0 && pace < SHAKE && contact > 0 && calm < 0.2 ? Math.max(0, 1 - hand.area / HAND.drawn) : 0
    hand.thirst += (thirsty - hand.thirst) * (1 - Math.exp(-2.2 * delta))
    if (contact > 0) {
      const flow = Math.min(contact * 0.5, hand.thirst * 0.055 * delta)
      core.forEach((body, i) => {
        const taken = (flow * touching[i]!.share) / contact
        body.area -= taken
        hand.area += taken
      })
    }

    // The liquid goes along with the page, exactly and at once; springs only rearrange it.
    for (const body of [...core, ...drops]) body.position.y += input.scrolled

    core.forEach((body, i) => {
      const phase = i * 2.399
      body.angle += (spin * motion * delta * spread) / (0.55 + body.distance)
      const swell = 1 + (Math.sin(time * 0.3 + phase) * 0.09 + Math.sin(time * 0.17 + phase * 1.7) * 0.06) * motion
      home.set(Math.cos(body.angle), Math.sin(body.angle)).multiplyScalar(body.distance * swell)
      if (home.x < 0) home.x *= input.room
      home.multiplyScalar(scale * spread).add(eye)
      const slot = input.slots[i]!
      home.x += (slot.x - home.x) * gallery
      home.y += (slot.y - home.y) * gallery
      body.rest = body.natural + ((slot.z / scale) ** 2 - body.natural) * gallery

      // Thick liquid: it arrives without bouncing.
      const stiffness = (i === 0 ? 30 : 8) * (1 - gallery) + (17 - wild * 12) * gallery
      const drag = (i === 0 ? 10 : 5) * (1 - gallery) + (7 - wild * 1.8) * gallery
      // It clings to the visitor's drop, so it stretches after it before letting go.
      const cling = i === 0 ? 0 : touching[i]!.width * (1 - ease(pace / SHAKE - 0.6)) * 3.2 * (1 - calm)
      for (let s = 0; s < steps; s++) {
        away.subVectors(body.position, pointer)
        const touch = Math.exp(-Math.pow(Math.max(0, away.length() - body.radius * 0.6) / 0.22, 2)) * input.present * motion
        const push = (i === 0 ? 0.8 : 3) * touch * (1 - calm * 0.75)
        body.velocity.x += ((home.x - body.position.x) * stiffness - body.velocity.x * drag + pointerSpeed.x * push - away.x * cling) * dt
        body.velocity.y += ((home.y - body.position.y) * stiffness - body.velocity.y * drag + pointerSpeed.y * push - away.y * cling) * dt
        body.position.addScaledVector(body.velocity, dt)
      }
      // It makes up for what is missing and gives off what is left over.
      body.area += (body.rest - body.area) * (1 - Math.exp(-((body.area < body.rest ? 0.16 : 0.3) + calm * 5 + wild * 0.6) * delta))
      const born = Math.min(1, Math.max(0, spread * 1.4 - (i / CORE.length) * 0.4))
      const breath = 1 + Math.sin(time * 0.5 + phase * 2.1) * 0.04 * motion
      const grown = Math.sqrt(body.area) * scale * breath * (1 - Math.pow(1 - born, 3))
      body.radius = i === 0 ? Math.max(input.seed * (1 - gallery), grown) : grown
      values[i]!.set(body.position.x, body.position.y, Math.max(0.0001, body.radius), phase)
    })

    // Among the pictures the visitor's drop travels light.
    hand.area += (input.lens ** 2 - hand.area) * (1 - Math.exp(-(hand.area < input.lens ** 2 ? gallery : calm) * 1.6 * delta))

    // The visitor's drop: the more it carries, the heavier it follows.
    const load = Math.sqrt(hand.area / HAND.empty)
    const pull = 90 / (0.75 + load * 0.25)
    const grip = 1.8 * Math.sqrt(pull)
    for (let s = 0; s < steps; s++) {
      hand.velocity.x += ((pointer.x - hand.position.x) * pull - hand.velocity.x * grip) * dt
      hand.velocity.y += ((pointer.y - hand.position.y) * pull - hand.velocity.y * grip) * dt
      hand.position.addScaledVector(hand.velocity, dt)
    }
    hand.radius = Math.sqrt(hand.area) * scale * input.present * motion * spread
    values[CURSOR]!.set(hand.position.x, hand.position.y, Math.max(0.0001, hand.radius), 9)

    // Shaken, it spills. The hand counts, not the drop: a heavy one lags behind.
    hand.shaken = Math.max(0, hand.shaken + ((pace > SHAKE ? pace : -0.8) * delta * input.present) / 0.75)
    if (hand.shaken > 1) {
      hand.shaken = 0
      const spare = hand.area - HAND.empty
      const drop = drops.find((d) => !d.alive)
      if (drop && spare > 0.0008 && active) {
        const share = spare < 0.005 ? spare : Math.max(0.004, spare * 0.3)
        drop.position.copy(hand.position)
        const side = Math.random() < 0.5 ? -1 : 1
        drop.velocity.copy(pointerSpeed).multiplyScalar(0.2)
        drop.velocity.x -= pointerSpeed.y * 0.12 * side
        drop.velocity.y += pointerSpeed.x * 0.12 * side
        drop.velocity.clampLength(0, 1.2 * scale)
        part(drop, hand, share, 1.5 + Math.random() * 2, false)
        hand.sated = 2.5
      }
    }

    // The mass always tries to have a few bubbles outside, never many at once.
    rest -= delta * motion * (spread > 0.95 ? 1 : 0)
    if (rest <= 0 && calm < 0.2) {
      rest = (1.6 + Math.random() * 1.8) * (1 - wild * 0.2)
      const free = drops.find((d) => !d.alive)
      if (free && drops.filter((d) => d.alive && d.native).length < OUTSIDE + WILD * wild) release(free, scale, wild)
    }

    // Every so often one of them is nudged off its path and lets a few drops go.
    storm -= delta * motion
    if (storm <= 0) {
      storm = 3 + Math.random() * 3.5
      if (wild > 0.5) {
        const body = core[Math.floor(Math.random() * core.length)]!
        const angle = Math.random() * Math.PI * 2
        const force = (0.35 + Math.random() * 0.35) * scale
        body.velocity.x += Math.cos(angle) * force
        body.velocity.y += Math.sin(angle) * force * 0.7
        for (let n = 1 + Math.floor(Math.random() * 3); n > 0; n--) {
          const drop = drops.find((d) => !d.alive)
          const area = (0.03 + Math.random() * 0.05) ** 2
          if (!drop || body.area - area < body.rest * 0.55) break
          const side = angle + Math.PI + (Math.random() - 0.5) * 1.8
          away.set(Math.cos(side), Math.sin(side))
          drop.position.copy(body.position).addScaledVector(away, body.radius * 0.5)
          drop.velocity.copy(away).multiplyScalar((0.14 + Math.random() * 0.16) * scale)
          part(drop, body, area, 6 + Math.random() * 7, true)
        }
      }
    }

    for (const [i, drop] of drops.entries()) {
      const value = values[core.length + i]!
      if (!drop.alive) {
        value.z = 0.0001
        continue
      }
      // Nothing wanders among the pictures: loose bubbles go home sooner.
      drop.age += delta * (1 + calm * 6)
      drop.passing += delta
      const full = Math.sqrt(drop.whole) * scale

      if (drop.into) {
        // Coalescing: surface tension draws it in, a little past the centre and back, and
        // it hands over its liquid as it sinks.
        const body = drop.into
        const speed = 5.2 / Math.sqrt(Math.max(0.6, full / (0.1 * scale)))
        for (let s = 0; s < steps; s++) {
          drop.velocity.x += ((body.position.x - drop.position.x) * speed ** 2 - (drop.velocity.x - body.velocity.x) * speed * 1.15) * dt
          drop.velocity.y += ((body.position.y - drop.position.y) * speed ** 2 - (drop.velocity.y - body.velocity.y) * speed * 1.15) * dt
          drop.position.addScaledVector(drop.velocity, dt)
        }
        const sunk = 1 - drop.position.distanceTo(body.position) / Math.max(0.001, body.radius + full)
        const left = drop.whole * (1 - ease(Math.max((sunk - 0.1) / 0.8, (drop.passing - 1.2) / 1.6)))
        const given = Math.max(0, drop.area - left) * (1 - Math.exp(-7 * delta))
        drop.area -= given
        body.area += given
        if (drop.area < 0.0002) {
          body.area += drop.area
          drop.alive = false
        } else if (body === hand && pace > 2.5 && sunk < -0.25) {
          // Pulled away too fast: the bridge breaks and it stays behind.
          drop.into = null
          drop.whole = drop.area
          drop.age = 0
        }
        drop.radius = Math.sqrt(drop.area) * scale
        value.set(drop.position.x, drop.position.y, Math.max(0.0001, drop.alive ? drop.radius : 0), drop.phase)
        continue
      }

      let ax = 0
      let ay = 0
      if (drop.outOf) {
        // The same in reverse: it fills as it comes out, and the neck gives way by itself.
        const body = drop.outOf
        away.subVectors(drop.position, body.position)
        const distance = away.length()
        const out = distance / Math.max(0.001, body.radius + full)
        const wanted = drop.whole * ease(Math.max(out / 0.95, (drop.passing - 1.5) / 2))
        const taken = Math.max(0, wanted - drop.area) * (1 - Math.exp(-7 * delta))
        drop.area += taken
        body.area -= taken
        const push = (0.75 * scale) / Math.max(0.02, distance)
        ax += away.x * push
        ay += away.y * push
        if (out > 1.2 || drop.passing > 4) {
          drop.outOf = null
          drop.whole = drop.area
          drop.age = 0
        }
      }
      drop.radius = Math.sqrt(drop.area) * scale

      // Carried by the whirl and by slow currents.
      away.subVectors(drop.position, focus.copy(eye).multiplyScalar(1 - gallery))
      const from = Math.max(0.2, away.length())
      const swirl = (spin * 0.6) / (0.55 + from / scale)
      ax += -away.y * swirl + Math.sin(drop.position.y * 2.6 + time * 0.31 + drop.phase) * 0.07 * scale
      ay += away.x * swirl + Math.cos(drop.position.x * 2.3 - time * 0.27 + drop.phase) * 0.07 * scale
      // They stay on screen and leave the name alone.
      ax -= Math.max(0, drop.position.x - input.aspect + 0.16) * 2 + Math.min(0, drop.position.x + input.aspect - 0.1) * 2
      ay -= Math.max(0, drop.position.y - 0.84) * 2 + Math.min(0, drop.position.y + 0.84) * 2
      if (input.room < 0.95 && drop.position.x < -0.34) ax += (-0.34 - drop.position.x) * 1.8 * (1 - gallery)

      if (!drop.outOf) {
        let gap = Infinity
        let host = core[0]!
        for (const body of core) {
          const distance = drop.position.distanceTo(body.position) - body.radius
          if (distance < gap) {
            gap = distance
            host = body
          }
        }
        away.subVectors(drop.position, host.position).normalize()
        if (drop.age > drop.life) {
          ax -= away.x * (0.42 + calm * 1.6) * scale
          ay -= away.y * (0.42 + calm * 1.6) * scale
          if (gap < drop.radius * 0.9) enter(drop, host)
        } else {
          // Outside, it keeps far enough for the neck to thin out and give way.
          const close = Math.max(0, 1 - (gap - drop.radius) / (0.17 * scale))
          ax += away.x * Math.min(1.6, close) * 0.55 * scale
          ay += away.y * Math.min(1.6, close) * 0.55 * scale
        }

        // It leans towards the visitor's drop, and once they touch they become one.
        if (active && !drop.into && pace < SHAKE && hand.sated === 0 && drop.age > (drop.native ? 0.3 : 7) && hand.area + drop.area < HAND.full) {
          away.subVectors(hand.position, drop.position)
          const distance = Math.max(0.01, away.length())
          const reach = distance - hand.radius - drop.radius
          if (reach < 0.14 * scale) {
            const lean = (1 - Math.max(0, reach) / (0.14 * scale)) * 1.1 * scale
            ax += (away.x / distance) * lean
            ay += (away.y / distance) * lean
          }
          if (reach < 0) enter(drop, hand)
        }
      }

      const drag = Math.exp(-1.7 * delta)
      drop.velocity.x = drop.velocity.x * drag + ax * delta * 1.7
      drop.velocity.y = drop.velocity.y * drag + ay * delta * 1.7
      drop.position.addScaledVector(drop.velocity, delta * motion)
      value.set(drop.position.x, drop.position.y, Math.max(0.0001, drop.radius), drop.phase)
    }

    values[SWEEP]!.set(input.sweep.x, input.sweep.y, Math.max(0.0001, input.sweep.z), 5)

    let count = 0
    for (const value of values) if (value.z > 0.002) awake[count++]!.copy(value)
    return count
  }

  /** Something falls in: whatever floats near is pushed away, gently. */
  const push = (x: number, y: number, force: number) => {
    for (const body of [...core, ...drops]) {
      away.set(body.position.x - x, body.position.y - y)
      const distance = Math.max(0.02, away.length())
      body.velocity.addScaledVector(away, (force * Math.exp(-((distance / 0.42) ** 2))) / distance)
    }
  }

  /** Everything starts together, inside the first drop. */
  const gather = (at: Vector2) => {
    for (const body of core) {
      body.position.copy(at)
      body.velocity.set(0, 0)
    }
  }
  /** No arrival: every bubble is born small, already in its place. */
  const settle = (places: Vector3[]) => {
    core.forEach((body, i) => {
      body.position.set(places[i]!.x, places[i]!.y)
      body.velocity.set(0, 0)
      body.area = body.natural * 0.004
    })
  }
  /** The first drop bursts: the mass opens and a few bubbles fly out. */
  const burst = (force: number, scale: number) => {
    core.forEach((body, i) => {
      if (i === 0) return
      body.velocity.x += Math.cos(body.angle) * force * (0.6 + body.distance)
      body.velocity.y += Math.sin(body.angle) * force * (0.6 + body.distance)
    })
    drops.slice(0, OUTSIDE).forEach((drop, i) => {
      const angle = 0.7 + (i / OUTSIDE) * Math.PI * 2 + Math.random() * 0.5
      drop.position.copy(core[0]!.position)
      drop.velocity.set(Math.cos(angle), Math.sin(angle)).multiplyScalar((1.5 + Math.random() * 0.8) * scale)
      part(drop, core[0]!, (0.07 + Math.random() * 0.055) ** 2, 7 + i * 2.5, true)
    })
  }

  return { values, awake, update, push, gather, settle, burst }
}
