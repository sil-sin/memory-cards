// Audio Manager for Memory Cards Game

const SOUNDS = {
  flip: './public/assets/sounds/flip.mp3',
  match: './public/assets/sounds/match.mp3',
  mismatch: './public/assets/sounds/mismatch.mp3',
  win: './public/assets/sounds/win.mp3',
  click: './public/assets/sounds/click.mp3',
  game: './public/assets/sounds/game.mp3',
}

// Audio pool for instant playback (3 instances per sound for overlapping)
const audioPool = {}
const POOL_SIZE = 3

// Background music instance
let bgMusic = null
const BG_MUSIC_VOLUME = 0.15

// Master volume (0 to 1)
let masterVolume = 0.5

/**
 * Preload all sounds with multiple instances for instant playback
 */
export function preloadSounds() {
  Object.entries(SOUNDS).forEach(([name, path]) => {
    audioPool[name] = []
    for (let i = 0; i < POOL_SIZE; i++) {
      const audio = new Audio(path)
      audio.preload = 'auto'
      audio.volume = masterVolume
      // Force load
      audio.load()
      audioPool[name].push({ audio, playing: false })
    }
  })
}

/**
 * Play a sound by name - uses pool for zero latency
 * @param {string} name - Sound name (flip, match, mismatch, win, click)
 */
export function playSound(name) {
  const pool = audioPool[name]
  if (!pool) return

  // Find an available audio instance
  let instance = pool.find((p) => !p.playing)

  // If all are playing, reuse the first one
  if (!instance) {
    instance = pool[0]
    instance.audio.currentTime = 0
  }

  instance.playing = true
  instance.audio.currentTime = 0
  instance.audio.volume = masterVolume
  instance.audio.play().catch(() => {})

  instance.audio.onended = () => {
    instance.playing = false
  }
}

/**
 * Set master volume
 * @param {number} volume - Volume level (0 to 1)
 */
export function setVolume(volume) {
  masterVolume = Math.max(0, Math.min(1, volume))
  Object.values(audioPool).forEach((pool) => {
    pool.forEach((instance) => {
      instance.audio.volume = masterVolume
    })
  })
}

/**
 * Get current volume
 * @returns {number} Current volume (0 to 1)
 */
export function getVolume() {
  return masterVolume
}

/**
 * Start background game music (loops)
 */
export function startBgMusic() {
  if (!bgMusic) {
    bgMusic = new Audio(SOUNDS.game)
    bgMusic.loop = true
    bgMusic.volume = BG_MUSIC_VOLUME * masterVolume
  }
  bgMusic.currentTime = 0
  bgMusic.play().catch(() => {})
}

/**
 * Stop background game music
 */
export function stopBgMusic() {
  if (bgMusic) {
    bgMusic.pause()
    bgMusic.currentTime = 0
  }
}

// Preload sounds when module loads
preloadSounds()
