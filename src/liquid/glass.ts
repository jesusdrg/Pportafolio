import { DataTexture, HalfFloatType, LinearFilter, NodeMaterial, RenderTarget, Vector2, Vector4, type Texture } from 'three/webgpu'
import {
  abs, atan, clamp, dot, exp, float, floor, Fn, fract, If, int, length, log, Loop, max, min, mix, normalize, pow, reflect, refract,
  screenCoordinate, smoothstep, sqrt, step, texture, uniform, uniformArray, uv, vec2, vec3, vec4,
} from 'three/tsl'
import { BUBBLES } from './bubbles'
import { PICTURES } from './gallery'
import { RIPPLES } from './ripples'

/** Proportions of the drawing and place of its eye, as printed by tools/build_drawing.py. */
const DRAWING = { aspect: 2.0909, eye: [0.5178, 0.4917] } as const

/** How tightly the surface holds together: lower values reach further and make longer necks. */
const TENSION = 2.1

/** The film holds the picture on the left and, on the right, closeness and the opening of the eye. */
const FILM = { colour: 2 / 3, aspect: 1120 / 960 }

/* eslint-disable @typescript-eslint/no-explicit-any -- node types do not survive Fn parameters */
type Node = any

/**
 * A single full-screen material: what is behind the liquid, the liquid that bends it,
 * and the light on its surface. Written in TSL, so it runs on WebGPU and on WebGL 2.
 */
