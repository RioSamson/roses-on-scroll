function embellish() {
  const corner =
    '<svg aria-hidden="true" viewBox="0 0 120 120" class="filigree"><g fill="none" stroke="currentColor" stroke-width="1.05"><path d="M2 119V41Q2 2 41 2H119M6 92Q12 69 32 51C53 34 73 46 64 58C59 64 48 55 55 51M92 6Q69 12 51 32C34 53 46 73 58 64C64 59 55 48 51 55M18 18Q5 34 24 57Q34 35 18 18ZM18 18Q34 5 57 24Q35 34 18 18ZM8 73Q24 73 28 60Q12 57 8 73ZM73 8Q73 24 60 28Q57 12 73 8Z"/></g><circle cx="11" cy="11" r="3"/><circle cx="35" cy="35" r="3.5"/><use href="#glint" transform="translate(37 -2) scale(.32)"/><use href="#glint" transform="translate(1 34) scale(.32)"/><use href="#heart" transform="translate(32 19) rotate(-45) scale(.48)"/></svg>'
  all('.edges').forEach((el) => (el.innerHTML = corner.repeat(4)))
  const sky =
    '<g fill="#ffe2af">' +
    garden
      .map(([x, y, r], i) =>
        i % 10
          ? '<circle cx="' +
            x * 400 +
            '" cy="' +
            y * 480 +
            '" r="' +
            (r * 1.4 + 0.35) +
            '" opacity="' +
            (0.3 + r * 0.65) +
            '"/>'
          : '<use href="#glint" transform="translate(' +
            x * 390 +
            ' ' +
            y * 390 +
            ') scale(.28)"/>',
      )
      .join('') +
    '</g>'
  const pine = (x, y, scale, color) => {
    let d = 'M-2 2V-14H-23'
    for (let j = 0; j < 7; j++) d += 'l9 -14h-6'
    d += 'L0 -128L2 -112'
    for (let j = 0; j < 7; j++) d += 'h-6l9 14'
    return (
      '<path fill="' +
      color +
      '" transform="translate(' +
      x +
      ' ' +
      y +
      ') scale(' +
      scale +
      ')" d="' +
      d +
      'H2V2Z"/>'
    )
  }
  const forest = Array.from({ length: 34 }, (_, j) =>
    pine(
      j * 13,
      454 + 21 * Math.sin(j / 4),
      0.28 + garden[j][0] * 0.59,
      '#2a2a3e',
    ),
  ).join('')
  const landscape =
    '<svg class="winterNight" aria-hidden="true" viewBox="0 0 400 560" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="dusk" x2="0" y2="1"><stop stop-color="#0e1025"/><stop offset=".42" stop-color="#393352"/><stop offset=".73" stop-color="#c37d7a"/><stop offset="1" stop-color="#ffbd88"/></linearGradient><radialGradient id="halo"><stop stop-color="#ffeeb0" stop-opacity=".45"/><stop offset="1" stop-color="#ffe9af" stop-opacity="0"/></radialGradient></defs><rect width="400" height="560" fill="url(#dusk)"/>' +
    sky +
    '<circle cx="250" cy="155" r="125" fill="url(#halo)"/><path fill="#fff0be" d="M265 106C190 102 187 195 248 200Q288 199 298 164C251 193 217 133 265 106Z"/><g stroke="#ffe3ad" fill="none"><path d="M86 219L69 186L76 176L88 183L102 171L112 178L109 193Z" stroke-width=".75"/></g><g fill="#fff0ba">' +
    [
      [86, 219],
      [69, 186],
      [76, 176],
      [88, 183],
      [102, 171],
      [112, 178],
      [109, 193],
    ]
      .map(([x, y]) => '<circle r="2" cx="' + x + '" cy="' + y + '"/>')
      .join('') +
    '</g>' +
    '<path fill="#8a586a" d="M0 335L54 300L96 354L171 320L195 341L274 280L301 294L342 265L400 350V560H0"/><path fill="#583f57" d="M0 329L71 362L132 336L202 381L315 321L400 389V560H0"/><path fill="#39324b" d="M0 380Q80 345 240 406L400 357V560H0"/>' +
    forest +
    '<path fill="#e1b7af" d="M0 409Q124 390 218 418T400 417V560H0"/><path fill="#7e6377" d="M0 465Q147 433 400 395V560H0"/><g transform="translate(252 382)"><path fill="#341c32" d="M0 37V8L20-12L69-9L84 16V44ZM53-6V-24H62V-5"/><path fill="#ffddc8" d="M-6 13L19-17L70-13L89 15L39 11L19-9Z"/><path fill="#ffcc75" d="M9 13h7v11H9zM19 13h7v11H19zM48 18h9v9H48zM60 18h9v9H60z"/><circle cx="42" cy="18" r="72" fill="url(#halo)"/><path d="M58-28C48-46 81-44 67-56S62-72 61-73" fill="none" stroke="#ffdbc2" stroke-opacity=".5" stroke-width="3"/></g>' +
    '<path fill="#e6c4bd" d="M0 423Q115 478 230 436T400 436V560H0"/>' +
    pine(12, 470, 1.5, '#18192d') +
    pine(56, 481, 1.13, '#202238') +
    pine(374, 468, 1.78, '#151628') +
    pine(330, 472, 0.92, '#272239') +
    '<path fill="#322b40" d="M0 444Q73 484 168 466T400 457V560H0"/><path fill="#111327" d="M0 486Q133 442 223 474T400 450V560H0"/><g fill="#141226"><circle cx="166" cy="426" r="7"/><circle cx="193" cy="421" r="7"/><path d="M156 457L160 434Q166 428 172 435L178 457H174V476H170L168 458H164L163 476H159V457ZM184 454L185 431Q192 423 200 431L202 452H199V474H195L192 452L190 474H186V454Z"/><path d="M170 435L180 447L188 432" stroke="#141226" fill="none" stroke-width="4"/></g><path d="M159 432L171 433M184 429L199 428L209 434L220 433" fill="none" stroke="#db4753" stroke-width="3.5"/></svg>'
  $('.painting').insertAdjacentHTML('afterbegin', landscape)
  $('.inside').insertAdjacentHTML(
    'beforeend',
    '<div class="miniature">' +
      landscape.replaceAll('halo', 'miniHalo').replaceAll('dusk', 'miniDusk') +
      '</div>',
  )
  $('.valley').innerHTML =
    '<svg viewBox="0 0 320 122" aria-hidden="true"><path d="M0 87Q80 100 150 85T320 87M0 96Q90 108 192 104T320 94" stroke="currentColor" stroke-width="1.3" fill="none"/>' +
    [25, 48, 76, 108, 213, 246, 269, 298]
      .map((x, i) =>
        pine(
          x,
          90 + Math.sin(i) * 5,
          0.22 + Math.abs(x - 161) / 390,
          'currentColor',
        ),
      )
      .join('') +
    '<use href="#heart" transform="translate(148 48)"/><use href="#glint" transform="translate(183 33) scale(.28)"/><use href="#glint" transform="translate(126 30) scale(.2)"/></svg>'
  const lights = garden
    .slice(0, 34)
    .map(
      ([rx, ry, rr], i) =>
        '<i style="left:' +
        rx * 100 +
        '%;top:' +
        ry * 100 +
        '%;width:' +
        (rr * 6 + 1) +
        'vmin;animation-delay:-' +
        rr * 8 +
        's"></i>',
    )
  $('.glow').innerHTML = lights.join('')
}
embellish()

