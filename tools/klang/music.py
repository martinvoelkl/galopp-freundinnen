import sys
from seq import *
I=load(); K=perc(); OUT=KLANG+'/work/'
CH=lambda s:[P(x) for x in s.split()]
def swell(L,i,beat,v): # Beckenwirbel: der Höhepunkt liegt genau auf der Eins
    o=K['cres'][i]; e=np.sqrt(np.convolve((o**2).mean(1),np.ones(2048)/2048,'same')); pk=np.argmax(e)/SR; n=int((pk+1.6)*SR); o=o[:n].copy(); q=int(1.2*SR); o[-q:]*=np.linspace(1,0,q)[:,None]**2; L.one(o,beat-pk/L.spb,v,'cym',hum=0)
def air(x,db=5,f=3800): # Höhen anheben, ohne Naht
    return x+circ(x,lambda y:hp(y,f,1))*(10**(db/20)-1)
TF={}
for i,l in K['timp'].items(): # Pauken stimmen: Hauptton messen
    r=[]
    for a in l:
        x=a.mean(1)[int(.08*SR):int(.9*SR)]; sp=np.abs(np.fft.rfft(x*np.hanning(len(x)),1<<18)); f=np.fft.rfftfreq(1<<18,1/SR); m=(f>60)&(f<240); r.append(69+12*np.log2(f[m][np.argmax(sp[m])]/440))
    TF[i]=r
print('Pauken',{i:[round(x,1) for x in r] for i,r in TF.items()})
def timp(L,midi,beat,v,bus='timp',p=-.05,rr=0): # Paukenton in Tonhöhe
    while midi<40: midi+=12
    while midi>52: midi-=12
    i=min(TF,key=lambda q:abs(TF[q][0]-midi)); j=rr%len(TF[i]); L.one(K['timp'][i][j],beat,v,bus,p=p,rate=2**((midi-TF[i][j])/12))
def harp_arp(L,ins,bar,notes,pat,vel=.55,step=.5,**k):
    for i,n in enumerate(pat):
        if n is None: continue
        L.note(ins,notes[n],bar*4+i*step,step*2.6,vel*(1.12 if i%4==0 else .92 if i%2==0 else .8),**k)
