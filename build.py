# Собирает index.html из папки src и ставит номер версии, чтобы у игроков сама открылась свежая. Запуск: python3 build.py
import base64,hashlib
js='\n'.join(open(f'src/{n}.js',encoding='utf8').read() for n in['core','levels','days','pins','gl','audio','music','ident','shop','edit','game'])
h=open('src/page.html',encoding='utf8').read().replace('@@FONT@@',base64.b64encode(open('src/mont.woff','rb').read()).decode()).replace('@@JS@@',js)
v=hashlib.sha1(h.encode()).hexdigest()[:10];h=h.replace('@@BUILD@@',v)
open('index.html','w',encoding='utf8').write(h);open('version.txt','w').write(v+'\n');print('готово',len(h),'версия',v)
