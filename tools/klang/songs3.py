from land import *
from chor import *
ALL={}
def song(f): ALL[f.__name__]=f; return f
B8=lambda *a:' '.join(a)
@song
def greece():
    s=Song('greece','Sirtaki mit Accelerando',[(0,168),(32,174),(224,440),(256,440)],256,COIN['hm'],takt='4/4, von ganz langsam bis rasend schnell',bpm='84 bis 220',instr='Bouzouki, Baglamas, Gitarre, Akkordeon, Händeklatschen')
    A="A2d2{e}d2c2|d2f2e4|g2f2e2d2|c2e2d4|A2d2{e}d2c2|d2f2a4|b2a2g2f2|e2g2f2e2|"; A2="d2f2{g}f2e2|f2a2g4|b2a2g2f2|e2g2f4|d2a2{b}a2g2|f2a2g4|f2e2d2c2|d4d4|"; B="dfedcded|A2d2f2e2|gbagfgaf|e2g2f2e2|dfedcded|A2d2f2a2|bagfedcB|A2c2d4|"; C="f2afd2fd|e2gec2ec|g2bge2ge|f2afd2f2|f2afd2fd|g2bge2ge|agfedcde|d2d2d4|"
    c1='Dm Dm,A7 Gm A7,Dm Dm Dm Gm A7'; c2='Dm F,C Gm A7,Dm Dm F,C Dm,A7 Dm'; c3='Dm Dm Gm A7 Dm Dm Gm,E A7,Dm'; c4='Dm A7 Gm6 Dm Dm Gm6 A7 Dm'; c3='Dm Dm Gm A7 Dm Dm Gm A7,Dm'; k='Dhm'
    s.part('bou',(16,25),g=0,pan=-.05,rev=.25,trem=12.5,hp_=150,tr=0); s.part('bo8',(8,25),g=-5,pan=.1,rev=.22,trem=12.5,tr=-12); s.part('bo2',(16,25),g=-6,pan=.35,rev=.25,trem=12.5); s.part('git',24,g=-6,pan=-.4,rev=.14,strum=.012,leg=.55); s.part('bass',32,g=-4,rev=.07,hp_=38); s.part('bag',(16,25),g=-11,pan=.45,rev=.15,strum=.005,leg=.35)
    s.part('akk',21,'d',g=-3,pan=.3,rev=.22,hp_=140); s.part('vl',110,'d',g=-2,pan=-.3,rev=.3); s.part('str','vc','d',g=-8,rev=.35)
    for i,(m,c) in enumerate(((A,c1),(A2,c2),(B,c3),(C,c4))):
        at=i*64; s.mel('bou',m,at,.78,k=k,lead=True); s.mel('bo8',m,at,.65,k=k); s.second('bo2',m,c,at,.62,k=k,lo=3,hi=9); s.mel('akk',m,at,.62,k=k); s.mel('vl',m,at,.65,k=k)
        s.comp('git',c,'b.x.f.x.' if i<2 else 'bxxxfxxx',at,vel=.62,lo=55,bl=40); s.comp('bass',c,'b...f...' if i<2 else 'b.b.f.f.',at,vel=.78,bl=33); s.comp('bag',c,'..x...x.' if i<2 else '.x.x.x.x',at,vel=.6,lo=64); s.comp('str',c,'b-------',at,vel=.5,bl=45)
    s.drum({'tam':'x...x...'},0,16); s.drum({'tam':'x.x.x.x.','bodl':'x...x...'},128,16); s.drum({'clap':'..x...x.','bd':'X...x...'},0,16,stem='d'); s.drum({'clap':'.x.x.x.x','bd':'X.x.X.x.','tms':'xoxoxoxo','snl':'.x.x.x.x'},128,16,stem='d'); s.drum({'clap1':'..x...x.'},64,8); s.drum({'crash':'X'},0); s.drum({'crash':'x'},128); s.drum({'crash':'x'},192); s.drum({'crash':'X'},252)
    return s
