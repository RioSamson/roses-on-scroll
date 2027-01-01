const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))
const soft = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t))
const mix = (a, b, t) => a + (b - a) * t
const rand = (lo, hi) => lo + (hi - lo) * Math.random()
const garden = Array.from({ length: 88 }, (_, j) => [
  (0.347 * j + 0.07) % 1,
  (j * 0.613 + 0.15) % 1,
  (j * 0.181 + 0.37) % 1,
])
const stage = $('#stage'),
  book = $('.paperBook'),
  front = $('.leather'),
  closeLetter = $('.closeCard')
const flower = $('#rosette'),
  bloom = $('#bloom'),
  roseFallback = $('#rosette img')
const sky = $('#snow'),
  c = sky.getContext('2d')
let w,
  h,
  mobile,
  span,
  stageHeight,
  stepSize,
  visible = 0,
  goal = 0,
  program = null,
  request = 0,
  painted = -1,
  model,
  artSize,
  anchor
const max = 8
let unlocked = false
function gate(allow) {
  unlocked = allow
  document.documentElement.classList.toggle('waiting', !allow)
  document.body.style.height = allow ? stepSize * max + h + 'px' : '100dvh'
}
function yesPlease() {
  if (modal.open) return
  gate(true)
  seek(1)
}
function replay() {
  program = null
  goal = visible = 0
  gate(false)
  window.scrollTo(0, 0)
  flow(0)
  painted = 0
}
const palette = [
  ['#b90925', '#810519', '#fff4d9'],
  ['#510d26', '#110712', '#fff0d6'],
  ['#ffbfca', '#f499ae', '#871128'],
  ['#ffddba', '#fda993', '#781127'],
  ['#15574e', '#012826', '#fff4d5'],
  ['#d4e6fe', '#92b6e0', '#192b55'],
  ['#441833', '#0c0a1c', '#fff1d0'],
  ['#441828', '#0b0918', '#ffe6bd'],
  ['#351421', '#080716', '#ffe6bd'],
].map((tones) =>
  tones.map((col) =>
    col
      .slice(1)
      .match(/../g)
      .map((n) => parseInt(n, 16)),
  ),
)
function blend(i, t, k) {
  const a = palette[i][k],
    b = palette[i + 1][k]
  const wash =
    k === 2 || ![1, 3, 4, 5].includes(i) ? 0 : 0.78 * Math.sin(Math.PI * t) ** 2
  const velvet = k === 0 ? [97, 30, 61] : [31, 10, 34]
  return (
    'rgb(' +
    a
      .map((a, j) => Math.round(mix(mix(a, b[j], t), velvet[j], wash)))
      .join(',') +
    ')'
  )
}
function drawDust(p) {
  c.clearRect(0, 0, w, h)
  c.fillStyle = 'white'
  const speed = reduced.matches ? 0 : p
  for (let j = 0; j < 86; j++) {
    const [fx, fy, s] = garden[j]
    const x = w * fx + Math.sin(speed * 1.36 + s * 9) * 28,
      y = h * ((fy - speed * (0.18 + 0.26 * s) + 8) % 1)
    c.beginPath()
    c.arc(x, y, 0.55 + 1.6 * s, 0, 6.29)
    c.globalAlpha = 0.23 + fx * 0.5
    c.fill()
  }
  c.globalAlpha = 1
}
let detail = 0
function sizeStory() {
  const samePhone =
    mobile &&
    innerWidth === w &&
    innerHeight >= innerWidth &&
    Math.abs(h - innerHeight) < Math.max(210, h * 0.27)
  const pos = unlocked ? goal : 0
  w = innerWidth
  h = innerHeight
  mobile = w <= h
  stageHeight = stage.offsetHeight
  if (!samePhone) stepSize = Math.round(stageHeight * (mobile ? 1.02 : 1.13))
  gate(unlocked)
  if (!samePhone) {
    const ratio = Math.min(devicePixelRatio, 1.25, Math.sqrt(850000 / (w * h)))
    sky.width = w * ratio
    sky.height = h * ratio
  }
  c.setTransform(sky.width / w, 0, 0, sky.height / h, 0, 0)
  artSize = Math.ceil(
    1.24 *
      Math.min(
        mobile ? Math.min(w * 0.94, h * 0.383) : Math.min(w * 0.52, h * 0.79),
        1100,
      ),
  )
  flower.style.width = artSize + 'px'
  flower.style.height = artSize + 'px'
  if (!samePhone || visible < 0.03) {
    const box = $('.bow').getBoundingClientRect()
    if (!scenes[0].hidden && visible < 0.03)
      anchor = (box.top + box.height * 0.42) / h
    else {
      const cover = scenes[0],
        off = cover.hidden,
        original = cover.style.transform
      cover.hidden = false
      cover.style.transform = 'none'
      const fixedBox = $('.bow').getBoundingClientRect()
      anchor = (fixedBox.top + fixedBox.height * 0.42) / h
      cover.style.transform = original
      cover.hidden = off
    }
    if (!anchor) anchor = mobile ? 0.45 : 0.215
  }
  stepSize = Math.max(1, stepSize)
  if (!samePhone) window.scrollTo(0, Math.round(pos * stepSize))
  if (!samePhone) resetNo()
  painted = -1
  if (!samePhone || !detail)
    detail = Math.round(
      clamp(artSize * Math.min(1.6, devicePixelRatio), 490, 1060),
    )
  plotRose()
  wake()
}
function setupRose() {
  try {
    // Safari blocks WebGL texture reads from sibling file URLs.
    // Keep the same spin controls with a flat image in that mode.
    model = location.protocol === 'file:' ? null : sculpt(bloom)
  } catch {
    model = null
  }
  flower.classList.toggle('noGL', !model)
}
bloom.addEventListener('webglcontextlost', (e) => {
  e.preventDefault()
  model = null
  flower.classList.add('noGL')
})
bloom.addEventListener('webglcontextrestored', () => {
  setupRose()
  painted = -1
  wake()
})
// Smoothly join millimetre-scale changes in the bloom to larger changes in its
// position. Monotone cubic slopes keep each channel inside the keyed range.
let trajectory = []
function plotRose() {
  const small = mobile
  const route = small
    ? [
        [0, 0.5, anchor, 0.089, 0.83, -0.26, 0.04, 0],
        [0.23, 0.56, 0.463, 0.25, 0.43, -0.42, 0.14, 0.24],
        [0.52, 0.67, 0.393, 0.64, 0.31, -0.62, 0.18, 0.64],
        [1, 0.5, 0.309, 1.005, 0.82, -0.32, -0.085, 1.13],
        [1.45, 0.485, 0.465, 1.004, 0.973, -0.13, -0.24, 1.62],
        [1.77, 0.4, 0.474, 0.43, 0.79, -0.29, 0.07, 1.94],
        [2, 0.5, 0.455, 0.203, 0.83, -0.25, 0.12, 2.1],
        [2.47, 0.676, 0.43, 0.48, 0.7, -0.49, 0.21, 2.59],
        [3, 0.23, 0.431, 0.205, 0.86, -0.23, -0.08, 3.33],
        [3.51, 0.48, 0.42, 0.635, 0.926, -0.14, -0.25, 3.92],
        [4, 0.84, 0.45, 0.193, 0.773, -0.26, 0.06, 4.31],
        [4.47, 0.624, 0.46, 0.49, 0.665, -0.51, 0.17, 4.6],
        [5, 0.208, 0.438, 0.205, 0.856, -0.21, -0.1, 5.48],
        [5.48, 0.39, 0.421, 0.565, 0.903, -0.1, -0.31, 6.02],
        [6, 0.76, 0.409, 0.178, 0.83, -0.34, 0.046, 6.51],
        [6.51, 0.541, 0.405, 0.767, 0.953, -0.16, 0.02, 7.2],
        [7, 0.5, 0.441, 0.047, 0.47, -0.54, 0.18, 7.72],
      ]
    : [
        [0, 0.5, anchor, 0.069, 0.83, -0.26, 0.04, 0],
        [0.23, 0.563, 0.333, 0.24, 0.416, -0.44, 0.14, 0.22],
        [0.53, 0.67, 0.454, 0.646, 0.31, -0.62, 0.18, 0.65],
        [1, 0.732, 0.443, 0.971, 0.82, -0.32, -0.085, 1.13],
        [1.46, 0.547, 0.437, 1.025, 0.963, -0.095, -0.223, 1.64],
        [1.78, 0.483, 0.4, 0.453, 0.792, -0.25, 0.066, 1.99],
        [2, 0.5, 0.45, 0.207, 0.84, -0.25, 0.12, 2.16],
        [2.49, 0.56, 0.522, 0.474, 0.7, -0.49, 0.21, 2.64],
        [3, 0.479, 0.47, 0.209, 0.86, -0.21, -0.08, 3.37],
        [3.51, 0.413, 0.372, 0.64, 0.927, -0.14, -0.25, 3.95],
        [4, 0.498, 0.446, 0.2, 0.773, -0.26, 0.06, 4.31],
        [4.49, 0.56, 0.535, 0.455, 0.665, -0.51, 0.17, 4.6],
        [5, 0.478, 0.488, 0.212, 0.856, -0.21, -0.1, 5.48],
        [5.48, 0.413, 0.386, 0.536, 0.9, -0.1, -0.31, 6.02],
        [6, 0.506, 0.467, 0.2, 0.83, -0.34, 0.046, 6.51],
        [6.5, 0.524, 0.429, 0.693, 0.953, -0.16, 0.02, 7.2],
        [7, 0.5, 0.451, 0.047, 0.47, -0.54, 0.18, 7.72],
      ]
  trajectory = route.map((row, i) => ({
    row,
    velocity: row.map((value, k) => {
      if (i === 0 || i === route.length - 1) return 0
      const a = route[i - 1],
        b = route[i + 1]
      const slopeA = (value - a[k]) / (row[0] - a[0]),
        slopeB = (b[k] - value) / (b[0] - row[0])
      return slopeA * slopeB > 0 ? (2 * slopeA * slopeB) / (slopeA + slopeB) : 0
    }),
  }))
}
function traceAt(p) {
  let k = 0
  while (k < trajectory.length - 2 && trajectory[k + 1].row[0] < p) k++
  const a = trajectory[k],
    b = trajectory[k + 1],
    span = b.row[0] - a.row[0],
    t = clamp((p - a.row[0]) / span)
  return a.row.map(
    (v, i) =>
      mix(v, b.row[i], soft(t)) +
      span * t * (1 - t) * ((1 - t) * a.velocity[i] - t * b.velocity[i]),
  )
}
// A turn into the light, a pause at full bloom, then a bank in the
// direction of each photograph. Scroll distance drives every large turn.
let swayFrame = 0,
  swayTime = 0,
  swayLast = 0,
  twirlStart = -3000
