import math, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter
S=2; W,H=1000*S,1500*S
NAVY='#1f3a5f'; TEAL='#0f7f81'; INK='#1b2330'; MUT='#5b6470'; CREAM=(243,236,226)
LORA='/usr/share/fonts/truetype/google-fonts/Lora-Variable.ttf'; IF='/usr/share/fonts/opentype/inter/'
def lora(sz,w='Bold'):
    f=ImageFont.truetype(LORA,sz*S); f.set_variation_by_name(w); return f
def inter(sz,w='Bold'): return ImageFont.truetype(IF+f'Inter-{w}.otf',sz*S)
random.seed(4)
# linen background
bg=Image.new('RGB',(W//4,H//4),CREAM); px=bg.load()
for y in range(bg.height):
    for x in range(bg.width):
        n=random.randint(-6,6)+int(3*math.sin(x*0.9))+int(3*math.sin(y*1.1))
        r,g,b=CREAM; px[x,y]=(r+n,g+n,b+n-1)
bg=bg.resize((W,H),Image.BICUBIC).filter(ImageFilter.GaussianBlur(1.2))
# warm light from top-left
light=Image.new('L',(W,H),0); ld=ImageDraw.Draw(light)
for i in range(30):
    ld.ellipse([-W*0.6+i*30,-H*0.5+i*30,W*0.9-i*30,H*0.55-i*30],fill=4*i)
light=light.filter(ImageFilter.GaussianBlur(120))
bg=Image.composite(Image.new('RGB',(W,H),(252,247,238)),bg,light.point(lambda v:int(v*0.35)))
img=bg.convert('RGBA')

def place(layer,cx,cy,angle,shadow=True):
    global img
    layer=layer.rotate(angle,expand=True,resample=Image.BICUBIC)
    x=int(cx-layer.width/2); y=int(cy-layer.height/2)
    if shadow:
        a=layer.split()[3]
        sh=Image.new('RGBA',layer.size,(60,40,20,0)); sh.putalpha(a.point(lambda v:int(v*0.32)))
        pad=60*S; big=Image.new('RGBA',(layer.width+2*pad,layer.height+2*pad),(0,0,0,0)); big.paste(sh,(pad,pad))
        big=big.filter(ImageFilter.GaussianBlur(14*S))
        img.alpha_composite(big,(x-pad+10*S,y-pad+16*S))
    img.alpha_composite(layer,(x,y))

def rr(sz,rad,fill): 
    l=Image.new('RGBA',sz,(0,0,0,0)); ImageDraw.Draw(l).rounded_rectangle([0,0,sz[0]-1,sz[1]-1],rad,fill=fill); return l

# passport
pw,ph=300*S,420*S
pp=rr((pw,ph),18*S,(28,52,86,255)); d=ImageDraw.Draw(pp)
d.rounded_rectangle([6*S,6*S,pw-6*S,ph-6*S],14*S,outline=(40,68,105),width=2*S)
gold=(205,170,105)
d.ellipse([pw/2-60*S,150*S,pw/2+60*S,270*S],outline=gold,width=4*S)
d.ellipse([pw/2-38*S,172*S,pw/2+38*S,248*S],outline=gold,width=2*S)
for k in range(8):
    a=k*math.pi/4; d.line([pw/2+38*S*math.cos(a),210*S+38*S*math.sin(a),pw/2+60*S*math.cos(a),210*S+60*S*math.sin(a)],fill=gold,width=2*S)
f=inter(30,'SemiBold'); t='PASSPORT'; tw=d.textlength(t,font=f)
d.text((pw/2-tw/2,80*S),t,font=f,fill=gold)
d.rectangle([pw/2-30*S,330*S,pw/2+30*S,355*S],outline=gold,width=2*S)
place(pp,150*S,170*S,-14)

# boarding pass
bw,bh=440*S,170*S
bp=rr((bw,bh),12*S,(250,248,243,255)); d=ImageDraw.Draw(bp)
d.rectangle([0,0,bw,44*S],fill=(15,127,129)); d.rounded_rectangle([0,0,bw,44*S],12*S,fill=(15,127,129)); d.rectangle([0,24*S,bw,44*S],fill=(15,127,129))
d.text((20*S,8*S),'BOARDING PASS',font=inter(22,'Bold'),fill='white')
d.text((20*S,62*S),'DEL',font=inter(46,'Black'),fill=INK); d.text((200*S,62*S),'CDG',font=inter(46,'Black'),fill=INK)
d.line([128*S,90*S,182*S,90*S],fill=MUT,width=3*S); d.polygon([(182*S,82*S),(196*S,90*S),(182*S,98*S)],fill=MUT)
for i in range(26): d.rectangle([330*S+i*4*S,70*S,330*S+i*4*S+(2 if i%3 else 1)*S,140*S],fill=INK)
d.text((20*S,128*S),'GATE 22   SEAT 14A',font=inter(18,'SemiBold'),fill=MUT)
place(bp,815*S,100*S,8)

# coffee cup (top view)
cw=230*S; cup=Image.new('RGBA',(cw+80*S,cw),(0,0,0,0)); d=ImageDraw.Draw(cup)
d.ellipse([0,0,cw,cw],fill=(250,250,248)); d.ellipse([18*S,18*S,cw-18*S,cw-18*S],fill=(196,154,108))
d.ellipse([60*S,60*S,cw-60*S,cw-60*S],fill=(232,212,182)); d.ellipse([88*S,88*S,cw-88*S,cw-88*S],fill=(210,178,138))
d.rounded_rectangle([cw-12*S,cw/2-22*S,cw+70*S,cw/2+22*S],22*S,outline=(250,250,248),width=16*S)
place(cup,880*S,330*S,20)

# eucalyptus sprig
sp=Image.new('RGBA',(260*S,420*S),(0,0,0,0)); d=ImageDraw.Draw(sp)
d.line([130*S,410*S,120*S,10*S],fill=(110,128,105),width=5*S)
for i in range(7):
    y=380*S-i*55*S; r=(34-i*2)*S
    for side in(-1,1):
        cx=125*S+side*(r+8*S); d.ellipse([cx-r,y-r*0.9,cx+r,y+r*0.9],fill=(132,160,140) if side<0 else (118,148,128))

place(sp,600*S,310*S,-75)
def idphoto(ok):
    w,h=170*S,218*S
    l=Image.new('RGBA',(w,h),(255,255,255,255)); d=ImageDraw.Draw(l)
    bgc=(236,240,244) if ok else (170,160,150)
    d.rectangle([10*S,10*S,w-10*S,h-10*S],fill=bgc)
    hc=(120,132,150) if ok else (90,84,80)
    if ok: d.ellipse([w/2-36*S,48*S,w/2+36*S,138*S],fill=hc); d.chord([w/2-70*S,140*S,w/2+70*S,280*S],180,360,fill=hc)
    else: d.ellipse([w/2-18*S,70*S,w/2+38*S,140*S],fill=hc); d.chord([w/2-40*S,140*S,w/2+80*S,250*S],180,360,fill=hc)
    return l
place(idphoto(True),345*S,235*S,-6)
place(idphoto(True),505*S,230*S,5)
# stamps / checks drawn on top
d=ImageDraw.Draw(img)
st=Image.new('RGBA',(220*S,70*S),(0,0,0,0)); sd=ImageDraw.Draw(st)
sd.rounded_rectangle([3*S,3*S,217*S,67*S],8*S,outline=(196,48,43,235),width=5*S)
f=inter(34,'Black'); tw=sd.textlength('REJECTED',font=f); sd.text((110*S-tw/2,13*S),'REJECTED',font=f,fill=(196,48,43,235))
c=Image.new('RGBA',(80*S,80*S),(0,0,0,0)); cd=ImageDraw.Draw(c); cd.ellipse([0,0,79*S,79*S],fill=(31,140,90,255))
cd.line([(20*S,42*S),(35*S,57*S),(61*S,26*S)],fill='white',width=9*S,joint='curve')
place(c,575*S,320*S,0)

d=ImageDraw.Draw(img)
# headline
y=415*S
f=lora(70,'Bold')
for line in ['Free passport &','visa photo maker']:
    tw=d.textlength(line,font=f); d.text((W/2-tw/2,y),line,font=f,fill=NAVY); y+=84*S
pill='100% free  \u00b7  your photo is never uploaded'; f=inter(30,'Bold'); tw=d.textlength(pill,font=f)
d.rounded_rectangle([W/2-tw/2-30*S,y+14*S,W/2+tw/2+30*S,y+72*S],29*S,fill=TEAL)
d.text((W/2-tw/2,y+24*S),pill,font=f,fill='white')
y+=100*S
rows=[('Price per photo','$7\u2013$9 online, $15+ in stores','Free'),
('Your photo','Uploaded to their server','Never leaves your phone'),
('Watermark','Until you pay','None'),
('Sign-up','Often needed','Not needed')]
cx0,cx1=50*S,W-50*S; hh=64*S; rh=104*S; ch=hh+len(rows)*rh+16*S
card=rr((cx1-cx0,ch),28*S,(255,255,255,246)); place(card,(cx0+cx1)/2,y+ch/2,0)
d=ImageDraw.Draw(img)
c1=cx0+30*S; c2=cx0+330*S; c3=cx0+620*S
d.rounded_rectangle([c3-18*S,y+10*S,cx1-12*S,y+ch-10*S],22*S,fill=(230,244,243))
f=inter(24,'Bold')
d.text((c2,y+22*S),'MOST PHOTO SITES',font=f,fill=MUT)
d.text((c3,y+22*S),'VISAPHOTOBOOTH',font=f,fill=TEAL)
yy=y+hh
def wraptext(t,f,mw):
    out=[];cur=''
    for w in t.split():
        tt=(cur+' '+w).strip()
        if d.textlength(tt,font=f)<=mw: cur=tt
        else: out.append(cur); cur=w
    out.append(cur); return out
for i,(a,b,c) in enumerate(rows):
    d.line([c1,yy,c3-30*S,yy],fill=(230,232,236),width=2*S)
    d.text((c1,yy+30*S),a,font=inter(27,'Bold'),fill=INK)
    fb=inter(24,'Medium'); L=wraptext(b,fb,230*S); ty=yy+(rh-len(L)*32*S)/2
    xx,xy=c2+4*S,ty+10*S; d.line([xx,xy,xx+14*S,xy+14*S],fill=(170,70,60),width=4*S); d.line([xx+14*S,xy,xx,xy+14*S],fill=(170,70,60),width=4*S)
    for l in L: d.text((c2+30*S,ty),l,font=fb,fill=(170,70,60)); ty+=32*S
    fc=inter(26,'Bold'); L=wraptext(c,fc,240*S); ty=yy+(rh-len(L)*34*S)/2
    for l in L: d.text((c3,ty),('\u2713 '+l) if l==L[0] else '   '+l,font=fc,fill=(20,110,80)); ty+=34*S
    yy+=rh
y=y+ch+34*S
extras=['Exact pixels & KB for online forms','4\u00d76 print sheet \u2013 whole family on one print','Sizes checked against official rules']
for e in extras:
    d.ellipse([110*S,y+6*S,142*S,y+38*S],fill=NAVY)
    d.line([(118*S,y+22*S),(124*S,y+29*S),(135*S,y+14*S)],fill='white',width=4*S)
    d.text((160*S,y+2*S),e,font=inter(28,'SemiBold'),fill=INK); y+=50*S
y+=22*S
bw2=W-120*S
d.rounded_rectangle([60*S,y,W-60*S,y+96*S],48*S,fill=NAVY)
t1='Make yours free \u2192 visaphotobooth.com'; f=inter(34,'Black'); tw=d.textlength(t1,font=f)
d.text((W/2-tw/2,y+27*S),t1,font=f,fill='white')
print('bottom',(y+96*S)/S)
img.convert('RGB').resize((1000,1500),Image.LANCZOS).save('/home/claude/pinwork/free-photo-maker-pin.png')
