// The Android side, played by a browser: documents in localStorage, pictures in IndexedDB, both on this computer only.
{
  const KEY = 'grapheion', pictures = {}, files = {};
  const read = (key) => { try { return localStorage.getItem(key) || ''; } catch { return ''; } };
  const write = (key, value) => { try { localStorage.setItem(key, value); return true; } catch { return false; } }; // full, or not allowed
  const answer = (call, ok, more = '') => setTimeout(() => phone.done(call, ok, more));
  const bytes = (data) => Uint8Array.from(atob(data), (letter) => letter.charCodeAt(0));
  const save = (name) => Object.assign(document.createElement('a'), { href: files[name], download: name }).click();

  // Pictures. The app asks for them as files named pic/…; here they come from the store.
  const store = new Promise((done) => {
    const asked = indexedDB.open('grapheion', 1);
    asked.onupgradeneeded = () => asked.result.createObjectStore('pictures');
    asked.onsuccess = () => done(asked.result);
    asked.onerror = () => done(null); // a private window: they last until it is closed
  });
  const shelf = async (mode) => (await store)?.transaction('pictures', mode).objectStore('pictures');
  const put = (picture) => {
    const name = picture.tagName === 'IMG' ? 'src' : 'href', id = (picture.getAttribute(name) || '').match(/^pic\/(.+)/)?.[1] ?? picture.dataset.waits;
    if (!id) return;
    if (pictures[id]) { picture.setAttribute(name, pictures[id]); delete picture.dataset.waits; } else { picture.removeAttribute(name); picture.dataset.waits = id; }
  };
  const putAll = () => document.querySelectorAll('img[src^="pic/"], image[href^="pic/"], [data-waits]').forEach(put);
  new MutationObserver(putAll).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['src', 'href'] });
  shelf('readonly').then((kept) => {
    const cursor = kept?.openCursor();
    if (cursor) cursor.onsuccess = () => { const one = cursor.result; if (!one) return putAll(); pictures[one.key] ??= one.value; one.continue(); };
  });
  // Once the store is read, the app gets each picture itself in place of its name, and nothing is asked of the network.
  addEventListener('DOMContentLoaded', () => {
    const show = (id) => Object.defineProperty(PICS, id, { get: () => pictures[id] ?? `pic/${id}`, set() {}, enumerable: true, configurable: true });
    Object.keys(PICS).forEach(show);
    Object.setPrototypeOf(PICS, new Proxy({}, { set: (none, id) => Boolean(show(id)), get: () => undefined }));
  });
  const fetchFile = window.fetch.bind(window);
  window.fetch = (what, ...rest) => {
    const picture = typeof what === 'string' && (what.startsWith('pic/') ? pictures[what.slice(4)] : what.startsWith('data:image/') && what);
    return picture ? Promise.resolve(new Response(bytes(picture.split(',')[1]))) : fetchFile(what, ...rest);
  };

  window.Native = {
    load: () => read(KEY), save: (state) => write(KEY, state), wasGood: () => write(`${KEY}-older`, read(KEY)), loadOlder: () => read(`${KEY}-older`),
    textSize: () => 1, language() {}, asked: () => '', remind() {}, forget() {}, askToNotify() {},
    picture(id, data) { pictures[id] = `data:image/${id.endsWith('png') ? 'png' : 'jpeg'};base64,${data}`; shelf('readwrite').then((kept) => kept?.put(pictures[id], id)); navigator.storage?.persist?.(); },
    async keepPictures(used) { const names = used.split(' '), kept = await shelf('readwrite'), all = kept?.getAllKeys(); if (all) all.onsuccess = () => all.result.filter((id) => !names.includes(id)).forEach((id) => kept.delete(id)); },
    pdf(call) { print(); answer(call, true, 'dialog'); }, // the browser's own window
    png: (call) => answer(call, false),
    put(call, name, type, data) { files[name] = URL.createObjectURL(new Blob([bytes(data)], { type })); save(name); answer(call, true); },
    open: (call) => answer(call, false), send: (call) => answer(call, false),
  };
  addEventListener('afterprint', () => { document.title = 'Grapheion'; });
}