# ------------------------------------------------------------------ Stall & Menü: G-Dur, 96
def menu():
    L=Loop(I,96,32,seed=4)
    G=['G','D/F#','Em','C','G/B','C','Am7','D', 'G','D/F#','Em','C','G/B','C','D','G', 'Em','C','G','D','Em','C','Am7','D', 'G','D/F#','Em','C','G/B','C','D7','G']
    V={'G':('G2','G3 D4 G4 B4 D5'),'D/F#':('F#2','F#3 D4 F#4 A4 D5'),'Em':('E2','E3 B3 E4 G4 B4'),'C':('C3','C3 G3 E4 G4 C5'),'G/B':('B2','B3 D4 G4 B4 D5'),'Am7':('A2','A3 C4 E4 G4 C5'),'D':('D3','D3 A3 D4 F#4 A4'),'D7':('D3','D3 A3 C4 F#4 A4')}
    A1="D5:1.5 E5:.5 D5:1 B4:1 | A4:2.5 r:.5 A4:1 | B4:1.5 C5:.5 B4:1 G4:1 | G4:3 r:1 | D5:1.5 E5:.5 D5:1 G5:1 | E5:1.5 D5:.5 C5:1 E5:1 | C5:1.5 B4:.5 A4:1 C5:1 | B4:.5 A4:2.5 r:1"
    A2="D5:1.5 E5:.5 D5:1 B4:1 | A4:2.5 r:.5 A4:1 | B4:1.5 C5:.5 B4:1 G4:1 | G4:3 r:1 | D5:1.5 E5:.5 G5:1 D5:1 | E5:1.5 D5:.5 C5:1 B4:1 | A4:1.5 B4:.5 C5:1 A4:1 | G4:3 r:1"
    BB="G5:2 F#5:1 E5:1 | E5:1.5 D5:.5 E5:2 | D5:2 B4:1 D5:1 | A4:3 r:1 | B4:1 E5:1 G5:1.5 F#5:.5 | E5:2 G5:1 E5:1 | C5:1.5 D5:.5 E5:1 C5:1 | D5:3 r:1"
    for b,c in enumerate(G):
        bs,vo=V[c]; vo=CH(vo); sec=b//8
        harp_arp(L,'harp',b,vo,[0,2,3,2,4,3,2,1] if b%2==0 else [0,1,3,2,4,2,3,1],.5+.05*(sec>=2),p=-.35)
        # Kalimba tupft Gegenrhythmus
        if sec>=1:
            for bt,n in ([(1.5,3),(2.5,4),(3.5,3)] if b%2==0 else [(.5,4),(1.5,3),(3,4)]): L.note('kalimba',vo[n],b*4+bt,.6,.42,p=.45)
        # Zupfbass
        r=P(bs); r=r if r<48 else r-12
        L.note('bass',r,b*4,1.6,.62)
        if sec>=1: L.note('bass',r+(7 if c not in('D/F#','G/B') else (8 if c=='G/B' else 8)) if r+8<56 else r,b*4+2,1.2,.45); 
        if sec==3 or (sec==1 and b%4==3): L.note('bass',r,b*4+3.5,.4,.38)
        # Streicherteppich
        if sec>=1:
            v=.3+.08*(sec==2)+.05*(sec==3)
            L.note('vc',P(bs)+(0 if P(bs)>=43 else 12),b*4,4.05,v,p=.25); 
            L.note('vla',vo[2] if vo[2]>=55 else vo[2]+12,b*4,4.05,v*.9,p=.12); L.note('vln',vo[3],b*4,4.05,v*.85,p=-.2)
            if sec>=2: L.note('vln',vo[4],b*4,4.05,v*.7,p=-.3,bus='vln')
        # leises Schlagwerk
        if sec>=1:
            for i in range(8): L.one(K['shD' if i%2==0 else 'shU'][(b+i)%len(K['shU'])],b*4+i*.5,[.5,.2,.33,.2,.46,.2,.36,.26][i],'shk',p=.5)
        if sec>=2:
            L.one(K['framem'][b%4],b*4,.6,'drum',p=-.05); L.one(K['framem'][(b+1)%4],b*4+2.5,.34,'drum'); L.one(K['caj3'][b%len(K['caj3'])],b*4+1,.22,'drum',p=.1); L.one(K['caj3'][(b+2)%len(K['caj3'])],b*4+3,.26,'drum',p=.1)
        if b%8==0: L.one(K['tri'][b%len(K['tri'])],b*4,.22,'shk',p=.6)
    # Melodie: erst Flöte allein, dann mit Glöckchen, Mittelteil Geigen, Schluss alle
    L.line('flute',A1,0,.55,p=.05); L.line('flute',A2,32,.6,p=.05)
    L.line('vln',BB,64,.62,bus='mel',p=-.12); L.line('flute',BB,64,.42,tr=0,p=.12)
    L.line('flute',A2,96,.62,p=.05); L.line('vln',A2,96,.5,bus='mel',p=-.12)
    for st,tx,v in ((32,A2,.24),(96,A2,.3)):
        L.line('glock',tx,st,v,tr=12,p=.3)
    for b in (4*4+3,12*4+3,28*4+3): pass
    # kleine Harfenläufe an den Nahtstellen
    for bar,ns in ((7,'D4 F#4 A4 C5 D5 F#5'),(15,'B4 D5 E5 G5 B5'),(23,'D4 F#4 A4 C5 D5 F#5 A5'),(31,'D5 G5 B5 D6 G6')):
        n=CH(ns); 
        for i,x in enumerate(n): L.note('harp',x,bar*4+3+i/len(n),1.5,.42+.03*i,p=-.2)
    cfg=dict(harp=dict(g=-1,rev=.3,hp=70),kalimba=dict(g=-2,rev=.35,hp=180),bass=dict(g=1,rev=.08,hp=38),vc=dict(g=-9,rev=.45,hp=60),vla=dict(g=-16,rev=.5,hp=140),vln=dict(g=-14,rev=.5,hp=180),bite=dict(g=-7,rev=.35,hp=300),mel=dict(g=-3.5,rev=.45,hp=180),flute=dict(g=1,rev=.4,hp=220),glock=dict(g=-5,rev=.45,hp=500),shk=dict(g=-9,rev=.18,hp=700),drum=dict(g=0,rev=.2,hp=45))
    # Schellen-Spur für den Dezember, exakt gleich lang
    J=Loop(I,96,8,seed=9)
    for b in range(8):
        for i in range(8): J.one(K['sleigh'][(b*3+i)%len(K['sleigh'])],b*4+i*.5,[.8,.3,.6,.3,.75,.3,.6,.42][i],'sl',p=.25*(-1)**i*.6)
        if b%4==3: 
            for i,n in enumerate(CH('G5 D5 B4 G4')): pass
    for bar,ns in ((3,'D6 G6'),(7,'B5 D6 G6')):
        for i,n in enumerate(CH(ns)): J.note('chimes',n,bar*4+2+i*.5,2,.35,p=-.3)
    return L,cfg,J,dict(sl=dict(g=-6,rev=.25,hp=900),chimes=dict(g=-12,rev=.5,hp=400))
