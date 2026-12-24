"""The version for computers: kept documents and pictures, the copy from a phone, the print window, installing, and no internet."""
import asyncio, functools, http.server, json, os, pathlib, subprocess, sys, tempfile, threading
from playwright.async_api import async_playwright
TOP = pathlib.Path(__file__).parent.parent; n, bad = 0, []
def ok(what, good, more=''):
    global n; n += 1
    if not good: bad.append(what); print('FAIL', what, str(more)[:400])
class Quiet(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.mjs': 'text/javascript', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json'}
    def log_message(self, *a): pass
def serve(): s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(TOP))); threading.Thread(target=s.serve_forever, daemon=True).start(); return s
async def main():
    s = serve(); url = f'http://127.0.0.1:{s.server_port}/web/'; tmp = pathlib.Path(tempfile.mkdtemp())
    async with async_playwright() as pw:
        c = await pw.chromium.launch_persistent_context(str(tmp / 'me'), executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), headless=not os.environ.get('DISPLAY'), viewport=dict(width=1280, height=760), locale='en-GB', accept_downloads=True)
        p = c.pages[0]; errors = []; p.on('pageerror', lambda e: errors.append(str(e))); p.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
        await p.add_init_script("window.prints = 0; window.print = () => { prints++; }")
        await p.goto(url); await p.wait_for_selector('.goods button'); await p.wait_for_timeout(1500)
        ok('offers to be installed', not os.environ.get('DISPLAY') or await p.is_visible('#install'))
        if await p.is_visible('#install'): await p.click('#install button:last-of-type'); ok('and takes no for an answer', not await p.is_visible('#install'))
        # A document with a photo, kept until next time
        await p.click('[data-kind=cv]'); await p.click('#ask [value=en]'); await p.wait_for_timeout(500)
        await p.evaluate("""() => { const d = { ...copy(open), photo: true }; Object.assign(open, d); state.me.en.name = state.me.fr.name = 'Lina Example'; open.words.en.role = 'Engineer'; const c = document.createElement('canvas'); c.width = 240; c.height = 283; c.getContext('2d').fillStyle = '#c33'; c.getContext('2d').fillRect(0, 0, 240, 283); state.me.photo = store(c, 'image/jpeg'); touch(); show('page'); draw(); }"""); await p.wait_for_timeout(600)
        seen = "[...document.querySelectorAll('.stage img')].some(i => i.src.startsWith('data:image/jpeg') && i.naturalWidth === 240)"
        ok('the photo is on the sheet', await p.evaluate(seen)); await p.reload(); await p.wait_for_selector('.doc'); await p.click('[data-open]'); await p.wait_for_timeout(800)
        ok('both are there next time', 'Lina Example' in await p.inner_text('.stage') and await p.evaluate(seen))
        # The print window
        await p.evaluate("window.said = []; new MutationObserver(() => said.push(document.querySelector('#tell').innerText)).observe(document.querySelector('#tell'), { childList: true, subtree: true })"); await p.click('#get'); await p.wait_for_timeout(1500); said = await p.evaluate('said')
        ok('asks for one print window', await p.evaluate('prints') == 1); ok('and says what to choose there', any('Choose “Save as PDF”' in t for t in said), said); ok('named after the document', await p.evaluate('document.title') == 'CV Lina Example')
        await p.pdf(path=str(tmp / 'cv.pdf'), prefer_css_page_size=True, print_background=True); text = subprocess.run(['pdftotext', str(tmp / 'cv.pdf'), '-'], capture_output=True, text=True).stdout; info = subprocess.run(['pdfinfo', str(tmp / 'cv.pdf')], capture_output=True, text=True).stdout
        ok('one page of A4 with the name', 'Lina Example' in text and 'Pages:           1' in info and 'A4' in info, info); await p.evaluate("dispatchEvent(new Event('afterprint'))"); ok('the window has its own name again', await p.title() == 'Grapheion')
        # A copy goes to a file, and one from a phone comes in
        await p.evaluate('leave()'); await p.wait_for_timeout(300)
        async with p.expect_download() as d: await p.click('.moving'); ok('says where documents are', 'in this browser' in await p.inner_text('#ask')); await p.click('#ask [value=safe]')
        kept = tmp / 'copy.json'; await (await d.value).save_as(kept); data = json.loads(kept.read_text()); ok('the copy holds the document and its photo', len(data['docs']) == 1 and len(data['pics']) == 1, (len(data['docs']), list(data['pics']))); await p.wait_for_timeout(300); ok('no button that a browser cannot keep', 'Send' not in await p.inner_text('#tell'))
        await p.evaluate("localStorage.clear(); indexedDB.deleteDatabase('grapheion')"); await p.evaluate("window.Native.save = () => true"); await p.reload(); await p.wait_for_selector('.goods button'); await p.evaluate("shelf = 'mine'; home()"); await p.click('.moving')
        async with p.expect_file_chooser() as f: await p.click('#ask [value=restore]')
        await (await f.value).set_files(str(kept)); await p.wait_for_selector('.doc'); await p.click('[data-open]'); await p.wait_for_timeout(800); ok('a copy opens here, photo included', 'Lina Example' in await p.inner_text('.stage') and await p.evaluate(seen))
        # Without the internet
        await p.evaluate('navigator.serviceWorker.ready.then(() => 1)'); await p.wait_for_timeout(500); s.shutdown(); s.server_close(); await p.goto(url); await p.wait_for_selector('.doc'); await p.click('[data-open]'); await p.wait_for_timeout(800)
        ok('opens without the internet', 'Lina Example' in await p.inner_text('.stage')); ok('with its own letters', await p.evaluate("document.fonts.check('900 16px Fraunces')")); ok('and still reads PDF', await p.evaluate("import('/app/src/main/assets/pdf/pdf.min.mjs').then(m => !!m.getDocument)"))
        ok('no script errors', not errors, errors); await c.close()
    print(f'{n - len(bad)} of {n} passed'); sys.exit(bool(bad))
asyncio.run(main())
