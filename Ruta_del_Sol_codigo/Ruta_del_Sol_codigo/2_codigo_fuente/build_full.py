import json, gzip, base64, subprocess, re
h=open('app.html').read(); j=open('app.js').read()
seed=json.load(open('seed.json'))
import pandas as pd
f=pd.read_csv('/home/claude/data/ds06.csv').dropna(subset=['ingresos_operativos','facturacion_servicios']).sort_values('anio').groupby('cod_eps').tail(1).fillna(0)
seed['fin']={r.cod_eps:{'anio':int(r.anio),'ingresos':float(r.ingresos_operativos),'facturacion':float(r.facturacion_servicios),'relacion_trabajo':float(r.relacion_trabajo_pct),'margen':float(r.margen_operativo_pct),'cobranza':float(r.eficiencia_cobranza_pct)} for r in f.itertuples()}
ip=pd.read_csv('/home/claude/data/ds09.csv').dropna(subset=['variacion_12m_pct']).iloc[-1]
seed['ipm']={'mes':ip.anio_mes,'var12':float(ip.variacion_12m_pct),'fuente':ip.fuente}
keep_eps=set(e['cod_eps'] for e in seed['eps'])
used={c for e in seed['expedientes'] for c in e['proyectos']}
seed['proyectos']={k:v for k,v in seed['proyectos'].items() if v['cod_eps'] in keep_eps or k in used}
eps_used={e['cod_eps'] for e in seed['expedientes']}|keep_eps
seed['metas']={k:v for k,v in seed['metas'].items() if k in eps_used}
z=base64.b64encode(gzip.compress(json.dumps(seed,ensure_ascii=False,separators=(',',':')).encode(),9)).decode()
j=j.replace("const S = JSON.parse(document.getElementById('seed').textContent);","const S = window.__SEED;",1)
j=j.replace('logo-sunass.png','logo.png')
h=h.replace('logo-sunass.png','logo.png')
wrapped="(async () => { const b = Uint8Array.from(atob(document.getElementById('seedz').textContent.trim()), c => c.charCodeAt(0)); window.__SEED = JSON.parse(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text());\n"+j+"\n})();"
open('/tmp/v.js','w').write(wrapped)
m=subprocess.run(['node','/home/claude/t/node_modules/terser/bin/terser','/tmp/v.js','-c','-m'],capture_output=True,text=True,check=True).stdout
css=re.search(r'<style>([\s\S]*?)</style>',h).group(1)
css=re.sub(r'/\*[\s\S]*?\*/','',css); css=re.sub(r'\n\s*','',css)
h=re.sub(r'<style>[\s\S]*?</style>',lambda _: '<style>'+css+'</style>',h)
h=h.replace('<script type="application/json" id="seed">/*__SEED__*/</script>','<script type="text/plain" id="seedz">'+z+'</script>')
h=h.replace('<script>\n/*__APP__*/\n</script>','<script src="app.js"></script>')
os_=__import__('os'); os_.makedirs('vercel',exist_ok=True); open('vercel/app.js','w').write(m)
open('vercel/index.html','w').write(h) if False else None
import os; os.makedirs('vercel',exist_ok=True); open('vercel/index.html','w').write(h)
print(len(h)//1024,'KB html', len(z)//1024,'KB seed', len(m)//1024,'KB js')
