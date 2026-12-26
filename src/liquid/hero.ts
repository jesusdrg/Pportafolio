import {
  LinearFilter, LinearMipmapLinearFilter, LinearSRGBColorSpace, MathUtils, NoColorSpace, NoToneMapping, QuadMesh, RepeatWrapping, SRGBColorSpace, type Texture, TextureLoader,
  Vector2, Vector4, VideoTexture, WebGPURenderer,
} from 'three/webgpu'
import { createBubbles } from './bubbles'
import { createGallery } from './gallery'
import { createGlass } from './glass'
import { createInk } from './ink'
import { createRipples } from './ripples'
import { createWords } from './words'

interface Options {
  canvas: HTMLCanvasElement
  video: HTMLVideoElement
  name: string[]
  role: string
  about: HTMLElement
  /** Section of the projects; its buttons are laid over the bubbles. */
  projects: HTMLElement
  skills: HTMLElement
  contact: HTMLElement
  /** The graphics card gave up: show the plain page. */
  onLost: () => void
}

const ASSETS = '/liquid'
const FPS = 24

export async function startHero({ canvas, video, name, role, about, projects, skills, contact, onLost }: Options) {
  // Measured on the canvas: the window also counts scroll bars and zoom.
  const wide = () => canvas.clientWidth
  const tall = () => canvas.clientHeight
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  const renderer = new WebGPURenderer({
    canvas,
    alpha: false,
    antialias: false,
    depth: false,
    powerPreference: 'high-performance',
    forceWebGL: new URLSearchParams(location.search).has('webgl'),
  })
  // The material encodes its own output, so the renderer can draw straight to the canvas.
  renderer.toneMapping = NoToneMapping
  renderer.outputColorSpace = LinearSRGBColorSpace
  const [iris, pictures, drawing, track] = await Promise.all([
    new TextureLoader().loadAsync(`${ASSETS}/iris.webp`),
    new TextureLoader().loadAsync(`${ASSETS}/gallery.webp`),
    new TextureLoader().loadAsync(`${ASSETS}/drawing.webp`),
    fetch(`${ASSETS}/track.json`).then((r) => r.json() as Promise<[number, number][]>),
    document.fonts.load('600 80px "Outfit Variable"'),
    document.fonts.load('450 20px "Outfit Variable"'),
    renderer.init(),
    new Promise<void>((resolve, reject) => {
      if (video.readyState >= 2) return resolve()
      video.addEventListener('loadeddata', () => resolve(), { once: true })
      video.addEventListener('error', () => reject(new Error('The film could not be loaded')), { once: true })
      video.load()
    }),
  ])
  iris.colorSpace = NoColorSpace
  iris.wrapS = RepeatWrapping
  iris.generateMipmaps = false
  iris.minFilter = LinearFilter

  for (const image of [pictures, drawing]) {
    image.colorSpace = NoColorSpace
    image.minFilter = LinearMipmapLinearFilter
  }

  const film = new VideoTexture(video)
  film.colorSpace = SRGBColorSpace
  film.flipY = false
  film.generateMipmaps = false


  const words = createWords(name, role)
  const ink = createInk(skills)
  const bubbles = createBubbles()
  const gallery = createGallery()
  const ripples = createRipples()
  const { material, shaping, field, before: leaving, after: arriving, uniforms: u } = createGlass({ film, iris, words: words.texture, pictures, ink: ink.texture, drawing }, bubbles.awake, gallery.frames, gallery.moods, ripples.rings, ripples.names)
  const quad = new QuadMesh(material)
  const sketch = new QuadMesh(shaping)

  /** Where the eye rests, and where it is now: it travels there on arrival. */
  const rest = new Vector2()
  const eye = new Vector2()
  /** Where the whole angel waits, in the last section. */
  const finale = new Vector2()
  let narrow = 0
  let scale = 1
  let quality = 1
  const resize = () => {
    const aspect = wide() / tall()
    const ratio = Math.min(devicePixelRatio, 1.5) * quality
    renderer.setPixelRatio(ratio)
    renderer.setSize(wide(), tall(), false)
    field.setSize(Math.ceil(canvas.width / 2), Math.ceil(canvas.height / 2))
    canvas.dataset.resolution = `${canvas.width}x${canvas.height}`
    words.draw(wide(), tall(), Math.min(devicePixelRatio, 2))
    ink.draw(Math.min(devicePixelRatio, 2))
    narrow = 1 - MathUtils.smoothstep(aspect, 0.75, 1.35)
    scale = MathUtils.lerp(Math.min(1, aspect / 1.6), Math.max(0.5, aspect * 1.12), narrow)
    rest.set(MathUtils.lerp(aspect * 0.33, aspect * 0.04, narrow), MathUtils.lerp(0.05, 0.34, narrow))
    u.aspect.value = aspect
    u.pixel.value = 2.2 / canvas.height
  }
  addEventListener('resize', resize)
  resize()

  // Pointer in the units of the scene.
  const pointer = rest.clone()
  const last = pointer.clone()
  const speed = new Vector2()
  let present = 0
  let wanted = 0
  let idle = 9
  const follow = (e: PointerEvent) => {
    pointer.set(((e.clientX / wide()) * 2 - 1) * u.aspect.value, 1 - (e.clientY / tall()) * 2)
    if (wanted === 0) last.copy(pointer)
    wanted = 1
    idle = 0
  }
  addEventListener('pointermove', follow, { passive: true })
  addEventListener('pointerdown', follow, { passive: true })
  addEventListener('pointerup', (e) => e.pointerType === 'touch' && (wanted = 0))
  document.documentElement.addEventListener('pointerleave', () => (wanted = 0))

  addEventListener('pointercancel', () => (wanted = 0))

  const buttons = [...projects.querySelectorAll<HTMLElement>('[data-bubble]')]
  buttons.forEach((button, i) => {
    button.addEventListener('pointerenter', () => (gallery.state.hover = i))
    button.addEventListener('pointerleave', () => gallery.state.hover === i && (gallery.state.hover = -1))
    button.addEventListener('focus', () => (gallery.state.hover = i))
    button.addEventListener('blur', () => gallery.state.hover === i && (gallery.state.hover = -1))
  })
  // A stone falls on every logo that is touched.
  for (const logo of skills.querySelectorAll<HTMLElement>('[data-stone]')) {
    const fall = () => {
      const area = skills.getBoundingClientRect()
      const box = logo.querySelector('svg')!.getBoundingClientRect()
      const half = tall() / 2
      const x = (box.left + box.width / 2) / half - u.aspect.value
      const depth = (box.top + box.height / 2 - area.top) / half
      ripples.drop(x, depth, logo.querySelector('span')!.getBoundingClientRect().width / 2 / half)
      if (!calm.matches) bubbles.push(x, 1 - depth - area.top / half, 0.35)
    }
    logo.addEventListener('pointerenter', fall)
    logo.addEventListener('focus', fall)
    // A finger is lifted at once: the name stays long enough to be read.
    logo.addEventListener('pointerleave', (e) => ripples.release(e.pointerType === 'touch' ? 2.2 : 0))
    logo.addEventListener('blur', () => ripples.release(0))
  }

  /** Names and buttons are part of the page: they only move when the layout changes. */
  let laid = ''
  const layOut = () => {
    const key = [u.aspect.value, tall(), gallery.state.open].join()
    if (key === laid) return
    laid = key
    const half = tall() / 2
    buttons.forEach((button, i) => {
      const { x, y, z } = gallery.names[i]!
      const width = gallery.state.open === i ? z * 1.75 : z
      button.style.width = `${width * 2 * half}px`
      button.style.height = `${z * 2 * half}px`
      button.style.left = `${(x + u.aspect.value - width) * half}px`
      button.style.top = `${(1 - y - z) * half}px`
    })
  }

  // Captures of the open project, loaded only when somebody asks for them.
  const captures = new Map<string, Promise<Texture>>()
  const capture = (url: string) => {
    let loading = captures.get(url)
    if (!loading) {
      loading = new TextureLoader().loadAsync(url).then((image) => {
        image.colorSpace = NoColorSpace
        image.minFilter = LinearMipmapLinearFilter
        return image
      })
      captures.set(url, loading)
    }
    return loading
  }
  let asked = ''
  const show = async (index: number, url: string, following?: string) => {
    asked = url
    const image = await capture(url)
    if (asked !== url) return
    // The first one takes over from the small picture, which is the same.
    const first = u.shown.value.x !== index
    leaving.value = first ? image : arriving.value
    arriving.value = image
    u.shown.value.set(index, first ? 1 : 0)
    if (following) void capture(following)
  }

  let filmTime = 0
  const onFrame = (_: number, data: VideoFrameCallbackMetadata) => {
    filmTime = data.mediaTime
    video.requestVideoFrameCallback(onFrame)
  }
  const exact = typeof video.requestVideoFrameCallback === 'function'
  if (exact) video.requestVideoFrameCallback(onFrame)
  const playing = () => {
    if (calm.matches) video.pause()
    else void video.play().catch(() => {})
  }
  playing()
  calm.addEventListener('change', playing)

  let slow = 0
  let frames = -90
  const adapt = (delta: number) => {
    if (++frames <= 0) return
    slow += delta
    if (frames < 60) return
    const average = slow / frames
    frames = slow = 0
    if (average > 0.0195 && quality > 0.7) {
      quality -= 0.1
      resize()
    }
  }

  const gaze = new Vector2()
  const look = new Vector2()
  const drift = new Vector2()
  let pupil = 0.32
  let startle = 0
  let nextGlance = 0
  const sweep = new Vector4()
  let burst = false
  let lifted = (scrollY / tall()) * 2
  let time = 0
  /** Clock of the arrival, which only makes sense at the top of the page. */
  let entry = 0
  let begun = false
  let before = performance.now()

  const frame = (now: number) => {
    const delta = Math.min(0.1, Math.max(0.001, (now - before) / 1000))
    before = now
    const motion = calm.matches ? 0 : 1
    adapt(delta)
    time += delta
    idle += delta

    speed.set((pointer.x - last.x) / delta, (pointer.y - last.y) / delta).clampLength(0, 6)
    last.copy(pointer)
    present += (wanted - present) * (1 - Math.exp(-5 * delta))
    const height = tall()
    const faceTop = about.getBoundingClientRect().top
    const facing = MathUtils.clamp(1 - faceTop / height, 0, 1)
    const elsewhere = !begun && facing > 0.2
    if (elsewhere) {
      entry = 99
      burst = true
    }
    // Whoever scrolls during the arrival does not have to wait for it.
    entry += delta * (facing > 0.04 ? 5 : 1)
    // Arrival: one drop with the eye inside, it bursts and travels to its place,
    // and another drop crosses the screen and leaves the name written behind it.
    const at = (from: number, to: number) => (motion ? MathUtils.smootherstep(entry, from, to) : 1)
    const travel = at(1.75, 3.5)
    eye.copy(rest).multiplyScalar(travel)
    const spread = at(1.7, 3.3)
    // The page: everything moves with it, one to one, while the mass finds its new places.
    const top = projects.getBoundingClientRect().top
    const lift = (scrollY / tall()) * 2
    const reached = MathUtils.clamp(1 - top / height, 0, 1)
    const toGallery = MathUtils.smootherstep(facing, 0.12, 0.92) * spread
    eye.y += lift
    const inkBox = skills.getBoundingClientRect()
    const read = MathUtils.clamp(1 - inkBox.top / height, 0, 1)
    const reveal = MathUtils.smootherstep(read, 0.12, 0.9)
    const { top: endTop, bottom: endBottom } = contact.getBoundingClientRect()
    const farewell = MathUtils.clamp(1 - endTop / height, 0, 1)
    const endHeight = MathUtils.lerp(Math.min(2.05, u.aspect.value * 1.3), u.aspect.value * 1.95, narrow)
    finale.set(MathUtils.lerp(u.aspect.value * 0.36, 0, narrow), MathUtils.lerp(0.04, 0.4, narrow) + (-endTop / height) * 2)
    gallery.arrange({
      farewell,
      // The pool lies at the foot of the section, which may be taller than the screen.
      contact: (1 - endBottom / height) * 2,
      angel: finale,
      size: endHeight / 2.655,
      aspect: u.aspect.value,
      narrow: narrow > 0.5,
      time: time * motion,
      portrait: (-faceTop / height) * 2,
      projects: (-top / height) * 2,
      skills: (-inkBox.top / height) * 2,
      split: MathUtils.smootherstep(reached, 0.12, 0.92),
      reveal,
    })
    layOut()
    const { x: drawnX, y: drawnY, z: drawnSize } = gallery.drawing
    u.drawing.value.set(drawnX, drawnY, drawnSize, MathUtils.smoothstep(facing, 0.15, 0.7) * (1 - MathUtils.smoothstep(reached, 0.55, 0.95)))
    // On narrow screens the band over the skills stays while the page goes by.
    const wild = reveal * (1 - MathUtils.smoothstep(farewell, 0.05, 0.3))
    const scrolled = MathUtils.clamp(lift - lifted, -0.6, 0.6) * (narrow > 0.5 ? 1 - reveal * (farewell > 0 ? 0 : 1) : 1)
    lifted = lift
    const swell = motion ? 0.07 + at(0.35, 1.5) * 0.3 * scale : 0
    if (motion && !burst && entry > 1.75) {
      burst = true
      bubbles.burst(3.2 * scale, scale)
    }
    const crossing = at(1.95, 3.75)
    const from = -u.aspect.value - 0.75
    const to = MathUtils.lerp(rest.x - 0.35 * scale, u.aspect.value + 0.9, narrow)
    const shrink = 1 - at(3.35, 3.95)
    sweep.set(MathUtils.lerp(from, to, crossing), words.area.x + lift + Math.sin(crossing * Math.PI) * 0.05, words.area.y * 0.62 * shrink, 0)
    // Once it has crossed, the name simply stays.
    u.written.value = !motion || crossing > 0.999 ? 99 : sweep.x + sweep.z * 0.35
    if (elsewhere) bubbles.settle(gallery.slots)
    else if (motion && entry < 0.12) bubbles.gather(eye)
    begun = true
    u.awake.value = bubbles.update({
      time, delta, spread, seed: swell * (1 - spread * 0.4), eye, scale, room: MathUtils.lerp(0.66, 1, narrow), aspect: u.aspect.value,
      pointer, pointerSpeed: speed, present: present * spread, sweep, motion,
      gallery: toGallery, scrolled, lens: MathUtils.lerp(0.075, 0.19, wild), wild, slots: gallery.slots,
    })
    gallery.follow(
      bubbles.values, delta, MathUtils.smoothstep(reached, 0.35, 0.85) * (1 - MathUtils.smoothstep(read, 0.35, 0.7)), scale,
    )
    ripples.update(delta, (-inkBox.top / height) * 2, motion)
    u.ink.value.set(inkBox.top / height, inkBox.height / height, inkBox.top < height && inkBox.bottom > 0 ? 1 : 0, 0)
    const named = MathUtils.smoothstep(reached, 0.72, 0.96) * (1 - MathUtils.smoothstep(read, 0.12, 0.4))
    projects.style.setProperty('--named', named.toFixed(3))
    projects.classList.toggle('near', named > 0.5)
    // The pictures cost nothing once they are out of sight.
    u.gallery.value = toGallery * (1 - MathUtils.smoothstep(read, 0.35, 0.7))
    u.lift.value = lift
    u.glow.value.copy(rest).multiplyScalar(travel * (1 - toGallery))
    u.glow.value.lerp(finale, MathUtils.smoothstep(farewell, 0.4, 1))
    // Nobody sees the angel fly beyond this point.
    const flying = (facing < 0.96 || farewell > 0.02) && !calm.matches
    if (flying === video.paused) flying ? void video.play().catch(() => {}) : video.pause()
    if (farewell > 0) {
      eye.copy(finale)
      u.film.value.set(eye.x, eye.y, endHeight, 0)
    } else u.film.value.set(eye.x, eye.y, 2.655 * scale, 0)

    const position = (((exact ? filmTime : video.currentTime) * FPS) % track.length + track.length) % track.length
    const index = Math.floor(position)
    const a = track[index]!
    const b = track[(index + 1) % track.length]!
    const mix = position - index
    u.eye.value.x = a[0] + (b[0] - a[0]) * mix
    u.eye.value.y = a[1] + (b[1] - a[1]) * mix

    // It follows the visitor; left alone, it glances around by itself.
    if (entry < 1.9 && motion) look.set(0, 0)
    else if (wanted && idle < 4) {
      const watching = facing > 0.5 && farewell === 0 ? gallery.drawing : eye
      look.set(pointer.x - watching.x, pointer.y - watching.y)
      look.divideScalar(Math.max(0.55, look.length()))
    } else if (time > nextGlance) {
      nextGlance = time + 1.4 + Math.random() * 3.6
      drift.set(Math.random() * 2 - 1, (Math.random() * 2 - 1) * 0.6).multiplyScalar(Math.random() < 0.4 ? 0.1 : 0.9)
      look.copy(drift)
    }
    gaze.lerp(look, 1 - Math.exp(-(wanted ? 9 : 13) * delta))
    u.gaze.value.set(gaze.x * 0.017 * motion, -gaze.y * 0.0065 * motion)
    startle += (Math.min(1, speed.length() / 3.5) - startle) * (1 - Math.exp(-(speed.length() > 1 ? 9 : 1.1) * delta))
    pupil += (0.4 - startle * 0.2 + Math.sin(time * 0.9) * 0.015 - pupil) * (1 - Math.exp(-6 * delta))
    u.eye.value.w = pupil

    // Near feathers slide more than far ones: the film gains volume.
    look.set(present * (pointer.x / u.aspect.value), present * pointer.y)
    u.parallax.value.x += (look.x * 0.016 * motion - u.parallax.value.x) * (1 - Math.exp(-3 * delta))
    u.parallax.value.y += (-look.y * 0.012 * motion - u.parallax.value.y) * (1 - Math.exp(-3 * delta))

    u.time.value = time * motion
    u.shown.value.y = motion ? Math.min(1, u.shown.value.y + delta / 1.15) : 1
    u.light.value = farewell > 0 ? MathUtils.smoothstep(farewell, 0.2, 0.7) : at(0.5, 1.9) * (1 - MathUtils.smoothstep(facing, 0.35, 0.95))
    // For the first time it is seen whole, without anything in between.
    u.bare.value = farewell > 0 ? 0.4 + MathUtils.smootherstep(farewell, 0.5, 0.98) * 2.75 : at(2.2, 4.6)
    renderer.setRenderTarget(field)
    sketch.render(renderer)
    renderer.setRenderTarget(null)
    quad.render(renderer)
  }
  const lost = () => {
    void renderer.setAnimationLoop(null)
    video.pause()
    onLost()
  }
  renderer.onDeviceLost = lost
  canvas.addEventListener('webglcontextlost', lost)
  // The first frames prepare everything on the graphics card and take long: nobody sees them.
  let drawn = 0
  await new Promise<void>((resolve) => {
    void renderer.setAnimationLoop((now: number) => {
      if (drawn < 3) {
        before = now - 1
        if (++drawn === 3) resolve()
      }
      frame(now)
    })
  })
  const backend = (renderer.backend as { isWebGPUBackend?: boolean }).isWebGPUBackend ? 'webgpu' : 'webgl'
  canvas.dataset.backend = backend
  const open = (index: number) => {
    gallery.state.open = index
    if (index < 0) asked = ''
  }
  return { backend, open, show }
}
