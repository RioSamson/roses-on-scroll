// A continuous winter valley, extending the painted landscape inside the card.
function paintLetter(ctx, w, h, page) {
  const c = ctx,
    narrow = w <= h,
    u = Math.min(w, h),
    ground = h * (narrow ? 0.741 : 0.706)
  let state = 36452
  const random = () =>
    (state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296
  const { sin, cos, PI } = Math
  function ramp(y1, y2, stops) {
    const v = c.createLinearGradient(0, y1, 0, y2)
    for (const [p, col] of stops) v.addColorStop(p, col)
    return v
  }
  function polygon(col, pts) {
    c.fillStyle = col
    c.beginPath()
    c.moveTo(pts[0], pts[1])
    for (let j = 2; j < pts.length; j += 2) c.lineTo(pts[j], pts[j + 1])
    c.closePath()
    c.fill()
  }
  function haze(x, y, a, b, col, angle = 0) {
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    c.scale(a, b)
    const r = c.createRadialGradient(0, 0, 0, 0, 0, 1)
    r.addColorStop(0, col)
    r.addColorStop(1, col.slice(0, 7) + '00')
    c.fillStyle = r
    c.fillRect(-1, -1, 2, 2)
    c.restore()
  }
  c.save()
  c.fillStyle = ramp(0, ground, [
    [0, '#080818'],
    [0.19, '#1d1837'],
    [0.44, '#412247'],
    [0.67, '#8b405b'],
    [0.88, '#e98374'],
    [1, '#ffd499'],
  ])
  c.fillRect(0, 0, w, h)
  haze(0.51 * w, 0.34 * h, 0.63 * w, 0.47 * h, '#d8677229')
  // Long, translucent curtains of northern lights. Related curves keep the folds coherent.
  c.globalCompositeOperation = 'lighter'
  for (let j = 0; j < 3; j++) {
    const colors = ['#ff6783', '#b18bfb', '#ffa171']
    for (let i = 0; i < 28; i++) {
      const k = (i / 27) ** 2
      const pts = [0, -1, w, -1]
      for (let m = 100; m >= 0; m--) {
        const r = m / 100
        const y =
          0.28 +
          0.067 * sin(r * 6.3 - 0.55) +
          0.032 * sin(r * 15 + 2.5) +
          0.015 * sin(r * 28 + 2) +
          0.18 * r
        pts.push(
          w * r,
          h *
            (y +
              0.045 * j -
              k * (0.25 + 0.11 * sin(11 * r) + 0.024 * sin(76 * r))),
        )
      }
      const alpha = Math.round(2.7 * (1 - k))
      polygon(
        ramp(0.02 * h, 0.39 * h, [
          [0, colors[j] + '00'],
          [1, colors[j] + '0' + alpha],
        ]),
        pts,
      )
    }
  }
  for (let i = 0; i < 72; i++) {
    const x = random() * w,
      y = (0.09 + random() * 0.47) * h
    haze(
      x,
      y,
      (0.04 + random() * 0.21) * u,
      (0.008 + random() * 0.037) * u,
      '#ffb4bc0a',
      -0.17,
    )
  }
  for (let i = 0; i < Math.min(1400, 260 + (w * h) / 1300); i++) {
    const x = w * random(),
      y = h * 0.593 * random(),
      r = random() ** 5
    c.globalAlpha = (0.3 + 0.68 * random()) * (1 - y / h)
    c.fillStyle = '#ffedcc'
    c.beginPath()
    c.arc(x, y, 0.24 + r * 0.82, 0, PI * 2)
    c.fill()
    if (r > 0.87) haze(x, y, 5, 5, '#ff999471')
  }
  c.globalAlpha = 1
  for (const [a, b, f] of [
    [0.085, 0.247, 1],
    [0.149, 0.313, 0.41],
    [0.258, 0.151, 0.58],
    [0.702, 0.293, 0.64],
    [0.892, 0.219, 0.75],
    [0.957, 0.36, 0.44],
    [0.048, 0.387, 0.35],
  ]) {
    const x = a * w,
      y = b * h,
      r = f * u * 0.013
    haze(x, y, 3 * r, 3 * r, '#ffab6f63')
    polygon('#fff4d7', [
      x - r * 0.63,
      y,
      x - r * 0.1,
      y - r * 0.1,
      x,
      y - r,
      x + r * 0.1,
      y - r * 0.1,
      x + r * 0.63,
      y,
      x + r * 0.1,
      y + r * 0.1,
      x,
      y + r,
      x - r * 0.1,
      y + r * 0.1,
    ])
  }
  c.globalCompositeOperation = 'source-over'
  // Ridge cuts, with traces of reflected light on one face.
  for (let j = 0; j < 3; j++) {
    const points = [],
      step = Math.max(2, w / 580)
    for (let x = 0; x < w + step; x += step) {
      const t = x / w,
        a = 2 * t - 1,
        p = j * 4.1
      const rough =
        0.045 * Math.abs(sin(14 * t + p)) +
        0.029 * Math.abs(cos(26 * t + 1 + p)) +
        0.009 * Math.abs(sin(86 * t + p)) +
        0.006 * random()
      const y =
        ground -
        h *
          (0.162 - 0.062 * j + 0.083 * a * a - rough + 0.031 * cos(t * 13 + p))
      points.push(x, y)
    }
    const colors = ['#834053', '#522b49', '#281b38']
    polygon(
      ramp(ground - h * 0.24, ground, [
        [0, colors[j]],
        [1, j < 2 ? '#ae5667' : '#5a344e'],
      ]),
      [...points, w, h, 0, h],
    )
    if (j !== 2)
      for (let i = 2; i < points.length; i += 2) {
        const x = points[i],
          y = points[i + 1],
          size = step * (1 + random() * 4)
        if (y >= points[i - 1]) continue
        polygon(j ? '#db8b8d2b' : '#ffc1a63b', [
          x - step,
          points[i - 1],
          x,
          y,
          x - size * 0.62,
          y + size * 0.84,
          x - size * 1.66,
          points[i - 1] + size * 1.6,
        ])
      }
  }
  function fir(x, y, size, col, icy = false) {
    c.fillStyle = col
    c.fillRect(x - size * 0.013, y - size * 0.94, size * 0.026, size * 0.94)
    const n = icy ? 17 : 7
    for (const side of [-1, 1]) {
      const pts = [x, y - size],
        caps = []
      for (let k = 1; k <= n; k++) {
        const q = k / n,
          dy = y - size * (1 - 0.91 * q),
          dr = side * size * (0.012 + 0.133 * q) * (0.7 + 0.49 * random())
        const yy = dy - size * (0.032 + 0.045 * random())
        pts.push(
          x + dr * 0.43,
          yy,
          x + dr,
          dy,
          x + dr * 0.68,
          dy - size * 0.008,
        )
        if (icy && random() > 0.31)
          caps.push([
            x + dr * 0.43,
            yy,
            x + dr,
            dy,
            x + dr * 0.63,
            dy - size * 0.014,
          ])
      }
      polygon(col, [...pts, x, y - 0.06 * size])
      for (const cap of caps)
        polygon(side === 1 ? '#c99ba062' : '#c99ba02e', cap)
    }
  }
  for (let i = 0; i < 300; i++) {
    const t = i / 299
    fir(
      t * w,
      ground + 0.01 * h,
      h * (0.022 + 0.062 * random() + 0.071 * (2 * t - 1) ** 2),
      '#211634',
    )
  }
  haze(0.5 * w, ground - 0.025 * h, w, 0.079 * h, '#f685784d')
  for (let i = 0; i < 180; i++) {
    const x = random() * w,
      y = ground - h * (0.01 + 0.046 * random()) + 0.013 * h * sin(x * 0.017)
    const r = 0.38 + random() * 0.85
    haze(x, y, 8 * r, 7 * r, '#ff723595')
    c.fillStyle = '#ffda99'
    c.fillRect(x, y, 1.4 * r, r * 1.6)
  }
  function drift(y, a, col) {
    const pts = []
    for (let j = 0; j <= 96; j++) {
      const t = j / 96
      pts.push(
        w * t,
        y + h * (0.012 * sin(t * 8 + a) + 0.009 * cos(t * 16 + a)),
      )
    }
    polygon(
      ramp(y - 0.02 * h, y + 0.095 * h, [
        [0, col],
        [1, '#151126'],
      ]),
      [...pts, w, h, 0, h],
    )
  }
  drift(ground, 0, '#af7385')
  function chalet(x, y, z, dir) {
    c.save()
    c.translate(x, y)
    c.scale(z * dir, z)
    c.fillStyle = '#231526'
    c.fillRect(-0.25, -0.88, 0.12, 0.36)
    polygon(
      '#27182f',
      [-0.58, 0, -0.58, -0.46, -0.3, -0.86, 0.04, -0.47, 0.04, 0],
    )
    c.fillStyle = '#362036'
    c.fillRect(0.02, -0.46, 0.69, 0.46)
    polygon('#a6707a', [-0.31, -0.89, 0.39, -0.87, 0.82, -0.45, 0, -0.45])
    polygon(
      '#ffceac',
      [-0.71, -0.42, -0.32, -0.9, 0.4, -0.88, -0.3, -0.84, -0.61, -0.42],
    )
    for (const dx of [-0.48, -0.26, 0.12, 0.31, 0.5]) {
      haze(dx + 0.063, -0.23, 0.41, 0.36, '#ff8a3577')
      c.fillStyle = '#ffdb8d'
      c.fillRect(dx, -0.34, 0.094, 0.171)
      c.fillStyle = '#6f3023'
      c.fillRect(dx + 0.04, -0.34, 0.011, 0.171)
    }
    haze(0.07, 0.02, 0.9, 0.16, '#ffae5777')
    c.restore()
  }
  const house = Math.min(0.069 * h, 0.062 * w)
  for (const [x, y, s, d] of [
    [0.204, 0.002, 0.63, 1],
    [0.125, 0.011, 1, -1],
    [0.881, 0.008, 0.8, 1],
    [0.823, 0.012, 0.48, -1],
    [0.945, 0.018, 0.58, 1],
  ]) {
    chalet(x * w, ground + h * y, house * s, d)
  }
  drift(ground + h * 0.028, 3.1, '#84526b')
  for (const side of [-1, 1]) {
    for (const [f, size] of [
      [0.23, 0.125],
      [0.178, 0.16],
      [0.074, 0.22],
      [0.042, 0.284],
      [0.008, 0.39],
    ]) {
      fir(
        (side < 0 ? f : 1 - f) * w,
        ground + h * (0.063 + 0.02 * random()),
        h * size * (0.78 + 0.37 * random()),
        '#100d20',
        true,
      )
    }
  }
  drift(ground + 0.064 * h, 1, '#34213c')
  c.fillStyle = ramp(h * 0.725, h, [
    [0, '#0b081800'],
    [0.48, '#100b2096'],
    [1, '#080711'],
  ])
  c.fillRect(0, h * 0.725, w, h * 0.275)
  for (let i = 0; i < 50; i++) {
    const x = random() * w,
      y = random() * h,
      r = (0.001 + random() ** 4 * 0.012) * u
    haze(x, y, r, r, '#ffecca46')
  }
  c.restore()
}
