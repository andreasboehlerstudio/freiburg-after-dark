// The native import is bundled only for Capacitor. Browser and GitHub Pages
// sessions never request ads or download the advertising SDK.
import { ADMOB_CONFIG } from './ad-config.js';
import { adFreePurchase } from './ad-free-purchase.js';

const native = () => Boolean(globalThis.Capacitor?.isNativePlatform?.());
let plugin;
let events;
let ready = false;
let prepared = false;
let preparing;
let lastShownAt = 0;
const MIN_INTERVAL_MS = 8 * 60 * 1000;

async function prepare() {
  if (!native()) return false;
  if (ready) return true;
  if (preparing) return preparing;
  preparing = (async () => {
    try {
      if (await adFreePurchase.refresh() !== 'not-owned') return false;
      const { AdMob, AdmobConsentStatus, InterstitialAdPluginEvents } = await import('./admob-native.js');
      plugin = AdMob;
      events = InterstitialAdPluginEvents;
      await AdMob.initialize();
      let consent = await AdMob.requestConsentInfo();
      if (consent.isConsentFormAvailable && consent.status === AdmobConsentStatus.REQUIRED) {
        consent = await AdMob.showConsentForm();
      }
      if (!consent.canRequestAds) return false;
      ready = true;
      await preload();
      return true;
    } catch (error) {
      console.warn('AdMob unavailable; game continues without ads.', error);
      return false;
    }
  })();
  const result = await preparing;
  if (!result) preparing = null;
  return result;
}

async function preload() {
  if (!ready || prepared || !plugin || adFreePurchase.snapshot().entitlement !== 'not-owned') return false;
  try {
    await plugin.prepareInterstitial({
      adId: ADMOB_CONFIG.interstitialId,
      isTesting: ADMOB_CONFIG.mode === 'test',
      immersiveMode: true,
    });
    prepared = true;
    return true;
  } catch (error) {
    console.warn('Interstitial unavailable.', error);
    return false;
  }
}

export const mobileAds = Object.freeze({
  start: () => { void prepare(); },
  async onLevelContinue(completedLevelIndex) {
    // Only after levels 2, 4 and 6; never over active gameplay or the finale.
    if (!native() || completedLevelIndex < 1 || completedLevelIndex % 2 !== 1) return false;
    if (await adFreePurchase.refresh() !== 'not-owned') return false;
    if (!ready) await prepare();
    if (!ready || !prepared || Date.now() - lastShownAt < MIN_INTERVAL_MS) return false;
    prepared = false;
    let dismiss;
    const finished = new Promise(resolve => { dismiss = resolve; });
    let timeout;
    let dismissedListener;
    let failedListener;
    try {
      dismissedListener = await plugin.addListener(events.Dismissed, () => dismiss(true));
      failedListener = await plugin.addListener(events.FailedToShow, () => dismiss(false));
      timeout = setTimeout(() => dismiss(false), 90_000);
      await plugin.showInterstitial({ adId: ADMOB_CONFIG.interstitialId });
      lastShownAt = Date.now();
      return await finished;
    } catch (error) {
      console.warn('Interstitial could not be shown.', error);
      return false;
    } finally {
      clearTimeout(timeout);
      await Promise.allSettled([dismissedListener?.remove(), failedListener?.remove()]);
      void preload();
    }
  },
  async privacyOptions() {
    if (!native() || !plugin) return false;
    try { await plugin.showPrivacyOptionsForm(); return true; }
    catch (error) { console.warn('Privacy options unavailable.', error); return false; }
  },
});
