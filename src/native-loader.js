const loaded = new Map();

export function loadNativeScript(url) {
  const key = url.href;
  if (!loaded.has(key)) {
    loaded.set(key, new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = key;
      script.onload = resolve;
      script.onerror = () => reject(new Error(`Cannot load ${key}`));
      document.head.append(script);
    }));
  }
  return loaded.get(key);
}