# ------------------------------------------------------------------ Rennen: D-Dur, 138
def race():
    B=Loop(I,138,32,seed=7); D=Loop(I,138,32,seed=8)
    G=['D','Bm','G','A','D/F#','G','A','D', 'D','Bm','G','A','D/F#','G','A','D', 'Bm','G','D','A','Bm','G','Em','A', 'D','Bm','G','A','D/F#','G','A','D']
    V={'D':('D2','D3 A3 D4 F#4 A4'),'Bm':('B1','B2 F#3 D4 F#4 B4'),'G':('G2','G2 D3 D4 G4 B4'),'A':('A1','A2 E3 C#4 E4 A4'),'D/F#':('F#2','F#2 D3 D4 F#4 A4'),'Em':('E2','E3 B3 E4 G4 B4')}
    A1="D5:1 F#5:.5 G5:.5 A5:2 | B5:1 A5:.5 F#5:.5 F#5:2 | G5:1 B5:.5 A5:.5 G5:1 D5:1 | E5:3 r:.5 A4:.5 | D5:1 F#5:.5 G5:.5 A5:2 | B5:1 D6:.5 B5:.5 A5:1 G5:1 | E5:1 F#5:.5 G5:.5 E5:1 C#5:1 | D5:3 r:.5 A4:.5"
    BB="F#5:1.5 E5:.5 D5:1 F#5:1 | G5:1.5 F#5:.5 G5:2 | A5:1.5 G5:.5 F#5:1 A5:1 | E5:3 r:1 | F#5:1.5 E5:.5 D5:1 B5:1 | B5:1 A5:.5 G5:.5 A5:1 B5:1 | G5:1 A5:.5 G5:.5 F#5:1 E5:1 | E5:2 C#5:1 E5:1"
    for b,c in enumerate(G):
        bs,vo=V[c]; vo=CH(vo); r=P(bs); sec=b//8; low=vo[0] if vo[0]>=43 else vo[0]
        # Galopp-Figur: kurz-kurz-lang, wie der Hufschlag
        for q in range(4):
            for off,v in ((0,.72),(.5,.5),(.75,.42)): 
                n=low if (q%2==0 or off==0) else vo[1]
                B.note('vcsp',n,b*4+q+off,.24,v*(1.1 if q==0 else .95),p=.3,hum=.004)
                B.note('vlasp',vo[2] if off==0 else vo[1]+12 if vo[1]+12<69 else vo[2],b*4+q+off,.22,v*.75,p=.1,hum=.004)
        B.note('bass',r if r>=28 else r+12,b*4,.9,.72,hum=.003); B.note('bass',r+12 if r<36 else r,b*4+1.5,.45,.5); B.note('bass',r if r>=28 else r+12,b*4+2,.9,.62); B.note('bass',(r+7) if r+7<52 else r,b*4+3,.8,.52)
        # Zupfinstrument auf Achteln (Volkstanz)
        for i in range(8):
            B.note('strum',vo[[2,3,4,3,2,4,3,4][i]]+(0 if i%4 else 0),b*4+i*.5,.5,[.62,.4,.52,.4,.58,.4,.52,.44][i],p=-.4)
        if sec!=0:
            B.note('horn',vo[2],b*4,3.9,.33,p=.35); B.note('horn',vo[3] if vo[3]<70 else vo[3]-12,b*4,3.9,.3,p=.25)
        for i in range(8): B.one(K['shD' if i%2==0 else 'shU'][(b+i)%len(K['shU'])],b*4+i*.5,[.55,.28,.42,.28,.52,.28,.42,.34][i],'shk',p=.45)
        B.one(K['caj1'][b%2],b*4,.5,'drum'); B.one(K['caj1'][(b+1)%2],b*4+2,.42,'drum'); B.one(K['caj1'][b%2],b*4+2.75,.24,'drum')
        # ---- Tempo-Spur
        for q in range(4):
            for off,v in ((0,.8),(.5,.55),(.75,.5)):
                D.note('vlnsp',vo[4] if q%2==0 else vo[3]+12 if vo[3]+12<82 else vo[3],b*4+q+off,.22,v*.8,p=-.3,hum=.004)
        D.one(K['bd'][4+b%2],b*4,.95,'big'); D.one(K['bd'][4+(b+1)%2],b*4+2,.7,'big'); D.one(K['bd'][2+b%2],b*4+2.75,.42,'big'); D.one(K['bd'][2],b*4+3.5,.3 if b%2 else 0,'big')
        for q in (1,3): D.one(K['clap'][(b*2+q)%6],b*4+q,.55,'clap',p=.15); D.one(K['clap'][(b*2+q+3)%6],b*4+q,.4,'clap',p=-.3,hum=.009); D.one(K['tamb'][q%len(K['tamb'])],b*4+q,.42,'tam',p=.4)
        for i in range(8): D.one(K['tshake'][i%2] if K['tshake'] else K['shD'][0],b*4+i*.5,[.3,.18,.24,.18,.3,.18,.24,.2][i],'tam',p=.4)
        for n,v,p in ((vo[2]+0,.55,.3),(vo[3],.5,.2)): D.note('hornst',n if n<70 else n-12,b*4,.5,v,p=p); D.note('hornst',n if n<70 else n-12,b*4+2.5,.4,v*.8,p=p)
        D.note('trpst',vo[4],b*4,.4,.45,p=-.15); D.note('trpst',vo[3]+12 if vo[3]+12<79 else vo[3],b*4+2.5,.35,.38,p=-.1)
        if b%8==7: swell(D,1,b*4+4,.5)
        if b%8==0: D.one(K['fing'][0],b*4,.4,'tam',p=.5)
    # Melodie: Flöte+Zupfgeigen in der Grundspur, volle Geigen und Glocken in der Tempospur
    for st,tx,v in ((0,A1,.6),(32,A1,.66),(64,BB,.64),(96,A1,.7)):
        B.line('flute',tx,st,v,p=.08,hum=.004); B.line('vlnpz',tx,st,v*.8,p=-.1,hum=.004)
        if st in(32,96): D.line('vln',tx,st,.75,bus='mel',p=-.15,hum=.004)
        if st==64: D.line('vln',tx,st,.75,bus='mel',p=-.15,hum=.004); D.line('horn',tx,st,.55,tr=-12,bus='hmel',p=.3)
        if st==96: D.line('trp',tx,st,.5,tr=0,bus='trp',p=.1); D.line('horn',tx,st,.5,tr=-12,bus='hmel',p=.3)
        D.line('glock',tx,st,.3,tr=12,p=.35,hum=.004)
    # Pauken in den Überleitungen
    for bar in (7,15,23,31):
        for i in range(8): timp(D,P('A2') if bar!=31 and bar!=15 and bar!=7 else P('D3') if i<4 else P('A2'),bar*4+2+i*.25,.25+.07*i,rr=i)
    cb=dict(vcsp=dict(g=-3,rev=.28,hp=60),vlasp=dict(g=-6,rev=.3,hp=140),bass=dict(g=1,rev=.06,hp=36),strum=dict(g=-3.5,rev=.22,hp=160),horn=dict(g=-7,rev=.5,hp=90),shk=dict(g=-10,rev=.15,hp=800),drum=dict(g=1,rev=.15,hp=45),flute=dict(g=-1,rev=.38,hp=220),vlnpz=dict(g=-4,rev=.35,hp=180))
    cd=dict(vlnsp=dict(g=-8,rev=.3,hp=190),big=dict(g=-1,rev=.22,hp=36),clap=dict(g=-2,rev=.35,hp=350),tam=dict(g=-10,rev=.25,hp=900),hornst=dict(g=-4,rev=.4,hp=90),trpst=dict(g=-4,rev=.4,hp=200),cym=dict(g=-5,rev=.3,hp=300),bite=dict(g=-6,rev=.35,hp=300),mel=dict(g=-3.5,rev=.42,hp=190),hmel=dict(g=-6,rev=.45,hp=90),trp=dict(g=-7,rev=.4,hp=220),glock=dict(g=-7,rev=.4,hp=600),timp=dict(g=0,rev=.3,hp=45))
    return B,cb,D,cd