const touchRose = document.createElement('button')
touchRose.type = 'button'
touchRose.setAttribute('aria-label', 'Spin the rose')
touchRose.className = 'touchRose'
$('#love').append(touchRose)
touchRose.addEventListener('keydown', (e) => {
  if (e.key === ' ') e.stopPropagation()
})
touchRose.onclick = () => {
  if (
    reduced.matches ||
    Math.abs(visible - 1) > 0.12 ||
    performance.now() - twirlStart < 2430
  )
    return
  twirlStart = performance.now()
  resumeBloom()
}
function turning() {
  return clamp((performance.now() - twirlStart) / 2420)
}
function driftBloom(now) {
  swayFrame = 0
  if (
    document.hidden ||
    reduced.matches ||
    (Math.abs(visible - 1) >= 0.18 && turning() >= 1) ||
    modal.open
  ) {
    swayLast = 0
    return
  }
  if (swayLast && now - swayLast < (turning() < 1 ? 12 : 31)) {
    swayFrame = requestAnimationFrame(driftBloom)
    return
  }
  if (swayLast) swayTime += Math.min(0.05, (now - swayLast) / 1000)
  swayLast = now
  if (!request && !program) rosePose(visible)
  else swayFrame = requestAnimationFrame(driftBloom)
}
function resumeBloom() {
  if (
    !swayFrame &&
    !document.hidden &&
    !reduced.matches &&
    (Math.abs(visible - 1) < 0.18 || turning() < 1)
  )
    swayFrame = requestAnimationFrame(driftBloom)
}
document.addEventListener('visibilitychange', resumeBloom)
modal.addEventListener('close', resumeBloom)
function coastLift(x) {
  return Math.sin(Math.PI * x) ** 2
}
function rosePose(p) {
  const opacity =
    (1 - soft((p - 6.56) / 0.235)) * soft((Math.abs(p - 6) - 0.16) / 0.23)
  flower.style.opacity = opacity
  if (!opacity) {
    twirlStart = -3000
    return
  }
  const [, left, top, r, open, tip, tilt, yaw] = traceAt(p)
  const quiet = reduced.matches
  const phase = quiet ? 1 : turning()
  const extra = phase >= 1 ? 0 : Math.PI * 2 * soft(phase)
  const lift = coastLift(phase) * soft(1 - Math.abs(p - 1) / 0.34)
  const s = quiet ? 0 : Math.sin(Math.PI * p)
  const air = s * s
  const coast = quiet ? 0 : 1 - soft(Math.abs(p - 1) / 0.18)
  const a = swayTime * 0.615
  const drift = coast * Math.sin(a)
  const spin = quiet
    ? yaw
    : yaw + Math.PI * 2 * (Math.min(p, 1) - 1) + 2.82 * Math.max(0, p - 1)
  const roll =
    extra + spin + 0.47 * drift + 0.14 * air * Math.sin(2 * Math.PI * p)
  const pitch =
    tip -
    air * (0.24 + 0.16 * Math.cos(Math.PI * p * 1.3)) +
    0.14 * drift -
    0.32 * lift
  const bank =
    tilt +
    0.29 * lift * Math.sin(extra) +
    0.31 * s +
    0.18 * coast * Math.sin(0.74 * a)
  const scale = r * (1 + lift * 0.026 + air * 0.085 + 0.013 * drift)
  const x = w * left + Math.min(w, h) * 0.033 * air * Math.sin(2 * Math.PI * p)
  const y =
    h * top +
    Math.min(w, h) * (0.01 * drift - 0.022 * air * Math.sin(2 * Math.PI * p))
  flower.style.transform =
    'translate3d(' + (x - artSize * 0.5) + 'px,' + (y - artSize * 0.5) + 'px,0)'
  const ring = soft((p - 0.4) / 0.57) * (1 - soft((p - 1.04) / 0.38))
  flower.style.setProperty('--ring', ring)
  flower.style.setProperty('--spin', (roll - extra) * 0.69 + extra + 'rad')
  flower.style.setProperty('--bloomSize', scale)
  const release = air * (p < 1 ? 0.82 : 1) + lift * 0.94
  if (model)
    model(
      open + 0.024 * drift + 0.085 * lift,
      pitch,
      bank,
      roll,
      detail,
      scale,
      p * 1.92,
      release,
      extra,
    )
  else
    roseFallback.style.transform =
      'rotate(' +
      (roll - 1.13) +
      'rad) scale(' +
      scale * 0.655 * (0.64 + 0.45 * open) +
      ')'
  resumeBloom()
}
let lastFold = -1,
  wasMobile
