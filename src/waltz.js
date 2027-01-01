// The lake has its own little story. It follows the waltz even after a seek.
const phrases = [
  ['The first snow', 'of December'],
  ['Two cold hands', 'one scarf'],
  ['One last turn', 'on the ice'],
  ['Take the long way', 'home with me'],
  ['The lake is still', 'the lights are on'],
  ['Let’s stay here', 'a little longer'],
  ['Just you, me', 'and the snow'],
  ['One more dance', 'before we go'],
  ['Every winter', 'with you'],
  ['Meet me here', 'next December'],
]
const startSong = $('#startSong')
const lyrics = $('#lyrics')
const refrain = document.createElement('div')
refrain.id = 'refrain'
$('#end').append(refrain)
let started = false,
  captionIndex = -1
function sync() {
  const i = Math.floor(audio.currentTime / 4.5) % phrases.length
  if (captionIndex === i) return
  captionIndex = i
  const [first, second] = phrases[i]
  const tail = document.createElement('em')
  tail.textContent = second
  refrain.className = 'long'
  refrain.replaceChildren(first, tail)
  if (scene === 6)
    play(
      refrain,
      [
        { opacity: 0, transform: 'translateY(.14em)' },
        { opacity: 1, transform: 'none' },
      ],
      650,
    )
}
audio.ontimeupdate = sync
audio.onseeked = sync
audio.onplay = () => {
  started = true
  startSong.hidden = true
  setMusic(true)
  sync()
}
function beginMusic() {
  if (!started)
    audio.play().catch(() => {
      setMusic(false)
    })
}
startSong.onclick = beginMusic
document.addEventListener(
  'click',
  (e) => {
    if (!e.target.closest('#sound, #startSong')) beginMusic()
  },
  true,
)
sync()
