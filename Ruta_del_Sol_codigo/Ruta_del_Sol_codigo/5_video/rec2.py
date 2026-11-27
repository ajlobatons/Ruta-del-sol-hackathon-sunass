import asyncio, os, time, base64, json, shutil
from playwright.async_api import async_playwright

OUT = '/home/claude/video/frames'
import sys
HOLD = float(sys.argv[1]) if len(sys.argv) > 1 else 0.55
CLICKW = 0.7
shutil.rmtree(OUT, ignore_errors=True); os.makedirs(OUT)
PDFS = sorted(os.path.join('/home/claude/build/prueba', f) for f in os.listdir('/home/claude/build/prueba'))
PDFJS = '/home/claude/t/node_modules/pdfjs-dist/build/'
URL = 'http://localhost:8765/'
frames = []
T0 = None

CSS = """
#vcur{position:fixed;left:0;top:0;width:28px;height:28px;z-index:2147483647;pointer-events:none;transform:translate(-3px,-2px);transition:none}
#vcur svg{width:28px;height:28px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.45))}
.vrip{position:fixed;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;border:3px solid #ffc845;z-index:2147483646;pointer-events:none;animation:vr .55s ease-out forwards}
@keyframes vr{from{transform:scale(.3);opacity:1}to{transform:scale(1.4);opacity:0}}
#vstep{position:fixed;top:14px;right:18px;z-index:2147483645;pointer-events:none;background:rgba(6,28,56,.9);color:#fff;font:600 15px Inter,sans-serif;border-radius:99px;padding:7px 14px;box-shadow:0 6px 18px #0004}
#vstep b{color:#00c3f5;margin-right:6px}#vstep.eps b{color:#ffc845}
"""
INIT = """
(() => { const add = () => { if (document.getElementById('vcur')) return; const s = document.createElement('style'); s.textContent = `__CSS__`; document.head.appendChild(s);
  const c = document.createElement('div'); c.id = 'vcur'; c.innerHTML = '<svg viewBox="0 0 24 24"><path d="M3 2l7 19 2.6-7.6L20 11z" fill="#fff" stroke="#0d1f33" stroke-width="1.6" stroke-linejoin="round"/></svg>'; document.body.appendChild(c);
  const p = JSON.parse(sessionStorage.getItem('vcur') || '[800,450]'); c.style.left = p[0] + 'px'; c.style.top = p[1] + 'px';
  const st = sessionStorage.getItem('vstep'); if (st) { const d = document.createElement('div'); d.id = 'vstep'; const o = JSON.parse(st); d.className = o.c; d.innerHTML = '<b>' + o.t + '</b>' + o.x; document.body.appendChild(d); } };
  document.addEventListener('mousemove', e => { const c = document.getElementById('vcur'); if (c) { c.style.left = e.clientX + 'px'; c.style.top = e.clientY + 'px'; } try { sessionStorage.setItem('vcur', JSON.stringify([e.clientX, e.clientY])); } catch (_) {} }, true);
  document.addEventListener('mousedown', e => { const r = document.createElement('div'); r.className = 'vrip'; r.style.left = e.clientX + 'px'; r.style.top = e.clientY + 'px'; document.body.appendChild(r); setTimeout(() => r.remove(), 600); }, true);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add); else add(); if (document.documentElement) new MutationObserver(add).observe(document.documentElement, {childList: true, subtree: false}); })();
""".replace('__CSS__', CSS)

