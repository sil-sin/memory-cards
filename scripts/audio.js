// Audio Manager for Memory Cards Game

const SOUNDS = {
  flip: './public/assets/sounds/flip.mp3',
  match: './public/assets/sounds/match.mp3',
  mismatch: './public/assets/sounds/mismatch.mp3',
  win: './public/assets/sounds/win.mp3',
  click: './public/assets/sounds/click.mp3'
};

// Cache for loaded audio elements
const audioCache = {};

// Master volume (0 to 1)
let masterVolume = 0.5;

/**
 * Preload all sounds into cache
 */
export function preloadSounds() {
  Object.entries(SOUNDS).forEach(([name, path]) => {
    const audio = new Audio(path);
    audio.preload = 'auto';
    audio.volume = masterVolume;
    audioCache[name] = audio;
  });
}

/**
 * Play a sound by name
 * @param {string} name - Sound name (flip, match, mismatch, win, click)
 */
export function playSound(name) {
  const audio = audioCache[name];
  if (audio) {
    // Clone the audio to allow overlapping sounds
    const sound = audio.cloneNode();
    sound.volume = masterVolume;
    sound.play().catch(() => {
      // Ignore autoplay errors (user hasn't interacted yet)
    });
  }
}

/**
 * Set master volume
 * @param {number} volume - Volume level (0 to 1)
 */
export function setVolume(volume) {
  masterVolume = Math.max(0, Math.min(1, volume));
  Object.values(audioCache).forEach(audio => {
    audio.volume = masterVolume;
  });
}

/**
 * Get current volume
 * @returns {number} Current volume (0 to 1)
 */
export function getVolume() {
  return masterVolume;
}

// Preload sounds when module loads
preloadSounds();