@song
def canada():
    bl=[8,8,8,10]; s=Song('canada','Québecer Reel mit Fußrhythmus',472,408,COIN['dur'],bar=bl,takt='2/2 mit überzähligem Schlag („reel croche“)',bpm='118 in Halben',instr='Fiddle, Knopfakkordeon, Klavier, Fußklopfen, Löffel')
    A="d2fdAdfa|b2agf2ed|e2gecegb|agfed2fafd|d2fdAdfa|b2agf2ed|cdegaceg|fdecd2A2d2|"; B="a2d'afad'a|b2d'bgbd'b|a2c'aecea|gfedf2a2f2|a2d'afad'a|b2d'bgbd'b|agfecABc|d2fed2d2d2|"; C="g2bgdgbg|e2gec'2e2|d2fdafdf|g2agf2g2b2|g2bgdgbg|e2gec'2e2|dfafc'afd|g2gfg2g2g2|"
    cA='D G,D A7 D D G,D A7 D'; cB='D G A7 D D G A7 D'; cC='G C D7 G G C D7 G'
    s.part('fid',110,g=0,pan=.15,rev=.2,hp_=170); s.part('mel',21,g=-3,pan=-.25,rev=.15,hp_=160); s.part('pno',3,g=-5,pan=-.05,rev=.14,leg=.55,hp_=60); s.part('bass','bass',g=-6,rev=.06,hp_=38); s.part('git',25,g=-11,pan=.4,rev=.12,leg=.5,strum=.008)
    s.part('fi2',110,'d',g=-2,pan=-.35,rev=.2); s.part('mh','mundh','d',g=-4,pan=.35,rev=.25); s.part('ban',105,'d',g=-7,pan=.4,rev=.1)
    for i,(m,c,k) in enumerate(((A,cA,'D'),(A,cA,'D'),(B,cB,'D'),(B,cB,'D'),(C,cC,'G'),(C,cC,'G'))):
        at=i*68; s.mel('fid',m,at,.76,k=k,bar=bl,lead=True); s.mel('mel',m,at,.62,k=k,bar=bl) if i%2 or i>3 else s.comp('mel',c,['..x...x.']*3+['..x...x.x.'],at,bl,vel=.5,lo=62)
        s.second('fi2',m,c,at,.62,k=k,bar=bl,up=i in(0,1)); s.mel('mh',m,at,.6,k=k,bar=bl); s.comp('ban',c,['24625426']*3+['2462542624'],at,bl,vel=.6,lo=55)
        s.comp('pno',c,['b.x.f.x.']*3+['b.x.f.x.x.'],at,bl,vel=.65,lo=57,bl=36); s.comp('bass',c,['b...f...']*3+['b...f...b.'],at,bl,vel=.75,bl=31); s.comp('git',c,['.x.x.x.x']*3+['.x.x.x.x.x'],at,bl,vel=.55,lo=57)
    f='X.xxX.xx'*3+'X.xxX.xxX.'; s.drum({'boot':f},0,12); s.drum({'boot':f,'spoon':('x.xxx.xx'*3+'x.xxx.xxxx'),'foot':('X...X...'*3+'X...X...X.'),'snl':('..X...X.'*3+'..X...X.X.'),'tam':('x.x.x.x.'*3+'x.x.x.x.x.')},0,12,stem='d'); s.drum({'crash':'x'},0); s.drum({'crash':'x'},136); s.drum({'crash':'x'},272)
    return s
