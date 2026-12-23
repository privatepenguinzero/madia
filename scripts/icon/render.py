import os
import sys
from playwright.sync_api import sync_playwright
exe=os.path.expanduser('~') + '/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell'
d=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=exe)
    for src,size,out,transparent in [('icon-square.svg',180,'icon-180.png',False),('icon-square.svg',192,'icon-192.png',False),('icon-square.svg',512,'icon-512.png',False),('icon.svg',512,'preview-rounded.png',True)]:
        pg=b.new_page(viewport={'width':size,'height':size})
        svg=open(f'{d}/{src}').read()
        tag = '<svg width="%d" height="%d" ' % (size, size)
        pg.set_content('<html><body style="margin:0;background:transparent">' + svg.replace('<svg ', tag, 1) + '</body></html>')
        pg.screenshot(path=f'{d}/{out}', omit_background=transparent)
    b.close()
