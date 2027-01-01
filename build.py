# Собирает index.html из папки src. Запуск: python3 build.py
import base64
js='\n'.join(open(f'src/{n}.js',encoding='utf8').read() for n in['core','levels','days','pins','gl','audio','music','ident','shop','edit','game'])
h=open('src/page.html',encoding='utf8').read().replace('@@FONT@@',base64.b64encode(open('src/mont.woff','rb').read()).decode()).replace('@@JS@@',js)
open('index.html','w',encoding='utf8').write(h);print('готово',len(h))
