// A pair of printed endpapers. Positions and particle scatter are deterministic.
function paintIntro(ctx, w, h, page) {
  const c = ctx,
    m = w <= h,
    unit = Math.min(w, h),
    pi = Math.PI,
    tau = 2 * pi
  const { cos, sin } = Math
  let seed = 689 + page
  const r = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  function pen(color, size) {
    c.strokeStyle = color
    c.lineWidth = size
    c.stroke()
  }
  function dot(x, y, r, col) {
    c.fillStyle = col
    c.beginPath()
    c.arc(x, y, r, 0, tau)
    c.fill()
  }
  function wash(x, y, sx, sy, col, rotation = 0) {
    c.save()
    c.translate(x, y)
    c.rotate(rotation)
    c.scale(sx, sy)
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
    g.addColorStop(0, col)
    g.addColorStop(1, col.slice(0, 7) + '00')
    c.fillStyle = g
    c.fillRect(-1, -1, 2, 2)
    c.restore()
  }
  function shine(x, y, s) {
    wash(x, y, 4 * s, 4 * s, '#ffb95f55')
    c.save()
    c.translate(x, y)
    c.scale(s, s)
    c.fillStyle = '#fff1c9'
    c.beginPath()
    c.moveTo(0, -1.45)
    for (let k = 0; k < 4; k++) {
      c.quadraticCurveTo(0.04, -0.04, 1.45, 0)
      c.rotate(pi * 0.5)
    }
    c.fill()
    c.restore()
  }
  function dust(x, y, d) {
    c.globalAlpha = 0.14 + r() * 0.66
    dot(x, y, d, r() > 0.65 ? '#ffb478' : '#fff1c5')
    c.globalAlpha = 1
  }
  c.save()
  c.lineCap = 'round'
  if (!page) {
    c.fillStyle = '#46051c'
    c.fillRect(0, 0, w, h)
    wash(w * 0.49, h * 0.43, w * 0.77, h * 0.78, '#d31332')
    wash(w * 0.22, h * 0.27, w * 0.42, h * 0.55, '#f637383e')
    wash(w * 0.76, h * 0.47, w * 0.44, h * 0.48, '#fb35332b')
    wash(w * 0.43, h * 0.85, w * 0.72, h * 0.35, '#4a00184a')
    // The sweeping diagonal folds are cut on the bias.
    for (const flip of [false, true]) {
      c.save()
      if (flip) {
        c.translate(w, h)
        c.rotate(pi)
      }
      c.scale(w, h)
      const stops = [
        [0, '#300016a6'],
        [0.23, '#7e031739'],
        [0.5, '#eb4d474f'],
        [0.68, '#a405253b'],
        [0.86, '#48021654'],
        [1, '#f8655a34'],
      ]
      for (let i = 0; i < 3; i++) {
        c.save()
        c.translate(-i * 0.066, -i * 0.047)
        const g = c.createLinearGradient(0.04, 0.12, 0.28, 0.37)
        stops.forEach(([k, col]) => g.addColorStop(k, col))
        c.beginPath()
        c.moveTo(-0.1, -0.1)
        c.lineTo(0.78, -0.1)
        c.bezierCurveTo(0.57, 0.11, 0.215, 0.022, 0.095, 0.39)
        c.bezierCurveTo(0.016, 0.62, 0.025, 0.79, -0.1, 0.94)
        c.closePath()
        c.fillStyle = g
        c.fill()
        pen(i === 1 ? '#ffcd915a' : '#ff88693a', 0.001)
        c.restore()
      }
      c.restore()
    }
    function fir(x, y, len, angle, fade) {
      c.save()
      c.translate(x, y)
      c.rotate(angle)
      const arc = (r() - 0.5) * 0.45
      c.beginPath()
      c.moveTo(0, 0)
      c.quadraticCurveTo(len * 0.5, 0, len, arc * len)
      pen('#b87447', 1.55)
      const inks = [
        '#1d1421',
        '#341523',
        '#4a2129',
        '#5b2727',
        '#95412c',
        '#d58b53',
        '#ffdb92',
      ]
      for (let i = 0; i < 57; i++) {
        const t = i / 57,
          a = t * len,
          b = t * t * arc * len
        for (let side of [-1, 1]) {
          const d = len * (0.1 + 0.14 * r()) * (1 - t * 0.56)
          const theta =
            side * (0.76 + r() * 0.86) * (1 - 0.66 * t) + 2 * t * arc
          const dx = cos(theta) * d,
            dy = sin(theta) * d
          c.beginPath()
          c.moveTo(a, b)
          c.quadraticCurveTo(a + 0.25 * dx, b + 0.65 * dy, a + dx, b + dy)
          pen(inks[Math.floor(r() * 4)], 2.5)
          if (r() > 0.34) {
            c.globalAlpha = fade
            pen(inks[3 + Math.floor(r() * 4)], 0.45 + r() * 0.72)
            c.globalAlpha = 1
          }
        }
      }
      c.restore()
    }
    function berry(x, y, s) {
      const g = c.createRadialGradient(x - 0.32 * s, y - 0.42 * s, 0, x, y, s)
      for (const [k, col] of [
        [0, '#ffbc85'],
        [0.15, '#fa6147'],
        [0.55, '#ca0925'],
        [0.94, '#5d0418'],
        [1, '#95301f'],
      ])
        g.addColorStop(k, col)
      dot(x, y, s, g)
      dot(x - 0.34 * s, y - 0.42 * s, s * 0.13, '#fff3d9d1')
    }
    function corner(x, y, dx, dy, size) {
      c.save()
      c.translate(x, y)
      c.scale(dx * size, dy * size)
      wash(36, 30, 232, 150, '#260211b5')
      fir(-22, 25, 187, -0.11, 0.39)
      fir(0, -12, 165, 1.24, 0.64)
      fir(15, -23, 184, 0.46, 0.64)
      fir(-22, 10, 164, 0.79, 0.8)
      fir(-19, 53, 134, 1.29, 0.68)
      fir(-26, 6, 117, 0.27, 0.75)
      for (const [px, py, s] of [
        [69, 40, 9],
        [82, 32, 8],
        [90, 46, 10],
        [52, 94, 8],
        [67, 97, 10],
        [44, 107, 7],
        [59, 112, 10],
      ])
        berry(px, py, s)
      for (let i = 0; i < 100; i++) {
        const a = r() * 1.6,
          d = 40 + r() * 256
        dust(cos(a) * d, sin(a) * d, 0.5 + r())
      }
      for (let [x, y, s] of [
        [133, 30, 4],
        [26, 80, 4],
        [100, 117, 3],
        [36, 170, 3],
      ])
        shine(x, y, s)
      c.restore()
    }
    const k = Math.min(h / 800, w / 1090)
    corner(0, h, 1, -1, k * 1.32)
    corner(w, h, -1, -1, k * 1.57)
    corner(w, 0, -1, 1, k * 1.72)
    corner(0, 0, 1, 1, k * 0.97)
    // Keep top navigation clear against the upper boughs.
    const shade = c.createLinearGradient(0, 0, 0, h * 0.16)
    shade.addColorStop(0, '#290618bd')
    shade.addColorStop(1, '#38041300')
    c.fillStyle = shade
    c.fillRect(0, 0, w, h * 0.16)
    for (let i = 0; i < 90; i++) {
      const x = r(),
        y = r()
      if (x < 0.27 || x > 0.73 || y < 0.22 || y > 0.73)
        dust(x * w, y * h, 0.3 + r())
    }
    for (const [x, y, s] of m
      ? [
          [0.1, 0.43, 4],
          [0.9, 0.16, 5],
          [0.82, 0.465, 3],
          [0.23, 0.84, 3],
        ]
      : [
          [0.23, 0.2, 5],
          [0.33, 0.27, 3],
          [0.64, 0.188, 6],
          [0.76, 0.7, 4],
          [0.285, 0.695, 6],
          [0.68, 0.77, 3],
        ])
      shine(w * x, h * y, s)
  } else {
    const x0 = w * (m ? 0.5 : 0.732),
      y0 = h * (m ? 0.309 : 0.443)
    c.fillStyle = '#0e091c'
    c.fillRect(0, 0, w, h)
    wash(0.42 * w, 0.51 * h, w * 0.68, h * 0.64, '#490f29')
    wash(x0, y0, unit * 0.72, unit * 0.61, '#b72d45aa')
    wash(0.16 * w, 0.2 * h, 0.49 * w, 0.21 * h, '#742d6538', -0.32)
    wash(0.18 * w, 0.23 * h, 0.38 * w, 0.32 * h, '#e33c471d', -0.55)
    const s = m ? Math.min(w * 0.94, h * 0.383) : Math.min(w * 0.52, h * 0.79)
    for (let i = 0; i < 400; i++) dust(r() * w, r() * h, 0.12 + 0.67 * r())
    // A diffuse trail and sharper foreground particles, behind the live rose.
    c.save()
    c.translate(x0, y0)
    c.rotate(m ? -0.56 : -0.8)
    const reach = Math.hypot(w, h)
    function line(t) {
      return 0.45 * s * Math.sin(t / (s * 0.47) + 0.12)
    }
    for (let i = 0; i < 42; i++) {
      const t = (i / 42 - 0.5) * reach * 2
      wash(
        t,
        line(t),
        s * 0.26,
        s * 0.12,
        '#ff974011',
        Math.atan(0.95 * cos(t / (s * 0.47) + 0.12)),
      )
    }
    for (let i = 0; i < 3500; i++) {
      const t = (r() - 0.5) * reach * 2
      const y = line(t) + (r() - 0.5) * s * (0.027 + 0.52 * r() ** 3)
      if (Math.hypot(t, y) < 0.33 * s) continue
      const f = r()
      if (f < 0.009) shine(t, y, 1 + r() * 3)
      else if (f < 0.042) wash(t, y, 0.029 * s, 0.029 * s, '#ff985c42')
      else dust(t, y, r() ** 3 * 1.25 + 0.21)
    }
    c.restore()
    for (let i = 0; i < 35; i++) {
      const x = r() * w,
        y = r() * h,
        sz = unit * (0.004 + 0.03 * r())
      if (x < w * 0.12 || x > w * 0.9 || y < h * 0.2 || y > h * 0.81)
        wash(x, y, sz, sz, '#f5845e3e')
    }
  }
  c.restore()
}
