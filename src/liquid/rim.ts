/** The light on the rim of every `.pane` turns with the pointer. */
export function turnRims() {
  const panes = [...document.querySelectorAll<HTMLElement>('.pane')]
  addEventListener('pointermove', ({ clientX, clientY }) => {
    for (const pane of panes) {
      const { left, top, width, height } = pane.getBoundingClientRect()
      if (top > innerHeight || top + height < 0) continue
      pane.style.setProperty('--turn', `${Math.atan2(clientY - top - height / 2, clientX - left - width / 2)}rad`)
    }
  })
}