const captions = $('#lyrics')
modal.addEventListener('close', () => stage.append(captions))
for (const btn of all('[data-image] button'))
  btn.addEventListener('click', () => {
    if (modal.open) modal.append(captions)
  })

const notePage = $('#gift .inside'),
  fullNote = document.createElement('article')
fullNote.className = 'expanded'
const pageText = document.createElement('div')
pageText.className = 'pageText'
pageText.tabIndex = 0
fullNote.append(pageText)
pageText.append(
  notePage.querySelector('.greeting').cloneNode(true),
  notePage.querySelector('.message').cloneNode(true),
)
fullNote.querySelector('.greeting').removeAttribute('style')
const photoLabel = modal.getAttribute('aria-label')
function readLetter() {
  if (modal.open || notePage.inert) return
  modal.classList.add('reading')
  modal.setAttribute('aria-label', 'Christmas letter')
  modal.querySelector('button').setAttribute('aria-label', 'Return to card')
  fullNote
    .querySelector('.pageText')
    .append(notePage.querySelector('.miniature'))
  modal.append(fullNote, captions)
  modal.showModal()
  pageText.scrollTop = 0
  pageText.focus({ preventScroll: true })
}
$('.readLetter').onclick = notePage.querySelector('.message').onclick =
  readLetter
modal.onclick = (e) => {
  if (!fullNote.contains(e.target)) modal.close()
}
modal.addEventListener('close', () => {
  if (!modal.classList.contains('reading')) return
  modal.classList.remove('reading')
  modal.setAttribute('aria-label', photoLabel)
  modal.querySelector('button').setAttribute('aria-label', 'Close photo')
  notePage.append(fullNote.querySelector('.miniature'))
  fullNote.remove()
})
const originalText = notePage.querySelector('.message')
function fitNote() {
  if (!originalText.clientWidth) return
  originalText.style.fontSize = ''
  const available = originalText.clientHeight
  let size = 4.85
  while (
    originalText.lastElementChild.offsetTop +
      originalText.lastElementChild.offsetHeight >
      available - 1 &&
    size > 3.4
  ) {
    size -= 0.06
    originalText.style.fontSize = size + 'em'
  }
}
const pageObserver = new ResizeObserver(fitNote)
pageObserver.observe(notePage)
document.fonts.ready.then(fitNote)
