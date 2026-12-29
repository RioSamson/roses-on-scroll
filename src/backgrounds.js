const backdrop = (() => {
  const sheets = new Map()
  let baseW = 0,
    baseH = 0,
    queue = 0,
    current = 0
  function prepare() {
    if (queue || document.hidden || (sheets.size === 7 && winterScene.ready()))
      return
    queue = window.requestIdleCallback
      ? requestIdleCallback(prime)
      : setTimeout(prime, 90)
  }
  function canvas(i) {
    if (sheets.has(i)) return sheets.get(i)
    const el = document.createElement('canvas')
    el.setAttribute('aria-hidden', 'true')
    el.className = 'paperSky'
    const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(1600000 / (w * h)))
    el.width = Math.round(w * ratio)
    el.height = Math.round(h * ratio)
    const g = el.getContext('2d')
    g.scale(el.width / w, el.height / h)
    const fn = i < 2 ? paintIntro : i < 6 ? paintMemory : paintLetter
    fn(g, w, h, i)
    sheets.set(i, el)
    el.style.opacity = 0
    stage.insertBefore(
      el,
      sheets.get(Math.min(...[...sheets.keys()].filter((k) => k > i))) ||
        $('#solstice'),
    )
    return el
  }
  // Prepare one layer per idle interval. Seven layers use at most 45 MB.
  function prime() {
    queue = 0
    if (
      document.hidden ||
      request ||
      program ||
      Math.abs(visible - goal) > 0.01
    )
      return
    const choices = [0, 1, 2, 3, 4, 5, 6, 7].filter((i) =>
      i === 6 ? !winterScene.ready() : !sheets.has(i),
    )
    choices.sort((a, b) => Math.abs(a - current) - Math.abs(b - current))
    if (choices.length) {
      const i = choices[0]
      if (i === 6) winterScene.prepare()
      else canvas(i)
      prepare()
    }
  }
  document.addEventListener('visibilitychange', prepare)
  return (p) => {
    // Safari changes viewport height as the address bar slides in and out.
    // Keep the same artwork through those changes.
    if (
      baseW !== w ||
      h >= w !== baseH >= baseW ||
      Math.abs(baseH - h) > (mobile ? Math.max(210, baseH * 0.27) : 0)
    ) {
      const initial = !baseW
      baseW = w
      baseH = h
      for (const el of sheets.values()) {
        el.remove()
        el.width = el.height = 1
      }
      sheets.clear()
      // Finish the first set before interaction. Otherwise a queued idle
      // callback can start a full landscape during a native scroll.
      if (initial) {
        for (const i of [0, 1, 2, 3, 4, 5, 7]) canvas(i)
        winterScene.prepare()
      }
    }
    current = Math.min(7, Math.round(p))
    for (let i = Math.max(0, current - 1); i <= Math.min(7, current + 1); i++) {
      if (i !== 6 && Math.abs(Math.min(p, 7) - i) < 0.76) canvas(i)
    }
    for (const [i, el] of sheets) {
      const d = Math.abs(Math.min(7, p) - i)
      el.style.opacity = 1 - soft((d - 0.12) / 0.64)
    }
    prepare()
  }
})()
