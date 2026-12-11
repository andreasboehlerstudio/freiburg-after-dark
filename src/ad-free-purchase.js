export const REMOVE_ADS_PRODUCT_ID = 'remove_ads';

const android = () => globalThis.Capacitor?.getPlatform?.() === 'android';
const nativeBilling = () => import('./purchases-native.js');
const timeout = (promise, milliseconds = 6000) => {
  let timer;
  return Promise.race([
    promise,
    new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('Google Play antwortet nicht.')), milliseconds); }),
  ]).finally(() => clearTimeout(timer));
};

export function validRemoveAdsPurchase(purchase) {
  return purchase?.productIdentifier === REMOVE_ADS_PRODUCT_ID &&
    (purchase.purchaseState === '1' || purchase.purchaseState === 'PURCHASED') &&
    typeof purchase.purchaseToken === 'string' && purchase.purchaseToken.length > 0;
}

export function createAdFreePurchase({ isAndroid = android, loadBilling = nativeBilling, warn = console.warn } = {}) {
  const listeners = new Set();
  const state = {
    entitlement: isAndroid() ? 'checking' : 'unsupported',
    supported: false,
    available: false,
    price: '',
    busy: false,
    message: 'Google Play wird geprüft.',
  };
  let billingPromise;
  let refreshPromise;
  let startPromise;

  const emit = () => { for (const listener of listeners) listener({ ...state }); };
  const update = patch => { Object.assign(state, patch); emit(); };
  const billing = () => billingPromise ||= loadBilling();

  async function refresh() {
    if (!isAndroid()) return 'unsupported';
    if (refreshPromise) return refreshPromise;
    refreshPromise = (async () => {
      try {
        const { NativePurchases, PURCHASE_TYPE } = await billing();
        const support = await timeout(NativePurchases.isBillingSupported());
        if (!support?.isBillingSupported) {
          update({ supported: false, entitlement: state.entitlement === 'owned' ? 'owned' : 'unknown', message: 'Google Play ist auf diesem Gerät nicht verfügbar.' });
          return state.entitlement;
        }
        const { purchases } = await timeout(NativePurchases.getPurchases({ productType: PURCHASE_TYPE.INAPP }));
        const owned = Array.isArray(purchases) && purchases.some(validRemoveAdsPurchase);
        update({ supported: true, entitlement: owned ? 'owned' : 'not-owned', message: owned ? 'Werbung ist dauerhaft ausgeschaltet.' : '' });
        return state.entitlement;
      } catch (error) {
        warn('Google Play purchases could not be checked.', error);
        update({ entitlement: state.entitlement === 'owned' ? 'owned' : 'unknown', message: 'Käufe können gerade nicht geprüft werden.' });
        return state.entitlement;
      } finally {
        refreshPromise = null;
      }
    })();
    return refreshPromise;
  }

  async function loadProduct() {
    if (!state.supported || state.entitlement === 'owned') return false;
    try {
      const { NativePurchases, PURCHASE_TYPE } = await billing();
      const { product } = await timeout(NativePurchases.getProduct({ productIdentifier: REMOVE_ADS_PRODUCT_ID, productType: PURCHASE_TYPE.INAPP }));
      if (product?.productIdentifier !== REMOVE_ADS_PRODUCT_ID || !product.priceString) throw new Error('Produkt nicht aktiv');
      update({ available: true, price: product.priceString, message: '' });
      return true;
    } catch (error) {
      warn('Remove-ads product is not available.', error);
      update({ available: false, price: '', message: 'Der Kauf ist im Google Play Store noch nicht verfügbar.' });
      return false;
    }
  }

  async function start() {
    if (!isAndroid()) return 'unsupported';
    if (!startPromise) startPromise = (async () => {
      await refresh();
      await loadProduct();
      return state.entitlement;
    })();
    return startPromise;
  }

  async function restore() {
    if (!isAndroid()) return 'unsupported';
    update({ busy: true, message: 'Käufe werden wiederhergestellt …' });
    try {
      const entitlement = await refresh();
      if (entitlement === 'not-owned') {
        if (!state.available) await loadProduct();
        update({ message: 'Für dieses Google-Play-Konto wurde kein Kauf gefunden.' });
      }
      return entitlement;
    } finally { update({ busy: false }); }
  }

  async function buy() {
    if (!isAndroid() || state.busy) return false;
    update({ busy: true, message: 'Google Play wird geöffnet …' });
    try {
      const entitlement = await refresh();
      if (entitlement === 'owned') return true;
      if (entitlement !== 'not-owned' || (!state.available && !await loadProduct())) return false;
      const { NativePurchases, PURCHASE_TYPE } = await billing();
      const purchase = await NativePurchases.purchaseProduct({
        productIdentifier: REMOVE_ADS_PRODUCT_ID,
        productType: PURCHASE_TYPE.INAPP,
        isConsumable: false,
        autoAcknowledgePurchases: true,
      });
      if (!validRemoveAdsPurchase(purchase)) throw new Error('Kauf wurde nicht abgeschlossen.');
      update({ entitlement: 'owned', available: false, message: 'Werbung ist dauerhaft ausgeschaltet.' });
      return true;
    } catch (error) {
      warn('Remove-ads purchase was not completed.', error);
      update({ message: 'Kauf nicht abgeschlossen. Es wurde nichts freigeschaltet.' });
      return false;
    } finally { update({ busy: false }); }
  }

  return Object.freeze({
    start,
    refresh,
    restore,
    buy,
    snapshot: () => ({ ...state }),
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
  });
}

export const adFreePurchase = createAdFreePurchase();
