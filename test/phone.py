"""The app's page in Chrome, with a stand-in for the phone. Used by the tests; needs playwright and Google Chrome."""
import asyncio, base64, functools, http.server, os, pathlib, subprocess, threading
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).parent.parent / 'app/src/main/assets'
MOCK = (pathlib.Path(__file__).parent / 'mock.js').read_text()
class Quiet(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.mjs': 'text/javascript', '.webp': 'image/webp'}
    def log_message(self, *a): pass
def serve():
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT))); threading.Thread(target=s.serve_forever, daemon=True).start(); return f'http://127.0.0.1:{s.server_port}/index.html'
async def until(p, expression, seconds=30): # the page's own policy forbids eval, which wait_for_function needs
    for _ in range(seconds * 20):
        if await p.evaluate('() => ' + expression): return
        await p.wait_for_timeout(50)
    raise TimeoutError(expression)
class Phone:
    def __init__(self, page, out): self.page, self.out, self.log, self.errors, self.pics = page, pathlib.Path(out), [], [], {}
    async def ready(self, url):
        p = self.page; self.out.mkdir(parents=True, exist_ok=True)
        p.on('pageerror', lambda e: self.errors.append(str(e))); p.on('console', lambda m: self.errors.append(m.text) if m.type == 'error' and 'favicon' not in str(m.location) else None)
        async def pdf(name, post):
            await p.pdf(path=str(self.out / name), print_background=True, width='210mm', height='262.5mm' if post else '296.93mm', prefer_css_page_size=False); return True
        async def png(a, b): subprocess.run(['pdftoppm', '-png', '-singlefile', '-scale-to-x', '2160', '-scale-to-y', '-1', str(self.out / a), str(self.out / b)[:-4]], check=True); return True
        async def put(name, data): (self.out / name).write_bytes(base64.b64decode(data)); return True
        async def picture(id, data): self.pics[id] = base64.b64decode(data)
        async def pic(route):
            b = self.pics.get(route.request.url.split('/pic/')[1]); await (route.fulfill(body=b, content_type='image/png' if route.request.url.endswith('png') else 'image/jpeg') if b else route.fulfill(status=404))
        for n, f in dict(__pdf=pdf, __png=png, __put=put, __picture=picture, __log=lambda t: self.log.append(t)).items(): await p.expose_function(n, f)
        await p.route('**/pic/*', pic); await p.add_init_script(MOCK); await p.goto(url); await until(p, 'typeof state === "object" && !!state && !!document.querySelector(".goods button")'); await p.wait_for_timeout(500)
async def phone(pw, url, out, size=(360, 684), scale=2, locale='en-GB', reduced='reduce', touch=True):
    b = await pw.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome')); c = await b.new_context(viewport=dict(width=size[0], height=size[1]), device_scale_factor=scale, locale=locale, reduced_motion=reduced, has_touch=touch)
    f = Phone(await c.new_page(), out); f.browser = b; await f.ready(url); return f
