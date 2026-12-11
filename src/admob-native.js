// Load the plugin's browser distributions only inside the native WebView.
import { loadNativeScript } from './native-loader.js';

await loadNativeScript(new URL('../vendor/capacitor.js', import.meta.url));
await loadNativeScript(new URL('../vendor/admob.js', import.meta.url));

export const { AdMob, AdmobConsentStatus, InterstitialAdPluginEvents } = globalThis.capacitorStripe;