const lid = $('.lid'),
  greeting = $('.greeting'),
  insidePage = $('.inside')
function foldAt(p) {
  const t = soft((p - 7.03) / 0.94)
  if (t === lastFold && wasMobile === mobile) return
  lastFold = t
  wasMobile = mobile
  lid.style.setProperty('--fold', -t * (mobile ? 165 : 179.8) + 'deg')
  insidePage.style.setProperty('--shade', 1 - t)
  front.style.setProperty('--shineX', -55 + 132 * t + '%')
  book.style.translate = -50 + (mobile ? 0 : 50 * t) + '% -50%'
  book.classList.toggle('reversed', t > 0.5)
  lid.style.opacity = mobile ? 1 - soft((t - 0.58) / 0.4) : 1
  greeting.style.opacity = soft((t - 0.27) / 0.52)
  front.inert = t > 0.52
  insidePage.inert = t <= 0.52
  front.setAttribute('aria-expanded', t > 0.52)
}
const counter = $('.progress'),
  bars = all('.progress i'),
  next = $('.next')
let chosen = -1
function indexPage(p) {
  const current = p >= 7.92 ? 8 : clamp(Math.round(p), 0, 7)
  scene = Math.min(7, current)
  if (chosen !== current) {
    if (current === 0 && chosen > 0) resetNo()
    nav.classList.toggle('guide', current === 1)
    chosen = current
    document.body.classList.toggle('landing', !scene)
    document.body.classList.toggle('letterPage', scene === 7)
    counter.setAttribute('aria-valuenow', current + 1)
    next.querySelector('span').textContent = [
      'Scroll',
      'Scroll to explore',
      'Scroll',
      'Scroll',
      'Scroll',
      'Scroll',
      'Card',
      'Open',
      'Replay',
    ][current]
    next.setAttribute(
      'aria-label',
      current === 8
        ? 'Replay'
        : current === 7
          ? 'Open card'
          : current === 1
            ? 'Scroll to explore'
            : 'Scroll down',
    )
    next.classList.toggle('replay', current === 8)
    nav.hidden = !current
  }
  for (const [j, bar] of bars.entries())
    bar.style.opacity = 0.25 + 0.75 * clamp(p + 1 - j)
}
const underlay = document.createElement('div')
underlay.className = 'wash'
stage.prepend(underlay)
const tones = palette.map(
  ([a, b]) =>
    'radial-gradient(ellipse at 49% 42%,rgb(' + a + '),rgb(' + b + '))',
)
let previousTone = -1

