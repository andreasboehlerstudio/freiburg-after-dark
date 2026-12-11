import { loadNativeScript } from './native-loader.js';

await loadNativeScript(new URL('../vendor/capacitor.js', import.meta.url));
await loadNativeScript(new URL('../vendor/purchases.js', import.meta.url));

export const { NativePurchases, PURCHASE_TYPE } = globalThis.capacitorNativePurchases;