async def main():
    global T0
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 1600, 'height': 900}, device_scale_factor=1.2, locale='es-PE', timezone_id='America/Lima')
        await ctx.add_init_script(INIT)
        async def route(r):
            u = r.request.url
            if 'cdnjs.cloudflare.com' in u and 'pdf' in u:
                return await r.fulfill(path=PDFJS + ('pdf.worker.min.js' if 'worker' in u else 'pdf.min.js'), content_type='application/javascript')
            if 'fonts.g' in u: return await r.abort()
            return await r.continue_()
        await ctx.route('**/*', route)
        page = await ctx.new_page()
        page.on('pageerror', lambda e: print('PAGEERR', e))
        cdp = await ctx.new_cdp_session(page)
        n = [0]
        def on_frame(ev):
            ts = time.monotonic()
            fn = f'{OUT}/{n[0]:06d}.jpg'; n[0] += 1
            open(fn, 'wb').write(base64.b64decode(ev['data']))
            frames.append((fn, ts))
            asyncio.ensure_future(cdp.send('Page.screencastFrameAck', {'sessionId': ev['sessionId']}))
        cdp.on('Page.screencastFrame', on_frame)
        mouse = {'x': 800, 'y': 450}

        async def step(tag, text, cls=''):
            await page.evaluate("([t,x,c]) => { sessionStorage.setItem('vstep', JSON.stringify({t,x,c})); let d = document.getElementById('vstep'); if (!d) { d = document.createElement('div'); d.id = 'vstep'; document.body.appendChild(d); } d.className = c; d.innerHTML = '<b>' + t + '</b>' + x; }", [tag, text, cls])
        async def move(x, y, steps=18):
            await page.mouse.move(x, y, steps=steps); mouse['x'], mouse['y'] = x, y
        async def to(sel, dx=0.5, dy=0.5):
            el = page.locator(sel).first
            await el.scroll_into_view_if_needed(); await page.wait_for_timeout(250)
            bb = await el.bounding_box()
            await move(bb['x'] + bb['width'] * dx, bb['y'] + bb['height'] * dy)
            return el
        async def click(sel, wait=900, **kw):
            wait = int(wait*CLICKW)
            await to(sel, **kw); await page.wait_for_timeout(150)
            await page.mouse.down(); await page.wait_for_timeout(90); await page.mouse.up()
            await page.wait_for_timeout(wait)
        async def typ(sel, text, delay=55):
            await click(sel, 250); await page.keyboard.press('Control+A'); await page.keyboard.press('Backspace')
            await page.keyboard.type(text, delay=int(delay*0.7)); await page.wait_for_timeout(200)
        async def scroll(dy, steps=12, pause=40):
            for _ in range(steps): await page.mouse.wheel(0, dy / steps); await page.wait_for_timeout(pause)
            await page.wait_for_timeout(300)
        async def hold(ms): await page.wait_for_timeout(int(ms*HOLD))
        async def pick(btn_sel, files):
            async with page.expect_file_chooser() as fc:
                await click(btn_sel, 200)
            ch = await fc.value; await ch.set_files(files)
        async def login(role, user):
            await click(f'[data-r="{role}"]', 500)
            await typ('#lu', user); await typ('#lp', 'demo2026', 35)
            await click('#lf button[type=submit]', 1200)
        async def logout():
            await click('#out', 900)

        await page.goto(URL + '#inicio'); await page.wait_for_timeout(1500)
        await cdp.send('Page.startScreencast', {'format': 'jpeg', 'quality': 90, 'maxWidth': 1920, 'maxHeight': 1080, 'everyNthFrame': 1})
        T0 = time.monotonic()

        # ===== EPS presenta =====
        await step('EPS', ' Ingreso a la mesa de partes digital', 'eps')
        await move(1000, 500, 10); await hold(3500)
        await login('eps', 'eps07'); await hold(4500)
        await step('EPS', ' Nueva solicitud', 'eps')
        await click('[data-go="eps-nueva"]', 1500); await hold(3000)
        await step('EPS', ' Sube el expediente y Sunassito autollena', 'eps')
        await pick('label:has(#afi)', PDFS); await hold(5500)
        await to('#afs'); await hold(4000)
        await step('EPS', ' Revisa los datos llenados', 'eps')
        await scroll(330); await hold(3500)
        await scroll(420); await hold(3500)
        await step('EPS', ' Proyectos y montos propuestos', 'eps')
        await to('[data-p="EPS07-P021"]'); await hold(3500)
        await step('EPS', ' Requisitos ordenados: falta uno', 'eps')
        await to('#nd-costos'); await hold(4500)
        await step('EPS', ' Presenta a la Sunass', 'eps')
        await click('#nsub', 2200); await hold(5000)
        await click('#okc', 1500); await hold(5000)
        await logout()

        # ===== Sunass evalúa =====
        await step('SUNASS', ' Ingreso de la especialista SRT')
        await login('srt', 'srt.especialista'); await hold(3500)
        await step('SUNASS', ' Prioridad: primero lo urgente')
        await to('article[data-exp]'); await hold(5000)
        await scroll(500, 16); await hold(4500)
        await scroll(-500, 10); await hold(800)
        await step('SUNASS', ' Bandeja de expedientes')
        await click('[data-go="srt-bandeja"]', 1200); await hold(4000)
        await step('SUNASS', ' Abre el expediente nuevo')
        await click('tr.click', 1500); await hold(4500)
        await step('SUNASS', ' Se asigna y revisa los requisitos')
        await click('[data-act="asignar"]', 1500); await hold(1500)
        await click('#rvb', 2200); await hold(4500)
        await scroll(350); await hold(3500)
        await step('SUNASS', ' Oficio de subsanación a la EPS')
        await click('#ofb', 1400); await hold(3500)
        await to('#otx'); await hold(3500)
        await click('#osend', 1600); await hold(1000)
        await step('SUNASS', ' El plazo queda en pausa')
        await page.evaluate("window.scrollTo({top:0,behavior:'smooth'})"); await hold(4500)
        await logout()

        # ===== EPS responde =====
        await step('EPS', ' Recibe la notificación', 'eps')
        await login('eps', 'eps07'); await hold(2500)
        await click('[data-go="eps-avisos"]', 1500); await hold(4000)
        await step('EPS', ' Responde y sube lo pedido', 'eps')
        await click('[data-resp]', 1200)
        await pick('#rf0 label', ['/home/claude/build/prueba/06_Detalle_proyectos_afectados.pdf']); await hold(1200)
        await typ('#rc', 'Adjuntamos la estructura de costos y las cotizaciones solicitadas.', 30); await hold(1200)
        await click('#rs', 2000); await hold(3500)
        await logout()

        # ===== Sunass decide =====
        await step('SUNASS', ' El plazo se reanudó: análisis de proyectos')
        await login('srt', 'srt.especialista'); await hold(1500)
        await click('[data-go="srt-bandeja"]', 1200)
        await click('tr.click', 1500); await hold(2500)
        await click('[data-tab="proyectos"]', 1200)
        await click('[data-sug="EPS07-P021"]', 1600); await hold(4500)
        await scroll(400); await hold(3500)
        await step('SUNASS', ' Simulador tarifario')
        await page.evaluate("window.scrollTo({top:0,behavior:'smooth'})"); await hold(800)
        await click('[data-tab="tarifa"]', 1500); await hold(4000)
        el = await to('#tia', 0.05)
        bb = await el.bounding_box(); await page.mouse.down()
        await move(bb['x'] + bb['width'] * 0.35, bb['y'] + bb['height'] / 2, 40); await page.mouse.up(); await hold(1500)
        el = await to('#til', 0.05)
        bb = await el.bounding_box(); await page.mouse.down()
        await move(bb['x'] + bb['width'] * 0.35, bb['y'] + bb['height'] / 2, 40); await page.mouse.up(); await hold(2500)
        await to('#tres'); await hold(4000)
        await step('SUNASS', ' Capacidad de pago y recaudación')
        await to('#tcap'); await hold(5000)
        await click('#tsv', 1500); await hold(1500)
        await step('SUNASS', ' Informe y ruta de decisión')
        await page.evaluate("window.scrollTo({top:0,behavior:'smooth'})"); await hold(800)
        await click('[data-tab="informe"]', 1200)
        await click('#ing', 1800); await hold(3500)
        for _ in range(4):
            if await page.query_selector('#adv'):
                await click('#adv', 1300); await click('[data-tab="informe"]', 700)
        await hold(1500)
        if await page.query_selector('[data-cd="aprobado"]'):
            await step('SUNASS', ' Decisión del Consejo Directivo')
            await to('[data-cd="aprobado"]'); await hold(2500)
            await click('[data-cd="aprobado"]', 1800)
        await page.evaluate("window.scrollTo({top:0,behavior:'smooth'})"); await hold(4500)
        await step('SUNASS', ' Indicadores del proceso')
        await click('[data-go="srt-indicadores"]', 1500); await hold(5000)
        await step('SUNASSITO', ' Asistente en todas las pantallas')
        await click('#fab', 800)
        await typ('#ci', '¿Qué expedientes están vencidos?', 45)
        await page.keyboard.press('Enter'); await hold(6000)
        await cdp.send('Page.stopScreencast')
        T1 = time.monotonic()
        json.dump({'frames': frames, 'end': T1}, open('/home/claude/video/frames.json', 'w'))
        print('frames', len(frames), 'dur', round(T1 - T0, 1))
        await b.close()

asyncio.run(main())