const contents = scenes.map((el) => [
  el.querySelector('.thought'),
  el.querySelector('.duo,.reel,.finale,.paperBook,.pair'),
  el.querySelector('.postmarks'),
])
function flow(p) {
  indexPage(p)
  touchRose.hidden = reduced.matches || Math.abs(p - 1) > 0.12
  const i = Math.min(max - 1, Math.floor(p)),
    a = soft(p - i)
  const bg = blend(i, a, 0)
  const bright = [2, 3, 5].includes(i),
    toBright = [2, 3, 5].includes(i + 1)
  const useDark = bright === toBright ? bright : bright ? a < 0.276 : a > 0.724
  const ink =
    bright === toBright
      ? blend(i, Math.round(a * 12) / 12, 2)
      : useDark
        ? a > 0.12 && a < 0.88
          ? '#330514'
          : blend(i, bright ? 0 : 1, 2)
        : '#fff4dc'
  stage.style.setProperty('--landing', 1 - soft((p - 0.1) / 0.66))
  // Interpolate only the small backing wash under the crossfade.
  if (i !== previousTone) {
    previousTone = i
    stage.style.background = tones[i]
    underlay.style.background = tones[i + 1]
  }
  underlay.style.opacity = a
  document.body.style.setProperty('--ink', ink)
  nav.style.setProperty('--btn', bg)
  stage.style.setProperty('--song', useDark ? '#900529' : '#ffccd0')
  for (let j = 0; j < scenes.length; j++) {
    const el = scenes[j],
      dist = j - Math.min(p, 7),
      d = Math.abs(dist)
    if (d >= 0.76) {
      if (!el.hidden) el.hidden = true
      continue
    }
    if (el.hidden) el.hidden = false
    if (el.inert === (scene === j)) el.inert = scene !== j
    const shift = Math.sign(dist) * soft((d - 0.085) / 0.83)
    const op = 1 - soft((d - 0.245) / 0.48)
    el.style.opacity = op
    el.style.transform =
      'translate3d(0,' + shift * h * (reduced.matches ? 0.18 : 0.88) + 'px,0)'
    const [caption, media, mark] = contents[j]
    if (caption) {
      const departing = mobile && dist < 0
      caption.style.opacity = departing
        ? 1 - soft((d - 0.09) / 0.19)
        : 1 - soft((d - 0.2) / 0.28)
      const follow =
        mobile && !reduced.matches ? -shift * h * (departing ? 0.82 : 0.72) : 0
      caption.style.transform =
        'translateY(' + follow + 'px) translateY(' + shift * 12 + '%)'
    }
    if (media && j > 0 && j !== 7) {
      media.style.opacity =
        mobile && dist > 0 ? 1 - soft((d - 0.16) / 0.235) : 1
      const offset =
        mobile && !reduced.matches && dist > 0 && j !== 6
          ? -shift * h * 0.69
          : 0
      media.style.transform =
        'translateY(' +
        offset +
        'px) translateY(' +
        -shift * 9 +
        '%) rotate(' +
        (reduced.matches ? 0 : shift * (j % 2 ? 8 : -8)) +
        'deg)'
    }
    if (mark) mark.style.opacity = media.style.opacity
    if (mark)
      mark.style.transform =
        'translateY(' +
        (mobile && !reduced.matches && dist > 0 ? -shift * h * 0.69 : 0) +
        'px) rotate(' +
        shift * 40 +
        'deg)'
  }
  if (p > 6.24) foldAt(p)
  rosePose(reduced.matches ? chosen : p)
  backdrop(p)
  drawDust(p)
  const depth = 1 - soft((Math.abs(p - 6) - 0.16) / 0.56)
  sky.style.opacity = (1 - depth) * 0.36
  const lyricFade = soft((Math.abs(p - 6) - 0.37) / 0.18)
  stage.style.setProperty('--lyricFade', lyricFade)
  stage.classList.toggle('solo', lyricFade < 1)
  if ($('#refrain'))
    $('#refrain').style.opacity = 1 - soft((Math.abs(p - 6) - 0.22) / 0.2)
  winterScene(depth)
}
function render(now) {
  request = 0
  if (program) {
    const f = clamp((now - program.start) / program.ms)
    goal = mix(program.from, program.to, soft(f))
    window.scrollTo(0, Math.round(stepSize * goal))
    visible = goal
    if (f >= 1) program = null
  } else {
    visible = goal
  }
  if (painted !== visible) {
    flow(visible)
    painted = visible
  }
  if (unlocked && !program && visible === 0 && goal === 0) gate(false)
  if (program || visible !== goal) wake()
}
function wake() {
  if (!request) request = requestAnimationFrame(render)
}
function cancel() {
  if (program) {
    if (program.to === 1 && visible < 0.005) return
    program = null
    goal = clamp(window.scrollY / stepSize, 0, max)
    wake()
  }
}
function seek(to) {
  if (!unlocked || modal.open) return
  const end = clamp(to, 0, max)
  if (end === 0 && reduced.matches) return replay()
  if (reduced.matches || (end === 0 && visible > 2)) {
    program = null
    visible = goal = end
    window.scrollTo(0, end * stepSize)
    flow(end)
    painted = end
    return
  }
  program = {
    from: visible,
    to: end,
    start: performance.now(),
    ms:
      Math.abs(end - visible) > 2
        ? 2400
        : end === 8 || (end === 7 && visible > 7)
          ? 2350
          : end === 1
            ? 3120
            : end === 2
              ? 2680
              : 1990,
  }
  wake()
}
function advance(d) {
  const n = visible
  if (d > 0 && n > 6.92) return seek(8)
  seek(d > 0 ? Math.floor(n + 0.08) + 1 : Math.ceil(n - 0.08) - 1)
}
yes.onclick = yesPlease
next.onclick = () => (chosen === 8 ? replay() : advance(1))
$('.back').onclick = () => advance(-1)
front.onclick = () => seek(8)
closeLetter.onclick = $('.painting').onclick = () => seek(7)
window.addEventListener(
  'scroll',
  () => {
    if (!unlocked) {
      if (scrollY) window.scrollTo(0, 0)
      return
    }
    if (program) return
    const pos = clamp(scrollY / stepSize, 0, max)
    if (Math.abs(pos - goal) * stepSize <= 0.501) return
    // WebKit delivers native scroll events before painting. Commit this sample
    // without waiting for a second animation frame or trailing easing loop.
    goal = visible = pos
    if (painted !== pos) {
      flow(pos)
      painted = pos
    }
    if (pos === 0) gate(false)
  },
  { passive: true },
)
for (const e of ['wheel', 'touchstart', 'pointerdown'])
  window.addEventListener(e, cancel, { passive: true })
