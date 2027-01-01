const photos = [
  'assets/photos/lights.jpg',
  'assets/photos/snowfall.jpg',
  'assets/photos/concert.jpg',
  'assets/photos/summit.jpg',
  'assets/photos/road.jpg',
  'assets/photos/scarf.jpg',
  'assets/photos/dance.jpg',
  'assets/photos/rink.jpg',
  'assets/photos/embrace.jpg',
  'assets/photos/laughter.jpg',
]
;('use strict')
const $ = (s) => document.querySelector(s),
  all = (s) => Array.from(document.querySelectorAll(s))
const scenes = all('.scene'),
  reduced = matchMedia('(prefers-reduced-motion:reduce)'),
  portrait = matchMedia('(max-aspect-ratio:1/1)')
const audio = $('audio'),
  sound = $('#sound'),
  no = $('#no'),
  yes = $('#yes'),
  nav = $('nav'),
  modal = $('dialog')
const ease = 'cubic-bezier(.16,.77,.18,1)',
  pop = 'cubic-bezier(.23,1.42,.35,1)'
let scene = 0,
  busy = false,
  wind = 0
$('h1').setAttribute('aria-label', $('h1').textContent)
$('h2').setAttribute('aria-label', $('h2').textContent)
const svg = (name, box = '0 0 24 24') =>
  '<svg aria-hidden="true" viewBox="' +
  box +
  '"><use href="#' +
  name +
  '"/></svg>'
const descriptions = [
  'Beneath the Christmas lights',
  'Spinning in the snow',
  'Hands raised at a concert',
  'A sunset in the mountains',
  'Holding hands on a road trip',
  'A quiet moment under fairy lights',
  'Dancing in the stage lights',
  'Skating rink at Christmas',
  'An embrace in the snow',
  'Laughing in the snow',
]
for (const frame of all('[data-image]')) {
  const i = +frame.dataset.image - 1,
    btn = document.createElement('button'),
    img = new Image()
  img.src = photos[i]
  img.alt = descriptions[i]
  btn.setAttribute('aria-label', 'Enlarge photo · ' + img.alt)
  btn.append(img)
  frame.append(btn)
  btn.onclick = () => {
    if (busy) return
    $('dialog img').src = img.src
    $('dialog img').alt = img.alt
    modal.showModal()
    play(
      $('dialog img'),
      [
        { opacity: 0, transform: 'scale(.82) rotate(-3deg)' },
        { opacity: 1, transform: 'none' },
      ],
      470,
    )
  }
  if (frame.matches('.snap,.print'))
    frame.insertAdjacentHTML(
      'beforeend',
      '<svg aria-hidden="true" viewBox="0 0 45 36" class="doodle"><path d="M22 32C13 26 0 12 6 5C11-1 21 7 21 15C25 4 40-1 39 9C39 16 28 27 19 33M24 27Q35 18 36 10"/></svg>',
    )
}
modal.onclick = () => modal.close()
function setMusic(on) {
  sound.setAttribute('aria-pressed', on)
  sound.setAttribute('aria-label', on ? 'Pause music' : 'Play music')
}
sound.onclick = async () => {
  if (audio.paused) {
    try {
      await audio.play()
    } catch {
      setMusic(false)
    }
  } else audio.pause()
}
audio.onplay = () => setMusic(true)
audio.onpause = () => setMusic(false)
function play(
  el,
  keys,
  duration,
  delay = 0,
  easing = ease,
  fill = 'backwards',
) {
  if (!reduced.matches)
    return el.animate(keys, { duration, delay, easing, fill })
}

