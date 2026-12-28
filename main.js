const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Story: the man / the myth / the legend ---------- */
const story = document.querySelector('.story');
const tabs = [...story.querySelectorAll('.tab')];
const panels = [...story.querySelectorAll('.panel')];

function showChapter(index) {
  tabs.forEach((tab, i) => {
    const active = i === index;
    tab.classList.toggle('is-active', active);
    tab.classList.toggle('is-done', i < index);
    tab.setAttribute('aria-selected', active);
    tab.tabIndex = active ? 0 : -1;
  });
  panels.forEach((panel, i) => panel.classList.toggle('is-active', i === index));
}

tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => showChapter(i));

  // Arrow keys move between tabs
  tab.addEventListener('keydown', (event) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    const next = (i + step + tabs.length) % tabs.length;
    showChapter(next);
    tabs[next].focus();
  });

  // The bar fills for 10 seconds (CSS animation), then the next chapter opens
  tab.addEventListener('animationend', () => showChapter((i + 1) % tabs.length));
});

// The timer only runs while the section is on screen
new IntersectionObserver(([entry]) => {
  story.classList.toggle('is-running', entry.isIntersecting && !reducedMotion);
}, { threshold: 0.4 }).observe(story);

/* ---------- Albums ---------- */
const albumData = [
  {
    title: 'MMM..FOOD (2004)',
    song: 'Rapp snitches kishes',
    cover: 'images/cover-mmfood.webp',
    audio: 'audio/mmfood.mp3',
    text: 'On the surface, it is an album obsessed with food: snacks, indulgence. But underneath, it is about consumption itself. Fame, desire, greed, and identity all get chewed up and spit back out through DOOM’s rhyme schemes.',
  },
  {
    title: 'BORN LIKE THIS (2009)',
    song: 'SUPERVILLAIN (INTRO)',
    cover: 'images/cover-born-like-this.webp',
    audio: 'audio/born-like-this.mp3',
    text: 'Lyrically, DOOM is more bitter, more self-aware, and more critical. He attacks fake personas, industry politics, violence, and moral emptiness.',
  },
  {
    title: 'Madvillainy (2004)',
    song: 'Meat Grinder',
    cover: 'images/cover-madvillainy.webp',
    audio: 'audio/madvillainy.mp3',
    text: 'Created with producer Madlib, the album feels less like a collection of songs and more like a broken, brilliant radio transmission from another universe. The beats are short, dusty, jazzy, sometimes unfinished on purpose.',
  },
];

const albums = document.querySelector('.albums');
const sleeve = albums.querySelector('.record__sleeve');
const sleeveImages = [...sleeve.querySelectorAll('img')];
const toggle = albums.querySelector('.player__toggle');
let currentAlbum = 0;

const player = new Audio();
player.addEventListener('ended', () => setPlaying(false));

function setPlaying(playing) {
  albums.classList.toggle('is-playing', playing);
  toggle.setAttribute('aria-pressed', playing);
  toggle.setAttribute('aria-label', playing ? 'Pause' : 'Play');
}

sleeve.addEventListener('click', () => {
  currentAlbum = (currentAlbum + 1) % albumData.length;
  const album = albumData[currentAlbum];
  sleeveImages.forEach((img, i) => img.classList.toggle('is-active', i === currentAlbum));
  albums.querySelector('.albums__title').textContent = album.title;
  albums.querySelector('.albums__text').textContent = album.text;
  albums.querySelector('.player__song').textContent = album.song;
  albums.querySelector('.player__cover').src = album.cover;
  stopMusic();
});

function stopMusic() {
  player.pause();
  player.removeAttribute('src');  // the next play loads the new album's song
  setPlaying(false);
}

toggle.addEventListener('click', () => {
  if (albums.classList.contains('is-playing')) {
    player.pause();
    setPlaying(false);
    return;
  }
  if (!player.getAttribute('src')) player.src = albumData[currentAlbum].audio;
  setPlaying(true);
  player.play().catch((error) => {
    if (error.name !== 'AbortError') console.warn('Song file is missing:', albumData[currentAlbum].audio);
  });
});

/* ---------- Events: hover on desktop, scroll or tap on touch screens ---------- */
const events = document.querySelector('.events');
const ticket = events.querySelector('.events__ticket');

function setAwake(awake) {
  events.classList.toggle('is-awake', awake);
  ticket.setAttribute('aria-pressed', awake);
}

if (window.matchMedia('(hover: hover)').matches) {
  ticket.addEventListener('mouseenter', () => setAwake(true));
  events.addEventListener('mouseleave', () => setAwake(false));
} else {
  new IntersectionObserver(([entry]) => setAwake(entry.isIntersecting), { threshold: 0.7 }).observe(events);
}
// Keyboard users get the same effect
ticket.addEventListener('focus', () => { if (ticket.matches(':focus-visible')) setAwake(true); });
ticket.addEventListener('blur', () => setAwake(false));

/* ---------- Newsletter (demo only: nothing is sent) ---------- */
const form = document.querySelector('.newsletter__form');
form.addEventListener('submit', (event) => {
  event.preventDefault();
  form.reset();
  document.querySelector('.newsletter__status').textContent = 'Thanks! (Demo form, nothing was sent.)';
});
