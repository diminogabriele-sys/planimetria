# Harness Playwright per Planimetria: apre index.html del repo in Chrome headless
import os
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
URL='file://'+os.path.join(ROOT,'index.html')
CHROME=os.environ.get('CHROME','/usr/bin/google-chrome')
def open_app(p,w=1440,h=900,clear=True):
    kw={'executable_path':CHROME} if os.path.exists(CHROME) else {}
    b=p.chromium.launch(**kw)
    pg=b.new_page(viewport={'width':w,'height':h})
    errs=[];pg.on('pageerror',lambda e:errs.append('PE '+str(e)));pg.on('console',lambda m:m.type=='error' and 'net::' not in m.text and errs.append(m.text))
    pg.goto(URL);pg.wait_for_timeout(700)
    if clear: pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(900)
    pg.evaluate("()=>{window.__saved=[];saveFile=async(n,d)=>{window.__saved.push([n,d]);return true}}")
    E=lambda x:pg.evaluate("x=>eval(x)",x)
    return b,pg,E,errs
