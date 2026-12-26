import { CanvasTexture, LinearFilter, NoColorSpace, Vector2 } from 'three/webgpu'

const FONT = '"Outfit Variable", sans-serif'

/**
 * Name and role, drawn exactly where the page would put them. They live inside the
 * scene so that the liquid can bend them; the real text stays in the document.
 */
export function createWords(name: string[], role: string) {
  const element = document.createElement('canvas')
  const context = element.getContext('2d')!
  const texture = new CanvasTexture(element)
  texture.colorSpace = NoColorSpace
  texture.minFilter = texture.magFilter = LinearFilter
  texture.generateMipmaps = false

  const area = new Vector2()
  const draw = (width: number, height: number, ratio: number) => {
    element.width = Math.round(width * ratio)
    element.height = Math.round(height * ratio)
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
    context.clearRect(0, 0, width, height)
    context.fillStyle = '#000'
    context.fillRect(0, 0, width, height)
    context.textBaseline = 'alphabetic'
    const narrow = width / height < 1
    const size = narrow ? Math.min(width * 0.165, height * 0.09) : Math.min(width * 0.083, height * 0.155)
    const margin = narrow ? width * 0.065 : width * 0.042
    const leading = size * 1.02
    const roleSize = Math.max(16, size * 0.225)
    const block = leading * (name.length - 1) + roleSize * 2.9
    let y = narrow ? height * 0.93 - block : height / 2 - block / 2 + size * 0.42
    context.fillStyle = '#F5F0FF'
    context.font = `600 ${size}px ${FONT}`
    context.letterSpacing = `${-size * 0.018}px`
    for (const line of name) {
      context.fillText(line, margin - size * 0.03, y)
      y += leading
    }
    context.letterSpacing = '0px'
    context.font = `450 ${roleSize}px ${FONT}`
    context.fillStyle = '#C3B4D2'
    context.fillText(role, margin, y - leading + roleSize * 2.7)
    texture.dispose()
    texture.needsUpdate = true
    // Where the block of text sits, in half screen heights, for whatever has to pass over it.
    const middle = y - leading - (leading * (name.length - 1)) / 2 - size * 0.3
    area.set(1 - (middle / height) * 2, (block / height) * 0.98)
  }
  return { texture, draw, area }
}