@song
def pampa():
    s=Song('pampa','Chacarera und Malambo',376,288,COIN['hm'],bar=6,takt='6/8 gegen 3/4',bpm='125',instr='Gitarren mit Rasgueado, Bombo legüero, Geige, Bandoneon, Zapateo')
    A="d2ef2a|g2fe3|e2fg2b|a2gf3|f2ga2d'|=c'2ba2g|f2ed2c|d3d3|"; A2="d2ef2a|g2fe3|e2fg2b|a2gf3|a2ab2a|g2ga2g|f2ed2c|d3d3|"; B="a2aa2b|=c'2ba3|g2gg2a|b2ag3|f2ff2g|a2gf3|e2fg2e|d3d3|"; M="DFAdAF|DFAdAF|GBdgdB|GBdgdB|AcegecEE".split('|'); M="DFAdAF|DFAdAF|GBdgdB|GBdgdB|Acegec|Acegec|dAFDFA|d3D3|"
    cA='Dm A7 Gm6 Dm F C7 A7 Dm'; c2='Dm A7 Gm6 Dm Dm Gm A7 Dm'; cB='F F Gm Gm Dm Dm A7 Dm'; cM='Dm Dm Gm Gm A7 A7 Dm Dm'; k='Dhm'
    s.part('vio',40,g=0,pan=.12,rev=.32,vib=(24,5.7,.18),slide=.6,mono=True,hp_=170); s.part('ban',23,g=0,pan=-.15,rev=.28,hp_=130); s.part('gi1',24,g=-3,pan=-.35,rev=.15,strum=.007,leg=.7); s.part('gi2',24,g=-4,pan=.38,rev=.16,leg=1.2); s.part('bass','bass',g=-5,rev=.08,hp_=38)
    s.part('vi2',40,'d',g=-3,pan=-.3,rev=.32,vib=(20,5.4,.2)); s.part('gi3',25,'d',g=-6,pan=.45,rev=.12,strum=.006,leg=.4); s.part('str','vln','d',g=-5,pan=.3,rev=.35)
    for i,(m,c) in enumerate(((A,cA),(A2,c2),(B,cB),(M,cM),(B,cB),(A2,c2))):
        at=i*48; w={2:'ban',4:'ban',3:'gi2'}.get(i,'vio'); s.mel(w,m,at,.8,k=k,lead=True)
        if i==3: s.mel('gi2',m,at,.6,k=k,tr=12); s.mel('str',"d6|f6|g6|b6|a6|g6|f3e3|d6|",at,.7,k=k)
        else: s.second('vi2',m,c,at,.62,k=k); s.mel('str',m,at,.6,tr=0,k=k); s.comp('gi2',c,'1.3.4.',at,vel=.5,lo=50)
        if i==4: s.second('vio',m,c,at,.6,k=k,up=True)
        s.comp('gi1',c,['b.xr.x','b.xx.r'],at,vel=.68,lo=52,bl=40); s.comp('bass',c,'b.f.b.',at,vel=.78,bl=33); s.comp('gi3',c,'x.xx.x',at,vel=.6,lo=57)
    s.drum({'surdo':'X..x..','rim':'..x..x','bodh':'....x.'},0,48); s.drum({'surdo':'X..X.x','rim':'x.xx.x','clap':'x.x.x.','boot':'xoxxox','shk':'x.xx.x'},0,48,stem='d'); s.drum({'boot':'XxxXxxX.X.X.'},144,4); s.drum({'boot':'XxXxXxXxxXxx','clap':'x..x..x.x.x.'},144,4,stem='d'); s.drum({'crash':'x'},0); s.drum({'crash':'x'},96); s.drum({'crash':'x'},192)
    return s