function decorate() {
  const portraitMode = portrait.matches
  const sky = portraitMode
    ? [
        [8, 15, 4],
        [91, 14, 6, 1],
        [7, 42, 5, 2],
        [90, 45, 6],
        [14, 51, 3],
        [79, 51, 2],
        [92, 73, 3, 1],
        [6, 75, 3],
        [23, 86, 5, 1],
        [78, 88, 4],
        [50, 16, 3, 2],
      ]
    : [
        [6, 21, 2.5, 1],
        [20, 18, 1.7],
        [26.3, 26, 2.55, 2],
        [30.5, 18, 1.05],
        [33, 27, 1.7],
        [64.5, 23, 2.8, 1],
        [72.6, 30, 1.45],
        [81, 18, 2.3, 2],
        [94, 23, 1.85],
        [3, 53, 1.08],
        [29.6, 66, 1.9],
        [15, 73, 2.7, 2],
        [31, 79, 1.4],
        [34, 74, 1.85, 1],
        [61, 78, 1.5],
        [69, 66, 3],
        [78, 75, 2.3, 1],
        [95, 67, 1.4, 2],
      ]
  for (const [index, el] of all('.decor').entries()) {
    el.innerHTML = sky
      .map(([x, y, w, type = 0], i) => {
        let art =
          type === 2
            ? svg('snowstar', '0 0 50 50')
            : type === 1
              ? svg('heart')
              : svg('glint', '0 0 50 70')
        let hue =
          type === 1
            ? 'var(--accent,#ffa3b1)'
            : type === 2
              ? 'currentColor'
              : 'var(--shine,#ffdf9c)'
        return art.replace(
          '<svg',
          '<svg style="--x:' +
            x +
            '%;--y:' +
            y +
            '%;--w:' +
            w +
            'vw;--r:' +
            (i % 2 ? -1 : 1) * (type === 1 ? 22 : type === 2 ? 18 : 6) +
            'deg;--d:-' +
            i * 1.31 +
            's;color:' +
            hue +
            '"',
        )
      })
      .join('')
  }
}
decorate()
portrait.addEventListener('change', decorate)

let prev = 0,
  flight
function resetNo() {
  flight?.cancel()
  no.style.transform = 'none'
}
function dodge(e) {
  if (scene || busy) return
  e.preventDefault()
  const now = performance.now()
  if (now - prev < 135) return
  prev = now
  const base = $('.slot').getBoundingClientRect(),
    y = yes.getBoundingClientRect(),
    r = no.getBoundingClientRect(),
    head = $('h1').getBoundingClientRect()
  const x0 = r.left - base.left,
    y0 = r.top - base.top
  const pictures = all('.snap').map((el) => el.getBoundingClientRect())
  let best = -Infinity,
    landing
  for (let i = 0; i < 90; i++) {
    const l = rand(14, w - r.width - 14),
      t = rand(
        $('header').getBoundingClientRect().bottom + 20,
        h - r.height - Math.max(86, h * 0.16),
      )
    const dist = Math.hypot(l - r.left, t - r.top)
    if (
      dist < r.width * 1.08 ||
      (l < y.right + 14 &&
        l + r.width > y.left - 14 &&
        t < y.bottom + 14 &&
        t + r.height > y.top - 14)
    )
      continue
    const cost =
      (pictures.some(
        (a) =>
          l < a.right &&
          l + r.width > a.left &&
          t < a.bottom &&
          t + r.height > a.top,
      )
        ? 520
        : 0) +
      (l < head.right &&
      l + r.width > head.left &&
      t < head.bottom &&
      t + r.height > head.top
        ? 400
        : 0)
    const score =
      Math.random() * 250 - Math.abs(dist - Math.min(360, w * 0.5)) * 0.5 - cost
    if (score > best) {
      best = score
      landing = [l - base.left, t - base.top]
    }
  }
  if (!landing) return
  const [x1, y1] = landing
  const move = (x, y) => 'translate3d(' + x + 'px,' + y + 'px,0)'
  flight?.cancel()
  no.style.transform = move(x1, y1)
  no.classList.add('escaped')
  flight = play(
    no,
    [
      { transform: move(x0, y0) },
      {
        transform:
          move((x0 + x1) / 2, (y0 + y1) / 2 - 25) +
          ' rotate(' +
          (x0 > x1 ? 10 : -10) +
          'deg)',
      },
      { transform: move(x1, y1) },
    ],
    340,
    0,
    'cubic-bezier(.16,.82,.32,1)',
  )
  wind = x1 > x0 ? 75 : -75
}
no.onpointerenter = (e) => {
  if (e.pointerType === 'mouse') dodge(e)
}
no.onpointerdown = dodge
no.onclick = dodge

$('.postmarks').innerHTML =
  '<svg viewBox="0 0 242 118" fill="none" stroke="#9b173a" stroke-width="2.8"><g fill="none"><circle cx="59" cy="59" r="54"/><circle cx="59" cy="59" r="45"/><circle cx="59" cy="59" r="36" stroke-dasharray="2 6"/><path d="M105 32Q125 17 155 32T236 32M111 46Q126 31 158 46T236 46M113 60Q126 45 158 60T236 60M111 74Q126 59 158 74T236 74M105 88Q126 73 158 88T236 88"/></g><use href="#heart" transform="translate(35 35) scale(2)" fill="#9b173a" stroke="none"/></svg>'
