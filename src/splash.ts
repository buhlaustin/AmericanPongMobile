import { Capacitor } from '@capacitor/core';
import { SplashScreen } from '@capacitor/splash-screen';

const SPLASH_MIN_MS_WEB = 1600;
const SPLASH_MIN_MS_NATIVE = 600;

export async function runSplashSequence(): Promise<void> {
  const splash = document.getElementById('splash-screen');
  const isNative = Capacitor.isNativePlatform();
  const minMs = isNative ? SPLASH_MIN_MS_NATIVE : SPLASH_MIN_MS_WEB;
  const started = performance.now();

  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  });

  const wait = Math.max(0, minMs - (performance.now() - started));

  await new Promise<void>((resolve) => {
    window.setTimeout(async () => {
      try {
        await SplashScreen.hide();
      } catch {
        /* web dev */
      }

      if (splash) {
        splash.classList.add('hide');
        window.setTimeout(() => {
          splash.remove();
          resolve();
        }, isNative ? 280 : 550);
      } else {
        resolve();
      }
    }, wait);
  });
}