def didge(s,pat,a,b): # echte Didgeridoo-Aufnahme auf D gestimmt, im Takt an- und abschwellend
    src=[rd(f) for f in sorted(glob.glob(L+V+'Aerophones/Lip Aerophones/Didgeridoo/*Sus[28]*'))]; y=np.zeros((s.N,2)); K_=[]
    from pitch_fn import yin
    for x in src: f,_=yin(x.mean(1)[SR*3:],55,95); K_.append(rt_(x[int(.4*SR):],73.42/f))
    bars_=int((b-a)//8); x=np.concatenate([K_[i%2][int(.2*SR):int(10.5*SR)] for i in range(12)]); st=8/len(pat)
    for q in range(int((b-a)/st)):
        c=pat[q%len(pat)]; t0=s.T(a+q*st); t1=s.T((a+q*st)%s.n+st,True); n=int((t1-t0)*SR); i=int(t0*SR); u=np.arange(n)/n
        e={'.':.10+0*u,'x':.25+.75*np.exp(-u*2.2)*np.minimum(1,u/.06),'X':.35+.95*np.exp(-u*1.6)*np.minimum(1,u/.05),'w':.3+.6*np.sin(np.pi*u)}[c]; seg=x[i:i+n]
        br=bp(seg,500,1600)*{'X':1.6,'x':.7,'w':2.2,'.':0}[c]*(np.sin(np.pi*u)**2 if c=='w' else np.exp(-u*5))[:,None]
        z=np.arange(i,i+n)%s.N; y[z]+=(seg*.8+br)*e[:,None]
    g=np.ones(s.N); k=int(.15*SR); return y
def rt_(o,r): i=np.arange(0,len(o)-2,r); k=i.astype(int); f=(i-k)[:,None]; return o[k]*(1-f)+o[k+1]*f
@song
def outback():
    s=Song('outback','Bush Dance mit Didgeridoo',254,208,COIN['dur'],takt='4/4, mixolydisch',bpm='127',instr='Didgeridoo, Clapsticks, Concertina, Mundharmonika, Gitarre, Lagerphone')
    A="d2def2d2|e2edc2A2|d2efg2f2|e8|d2def2a2|g2fec2e2|d2edc2A2|d8|"; B="a2agf2d2|g2gfe2c2|f2fed2A2|c2d2e4|a2agf2d2|g2gfe2c2|d2efe2c2|d8|"
    cA='D C G C D C C D'; cB='D C D C D C C D'; k='Dmix'
    s.audio('didg',didge(s,'X.xwx.xxX.wxx.w.',0,208),g=-3,rev=.15,hp_=48); s.part('con',21,g=0,pan=.15,rev=.2,hp_=200); s.part('mh','mundh',g=-1,pan=-.15,rev=.35); s.part('git',25,g=-6,pan=-.35,rev=.14,strum=.01,leg=.7); s.part('bass','bass',g=-7,rev=.06,hp_=40)
    s.part('fid',110,'d',g=-1,pan=.25,rev=.25,hp_=170); s.part('ban',105,'d',g=-5,pan=.4,rev=.1); s.part('ko2',21,'d',g=-6,pan=-.3,rev=.2,hp_=200)
    for at,m,c,w in((16,A,cA,'con'),(80,B,cB,'mh'),(144,B,cB,'con')):
        s.mel(w,m,at,.76,k=k,lead=True); s.mel('fid',m,at,.68,k=k); s.second('ko2',m,c,at,.6,k=k,up=True); s.second('mh' if w=='con' else 'con',m,c,at,.45,k=k) if at>16 else None
        s.comp('git',c,'b.xuf.xu',at,vel=.62,lo=52,bl=40); s.comp('bass',c,'b...f...',at,vel=.75,bl=33); s.comp('ban',c,'24625426',at,vel=.6,lo=55)
    s.drum({'stick':'x...x...x...x...'},0,26,.5); s.drum({'stick':'x...x.x.x...x.x.','taiko':'x.......x.......'},0,2,.5,'d'); s.drum({'jing':'....x.......x...','foot':'x.......x.......'},16,24,.5); s.drum({'taiko':'X.....x.X.......','jing':'x.x.x.x.x.x.x.x.','tam':'....x.......x...','spoon':'x.xxx.xxx.xxx.xx','clap':'....x.......x...'},16,24,.5,'d'); s.drum({'crash':'x'},16); s.drum({'crash':'x'},80); s.drum({'crash':'x'},144)
    return s
@song
def india():
    s=Song('india','Raga Desh in Teental',[(0,296),(64,310),(160,360),(288,500)],288,[81,85,86,88,91,93,97,98],takt='Teental, 16 Schläge, wird schneller, endet mit Tihai',bpm='148 bis 250',instr='Sitar, Bansuri, Tanpura, Tabla, Sarangi, Zimbeln')
    AL="D4~E2G2|A4{=c}B2A2|G2kE2D4|z2D2E2G2|"; G1="d2dd=c2BA|B2AGFED2|E2G2A2cd|d2=cBA2G2|"; G2="A2c2d2d2|e2dcd4|f2e2d2=cB|A2BAG2FE|"; T="DEGAcdcd|=cBAGFEDE|GAcdefed|=cBAGFEDC|"; J1="AdddBddd|=cdddBddd|AdddGddd|EdddDddd|"; J2="GdddAddd|cddddddd|edcdBcAB|GAFGEFDE|"; TI="d4=cBAG|EGAcd2z2|z2EGAcd2|z4EGAc|"
    s.part('sit',104,g=0,pan=-.08,rev=.3,mono=True,vib=(16,5.5,.3),slide=1.1,leg=1.5,hp_=100); s.part('ban',73,g=-1,pan=.2,rev=.45,mono=True,vib=(26,4.8,.25),slide=1.2,tr=12); s.part('tan',104,g=-8,pan=-.35,rev=.35,leg=4,lp_=5200,hp_=60); s.part('ta2','tranh',g=-13,pan=.4,rev=.35,leg=4)
    s.part('sar',110,'d',g=-2,pan=.28,rev=.35,mono=True,slide=1.2,vib=(24,5.4,.2)); s.part('si2',104,'d',g=-4,pan=-.35,rev=.25,leg=1.2); s.part('san',15,'d',g=-5,pan=.4,rev=.3); s.part('str',(20,48),'d',g=-4,pan=-.25,rev=.35,slide=.7,mono=True)
    F=(AL,G1,G1,G2,G1,T,J1,J2,TI)
    for i,m in enumerate(F):
        at=i*32; s.mel('sit',m,at,.8,tr=0); 
        if i in(2,3,4): s.mel('ban',m,at,.7,tr=0)
        if i: s.mel('sar',m,at,.7) if i<6 else s.mel('san',m,at,.65,tr=12); s.mel('si2',m,at,.6,tr=12 if i<6 else 0)
        if i in(3,4,5,8): s.mel('str',m,at,.6)
    s.mel('str',"A8|B8|A8|G4F4|G8|c8|e4B4|G4E4|",192,.6)
    for q in range(0,288,8): s.raw('tan',q,2,57,.6); s.raw('tan',q+2,2,62,.55); s.raw('tan',q+4,2,62,.55); s.raw('tan',q+6,2,50,.65)
    th='DHHDDHHDDTTNNHHD' # Dha Dhin Dhin Dha | Dha Dhin Dhin Dha | Dha Tin Tin Ta | Ta Dhin Dhin Dha
    na=''.join({'D':'X...','N':'X...'}.get(c,'....') for c in th); ti=''.join('x...' if c in 'HT' else '....' for c in th); ge=''.join('X...' if c in 'DH' else '....' for c in th); te=''.join('..o.' if i%4 in(1,3) else '..oo' for i in range(16))
    s.drum({'na':na,'tin':ti,'ge':ge,'te':te},32,8,.5); s.drum({'ge':'x.......','tin':'....x...'},0,4,.5); s.drum({'manj':'x...'},32,64)
    s.drum({'te':'.oxo.oxo.oxoxoxo','na':'....x.......x.xx','gem':'x..x..x.x..x..x.'},32,16,.5,'d'); s.drum({'tms':'x.o.x.o.','coo':'x..x..x.','bodl':'x.......'},32,32,1,'d'); s.drum({'na':'xxx.xxx.','ge':'x...x...'},160,16,.5,'d'); s.drum({'crash':'x'},0); s.drum({'crash':'x'},160)
    return s
@song
def guilin():
    s=Song('guilin','Erhu und Guzheng',266,224,COIN['dur'],takt='2/4 im Galopp, Pentatonik',bpm='133',instr='Erhu, Guzheng, Dizi, Pipa, Hackbrett, Trommeln und Gongs')
    I_="a4b2a2|f8|e2f2a2b2|a8|"; A="d2efa2ba|f2ede4|b2abd'2ba|f2a2e4|d2efa2ba|f2edB2A2|B2def2ed|d8|"; B="aabafedB|d2efd4|eeefabaf|e2feB2A2|aabafedB|d2efa4|b2abf2ed|d4d4|"; C="d'2babb2d'2|a2fef4|b2afe2fa|b8|d'2e'd'b2ab|d'2baf2ef|a2fed2Bd|d8|"; C=C.replace("d'2babb2d'2","d'2bab2d'2")
    cI='D Bm A D'; cA='D A Bm A D Bm Bm D'; cB='D Bm A A D D Bm D'; cC='Bm D A Bm Bm D Bm D'
    s.part('erhu',40,g=0,pan=-.08,rev=.35,mono=True,vib=(42,6.0,.12),slide=1.3,leg=1.02,hp_=200,lp_=6500); s.part('dizi',72,g=-1,pan=.22,rev=.35,vib=(18,5.6,.2),mono=True,slide=.5); s.part('zhe','tranh',g=-4,pan=-.4,rev=.3,leg=2); s.part('pipa',106,g=-6,pan=.4,rev=.2,trem=14); s.part('yang',15,g=-8,pan=.3,rev=.3); s.part('bass','vcpz',g=-7,pan=0,rev=.15,hp_=42)
    s.part('str','vln','d',g=-2,pan=-.25,rev=.35); s.part('pi2',106,'d',g=-4,pan=-.35,rev=.15); s.part('spi','vlasp','d',g=-7,pan=.25,rev=.22); s.part('suo',111,'d',g=-6,pan=.2,rev=.35,hp_=250)
    s.mel('dizi',I_,0,.72,tr=0,lead=True); s.mel('erhu',A,32,.78,lead=True); s.mel('dizi',B,96,.76,lead=True); s.mel('erhu',C,160,.82,lead=True); s.mel('dizi',C,160,.55); s.mel('pipa',A,32,.5); s.mel('pipa',B,96,.6); s.mel('erhu',B,96,.6,tr=-12); s.mel('yang',C,160,.6)
    for at,m in((32,A),(96,B),(160,C)): s.mel('str',m,at,.68); s.mel('suo',m,at,.5)
    c=B8(cI,cA,cB,cC); s.comp('zhe',c,'1.2.3.4.',0,vel=.55,lo=57); s.comp('zhe',B8(cA,cB,cC),'.....345',32,vel=.45,lo=62); s.comp('bass',c,'b...f...',0,vel=.72,bl=38); s.comp('yang',B8(cA,cB),'35243524',32,vel=.45,lo=64); s.comp('pi2',B8(cA,cB,cC),'b.bbb.bb',32,vel=.62,bl=50); s.comp('spi',B8(cA,cB,cC),'1.111.112.222.33',32,step=.5,vel=.58,lo=50)
    gl_=[rt_(x,2**(3/12)) for x in (rd(f) for f in sorted(glob.glob(L+'VCSL/Chordophones/Zithers/Dan Tranh/Gliss/*Med_mf*')))]; y=np.zeros((s.N,2))
    for q,(p,i) in enumerate(((0,0),(16,1),(30,1),(92,1),(158,1),(190,0),(218,0))): x=trim(gl_[i%len(gl_)])[:int(2.2*SR)]; j=(int(s.T(p)*SR)+np.arange(len(x)))%s.N; y[j]+=fade_(x)
    s.audio('glis',y,g=-7,pan=-.3,rev=.4,hp_=150)
    s.drum({'wood':'x.xxx.xxx.xxx.xx','bodl':'x.......x.......'},32,24,.5); s.drum({'gongs':'x'},0); s.drum({'gong':'x'},0); s.drum({'hb':'x'},8); s.drum({'tom':'X..xx.x.X..xx.xx','toml':'X.......X.......','ck':'x...x...x...x...','woodl':'x.x.x.x.x.x.x.x.'},32,24,.5,'d')
    for q in (32,64,96,128,160,192): s.drum({'gongs':'x...x.x.'},q,1,1,'d'); 
    s.drum({'crash':'x'},32); s.drum({'crash':'x'},96); s.drum({'crash':'x'},160)
    return s
def fade_(x): x=x.copy(); n=int(.5*SR); x[-n:]*=np.linspace(1,0,n)[:,None]**2; return x
@song
def forest():
    s=Song('forest','Ratschenitza, der 7/8-Tanz vom Balkan',428,364,COIN['nik'],bar=7,takt='7/8 (2+2+3)',bpm='214 in Achteln-Paaren',instr='Frauenchor auf Bulgarisch, Kaval, Gadulka, Tambura, Dudelsack, Tapan, Zauberglöckchen')
    A="d2efgfe|d2efg3|a2gfefg|f2e2d3|a2abc'ba|g2gabag|f2gagfe|d2d2d3|"; B="a4a3|b2a2g3|a4f3|e7|d4e3|f2g2a3|g2f2e3|d7|"; C="dedfgag|efefgfe|dfgabag|a2a2a3|c'bagagf|gfedefg|fedcdef|d2d2d3|"
    cA='Dm E Dm Dm Am E Dm Dm'; cB='Dm E Dm Am Dm Dm E Dm'; cC='Dm E Dm Am Am E Dm Dm'; k='Dnik'
    s.part('kav',75,g=0,pan=.1,rev=.45,mono=True,vib=(16,5.4,.2),slide=.5,hp_=220); s.part('gad',110,g=-4,pan=-.25,rev=.35); s.part('tamb',(8,25),g=-5,pan=-.38,rev=.18,strum=.006,leg=.55); s.part('akk',21,g=-2,pan=.2,rev=.25,hp_=150); s.part('bass','bass',g=-5,rev=.1,hp_=38); s.part('cel',8,g=-9,pan=.42,rev=.6)
    s.part('gai',109,'d',g=-2,pan=.22,rev=.28,hp_=200); s.part('str','vln','d',g=-2,pan=-.3,rev=.4); s.part('spi','vcsp','d',g=-7,pan=.3,rev=.2); s.part('kl',71,'d',g=-5,pan=.35,rev=.3)
    s.comp('cel','Dm Dm Dm Dm','5432345',0,vel=.55,lo=74)
    for i,(m,c) in enumerate(((A,cA),(A,cA),(B,cB),(C,cC),(C,cC),(A,cA))):
        at=28+i*56
        if m is B: lead_(s,m,at,k); s.comp('cel',c,'5432345',at,vel=.55,lo=74); s.mel('str',m,at,.65,k=k); s.mel('kav',"z7|z7|z7|e2fgaba|z7|z7|z7|d2efgag|",at,.6,k=k)
        else:
            s.mel('kav' if m is A else 'akk',m,at,.78,k=k,lead=True); s.mel('gad',m,at,.65,k=k,tr=0); s.mel('gai',m,at,.65,k=k); s.mel('str',m,at,.62,k=k); s.second('kl',m,c,at,.6,k=k)
            if i==5: s.comp('cel',c,'5432345',at,vel=.5,lo=74)
    c=B8('Dm Dm Dm Dm',cA,cA,cB,cC,cC,cA); s.comp('tamb',c,'b.x.bxx',0,vel=.62,lo=55,bl=45); s.comp('bass',c,'b.f.b..',0,vel=.78,bl=33); s.comp('spi',c,'b.b.bbb',0,vel=.6,bl=43)
    # „Конче, бързо мое, лети през гори, през поля, към зора“ (Pferdchen, mein schnelles, flieg durch Wälder, durch Felder, der Morgenröte entgegen)
    b1=score(s,B,'k.o.n ch.e b.ax.r z.o m.o e l.e t.i p.r.e.z g.o r.i p.r.e.z p.o lj.a k.ax.m z.o r.a',140,k=k,tr=-12); b2=zweite(s,b1,cB,140,3,8); i0=akkorde(s,'D5 D5 D5 D5',0,62,2,v='oh'); e0=akkorde(s,cA,308,62,2,v='ah')
    chor(s,'chor',[('SA',b1),('A',b2)],'bg',{0:[(-.05,-.3,1,0,9),(.12,.1,.9,8,14),(-.2,.35,.8,14,14)],1:[(-.1,.2,1,5,12)]},real=.9,text=1,dyn='f',g=0,rev=.55,hp_=130)
    chor(s,'chorton',[('SA',i0[1]+e0[1]),('A',i0[0]+e0[0])],dyn='mf',g=-6,rev=.6,hp_=130)
    s.drum({'bodl':'X.x.X..','rim':'.x.x.xx'},0,52); s.drum({'bd':'X...X..','surdom':'x.x.x.x','dum':'X.x.X..','tek':'.x.x.xx','clap':'x.x.x..','tms':'x.x.x.x'},28,48,stem='d'); s.drum({'hb':'x'},0); s.drum({'hb':'x'},14); s.drum({'hb':'x'},140); s.drum({'crash':'x'},28); s.drum({'crash':'x'},140); s.drum({'crash':'x'},196)
    return s
@song
def clouds():
    s=Song('clouds','Schwebender Himmelswalzer',336,280,COIN['lyd'],bar=10,takt='5/4 (3+3+2+2), lydisch',bpm='168',instr='Spieluhr, Celesta, Harfe, Flöte, Chor, Handglocken, Streicher')
    A="a3g3f2e2|d6A4|a3b3c'2b2|a10|f3a3g2f2|e6c4|d3e3f2g2|a10|"; B="d'3c'3b2a2|b6g4|c'3b3a2g2|f10|d'3c'3b2a2|e'6d'4|c'3b3g2b2|a10|"
    cA='D D A D Bm A E A'; cB='Bm E A D Bm A E A'; cC='D E D E'; k='Dlyd'
    s.part('spi',10,g=0,pan=.12,rev=.5,tr=12,leg=1.5); s.part('cel',8,g=-3,pan=-.2,rev=.5,leg=1.4); s.part('fl',73,g=-1,pan=.05,rev=.5,vib=(16,5.2,.3)); s.part('hf','harp',g=-3,pan=-.35,rev=.4); s.part('str',49,g=-10,pan=-.1,rev=.5); s.part('hg','chimes',g=-9,pan=.4,rev=.7); s.part('ba','vcpz',g=-7,rev=.25,hp_=40)
    s.part('vl','vln','d',g=-1,pan=-.25,rev=.5); s.part('pz','vlnpz','d',g=-5,pan=.35,rev=.35); s.part('hr','horn','d',g=-4,pan=.3,rev=.5); s.part('glo','glock','d',g=-8,pan=.4,rev=.5)
    s.comp('cel','D E D E','1353214353',0,vel=.55,lo=74)
    for i,(m,c) in enumerate(((A,cA),(B,cB),(A,cA))):
        at=40+i*80; s.mel('fl' if i==1 else 'spi',m,at,.76,k=k,lead=True); s.mel('cel',m,at,.6,k=k,tr=0); s.mel('vl',m,at,.7,k=k); s.second('hr',m,c,at,.6,tr=-12,k=k); s.mel('glo',m,at,.5,tr=12,k=k)
        if i==2: s.mel('fl',m,at,.55,k=k); 
        if i==1: s.mel('spi',"a10|b10|c'10|a10|b10|c'10|b10|a10|",at,.45,k=k)
    c=B8(cC,cA,cB,cA); s.comp('hf',c,'1354635435',0,vel=.55,lo=50); ak=akkorde(s,c,0,lo=54,n=4,v=['oo']*12+['ah']*8+['oo']*8); chor(s,'chor',[('S',ak[3]),('A',ak[2]),('T',ak[1]),('B',ak[0])],dyn='p',g=-6,rev=.6,hp_=110); s.comp('str',c,'x---------',0,vel=.5,lo=50,n=4); s.comp('ba',c,'b..f..b.f.',0,vel=.68,bl=38); s.comp('pz',c,'x..x..x.x.',0,vel=.58,lo=62)
    s.mel('hg',"d'10|z10|a10|z10|",0,.6); 
    for q in range(40,280,40): s.mel('hg',"a10|z10|",q,.45)
    s.drum({'shk':'x..x..x.x.'},40,24); s.drum({'jing':'x..x..x.x.','taiko':'x.....x...','shk':'xooxooxoxo','bodm':'x..x..x.x.','trio':'x.........'},0,28,stem='d'); s.drum({'hb':'x'},0); s.drum({'hb':'x'},120); s.drum({'fing':'x'},40); s.drum({'crash':'x'},120)
    return s
