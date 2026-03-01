import Desktop from './desktop.js';
import StoryEngine from './story/story-engine.js';
import { setDesktop as endingsSetDesktop } from './story/endings.js';
import { setDesktop as emailSetDesktop } from './apps/email-client.js';
import GlitchController from './effects/glitch-effects.js';
import AudioController from './effects/audio.js';

async function boot() {
  const bootScreen = document.getElementById('boot-screen');
  const desktop = document.getElementById('desktop');
  const barFill = document.querySelector('.boot-bar-fill');

  // Animate boot bar
  await delay(200);
  barFill.style.width = '40%';
  await delay(600);
  barFill.style.width = '75%';
  await delay(400);
  barFill.style.width = '100%';
  await delay(300);

  // Fade out boot screen
  bootScreen.classList.add('fade-out');
  await delay(800);
  bootScreen.classList.add('hidden');
  desktop.classList.remove('hidden');

  // Init systems
  GlitchController.init();
  AudioController.init();

  // Inject Desktop into modules that need it (breaks circular deps)
  StoryEngine.setDesktop(Desktop);
  endingsSetDesktop(Desktop);
  emailSetDesktop(Desktop);

  await Desktop.init();
  await StoryEngine.start();
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

boot().catch(err => {
  console.error('[BOOT] Fatal error:', err);
  document.getElementById('boot-screen').innerHTML =
    `<div style="color:#844;font-size:0.8rem;padding:2rem;font-family:monospace">
      [BŁĄD KRYTYCZNY]<br>${err.message}
    </div>`;
});
