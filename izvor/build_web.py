# Spaja web/ i fontove u jedan index.html
import base64,pathlib
R=pathlib.Path(__file__).parent;f=''
for fam,key,ws in(('Barlow','barlow',(400,500,600)),('Barlow Condensed','barlow-condensed',(700,))):
    for w in ws:
        for s,u in(('latin','U+0000-00FF,U+2000-206F,U+2212'),('latin-ext','U+0100-02BA')):
            b=base64.b64encode((R/f'fonts/{key}-{s}-{w}-normal.woff2').read_bytes()).decode()
            f+=f'@font-face{{font-family:"{fam}";font-weight:{w};unicode-range:{u};src:url(data:font/woff2;base64,{b}) format("woff2")}}\n'
h=f'''<!DOCTYPE html>
<html lang="sr-Latn"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Moj auto</title>
<style>{f}{(R/'web/style.css').read_text()}</style></head><body><main></main><nav aria-label="Glavni meni"></nav><dialog></dialog><div id="toast" role="status" hidden></div>
<script>{(R/'web/app.js').read_text()}</script></body></html>'''
o=R/'android/assets';o.mkdir(exist_ok=True,parents=True);(o/'index.html').write_text(h);print(len(h))
