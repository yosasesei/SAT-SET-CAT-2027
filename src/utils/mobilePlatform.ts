import { Capacitor } from '@capacitor/core';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';

export function isIosUserAgent(userAgent: string): boolean {
  return /iphone|ipad|ipod/i.test(userAgent);
}

export function isMobileUserAgent(userAgent: string): boolean {
  return /android|iphone|ipad|ipod|mobile/i.test(userAgent);
}

export function isCapacitorNative(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export function isStandalonePwa(): boolean {
  if (typeof window === 'undefined') return false;
  const displayStandalone = window.matchMedia?.('(display-mode: standalone)').matches ?? false;
  const iosStandalone = (window.navigator as unknown as { standalone?: boolean }).standalone === true;
  return displayStandalone || iosStandalone;
}

export function shouldPreferAuthRedirect(opts: {
  isNative: boolean;
  isStandalone: boolean;
  isMobileUa: boolean;
}): boolean {
  return opts.isNative || (opts.isStandalone && opts.isMobileUa);
}

export async function initNativeShell(): Promise<void> {
  if (!isCapacitorNative()) return;
  try {
    await StatusBar.setStyle({ style: Style.Dark });
    await StatusBar.setBackgroundColor({ color: '#0F1613' });
  } catch {
    // Ignore on platforms where StatusBar API is unavailable
  }
  try {
    await SplashScreen.hide();
  } catch {
    // Ignore if SplashScreen plugin is unavailable
  }
}
