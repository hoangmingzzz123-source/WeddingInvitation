"""Offline catalogue artwork from real demo text, palette, photos and raster art.
Run node scripts/catalogue-v7-cover-data.mjs /tmp/signature-v7-cover-data.json
then python scripts/generate-catalogue-v7.py /tmp/signature-v7-cover-data.json
with Pillow installed. The committed WebPs require no extra build dependencies.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps
import json, sys, math
ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT/'public'
W,H=640,800
FONTS=PUBLIC/'fonts'
def font(size,kind='regular'):
    f={'regular':'wedding-serif-regular.ttf','italic':'wedding-serif-italic.ttf','sans':'wedding-sans-regular.ttf','bold':'wedding-sans-semibold.ttf','mono':'wedding-sans-semibold.ttf'}[kind]
    return ImageFont.truetype(str(FONTS/f),size)
def fitfont(draw,text,size,maxw,kind):
    while size>13:
        f=font(size,kind)
        if draw.textlength(text,font=f)<=maxw:return f
        size-=1
    return font(size,kind)
def center(d,text,y,size,fill,kind='regular',x=W/2,maxw=550):
    f=fitfont(d,text,size,maxw,kind)
    d.text((x,y),text,font=f,fill=fill,anchor='mt')
def photo(im,src,box,shape='round',pos=(.5,.37)):
    x,y,w,h=box
    pic=ImageOps.fit(Image.open(PUBLIC/src.lstrip('/')).convert('RGB'),(w,h),Image.Resampling.LANCZOS,centering=pos)
    mask=Image.new('L',(w,h),0);m=ImageDraw.Draw(mask)
    if shape=='circle':m.ellipse((0,0,w-1,h-1),fill=255)
    elif shape=='arch':
        m.rounded_rectangle((0,0,w-1,h-1),radius=min(w,h)//2,fill=255)
        m.rectangle((0,h//2,w-1,h-1),fill=255)
    elif shape=='square':m.rectangle((0,0,w-1,h-1),fill=255)
    else:m.rounded_rectangle((0,0,w-1,h-1),radius=12,fill=255)
    im.paste(pic,(x,y),mask)
def art(im,id,x,y,w,h):
    p=ROOT/'src/asset/signature-v6'/(id+'.png')
    if not p.exists():p=PUBLIC/'images/releases/signature-v4'/(('newsprint' if id=='the-love-gazette' else 'receipt-roll')+'.webp')
    a=Image.open(p).convert('RGBA');a.thumbnail((w,h),Image.Resampling.LANCZOS)
    im.paste(a,(x+(w-a.width)//2,y+(h-a.height)//2),a)
def label(d,text,y,ink,size=18,x=W/2,maxw=554):
    center(d,text.upper(),y,size,ink,'bold',x,maxw)
def names(d,r,y,size,ink,accent,kind='regular',line_height=60,x=W/2,maxw=540):
    a,b=r['names']
    center(d,a,y,size,ink,kind,x,maxw)
    center(d,'&',y+line_height,30,accent,'italic',x,maxw)
    center(d,b,y+line_height+35,size,ink,kind,x,maxw)
def bottom(d,r,y,paper,ink,accent,button='Khám phá thiệp'):
    center(d,r['date'],y,21,ink,'bold')
    center(d,'Trân trọng kính mời bạn đến chung vui',y+35,16,ink,'sans')
    d.rounded_rectangle((210,y+68,430,y+112),radius=22,fill=ink)
    center(d,button,y+77,17,paper,'bold')
def frame(d,accent,box=(20,20,620,780),double=False):
    d.rounded_rectangle(box,radius=4,outline=accent,width=2)
    if double:d.rectangle((box[0]+7,box[1]+7,box[2]-7,box[3]-7),outline=accent,width=1)
def draw_cover(r):
    id=r['id'];p,i,a,m,s=r['design']['palette'];hero=r['story']['hero'];gallery=r['story']['gallery'];kind=r['design']['typeface'];kind=kind if kind in ['italic','mono','sans'] else 'regular'
    im=Image.new('RGB',(W,H),p);d=ImageDraw.Draw(im)
    if id=='vellum-pearl':
        frame(d,a,(26,26,614,774))
        label(d,r['name'],49,a,20);d.line((130,78,510,78),fill=a,width=1)
        d.rectangle((114,104,526,465),fill=s,outline=a,width=2)
        photo(im,hero,(125,115,390,339),'arch')
        art(im,id,440,330,118,122)
        names(d,r,487,46,i,a,'italic',52)
        bottom(d,r,650,p,i,a)
    elif id=='embossed-atelier':
        frame(d,a,(23,23,617,777),True)
        label(d,'THE EMBOSSED ATELIER  ·  N° 01',48,a,16)
        art(im,id,272,74,96,92)
        d.ellipse((154,158,486,490),outline=a,width=2)
        photo(im,hero,(165,169,310,310),'circle')
        names(d,r,510,44,i,a,'regular',48)
        bottom(d,r,650,p,i,a)
    elif id=='vietnamese-silk-brocade':
        frame(d,a,(20,20,620,780),True)
        label(d,'GẤM VIỆT ĐƯƠNG ĐẠI',48,a,17)
        d.rectangle((76,92,564,464),outline=a,width=3)
        d.rectangle((83,99,557,457),outline=a,width=1)
        photo(im,hero,(91,107,458,342),'square',(.5,.13))
        art(im,id,460,370,118,112)
        names(d,r,490,45,i,a,'regular',50)
        bottom(d,r,649,p,i,a)
    elif id=='our-place':
        label(d,'OUR PLACE  ·  N° 01',48,a,18)
        d.rectangle((44,91,596,480),fill='#fffaf0',outline=a,width=1)
        photo(im,hero,(57,104,526,314),'round',(.5,.08))
        art(im,id,66,360,150,126)
        center(d,'Tranh minh họa',449,12,m,'sans',x=477,maxw=160)
        names(d,r,504,44,i,a,'regular',48)
        bottom(d,r,650,p,i,a)
    elif id=='moonlit-chrome':
        label(d,'MOONLIT CHROME  ·  N° 01',48,a,18)
        for k in range(14):
            vals=[(179,192,220),(54,73,112),(175,194,225)]
            t=(k/13)*2;idx=min(1,int(t));q=t-idx
            rgb=tuple(round(vals[idx][j]*(1-q)+vals[idx+1][j]*q) for j in range(3))
            d.rounded_rectangle((58+k,92+k,582-k,464-k),radius=31-k,outline=rgb,width=2)
        photo(im,hero,(74,108,492,340),'round')
        art(im,id,462,365,112,108)
        names(d,r,489,44,i,a,'sans',48)
        bottom(d,r,650,p,i,a)
    elif id=='pressed-flower-diary':
        d.rounded_rectangle((29,27,611,773),radius=16,fill=p,outline=a,width=2)
        label(d,'PRESSED FLOWER DIARY  ·  PAGE 01',49,a,16)
        d.rectangle((81,92,559,469),fill='#fff9f3',outline=s,width=1)
        photo(im,hero,(94,104,452,318),'square')
        d.rectangle((416,350,571,497),fill='#fff9f3',outline=a,width=1)
        photo(im,gallery[0],(424,358,139,122),'square')
        art(im,id,52,385,128,103)
        names(d,r,505,43,i,a,'italic',48)
        bottom(d,r,650,p,i,a)
    elif id=='love-in-six-scenes':
        label(d,'LOVE IN SIX SCENES  ·  24 FPS',38,a,17)
        d.rectangle((88,76,552,466),fill=s,outline=a,width=2)
        photo(im,hero,(111,86,418,372),'square',(.5,.08))
        for row in range(8):
            y=86+row*46
            d.rounded_rectangle((94,y,104,y+22),radius=2,fill=a)
            d.rounded_rectangle((536,y,546,y+22),radius=2,fill=a)
        art(im,id,458,365,118,112)
        names(d,r,485,44,i,a,'regular',45)
        center(d,r['date'],627,19,i,'bold')
        for index,t in enumerate(['01 Câu chuyện','02 Ngày vui','03 Album']):
            x=56+index*176
            d.rectangle((x,665,x+164,706),outline=a,width=1)
            center(d,t,674,13,i,'sans',x=x+82,maxw=150)
        d.rounded_rectangle((204,738,436,782),radius=22,fill=a);center(d,'Khám phá thiệp',748,17,p,'bold')
    elif id=='the-love-trail':
        for x in range(25,612,16):
            d.line((x,25,min(x+9,612),25),fill=a,width=2);d.line((x,774,min(x+9,612),774),fill=a,width=2)
        for y in range(25,775,16):
            d.line((25,y,25,min(y+9,774)),fill=a,width=2);d.line((614,y,614,min(y+9,774)),fill=a,width=2)
        label(d,'THE LOVE TRAIL  ·  POSTCARD N° 01',48,a,15)
        photo(im,hero,(55,94,530,335),'round',(.5,.04))
        art(im,id,43,346,170,145)
        names(d,r,488,44,i,a,'regular',48)
        center(d,r['date'],632,19,i,'bold')
        for index,t in enumerate(['01','02','03','04']):
            x=180+index*93
            if index<3:d.line((x,694,x+93,694),fill=a,width=1)
            d.ellipse((x-17,677,x+17,711),fill=p,outline=a,width=1)
            center(d,t,685,14,i,'bold',x=x,maxw=34)
        d.rounded_rectangle((205,734,435,776),radius=20,fill=i);center(d,'Khám phá thiệp',743,17,p,'bold')
    elif id=='the-love-gazette':
        frame(d,i,(22,22,618,778))
        label(d,'THE GOOD NEWS · SPECIAL EDITION',42,a,14)
        d.line((46,74,594,74),fill=i,width=2)
        center(d,'LOVE GAZETTE',88,53,i,'regular')
        d.line((46,160,594,160),fill=i,width=2);d.line((46,166,594,166),fill=i,width=1)
        photo(im,hero,(48,183,544,314),'square',(.5,.08))
        label(d,'EXTRA!  ·  TIN VUI',517,a,17)
        names(d,r,550,39,i,a,'regular',42)
        center(d,r['date'],687,20,i,'bold')
        d.line((46,726,594,726),fill=i,width=1)
        center(d,'WEDDING ANNOUNCEMENT  ·  VOL. 01',739,13,i,'sans')
    elif id=='love-on-a-roll':
        d.rounded_rectangle((54,32,586,118),radius=12,fill=s,outline=a,width=2)
        label(d,'MP LOVE PRESS  ·  SERIAL 01',47,i,15)
        d.rounded_rectangle((85,90,555,110),radius=6,fill=i)
        d.rectangle((108,108,532,773),fill=p,outline=a,width=2)
        label(d,'LOVE RECEIPT',136,i,28)
        center(d,'HAPPINESS RECEIPT',181,14,i,'mono')
        for x in range(126,518,17):d.line((x,217,x+9,217),fill=a,width=1)
        center(d,r['date'],233,19,i,'bold')
        names(d,r,266,38,i,a,'mono',44,maxw=370)
        photo(im,hero,(134,424,372,241),'square',(.5,.13))
        for x in range(138,502,8):d.rectangle((x,692,x+(2+(x%3)),729),fill=i)
        center(d,'VALID FOR A LIFETIME',740,13,i,'bold')
    else:raise ValueError(id)
    out=PUBLIC/'images/collection'/r['filename']
    im.save(out,'WEBP',quality=87,method=6)
    print(out.relative_to(ROOT),out.stat().st_size)
rows=json.loads(Path(sys.argv[1]).read_text())
for r in rows:
    if not (PUBLIC/r['story']['hero'].lstrip('/')).exists():
        print('WAIT',r['id']);continue
    draw_cover(r)
