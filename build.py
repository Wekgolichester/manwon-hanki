# python3 build.py → dist/index.html (단일 파일: 글꼴·이미지·데이터 내장)
import pathlib, base64, json, io, re
from PIL import Image
from fontTools import subset
from fontTools.ttLib import TTFont
P=pathlib.Path; s=P('src')
h=(s/'index.html').read_text(); css=(s/'style.css').read_text(); app=(s/'app.js').read_text(); data=P('data.json').read_text()

def b64(b,mt): return f'data:{mt};base64,'+base64.b64encode(b).decode()
def webp(im,q=88):
    buf=io.BytesIO(); im.save(buf,'WEBP',quality=q,method=6); return b64(buf.getvalue(),'image/webp')
img={}
for k in ['kimchi','aglio','jjajang','kimchi-up','aglio-up','jjajang-up','bill','arrow']:
    im=Image.open(f'assets/{k}.png').convert('RGBA'); img[k]=webp(im)
    if k.endswith('-up'):   # 실루엣(마스크용): 알파만 남김
        a=im.split()[3]; sil=Image.new('RGBA',im.size,(0,0,0,0)); sil.putalpha(a)
        sil=sil.resize((im.width//2,im.height//2)); img['sil-'+k]=webp(sil,70)

# 1-4 카드: 배경+타원 이름표+음식을 한 장의 이미지로 합침
from PIL import ImageDraw, ImageFont
def card(food,name,top,bot,pill):
    W,H=700,600; im=Image.new('RGBA',(W,H),(0,0,0,0))
    g=Image.new('RGBA',(W,H)); d=ImageDraw.Draw(g)
    for y in range(H):
        t=y/(H-1); d.line([(0,y),(W,y)],fill=tuple(int(top[i]+(bot[i]-top[i])*t) for i in range(3))+(255,))
    m=Image.new('L',(W,H),0); ImageDraw.Draw(m).rounded_rectangle([0,0,W-1,H-1],radius=70,fill=255); im.paste(g,(0,0),m)
    f=Image.open(f'assets/{food}.png').convert('RGBA'); f.thumbnail((590,410)); im.alpha_composite(f,((W-f.width)//2,150+(420-f.height)//2))
    fnt=ImageFont.truetype('fonts/Bold.otf',46); d=ImageDraw.Draw(im)
    tw=d.textlength(name,font=fnt); pw=tw+110
    d.ellipse([(W-pw)/2,26,(W+pw)/2,124],fill=pill)
    d.text((W/2,76),name,font=fnt,fill='white',anchor='mm')
    return webp(im,90)
img['card-kimchi']=card('kimchi-up','김치찌개',(241,214,214),(233,139,139),(203,57,22))
img['card-jjajang']=card('jjajang-up','짜장면',(225,243,225),(135,194,137),(10,94,34))
img['card-aglio']=card('aglio-up','알리오올리오',(243,235,212),(215,186,106),(135,93,16))
img['news']=webp(Image.open('assets/news.png').convert('RGB'),82)

# 글꼴: 페이� 안 글자만 남겨 woff2로 (HS활공굴림 Regular·Bold), 빠진 글자는 Pretendard로
chars=set(h+css+app+data+'0123456789,.%+−–—·→↑↓()/:원곳 ○△□◇☆⌕')
def sub(path,text):
    f=TTFont(path); have=set(chr(c) for c in f.getBestCmap())
    o=subset.Options(); o.flavor='woff2'; o.layout_features=['*']
    ss=subset.Subsetter(o); ss.populate(text=''.join(text)); ss.subset(f)
    buf=io.BytesIO(); f.flavor='woff2'; f.save(buf); return buf.getvalue(), have
faces=''; missing=set(chars)
for w,fn in [(400,'Regular'),(700,'Bold')]:
    b,have=sub(f'fonts/{fn}.otf',chars); missing&=(chars-have)
    faces+=f"@font-face{{font-family:'Hwalgong';src:url({b64(b,'font/woff2')}) format('woff2');font-weight:{w};font-display:swap}}"
for w,fn in [(400,'Regular'),(600,'SemiBold'),(700,'Bold'),(800,'ExtraBold')]:
    b,_=sub(f'fonts/suit/SUIT-{fn}.woff2',chars)
    faces+=f"@font-face{{font-family:'SUIT';src:url({b64(b,'font/woff2')}) format('woff2');font-weight:{w};font-display:swap}}"
miss=''.join(sorted(c for c in missing if not c.isspace()))
if miss:
    b,_=sub('../site/node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2',miss)
    faces+=f"@font-face{{font-family:'Pretendard';src:url({b64(b,'font/woff2')}) format('woff2');font-weight:100 900}}"
# 인트로 수업·조원 줄: Pretendard SemiBold로 그 줄 글자만
cred=''.join(sorted(set(re.search(r'class="t4">([^<]*)<',h).group(1))))
b,_=sub('../site/node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2',cred)
faces+=f"@font-face{{font-family:'PretendardCredit';src:url({b64(b,'font/woff2')}) format('woff2');font-weight:100 900}}"
css=css.replace('/*FONTS*/',faces,1)
libs=P('node_modules/d3/dist/d3.min.js').read_text()+'\n'+P('node_modules/topojson-client/dist/topojson-client.min.js').read_text()
for k,v in [('/*CSS*/',css),('/*LIBS*/',libs),('/*DATA*/',data),('/*TOPO*/',P('seoul.json').read_text()),('/*IMG*/',json.dumps(img)),('/*APP*/',app)]:
    h=h.replace(k,v,1)
P('dist').mkdir(exist_ok=True); P('dist/index.html').write_text(h)
print('KB',len(h)//1024,'| 활공굴림에 없는 글자(→Pretendard):',miss)