window.addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey || modal.open) return
  if (!unlocked) {
    if (
      [
        'ArrowLeft',
        'ArrowRight',
        'ArrowDown',
        'ArrowUp',
        'PageDown',
        'PageUp',
        'Home',
        'End',
      ].includes(e.key) ||
      (e.key === ' ' && !e.target.closest('button'))
    )
      e.preventDefault()
    return
  }
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault()
    advance(e.key === 'ArrowLeft' ? -1 : 1)
  } else if (e.key === 'Escape' && scene === 7) seek(7)
  else cancel()
})
modal.addEventListener('close', () =>
  document.documentElement.classList.remove('viewing'),
)
modal.addEventListener('beforetoggle', (e) => {
  if (e.newState === 'open') document.documentElement.classList.add('viewing')
})
let sizeFrame = 0
window.addEventListener('resize', () => {
  if (!sizeFrame)
    sizeFrame = requestAnimationFrame(() => {
      sizeFrame = 0
      sizeStory()
    })
})
reduced.addEventListener('change', () => {
  painted = -1
  wake()
})
history.scrollRestoration = 'manual'
setupRose()
sizeStory()
backdrop(0)
for (const image of document.querySelectorAll('#gift img'))
  image.decode().catch(() => {})
document.fonts.ready.then(sizeStory)
