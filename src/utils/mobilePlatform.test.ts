import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isIosUserAgent,
  isMobileUserAgent,
  shouldPreferAuthRedirect,
} from './mobilePlatform';

test('deteksi iOS dan mobile user agent akurat', () => {
  assert.equal(
    isIosUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)'),
    true
  );
  assert.equal(
    isIosUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 8)'),
    false
  );
  assert.equal(
    isMobileUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 8)'),
    true
  );
  assert.equal(
    isMobileUserAgent('Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36'),
    false
  );
});

test('strategi auth redirect aktif di Capacitor native atau PWA standalone mobile', () => {
  assert.equal(
    shouldPreferAuthRedirect({ isNative: true, isStandalone: false, isMobileUa: false }),
    true
  );
  assert.equal(
    shouldPreferAuthRedirect({ isNative: false, isStandalone: true, isMobileUa: true }),
    true
  );
  assert.equal(
    shouldPreferAuthRedirect({ isNative: false, isStandalone: false, isMobileUa: false }),
    false
  );
  assert.equal(
    shouldPreferAuthRedirect({ isNative: false, isStandalone: false, isMobileUa: true }),
    false
  );
});
