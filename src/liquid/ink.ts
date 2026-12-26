import { CanvasTexture, LinearFilter, NoColorSpace } from 'three/webgpu'

/**
 * Draws the text of a section exactly where the page lays it out, so that the liquid can
 * bend it and light it up. The real text stays in the document, transparent.
 * Red holds how bright a letter is at rest (`data-ink`, 0 to 1); green, its shape alone;
 * blue marks what stays pure white, which are the logos. Blue without green is a name that
 * waits under the surface (`data-ink="hidden"`).
 */
export function createInk(section: HTMLElement) {
  const element = document.createElement('canvas')
  const context = element.getContext('2d')!
  const texture = new CanvasTexture(element)
  texture.colorSpace = NoColorSpace
  texture.minFilter = texture.magFilter = LinearFilter
  texture.generateMipmaps = false
  let drawn = ''

  const draw = (ratio: number) => {
    const area = section.getBoundingClientRect()
    const key = [area.width, area.height, ratio].join()
    if (key === drawn) return
    drawn = key
    element.width = Math.round(area.width * ratio)
    element.height = Math.round(area.height * ratio)
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
    context.fillStyle = '#000'
    context.fillRect(0, 0, area.width, area.height)
    context.textBaseline = 'alphabetic'
    for (const item of section.querySelectorAll<HTMLElement | SVGElement>('[data-ink]')) {
      const box = item.getBoundingClientRect()
      const level = Math.round(Number(item.dataset.ink) * 255)
      if (item instanceof SVGElement) {
        context.save()
        context.translate(box.left - area.left, box.top - area.top)
        context.scale(box.width / 24, box.height / 24)
        context.fillStyle = `rgb(${level} 255 255)`
        context.fill(new Path2D(item.querySelector('path')!.getAttribute('d')!))
        context.restore()
        continue
      }
      const style = getComputedStyle(item)
      const text = item.textContent!.trim()
      context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
      context.letterSpacing = style.letterSpacing === 'normal' ? '0px' : style.letterSpacing
      const { fontBoundingBoxAscent: ascent, fontBoundingBoxDescent: descent } = context.measureText(text)
      context.fillStyle = item.dataset.ink === 'hidden' ? '#00f' : `rgb(${level} 255 0)`
      context.fillText(text, box.left - area.left, box.top - area.top + (box.height - ascent - descent) / 2 + ascent)
    }
    texture.dispose()
    texture.needsUpdate = true
  }
  return { texture, draw }
}
