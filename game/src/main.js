// The Last Lighthouse: boot, the game loop, and the screens in between.
// One job: wire input, sound and rendering to the world, and keep time.
import { VIEW, SHIP_DEADLINE_SECONDS } from './config.js';
import { createWorld, updateWren, advanceDialogue, say } from './world.js';
import { render, updateDialogue } from './render.js';
import { toGamePoint, clickAt, hotspotAtPoint, buttonAtPoint, pressButton, keyDown } from './input.js';
import { stageShot } from './shots.js';
import { ACTION_LINES, FAIL_LINES, WIN_LINES } from './dialogue.js';
import {
  startWind,
  playClick,
  playPickup,
  playTalk,
  playDoorCreak,
  playSplash,
  playTelescope,
  playMatchStrike,
  playLampLit,
  playGullCry,
  playWinFanfare,
  playFailHorn,
  toggleMute,
  isMuted,
} from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

let world = createWorld();
let lastTime = performance.now();
let lastInventoryCount = 0;
let dialogueOpen = false;
let lastScene = world.scene;
let nextGullCry = 20;

// Fit the 1280x720 view into the window, letterboxed, never stretched.
function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

// A screenshot scene from the URL: ?shot=cliff|cottage|jetty|lamproom|dawn.
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  stageShot(shot, world);
}
world.muted = isMuted();

function setStatus(text) {
  if (statusLine) statusLine.textContent = text;
}

canvas.addEventListener('mousemove', (event) => {
  const point = toGamePoint(canvas, event.clientX, event.clientY);
  world.mouse = point;
  if (world.screen === 'play' && !world.dialogue && !world.frozen) {
    world.hover = hotspotAtPoint(world, point.x, point.y);
  }
});

canvas.addEventListener('mousedown', (event) => {
  event.preventDefault();
  startWind();
  const point = toGamePoint(canvas, event.clientX, event.clientY);
  world.mouse = point;
  if (world.dialogue) {
    advanceDialogue(world);
    return;
  }
  if (world.screen === 'title') {
    world.screen = 'play';
    playClick();
    setStatus('The Last Lighthouse: talk to Old Tam by the lighthouse door.');
    return;
  }
  if (world.screen === 'win') {
    world = createWorld();
    world.screen = 'play';
    lastInventoryCount = 0;
    dialogueOpen = false;
    lastScene = world.scene;
    playClick();
    return;
  }
  if (world.screen === 'fail') {
    world.shipElapsed = 0;
    world.shipWarned = false;
    world.screen = 'play';
    playClick();
    return;
  }
  const button = buttonAtPoint(point.x, point.y);
  if (button) {
    pressButton(world, button, () => {
      world.muted = toggleMute();
    });
    playClick();
    return;
  }
  const result = clickAt(world, point.x, point.y, event.button);
  if (result === 'hotspot' || result === 'walk' || result === 'inventory') playClick();
});

canvas.addEventListener('contextmenu', (event) => {
  event.preventDefault();
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'Tab') event.preventDefault();
  if (world.screen === 'title' && (event.key === 'Enter' || event.key === ' ')) {
    world.screen = 'play';
    startWind();
    return;
  }
  keyDown(world, event.key, () => {
    world.muted = toggleMute();
  });
});

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (!world.frozen) {
    world.time += dt;
    if (world.screen === 'play') {
      world.shipElapsed += dt;
      if (world.flags.lampLit) world.beamAngle += dt * 0.25;
      updateWren(world, dt);
      updateDialogue(world, dt);
      // The little sounds that answer what just happened.
      if (world.inventory.length > lastInventoryCount) playPickup();
      lastInventoryCount = world.inventory.length;
      if (world.dialogue && !dialogueOpen) {
        playTalk();
        if (world.dialogue.lines[0] && world.dialogue.lines[0].text === ACTION_LINES.telescopeLook.text) playTelescope();
      }
      dialogueOpen = Boolean(world.dialogue);
      if (world.scene !== lastScene) {
        if (world.scene === 'jetty') playSplash();
        else playDoorCreak();
      }
      lastScene = world.scene;
      if (world.flags.lampLit && !world.lampSoundPlayed) {
        world.lampSoundPlayed = true;
        playMatchStrike();
        playLampLit();
      }
      if (world.time > nextGullCry) {
        nextGullCry = world.time + 18 + Math.random() * 20;
        playGullCry();
      }
      // The ship is close: Tam says so, once.
      if (!world.shipWarned && world.shipElapsed > SHIP_DEADLINE_SECONDS * 0.75 && !world.flags.lampRaised) {
        world.shipWarned = true;
        if (!world.dialogue) say(world, [{ speaker: 'Old Tam', text: ACTION_LINES.shipClose.text }]);
      }
      // The ship reaches the rocks.
      if (world.shipElapsed >= SHIP_DEADLINE_SECONDS && !world.flags.lampRaised) {
        world.screen = 'fail';
        say(world, FAIL_LINES);
        playFailHorn();
      }
      // The lamp is raised: the win, once the last line is read.
      if (world.flags.lampRaised && !world.dialogue) {
        world.screen = 'win';
        world.winElapsed = world.shipElapsed;
        say(world, WIN_LINES);
        playWinFanfare();
      }
    }
    if (world.screen === 'win' || world.screen === 'fail') {
      updateDialogue(world, dt);
    }
  }
  render(ctx, world);
  requestAnimationFrame(frame);
}

// The dialogue on the win screen is read over the dawn; keep its typewriter
// running even though the world is otherwise at rest.
setStatus('The Last Lighthouse: a point-and-click adventure. Click to begin.');
requestAnimationFrame(frame);

// For play-testing from the console: window.__lighthouse.world.
window.__lighthouse = { get world() { return world; } };
