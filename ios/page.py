# Берёт игру из ../index.html и готовит её для приложения: убирает Телеграм, отодвигает кнопки от выреза экрана
import re,sys
h=open(sys.argv[1],encoding='utf8').read()
h,n=re.subn(r'<script>\n// Телеграм:.*?</script>\n<script async src="https://telegram\.org[^>]*></script>\n','',h,flags=re.S);assert n==1,'не нашёл блок Телеграма'
h,n=re.subn(r'(<meta name="viewport" content=")','\\1viewport-fit=cover,',h);assert n==1
css='''<style>:root{--st:env(safe-area-inset-top,0px);--sb:env(safe-area-inset-bottom,0px)}
#top{top:var(--st)}#stp{top:calc(72px + var(--st))}#dial{top:calc(78px + var(--st))}#coin{top:calc(70px + var(--st))}
body[data-ov=home] #coin,body[data-ov=shop] #coin,body[data-ov=card] #coin{top:calc(14px + var(--st))}#bm{top:calc(96px + var(--st))}#bMus,#sQ{top:calc(12px + var(--st))}#toast{top:calc(76px + var(--st))}#mine header,#edit header{padding-top:calc(14px + var(--st))}#shop .pn{padding-bottom:calc(20px + var(--sb)*.6)}#edit footer{padding-bottom:calc(18px + var(--sb)*.6)}#bot{bottom:max(0px,calc(var(--sb) - 10px))}#tip{bottom:calc(128px + max(0px,var(--sb) - 10px))}
#home{padding-top:calc(clamp(28px,7vh,70px) + var(--st));padding-bottom:calc(26px + var(--sb)*.5)}#sheet header{padding-top:calc(14px + var(--st))}#card>div{padding-bottom:calc(24px + var(--sb)*.6)}
*{-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}</style>
<script>'''
i=h.rindex('<script>');h=h[:i]+css+h[i+len('<script>'):]
open(sys.argv[2],'w',encoding='utf8').write(h);print('страница',len(h))
