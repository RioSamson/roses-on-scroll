// Four small sets made like printed ephemera. All coordinates are CSS pixels.
function paintMemory(ctx, w, h, page) {
  const c = ctx,
    portrait = w <= h,
    unit = Math.min(w, h),
    tau = 2 * Math.PI
  let state = 62367 * page
  const rnd = () =>
    (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296
  const gradient = (ramp, stops) => {
    for (const [i, v] of stops.entries())
      ramp.addColorStop(i / (stops.length - 1), v)
    return ramp
  }
  const linear = (stops, x = 0, y = 0, X = 0, Y = h) =>
    gradient(c.createLinearGradient(x, y, X, Y), stops)
  function fill(color) {
    c.fillStyle = color
    c.fillRect(0, 0, w, h)
  }
  function circle(x, y, r, col, thickness = 0) {
    c.beginPath()
    c.arc(x, y, r, 0, tau)
    if (thickness) {
      c.lineWidth = thickness
      c.strokeStyle = col
      c.stroke()
    } else {
      c.fillStyle = col
      c.fill()
    }
  }
  function glow(x, y, r, color) {
    circle(
      x,
      y,
      r,
      gradient(c.createRadialGradient(x, y, 0, x, y, r), [
        color,
        color.slice(0, 7) + '00',
      ]),
    )
  }
  function path(p, col, thickness = 0) {
    const curve = typeof p === 'string' ? new Path2D(p) : p
    if (thickness) {
      c.lineWidth = thickness
      c.strokeStyle = col
      c.stroke(curve)
    } else {
      c.fillStyle = col
      c.fill(curve)
    }
  }
  function place(x, y, scale, angle, draw) {
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    c.scale(scale, scale)
    draw()
    c.restore()
  }
  const twinkle = (x, y, r, col) =>
    place(x, y, r, 0, () =>
      path(
        'M0 -1.45Q.11 -.11 1 0Q.11 .1 0 1.45Q-.1 .1 -1 0Q-.1 -.11 0 -1.45',
        col,
      ),
    )
  c.save()
  c.lineJoin = 'round'
  c.lineCap = 'round'
  if (page === 2) {
    // Woven cotton and a crocheted lace medallion behind the instant prints.
    fill(linear(['#f6a6b7', '#ffc6c8', '#ffdad3', '#f7afb8'], 0, 0, w, h))
    const pitch = unit * 0.057
    for (let j = 0; j < 2; j++) {
      c.save()
      c.translate(w * 0.5, h * 0.5)
      c.rotate(-0.082 + (j * Math.PI) / 2)
      for (
        let x = -Math.ceil(((w + h) / pitch) * 0.63) * pitch;
        x < (w + h) * 0.65;
        x += pitch
      ) {
        c.fillStyle = '#b627531a'
        c.fillRect(x, -w - h, pitch * 0.48, (w + h) * 2)
        c.fillStyle = '#fff3dc38'
        c.fillRect(x + pitch * 0.54, -w - h, pitch * 0.05, (w + h) * 2)
        c.fillStyle = '#93254018'
        c.fillRect(x + pitch * 0.39, -w - h, 0.7, (w + h) * 2)
      }
      c.restore()
    }
    glow(
      w * (portrait ? 0.5 : 0.735),
      h * (portrait ? 0.62 : 0.45),
      unit * 0.64,
      '#ffded2ce',
    )
    const cx = w * (portrait ? 0.5 : 0.25),
      cy = h * (portrait ? 0.29 : 0.45)
    const radius = portrait
      ? Math.min(w * 0.525, h * 0.194)
      : Math.min(w * 0.264, h * 0.344)
    glow(cx, cy + radius * 0.09, radius * 1.22, '#b63557bb')
    place(cx, cy, radius / 200, -0.11, () => {
      const wool = '#fff4e1ab',
        edge = '#fff7e3ce'
      circle(0, 0, 146, '#fff9df61')
      for (const r of [109, 117, 135, 138, 145, 151, 170, 173])
        circle(0, 0, r, wool, 1.4)
      const loop = new Path2D(
        'M-17 -174 C-17 -209 17 -209 17 -174 M-13 -172 C-13 -201 13 -201 13 -172 M-9 -173 C-9 -195 9 -195 9 -173',
      )
      const cross = new Path2D(
        'M-16 -170L16 -151 M16 -170L-16 -151 M-15 -147L15 -119 M15 -147L-15 -119',
      )
      for (let i = 0; i < 32; i++) {
        c.rotate(tau / 32)
        path(loop, wool, 1.7)
        path(cross, wool, 1.35)
        circle(0, -180, 4, edge)
        for (let j = 0; j < 7; j++) {
          const ang = (j - 3) * 0.36
          circle(19 * Math.sin(ang), -175 - 25 * Math.cos(ang), 1.7, edge)
        }
        for (const x of [-12, -6, 0, 6, 12]) circle(x, -142, 1.8, edge)
        circle(0, -161, 3.5, edge, 1.5)
      }
    })
    // Tiny embroidered hearts in loose pairs.
    const heart = (x, y, r, a) =>
      place(w * x, h * y, r, a, () => {
        const shape =
          'M0 10C-4 5 -15 -3 -9 -9Q-4 -13 0 -6Q6 -14 10 -8C15 -2 4 7 0 10Z'
        path(shape, '#b21b40ad')
        path(shape, '#8b173947', 0.7)
        path('M-7 -6Q-5 -8 -3 -6', '#ffd5b8a1', 1.1)
      })
    for (const [x, y, s, a] of portrait
      ? [
          [0.097, 0.134, 0.034, -0.43],
          [0.866, 0.466, 0.038, 0.36],
          [0.94, 0.42, 0.019, 0.06],
          [0.09, 0.746, 0.022, -0.24],
        ]
      : [
          [0.045, 0.205, 0.03, -0.4],
          [0.497, 0.193, 0.039, 0.31],
          [0.535, 0.165, 0.019, 0.16],
          [0.932, 0.717, 0.039, 0.38],
          [0.899, 0.749, 0.017, 0.32],
          [0.072, 0.766, 0.024, -0.31],
        ])
      heart(x, y, (unit * s) / 10, a)
  } else if (page === 3) {
    // A screen-printed mountain panorama. Each ridge keeps its silhouette at any aspect.
    fill(linear(['#efa28a', '#ffd3aa', '#ffe8c7', '#ffdeb0', '#f4af91']))
    const x = portrait ? 0.765 * w : 0.866 * w,
      y = h * (portrait ? 0.187 : 0.265),
      sun = unit * (portrait ? 0.135 : 0.124)
    glow(x, y, 3.3 * sun, '#fffbb2df')
    circle(x, y, sun, '#fff4c9')
    for (let k = 0; k < 3; k++)
      circle(x, y, sun * (1.06 + 0.047 * k), '#fff5d090', 0.85)
    for (let i = 0; i < 44; i++) {
      const X = w * rnd(),
        Y = h * (0.08 + 0.42 * rnd()),
        size = unit * (0.04 + 0.36 * rnd())
      c.fillStyle = '#fff8de63'
      c.fillRect(X - size / 2, Y, size, unit * (0.0006 + 0.002 * rnd()))
      c.fillRect(X - size * 0.3, Y + unit * 0.007, size * 0.44, unit * 0.0013)
    }
    for (const [u, v, s] of portrait
      ? [
          [0.1, 0.136, 0.028],
          [0.19, 0.15, 0.017],
          [0.27, 0.125, 0.013],
        ]
      : [
          [0.4, 0.192, 0.022],
          [0.434, 0.167, 0.015],
          [0.469, 0.177, 0.011],
        ]) {
      place(w * u, h * v, unit * s, -0.22, () =>
        path(
          'M-1 -.17Q-.48 -.42 0 .09Q.52 -.48 1 -.12Q.42 -.24 0 .29Q-.39 -.17 -1 -.17',
          '#952e36a9',
        ),
      )
    }
    function pine(X, Y, H, col) {
      c.fillStyle = col
      c.beginPath()
      c.moveTo(X, Y - H)
      for (const sign of [-1, 1]) {
        c.moveTo(X, Y - H)
        for (let j = 2; j <= 16; j++) {
          const k = j / 16,
            b = sign * H * (0.025 + 0.147 * k) * (0.6 + rnd() * 0.46)
          c.lineTo(X + 0.42 * b, Y - H * (1.09 - k))
          c.lineTo(X + b, Y - H * (1 - k))
        }
        c.lineTo(X, Y)
      }
      c.fill()
    }
    const inks = ['#f7b687', '#f3a17d', '#e98871', '#ce6157', '#a73c44']
    for (let j = 0; j < 5; j++) {
      const shade = inks[j]
      const ridge = new Path2D()
      ridge.moveTo(-2, h)
      let rough = 0
      for (let i = -2; i <= w + 4; i += 2) {
        const u = i / w,
          edge = Math.pow(Math.abs(2 * u - 1), 1.6)
        rough = rough * 0.91 + (rnd() - 0.5) * 0.008
        const mountains =
          0.064 * Math.sin(10 * u + 3 * j) +
          0.038 * Math.sin(21 * u + j) +
          0.017 * Math.sin(49 * u + 8 * j) +
          rough
        const yy =
          h *
          ((portrait ? 0.83 : 0.77) +
            j * 0.065 -
            edge * (portrait ? 0.138 : 0.2) -
            mountains * (edge + 0.28))
        ridge.lineTo(i, yy)
        if (j >= 2 && rnd() > 0.56)
          pine(
            i,
            yy + 2,
            unit * (0.01 + 0.026 * rnd()) * (1 + edge * j * 0.9),
            shade,
          )
      }
      ridge.lineTo(w + 4, h)
      ridge.closePath()
      path(ridge, shade)
    }
    glow(w * 0.5, h * 0.96, w * 0.42, '#ffc698ee')
    fill(
      linear(
        ['#ffdbc300', '#ffdcb400', '#ffd5b87c', '#ffd5b8c7'],
        0,
        h * 0.65,
        0,
        h,
      ),
    )
  } else if (page === 4) {
    // Pleated velvet wings, drop lights and soft fans of projector light.
    fill(linear(['#02191c', '#0c4941', '#10443e', '#062724', '#011a1e']))
    glow(w * 0.45, h * 0.34, unit * 0.73, '#34857182')
    for (const side of [0, 1]) {
      c.save()
      if (side) {
        c.translate(w, 0)
        c.scale(-1, 1)
      }
      const beam = c.createLinearGradient(0, 0, 0, h * 0.81)
      beam.addColorStop(0, '#ffecac28')
      beam.addColorStop(1, '#ffe5a500')
      for (const s of [0.05, 0.11, 0.19]) {
        c.beginPath()
        c.moveTo(w * 0.15, 0)
        c.lineTo(w * (0.48 + s), h * 0.84)
        c.lineTo(w * (0.48 - s), h * 0.84)
        c.fillStyle = beam
        c.fill()
      }
      const reach = portrait ? 0.26 : 0.244
      for (let i = 8; i >= 1; i--) {
        const X = (reach * w * i) / 8,
          Y = h * (0.56 + 0.027 * i)
        c.beginPath()
        c.moveTo(-1, -2)
        c.lineTo(X, -2)
        c.bezierCurveTo(X * 0.85, Y * 0.37, X * 0.39, Y * 0.8, X * 0.282, Y)
        c.quadraticCurveTo(X * 0.4, h * 0.92, X * 0.52, h + 3)
        c.lineTo(-1, h + 3)
        c.fillStyle = linear(
          ['#042321', '#095448', '#013532', '#147163', '#002322'],
          X * 0.62,
          0,
          X,
          0,
        )
        c.fill()
      }
      const cord = linear(['#795436', '#dba864', '#ffedbd', '#a6753b'])
      for (const [index, L] of [1, 0.77, 0.54].entries()) {
        const span = w * reach * 1.19 * L
        const curl = new Path2D()
        curl.moveTo(-2, h * 0.23 * L)
        curl.bezierCurveTo(
          span * 0.48,
          h * 0.22 * L,
          span * 0.94,
          h * 0.126 * L,
          span,
          -4,
        )
        path(curl, cord, unit * 0.0019)
        if (index === 0)
          for (let i = 1; i < 8; i++) {
            const t = i / 8,
              a = 1 - t
            const X = span * (1.44 * a * a * t + 2.82 * a * t * t + t * t * t),
              Y = h * (0.23 * a ** 3 + 0.66 * a * a * t + 0.378 * a * t * t)
            glow(X, Y, unit * 0.03, '#ffbb5066')
            circle(X, Y, unit * 0.0047, '#ffedba')
            if (i % 2) twinkle(X, Y, unit * 0.013, '#fff2bd')
          }
      }
      c.restore()
    }
    for (let i = 0; i < 118; i++) {
      const x = rnd(),
        y = rnd(),
        r = rnd()
      if (
        (y > 0.2 && y < 0.69 && x > 0.05 && x < 0.95) ||
        (y > 0.74 && x > 0.2 && x < 0.8)
      )
        continue
      glow(x * w, y * h, unit * (0.008 + 0.036 * r), '#ffdd831a')
      if (r > 0.86) twinkle(x * w, y * h, unit * 0.009, '#ffdfa485')
      else circle(x * w, y * h, unit * 0.004 * r, '#fff1c567')
    }
  } else if (page === 5) {
    // Airmail. Die-cut clouds, a loop of dashed ink and a folded paper plane.
    fill(linear(['#83add9', '#b6d6ef', '#dceffc', '#c3dcea', '#96c1e6']))
    glow(w * 0.37, h * 0.45, unit * 0.65, '#fff8e6b3')
    for (let j = 0; j < 3; j++) {
      const r = unit * (0.032 + j * 0.015)
      c.save()
      const cloud = new Path2D()
      cloud.moveTo(-2, h)
      for (let x = -r; x < w + 2 * r;) {
        const edge = Math.abs((2 * x) / w - 1)
        const y =
          h *
          ((portrait ? 0.83 : 0.78) +
            j * 0.076 -
            (portrait ? 0.096 : 0.19) * edge ** 3)
        const size = (0.45 + rnd() * 0.9) * r
        cloud.arc(x, y, size, Math.PI, tau)
        x += size * 1.04
      }
      cloud.lineTo(w + 2 * r, h)
      cloud.closePath()
      c.shadowOffsetY = -1
      c.shadowBlur = unit * 0.019
      c.shadowColor = '#193f6b38'
      path(
        cloud,
        linear(
          ['#fff9ec', '#dceafa', '#9ebedc'],
          0,
          h * 0.58,
          0,
          h * (0.91 + j * 0.13),
        ),
      )
      c.restore()
    }
    const X = w * (portrait ? 0.895 : 0.546),
      Y = h * (portrait ? 0.435 : 0.218)
    c.save()
    c.lineWidth = unit * 0.002
    c.setLineDash([unit * 0.008, unit * 0.009])
    c.strokeStyle = '#9f233aaf'
    c.beginPath()
    if (portrait) {
      c.moveTo(-5, h * 0.244)
      c.bezierCurveTo(0.27 * w, 0.49 * h, 0.54 * w, 0.484 * h, X, Y)
    } else {
      c.moveTo(-10, h * 0.14)
      c.bezierCurveTo(
        0.175 * w,
        0.21 * h,
        0.36 * w,
        -0.01 * h,
        0.424 * w,
        0.171 * h,
      )
      c.bezierCurveTo(
        0.455 * w,
        0.31 * h,
        0.338 * w,
        0.181 * h,
        0.414 * w,
        0.184 * h,
      )
      c.bezierCurveTo(0.45 * w, 0.184 * h, 0.476 * w, 0.26 * h, X, Y)
    }
    c.stroke()
    c.restore()
    place(X, Y, unit * (portrait ? 0.057 : 0.055), -0.36, () => {
      c.shadowColor = '#29486366'
      c.shadowBlur = unit * 0.015
      c.shadowOffsetY = unit * 0.008
      path('M-1 -.42L1 -.27L-.72 .36Z', '#fff9e7')
      c.shadowColor = 'transparent'
      path('M-.76 -.03L1 -.27L-.72 .36Z', '#758eae')
      path('M-.6 .057L1 -.27L-.16 .59Z', '#fffbef')
      path('M-.72 .36L-.6 .057L1 -.27Z', '#b8cde5')
      path('M-.71 .34L-.58 .06L-.46 .21Z', '#385a80')
    })
    const thick = Math.max(2, unit * 0.0065)
    for (const y of [0, h - thick]) {
      for (let i = -1; i <= w / (thick * 7); i++) {
        const x = i * thick * 7
        c.save()
        c.translate(x, y)
        c.transform(1, 0, -0.7, 1, 0, 0)
        c.fillStyle = i % 2 ? '#b12e457f' : '#254b8585'
        c.fillRect(0, 0, thick * 4, thick)
        c.restore()
      }
    }
  }
  c.restore()
}