export function createGlass(textures: { film: Texture; iris: Texture; words: Texture; pictures: Texture; ink: Texture; drawing: Texture }, bubbles: Vector4[], frames: Vector4[], moods: Vector4[], rings: Vector4[], names: Vector4[]) {
  const u = {
    aspect: uniform(1.78),
    pixel: uniform(0.002),
    time: uniform(0),
    /** Centre of the film on screen and its height. */
    film: uniform(new Vector4(0.57, 0.05, 2.65, 0)),
    /** Centre of the iris inside the film (0 to 1), its radius and the size of the pupil. */
    eye: uniform(new Vector4(0.5, 0.5, 0.0196, 0.3)),
    gaze: uniform(new Vector2()),
    parallax: uniform(new Vector2()),
    /** How many bubbles there are right now; the rest of the list is empty. */
    awake: uniform(BUBBLES, 'int'),
    /** Light on the angel, 0 to 1. */
    light: uniform(0),
    /** The name exists to the left of this line, which the sweeping drop carries along. */
    written: uniform(-9),
    /** How much of the angel can be seen without the liquid, 0 to 1. */
    bare: uniform(1),
    /** Centre of the glow behind everything. */
    glow: uniform(new Vector2()),
    /** How far the page has scrolled, in half screen heights. */
    lift: uniform(0),
    /** Presence of the pictures, 0 to 1. */
    gallery: uniform(0),
    /** Which project shows its captures (-1, none) and how far the change to the new one is. */
    shown: uniform(new Vector2(-1, 1)),
    /** The drawing of the angel: place of its eye, half its width and how present it is. */
    drawing: uniform(new Vector4(0, 9, 1, 0)),
    /** Section of the skills: its top and its height, in screens, and whether it is in sight. */
    ink: uniform(new Vector4(9, 1, 0, 0)),
  }
  const balls = uniformArray(bubbles, 'vec4')
  const places = uniformArray(frames, 'vec4')
  const tempers = uniformArray(moods, 'vec4')
  const stones = uniformArray(rings, 'vec4')
  const called = uniformArray(names, 'vec4')
  const linear = (c: Node) => c.mul(c).mul(c.mul(0.2).add(0.8))

  /** Position on the film for a point of the screen. */
  const toFilm = (p: Node) => {
    const height = u.film.z
    return vec2(p.x.sub(u.film.x).div(height.mul(FILM.aspect)).add(0.5), float(0.5).sub(p.y.sub(u.film.y).div(height)))
  }
  const inFilm = (q: Node) => {
    const edge = max(abs(q.x.sub(0.5)), abs(q.y.sub(0.5)))
    return float(1).sub(smoothstep(0.485, 0.499, edge))
  }
  // Video rows run downwards; the texture is not flipped.
  const picture = (q: Node) => texture(textures.film, vec2(clamp(q.x, 0.001, 0.999).mul(FILM.colour), clamp(q.y, 0.001, 0.999)))
  const measure = (q: Node, row: number) =>
    texture(textures.film, vec2(clamp(q.x, 0.004, 0.996).div(3).add(FILM.colour), clamp(q.y, 0.004, 0.996).mul(0.5).add(row))).r.pow(1 / 2.2)

  const backdrop = Fn(([p]: Node[]) => {
    const near = length(p.sub(u.glow).mul(vec2(0.62, 0.85)))
    const glow = exp(near.mul(near).mul(-1.6))
    return mix(vec3(0.0006, 0.0004, 0.0016), vec3(0.0085, 0.0009, 0.0105), glow)
  })

  /** Iris drawn live over the blank eye of the film, so that it can look around. */
  const iris = Fn(([q, base]: Node[]) => {
    const open = smoothstep(0.35, 0.75, measure(q, 0.5)).toVar()
    const local = q.sub(u.eye.xy).sub(u.gaze).mul(vec2(1, 1 / FILM.aspect)).div(u.eye.z).toVar()
    const radius = length(local).toVar()
    const pupil = u.eye.w
    const along = clamp(radius.sub(pupil).div(float(1).sub(pupil)), 0.01, 0.99)
    const fibres = texture(textures.iris, vec2(atan(local.y, local.x).div(Math.PI * 2).add(0.5), along)).rgb
    const lit = linear(fibres).mul(smoothstep(pupil.sub(0.05), pupil.add(0.05), radius)).mul(1.9)
    const glint = smoothstep(0.17, 0.08, length(local.sub(vec2(-0.3, -0.36)))).mul(0.55)
    const inside = float(1).sub(smoothstep(0.92, 1.05, radius)).mul(open)
    // A soft shade under the lid and a trace of red on the white.
    const white = base.mul(mix(vec3(1), vec3(1.05, 0.62, 0.72), exp(radius.mul(-0.9)).mul(open)))
    return mix(white, lit.add(glint), inside)
  })

  const words = (p: Node) => texture(textures.words, vec2(p.x.div(u.aspect).mul(0.5).add(0.5), p.y.sub(u.lift).mul(0.5).add(0.5))).rgb.mul(smoothstep(u.written.add(0.05), u.written.sub(0.05), p.x))

  /** The capture that leaves and the one that arrives, in full size. */
  // Each needs a texture of its own from the start: nodes with the same one are merged.
  const empty = () => new DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1)
  const before = texture(empty())
  const after = texture(empty())

  /**
   * Picture held by the bubble at this point, and how visible it is. At rest it is dyed with
   * the colours of the site; it only shows its own when it is chosen.
   */
  const pictured = Fn(([p]: Node[]) => {
    const best = float(99).toVar()
    const which = float(0).toVar()
    const local = vec2(0).toVar()
    const half = vec2(1).toVar()
    const mood = vec4(0).toVar()
    Loop({ start: int(0), end: int(PICTURES), type: 'int', condition: '<' }, ({ i }: Node) => {
      const place = places.element(i) as Node
      const q = p.sub(place.xy).div(place.zw).toVar()
      const distance = dot(q, q).toVar()
      If(distance.lessThan(best), () => {
        best.assign(distance)
        which.assign(float(i))
        local.assign(q)
        half.assign(place.zw)
        mood.assign(tempers.element(i) as Node)
      })
    })
    const row = floor(which.div(2))
    const column = which.sub(row.mul(2))
    const x = clamp(local.x.mul(half.x.div(half.y)).div(16 / 9).mul(0.5).add(mood.w), 0.006, 0.994)
    const y = clamp(float(0.5).sub(local.y.mul(0.5)), 0.01, 0.99)
    // Level of detail by hand: neighbouring tiles would confuse the automatic one.
    const detail = clamp(log(u.pixel.mul(576 / 2.2).div(half.y)).div(Math.LN2), 0, 3.5)
    const raw = vec3(0).toVar()
    raw.assign(linear((texture(textures.pictures, vec2(column.add(x).div(2), float(1).sub(row.add(y).div(4)))) as Node).level(detail).rgb))
    // The new capture wells up from the middle and pushes the old one to the edges.
    If(abs(which.sub(u.shown.x)).lessThan(0.5), () => {
      const from = length(local.mul(vec2(1, 0.62))).toVar()
      const swell = local.x.mul(5).add(u.time).sin().add(local.y.mul(6).sub(u.time.mul(1.3)).sin()).mul(0.045)
      const front = u.shown.y.mul(1.75)
      const arrived = smoothstep(front, front.sub(0.22), from.add(swell)).toVar()
      const ring = exp(from.add(swell).sub(front).div(0.16).pow(2).negate()).mul(float(1).sub(u.shown.y)).toVar()
      const bent = vec2(x, float(1).sub(y)).add(local.mul(ring).mul(vec2(-0.05, -0.05))).toVar()
      const fine = clamp(log(u.pixel.mul(900 / 2.2).div(half.y)).div(Math.LN2), 0, 3.5)
      const old = (before.sample(bent) as Node).level(fine).rgb
      const fresh = (after.sample(bent) as Node).level(fine).rgb
      raw.assign(linear(mix(old, fresh, arrived)).mul(ring.mul(0.9).add(1)))
    })
    const tone = sqrt(dot(raw, vec3(0.3, 0.55, 0.15))).toVar()
    // White pages turn into their negative: light belongs to the ink, not to the paper.
    const light = mix(tone, clamp(float(1).sub(tone).mul(1.35), 0, 1), mood.z).toVar()
    const dyed = mix(
      mix(vec3(0.006, 0.001, 0.012), vec3(0.24, 0.004, 0.06), smoothstep(0, 0.55, light)),
      vec3(0.2, 0.075, 0.42),
      smoothstep(0.45, 1, light),
    )
    return vec4(mix(dyed, raw.mul(vec3(1, 0.93, 1.06)).div(dot(raw, vec3(0.3, 0.55, 0.15)).mul(1.75).add(0.72)), mood.x), smoothstep(1.5, 1.2, best).mul(mood.y))
  })

  /** Light around the liquid: long soft boxes, violet on one side and red on the other. */
  const surroundings = Fn(([d]: Node[]) => {
    const box = (axis: [number, number, number], across: [number, number, number], wide: number, long: number) => {
      const a = normalize(vec3(...axis))
      const s = normalize(vec3(...across))
      const x = abs(dot(d, s))
      const y = abs(dot(d, a.cross(s)))
      return smoothstep(wide, wide * 0.55, x).mul(smoothstep(long, long * 0.6, y)).mul(step(0, dot(d, a)))
    }
    // All of them sit low behind the liquid, so they only catch on its curved flanks.
    const violet = vec3(0.46, 0.17, 1).mul(box([-0.8, 0.58, 0.06], [0, 0.1, -1], 0.24, 0.62).mul(1.7))
    const pale = vec3(0.9, 0.78, 1).mul(box([-0.62, 0.78, 0.2], [0, 0.2, -1], 0.055, 0.34).mul(2.6))
    const red = vec3(1, 0.0, 0.15).mul(box([0.9, -0.3, 0.04], [0, 0.1, -1], 0.2, 0.66).mul(1.7))
    const wine = vec3(0.7, 0.02, 0.4).mul(box([0.1, -1, 0.12], [0, 0.12, 1], 0.12, 0.7).mul(0.8))
    return violet.add(pale).add(red).add(wine)
  })

  const place = () => vec2(uv().x.sub(0.5), float(0.5).sub(uv().y)).mul(vec2(u.aspect, 1)).mul(2)

  /**
   * Shape of the liquid. Every bubble adds a soft bump to one field and the surface is where
   * the sum crosses 1. A lone bubble comes out as an exact sphere; two of them share a neck
   * that thins to nothing as they part, with no seams or corners anywhere. It is smooth, so
   * it is worked out at half resolution, which is what allows for this many bubbles.
   */
  const shape = Fn(() => {
    const p = place().toVar()
    // Nothing liquid is a perfect circle: slow swells run through all of it.
    p.addAssign(vec2(
      p.y.mul(5.3).add(u.time.mul(0.9)).sin().add(p.y.mul(3.1).sub(u.time.mul(0.6)).add(p.x.mul(2)).sin()),
      p.x.mul(4.9).sub(u.time.mul(0.8)).sin().add(p.x.mul(3.4).add(u.time.mul(0.55)).sub(p.y.mul(1.7)).sin()),
    ).mul(0.009))
    const total = float(1e-4).toVar()
    const slope = vec2(0).toVar()
    const size = float(0).toVar()
    const heavy = float(1e-9).toVar()
    Loop({ start: int(0), end: u.awake, type: 'int', condition: '<' }, ({ i }: Node) => {
      const ball = balls.element(i) as Node
      const to = p.sub(ball.xy).toVar()
      const inverse = float(1).div(ball.z.mul(ball.z)).toVar()
      // The floor has to be this low: a sleeping bubble has almost no radius, so its slope is huge.
      const bump = exp(max(float(1).sub(dot(to, to).mul(inverse)).mul(TENSION), -60)).toVar()
      total.addAssign(bump)
      // Relief counts by size: a droplet inside a big bubble melts into its surface.
      const say = bump.mul(pow(ball.z, 1.6)).toVar()
      heavy.addAssign(say)
      slope.addAssign(to.mul(inverse).mul(say))
      size.addAssign(ball.z.mul(say))
    })
    // Height squared of the dome, its slope, and the local size of the liquid.
    return vec4(slope.mul(-2).div(heavy), log(total).div(TENSION), max(size.div(heavy), 0.008))
  })
  const field = new RenderTarget(1, 1, { type: HalfFloatType, depthBuffer: false, minFilter: LinearFilter, magFilter: LinearFilter })
  const shaping = new NodeMaterial()
  shaping.fragmentNode = shape()
  shaping.depthTest = shaping.depthWrite = false

  const paint = Fn(() => {
    const p = place().toVar()
    // Rings on the water move everything that is seen through it, bubbles included.
    const crest = float(0).toVar()
    const shown = float(0).toVar()
    If(u.ink.z.greaterThan(0), () => {
      const still = p.toVar()
      Loop({ start: int(0), end: int(RIPPLES), type: 'int', condition: '<' }, ({ i }: Node) => {
        const stone = stones.element(i) as Node
        const from = still.sub(stone.xy).toVar()
        const reach = max(length(from), 0.001).toVar()
        const front = stone.z.mul(0.5).toVar()
        const behindFront = reach.sub(front)
        const wide = front.mul(0.36).add(0.06)
        const trace = exp(behindFront.div(wide).mul(behindFront.div(wide)).negate()).mul(exp(stone.z.mul(-0.95))).toVar()
        const wave = behindFront.mul(34).sin().mul(trace).toVar()
        p.addAssign(from.div(reach).mul(wave).mul(0.034))
        crest.addAssign(wave.mul(from.x.negate().add(from.y).div(reach).mul(0.5).add(0.62)))
        // The name surfaces from its middle, as the first ring passes over it.
        const half = (called.element(i) as Node).x
        const across = abs(from.x).sub(min(half.add(0.03), stone.w.mul(half.add(0.09))))
        shown.assign(max(shown, smoothstep(0.02, -0.02, across).mul(smoothstep(0.17, 0.15, abs(from.y.add(0.22)))).mul(stone.w)))
      })
    })
    const form = texture(field.texture, vec2(p.x.div(u.aspect).mul(0.5).add(0.5), float(0.5).sub(p.y.mul(0.5)))).toVar()
    const slope = form.xy
    const square = form.z
    const bulk = form.w
    // Distance to the surface, from how fast the field changes there.
    const inside = square.div(max(length(slope), 0.6))
    const cover = smoothstep(u.pixel.mul(-0.9), u.pixel.mul(1.6), inside).toVar()

    const height = sqrt(clamp(square, 0.0012, 1.25)).toVar()
    const s = sqrt(clamp(float(1).sub(square), 0, 1)).toVar()
    const wave = vec2(
      p.y.mul(5.1).add(u.time.mul(0.5)).sin().add(p.x.mul(3.3).sub(u.time.mul(0.37)).sin()),
      p.x.mul(4.7).sub(u.time.mul(0.43)).sin().add(p.y.mul(3.9).add(u.time.mul(0.31)).sin()),
    ).mul(0.02)
    const normal = normalize(vec3(slope.mul(bulk).div(height.mul(-2)).mul(0.7).add(wave), 1)).toVar()

    const eyeRay = vec3(0, 0, -1)
    const thick = height.mul(bulk).toVar()
    const bend = (index: number, behind: Node) => {
      const ray = refract(eyeRay, normal, float(1 / index))
      return ray.xy.div(max(ray.z.negate(), 0.2)).mul(thick.mul(1.1).add(behind))
    }

    // Behind the liquid the angel is lit; to the naked eye it stays half in the dark.
    const offset = bend(1.2, 0.86).mul(cover).toVar()
    const angel = vec3(0).toVar()
    // Out of sight, the film is not even read.
    If(u.light.greaterThan(0.002), () => {
      const plain = toFilm(p.add(offset)).toVar()
      const closeness = measure(plain, 0).sub(0.5).toVar()
      const shift = u.parallax.mul(closeness).toVar()
      const q = plain.add(shift).toVar()
      const spread = bend(1.213, 0.86).sub(bend(1.2, 0.86)).mul(cover).toVar()
      const side = vec2(spread.x.div(u.film.z.mul(FILM.aspect)), spread.y.div(u.film.z).negate()).toVar()
      const inner = picture(q.sub(side)).rgb.toVar()
      const outer = picture(q.add(side)).rgb.toVar()
      // Split the light only between red and violet: no green or blue fringes.
      const film = vec3(max(inner.r, outer.b.mul(0.42)), min(inner.g, outer.g), outer.b)
      angel.assign(iris(q, film).mul(inFilm(q)).mul(u.light))
    })

    const behind = backdrop(p.add(offset)).add(angel.mul(mix(u.bare.mul(0.34), float(1.12), cover))).toVar()
    const type = words(p.add(bend(1.2, 0.1).mul(cover))).toVar()
    behind.assign(mix(behind, linear(type).mul(0.93), max(type.r, max(type.g, type.b))))

    // The pencil drawing: faint on its own, alight through the liquid, with a living eye.
    If(u.drawing.w.greaterThan(0.002), () => {
      const from = p.add(bend(1.2, 0.2).mul(cover)).sub(u.drawing.xy).toVar()
      const at = vec2(
        from.x.div(u.drawing.z.mul(2)).add(DRAWING.eye[0]),
        float(1 - DRAWING.eye[1]).add(from.y.div(u.drawing.z.mul(2 / DRAWING.aspect))),
      ).toVar()
      const within = step(0, at.x).mul(step(at.x, 1)).mul(step(0, at.y)).mul(step(at.y, 1))
      const trace = texture(textures.drawing, at).rgb.mul(within).toVar()
      const away = length(from).div(u.drawing.z).toVar()
      const lit = mix(vec3(1.1, 0.05, 0.16), mix(vec3(0.62, 0.24, 1.15), vec3(0.8, 0.66, 1), smoothstep(0.4, 0.75, away)), smoothstep(0.1, 0.42, away))
      const glow = exp(away.mul(away).mul(-26))
      const alight = lit.mul(trace.r.mul(1.15)).add(vec3(0.034, 0.005, 0.062).mul(trace.b)).add(vec3(0.115, 0.002, 0.022).mul(glow))
      const faint = linear(vec3(0.93, 0.86, 1).mul(0.6)).mul(trace.r)
      const sketch = mix(faint, alight, cover).toVar()
      // The iris keeps the slanted shape it was drawn with.
      const tilted = vec2(from.x.mul(0.948).add(from.y.mul(0.317)), from.y.mul(0.948).sub(from.x.mul(0.317))).div(u.drawing.z)
      const local = tilted.sub(u.gaze.mul(vec2(1.1, -1.4))).div(vec2(0.064, 0.05)).toVar()
      const radius = length(local).toVar()
      const pupil = u.eye.w.add(0.06)
      const along = clamp(radius.sub(pupil).div(float(1.25).sub(pupil)), 0.01, 0.97)
      const fibres = linear(texture(textures.iris, vec2(atan(local.y, local.x).div(Math.PI * 2).add(0.5), along)).rgb).mul(2)
      const look = fibres.add(vec3(0.16, 0.001, 0.02)).mul(smoothstep(pupil.sub(0.06), pupil.add(0.06), radius))
      const glint = smoothstep(0.2, 0.1, length(local.sub(vec2(-0.32, 0.36)))).mul(0.6)
      sketch.assign(mix(sketch, look.add(glint), trace.g))
      behind.addAssign(sketch.mul(u.drawing.w))
    })

    // Letters of the skills: quiet in the dark, larger and burning through the liquid.
    If(u.ink.z.greaterThan(0), () => {
      const at = p.add(bend(1.2, bulk.mul(1.05)).mul(cover)).toVar()
      const down = float(1).sub(at.y).mul(0.5).sub(u.ink.x).div(u.ink.y).toVar()
      const within = step(0, down).mul(step(down, 1))
      const letter = (texture(textures.ink, vec2(at.x.div(u.aspect).mul(0.5).add(0.5), float(1).sub(down))) as Node).rgb.mul(within).toVar()
      const quiet = linear(mix(vec3(0.93, 0.86, 1), vec3(1), letter.b).mul(letter.r))
      const tide = at.x.mul(2.1).add(at.y.mul(1.6)).add(u.time.mul(0.35)).sin().mul(0.5).add(0.5)
      const burning = mix(vec3(1.05, 0.012, 0.13), vec3(0.62, 0.2, 1.25), smoothstep(0.25, 0.8, tide))
      behind.assign(mix(behind, mix(quiet, burning, cover), letter.g))
      // Names under the logos: a ring brings them up, and the liquid shows them on its way.
      const name = max(letter.b.sub(letter.g), 0).mul(max(shown, cover))
      behind.assign(mix(behind, mix(vec3(0.86, 0.78, 1), burning, cover), name))
    })

    // Only worked out where there is liquid, and once the pictures have started to appear.
    If(u.gallery.mul(cover).greaterThan(0.002), () => {
      const held = pictured(p.add(bend(1.2, 0.05).mul(0.6))).toVar()
      behind.assign(mix(behind, held.rgb, held.a.mul(cover).mul(u.gallery)))
    })

    // Surface.
    const facing = clamp(normal.z, 0, 1)
    const fresnel = pow(float(1).sub(facing), 4).mul(0.95).add(0.05).toVar()
    const front = surroundings(reflect(eyeRay, normal)).toVar()
    // Light that enters, bounces on the far wall and comes back upside down.
    const back = surroundings(reflect(eyeRay, normalize(vec3(normal.xy.mul(-0.82), normal.z)))).toVar()
    const film2 = facing.mul(9).add(bulk.mul(6)).add(p.y.mul(1.5)).toVar()
    const sheen = vec3(0.6, 0.12, 0.72).mul(film2.sin().mul(0.5).add(0.5)).add(vec3(0.8, 0.02, 0.2).mul(film2.add(2.2).sin().mul(0.5).add(0.5)))
    const rim = smoothstep(0.93, 0.998, s)
    const wall = mix(float(1), float(0.07), smoothstep(0.86, 0.975, s))
    const glass = behind.mul(vec3(0.97, 0.93, 1)).mul(wall)
      .add(front.mul(fresnel.mul(1.6).add(0.2)))
      .add(back.mul(0.42))
      .add(sheen.mul(rim).mul(0.12).mul(smoothstep(1, 0.985, s)))

    const colour = mix(behind, glass, cover).toVar()
    colour.addAssign(mix(vec3(0.75, 0.01, 0.13), vec3(0.6, 0.3, 1.1), smoothstep(0.15, 0.75, crest)).mul(max(crest, 0).pow(2.2)).mul(1.5))
    const centre = uv().sub(0.5)
    colour.mulAssign(float(1).sub(smoothstep(0.2, 0.62, dot(centre, centre)).mul(0.55)))
    // Encoded here to save the renderer a pass; grain hides the steps of dark gradients.
    const encoded = pow(max(colour, 0), vec3(1 / 2.2))
    const grain = fract(float(52.9829189).mul(fract(dot(screenCoordinate.xy.add(fract(u.time.mul(7.13)).mul(64).floor()), vec2(0.06711056, 0.00583715)))))
    return vec4(encoded.add(grain.sub(0.5).mul(0.014)), 1)
  })

  const material = new NodeMaterial()
  material.fragmentNode = paint()
  material.depthTest = material.depthWrite = false
  return { material, shaping, field, before, after, uniforms: u }
}
