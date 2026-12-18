import re,sys
src=open('/mnt/project-files/talk-board/index.html').read()
D='/mnt/project-files/talk-board-offline/'
csp=("<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; "
     "font-src 'self'; img-src 'self' data: blob:; media-src 'self' blob: data:; connect-src 'self' data: blob:; frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'\">\n"
     "<meta name=\"referrer\" content=\"no-referrer\">")
head_links=('<link rel="manifest" href="manifest.json">\n<link rel="icon" href="favicon.ico" sizes="48x48">\n<link rel="icon" href="icon.svg" type="image/svg+xml">\n'
 '<link rel="apple-touch-icon" href="icon-180.png">\n<link rel="apple-touch-icon" sizes="152x152" href="icon-152.png">\n<link rel="apple-touch-icon" sizes="167x167" href="icon-167.png">\n'
 '<link rel="apple-touch-icon" sizes="120x120" href="icon-120.png">\n<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n'
 '<meta name="description" content="A free, simple talking board for children. Tap pictures to speak. Works offline, no ads, no tracking.">\n'
 '<meta property="og:type" content="website">\n<meta property="og:title" content="My Voice Board">\n<meta property="og:description" content="Tap a picture. Say it out loud. A free talking board for kids, in English and Español.">\n'
 '<meta property="og:url" content="https://josephsloan27-web.github.io/voice-board/">\n<meta property="og:image" content="https://josephsloan27-web.github.io/voice-board/share.png">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta property="og:image:alt" content="My Voice Board logo with the words: Tap a picture. Say it out loud.">\n<meta name="twitter:card" content="summary_large_image">\n'
 '<link rel="preload" href="font-400.woff2" as="font" type="font/woff2" crossorigin>\n<link rel="preload" href="font-700.woff2" as="font" type="font/woff2" crossorigin>\n'
 "<style>@font-face{font-family:'Atkinson Hyperlegible';font-style:normal;font-weight:400;font-display:swap;src:url(font-400.woff2) format('woff2')}"
 "@font-face{font-family:'Atkinson Hyperlegible';font-style:normal;font-weight:700;font-display:swap;src:url(font-700.woff2) format('woff2')}</style>")
t=src
t=t.replace('<link rel="preconnect" href="https://fonts.googleapis.com">\n','')
t=t.replace('<link href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&display=swap" rel="stylesheet">',head_links)
assert 'fonts.googleapis' not in t
t=t.replace('<meta charset="utf-8">','<meta charset="utf-8">\n'+csp,1)
i=t.rfind('</body>')
t=t[:i]+'<script>if("serviceWorker" in navigator&&location.protocol==="https:")navigator.serviceWorker.register("sw.js").catch(()=>{})</script>\n'+t[i:]
open(D+'index.html','w').write(t)
v=int(sys.argv[1])
files=['./','index.html','manifest.json','favicon.ico','icon.svg','icon-120.png','icon-152.png','icon-167.png','icon-180.png','icon-192.png','icon-256.png','icon-384.png','icon-512.png','icon-maskable-192.png','icon-maskable-512.png','font-400.woff2','font-700.woff2']
sw=open(D+'sw.js').read()
sw=re.sub(r"^const C='[^']*',FILES=\[[^\]]*\];","const C='voiceboard-v%d',FILES=%s;"%(v,str(files).replace(' ','')),sw,count=1)
open(D+'sw.js','w').write(sw)
print('built v',v)