# ------------------------------------------------------------------ Bosspferde: h-Moll, 146
def boss():
    B=Loop(I,146,24,seed=17)
    G=['Bm','Bm','G','F#','Bm','G','Em','F#', 'Bm','D','G','F#','Em','G','F#','F#', 'G','A','Bm','Bm','G','Em','F#','F#']
    V={'Bm':('B1','B2 F#3 D4 F#4 B4'),'G':('G1','G2 D3 D4 G4 B4'),'F#':('F#1','F#2 C#3 C#4 F#4 A#4'),'Em':('E1','E2 B2 E4 G4 B4'),'D':('D2','D3 A3 D4 F#4 A4'),'A':('A1','A2 E3 C#4 E4 A4')}
    T1="B3:1.5 C#4:.5 D4:1 F#4:1 | F#4:3 E4:.5 D4:.5 | D4:1.5 C#4:.5 B3:1 D4:1 | C#4:3 r:1 | B3:1.5 C#4:.5 D4:1 F#4:1 | G4:2 F#4:1 D4:1 | E4:1.5 F#4:.5 G4:1 E4:1 | F#4:3 r:1"
    T2="B4:1.5 C#5:.5 D5:1 F#5:1 | F#5:2 E5:1 D5:1 | G5:1.5 F#5:.5 D5:1 B4:1 | C#5:3 r:1 | E5:1.5 F#5:.5 G5:1 B5:1 | B5:1.5 A5:.5 G5:1 D5:1 | C#5:1.5 D5:.5 E5:1 C#5:1 | F#5:3 r:1"
    T3="G5:2 B5:1 A5:1 | A5:1.5 B5:.5 A5:2 | F#5:2 B5:1 A5:1 | F#5:3 r:1 | G5:2 D5:1 G5:1 | G5:1.5 F#5:.5 E5:2 | F#5:1 E5:1 D5:1 C#5:1 | C#5:3 r:1"
    for b,c in enumerate(G):
        bs,vo=V[c]; vo=CH(vo); r=P(bs)
        for q in range(4):
            for off,v in ((0,.85),(.5,.55),(.75,.55)):
                B.note('vcsp',max(36,vo[0]) if off==0 or q%2==0 else vo[1] if vo[1]>=43 else vo[1]+12,b*4+q+off,.22,v,p=.3,hum=.004)
                B.note('vlasp',vo[2],b*4+q+off,.22,v*.8,p=.1,hum=.004)
                if b>=8: B.note('vlnsp',[vo[4],vo[3]][q%2],b*4+q+off,.22,v*.7,p=-.3,hum=.004)
        B.note('bass',r if r>=28 else r+12,b*4,1.6,.85); B.note('bass',r if r>=28 else r+12,b*4+2,1.4,.7)
        B.one(K['bd'][4+b%2],b*4,1,'big'); B.one(K['bd'][4],b*4+1.5,.5,'big'); B.one(K['bd'][5],b*4+2,.8,'big')
        timp(B,r,b*4,.6,rr=b)
        if b%2: 
            for i,t in enumerate((3,3.25,3.5,3.75)): timp(B,r if i<2 else r,b*4+t,.35+.1*i,rr=i)
        if b>=8:
            for q in (1,3): B.one(K['caj2'][(b+q)%len(K['caj2'])],b*4+q,.5,'sn'); B.one(K['tamb'][0],b*4+q,.3,'sn',p=.4)
        for n in (vo[2],vo[3]): B.note('hornst',n if n<70 else n-12,b*4,.5,.6,p=.35)
        if b>=16: B.note('horn',vo[2],b*4,3.8,.4,p=.35); B.note('vla',vo[3],b*4,4,.4,p=.1)
        if b%8==7: swell(B,1,b*4+4,.55)
    B.line('horn',T1,0,.72,bus='hm',p=.15); B.line('vc',T1,0,.6,bus='vcm',p=.2)
    B.line('vln',T2,32,.78,bus='mel',p=-.15); B.line('horn',T2,32,.6,tr=-12,bus='hm',p=.2)
    B.line('vln',T3,64,.8,bus='mel',p=-.15); B.line('trp',T3,64,.55,bus='tr',p=.1); B.line('glock',T3,64,.3,tr=12,p=.35)
    return B,dict(vcsp=dict(g=-1,rev=.25,hp=55),vlasp=dict(g=-5,rev=.3,hp=140),vlnsp=dict(g=-9,rev=.3,hp=190),bass=dict(g=1,rev=.06,hp=36),big=dict(g=-1,rev=.25,hp=34),timp=dict(g=-2,rev=.3,hp=45),sn=dict(g=-3,rev=.3,hp=150),hornst=dict(g=-3,rev=.4,hp=90),horn=dict(g=-5,rev=.5,hp=90),vla=dict(g=-14,rev=.5,hp=140),hm=dict(g=-2,rev=.45,hp=90),vcm=dict(g=-6,rev=.4,hp=70),bite=dict(g=-6.5,rev=.35,hp=300),mel=dict(g=-4,rev=.42,hp=190),tr=dict(g=-6,rev=.4,hp=220),glock=dict(g=-5,rev=.4,hp=600),cym=dict(g=-5,rev=.3,hp=300))
