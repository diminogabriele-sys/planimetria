# Esegue i test automatici dell'app e controlla menu e console. Uso: python3 tests/regressione.py
import sys,os;sys.path.insert(0,os.path.dirname(__file__))
from h import *
p=sync_playwright().start()
b,pg,E,errs=open_app(p)
print(pg.evaluate("async()=>{const r=await runTests();return [r.out.length,r.out.filter(t=>!t.ok).map(t=>JSON.stringify(t))]}"))
for m in ['el','it','arch']:
  E(f"setMode('{m}')");pg.click('#mver');pg.wait_for_timeout(200)
  print(m,E("$('#mver').textContent"),E("$('#menu-ver').querySelectorAll('button').length"));E("closeMenus()")
b.close()
b,pg,E,e2=open_app(p,375,812);E("setMode('it')");pg.wait_for_timeout(300)
print('telefono: larghezza pagina',E("document.documentElement.scrollWidth"))
b.close();p.stop()
print('ERRORI',errs+e2)
