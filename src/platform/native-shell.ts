import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';

const THEME = '#0a1628';

export function isAndroidNative(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
}

/** Layout + system chrome so the WebView matches real device insets on Android. */
export async function configureAndroidShell(): Promise<void> {
  if (!isAndroidNative()) return;

  document.documentElement.classList.add('android-native');

  try {
    await StatusBar.setOverlaysWebView({ overlay: true });
    await StatusBar.setStyle({ style: Style.Dark });
    await StatusBar.setBackgroundColor({ color: THEME });
  } catch {
    /* ignore */
  }

  bindVisualViewportInsets();
}

function bindVisualViewportInsets(): void {
  const root = document.documentElement;

  const apply = (): void => {
    const vv = window.visualViewport;
    if (!vv) return;

    root.style.setProperty('--vv-height', `${vv.height}px`);
    root.style.setProperty('--vv-width', `${vv.width}px`);
    root.style.setProperty('--vv-offset-top', `${vv.offsetTop}px`);
    root.style.setProperty('--vv-offset-left', `${vv.offsetLeft}px`);
  };

  window.visualViewport?.addEventListener('resize', apply);
  window.visualViewport?.addEventListener('scroll', apply);
  window.addEventListener('orientationchange', () => window.setTimeout(apply, 100));
  apply();
}