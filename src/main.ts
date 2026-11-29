import { App } from '@capacitor/app';
import './styles/main.css';
import { GameEngine } from './game/engine';
import { Renderer } from './game/renderer';
import { loadStats, saveStats, ACHIEVEMENTS } from './game/storage';
import { runSplashSequence } from './splash';
import { configureAndroidShell } from './platform/native-shell';
import { MobileUI } from './ui/mobile-ui';
import { TouchControls } from './touch-controls';

async function initCapacitor(engine: GameEngine, mobileUI: MobileUI): Promise<void> {
  await configureAndroidShell();

  try {
    App.addListener('backButton', () => {
      if (mobileUI.handleBack()) return;
      if (engine.state.phase === 'playing') engine.pause();
      else if (engine.state.phase === 'paused') engine.showMenu();
      else if (engine.state.phase !== 'menu') engine.showMenu();
    });
  } catch {
    /* web dev */
  }
}

const app = document.getElementById('app')!;
app.innerHTML = `
  <div id="game-shell">
    <canvas id="game-canvas" aria-label="American Pong game board"></canvas>
    <div id="achievement-toast"></div>
  </div>
`;

const shell = document.getElementById('game-shell')!;
const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
const toast = document.getElementById('achievement-toast')!;

function bindCanvasViewportSync(canvas: HTMLCanvasElement): void {
  const ro = new ResizeObserver(() => {
    /* Renderer picks up layout on the next frame. */
  });
  ro.observe(canvas);
  ro.observe(canvas.parentElement ?? document.body);
}

async function bootstrap(): Promise<void> {
  const stats = await loadStats();
  const engine = new GameEngine(stats);
  const renderer = new Renderer(canvas, engine);
  const mobileUI = new MobileUI(shell, engine);
  const touchControls = new TouchControls(shell, canvas, engine);

  mobileUI.mount();
  touchControls.mount();

  (window as unknown as { __gameEngine?: GameEngine }).__gameEngine = engine;

  engine.onStatsChange = (s) => void saveStats(s);
  engine.onAchievement = (id) => {
    const info = ACHIEVEMENTS[id];
    if (!info) return;
    toast.textContent = `🏆 ${info.label}: ${info.description}`;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
    void saveStats(engine.stats);
  };

  function loop(ts: number): void {
    engine.tick(ts);
    renderer.render(engine.stats);
    mobileUI.sync();
    touchControls.sync();
    requestAnimationFrame(loop);
  }

  bindCanvasViewportSync(canvas);
  await initCapacitor(engine, mobileUI);
  await runSplashSequence();
  requestAnimationFrame(loop);
}

void bootstrap();