def report(n,x):
    m=x.mean(1); sp=np.abs(np.fft.rfft(m))**2; f=np.fft.rfftfreq(len(m),1/SR); t=sp.sum(); bands=[(20,80),(80,250),(250,800),(800,2500),(2500,6000),(6000,16000)]
    c=np.corrcoef(x[:,0],x[:,1])[0,1]; print(n,f'{len(x)/SR:.2f}s LUFS/Peak',lufs(x),'Bänder dB',[round(10*np.log10(sp[(f>=a)&(f<b)].sum()/t+1e-9),1) for a,b in bands],'L/R-Korr',round(c,2))
if __name__=='__main__':
    w=sys.argv[1:] or ['menu','race','boss']
    if 'menu' in w:
        L,c,J,cj=menu(); x=level(glue(air(L.mix(c),6)),-17); report('menu',x); wav(OUT+'menu.wav',x); y=level(J.mix(cj),-24); report('schellen',y); wav(OUT+'bells.wav',y); assert L.N==4*J.N or print('Länge',L.N,J.N)
    if 'race' in w:
        B,cb,D,cd=race(); b=air(B.mix(cb),6); d=air(D.mix(cd),3); l=lufs(b*.3)[0]; k=.3*10**((-18-l)/20); b*=k; d*=k
        report('base roh',b); report('drive roh',d); full=b+d; report('voll roh',full); b=glue(b,.4,1.8); d=glue(d,.35,2); report('voll',soft(b+d)); wav(OUT+'race_base.wav',soft(b,.8)); wav(OUT+'race_drive.wav',soft(d,.8)); wav(OUT+'race_voll.wav',soft(b+d))
    if 'boss' in w:
        B,c=boss(); x=level(glue(air(B.mix(c),5)),-16); report('boss',x); wav(OUT+'boss.wav',x)

    if 'bus' in w:
        for nm,(L,c) in dict(menu=menu()[:2],race=race()[:2],drive=race()[2:],boss=boss()).items():
            print('==',nm,' '.join(f"{k}:{10*np.log10(((circ(v.astype(float),lambda y:hp(y,c[k].get('hp',30)))*10**(c[k].get('g',0)/20))**2).mean()+1e-12):.0f}" for k,v in L.B.items()))
