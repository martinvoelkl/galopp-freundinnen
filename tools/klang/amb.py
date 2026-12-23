# Umgebungsgeräusche: nahtlose 24-Sekunden-Schleifen
from sfx import *
T=24; N=T*SR
def cir(n=2): return np.zeros((N,n))
def put(b,o,t,g=1,p=0,rev=None,w=.5):
    o=pan(o*g,p).astype(np.float64); i=int(t*SR)%N; idx=(i+np.arange(len(o)))%N; b[idx]+=o
    if rev is not None: rev[idx]+=o*w
def wetc(rev,ir): x=np.zeros((N,2)); m_=min(N,len(ir)); x[:m_]=ir[:m_]; return np.fft.irfft(np.fft.rfft(rev,axis=0)*np.fft.rfft(x,axis=0),N,axis=0)
def slow(seed,lo=.25,hi=1,k=5): # ruhige, periodische Schwankung
    g=np.random.default_rng(seed); t=np.arange(N)/N*2*np.pi; y=sum(g.normal()/ (j**.7)*np.sin(j*t+g.uniform(0,6.28)) for j in range(1,k+1)); y=(y-y.min())/np.ptp(y); return lo+(hi-lo)*y
def cnoise(seed,f0,f1): # periodisches Rauschen im Band
    g=np.random.default_rng(seed); f=np.fft.rfftfreq(N,1/SR); m_=np.exp(-.5*(np.log(np.maximum(f,1)/np.sqrt(f0*f1))/np.log(f1/f0)*1.9)**2); S=(g.standard_normal((len(f),2))+1j*g.standard_normal((len(f),2)))*m_[:,None]; y=np.fft.irfft(S,N,axis=0); return y/np.abs(y).max()
def wind(seed,g=.2,lo=180,hi=900): 
    y=cnoise(seed,lo,hi)*slow(seed,.25,1)[:,None]+.45*cnoise(seed+1,hi*.8,hi*2.2)*(slow(seed+2,0,1)**2)[:,None]; return y*g
IRf=reverb_ir(1.8,4200,8,.03); BD=[m('bird_01'),m('bird_02'),m('bird_03')]
def birds(b,seed,n,g=.3,lo=.85,hi=1.25,far=.55):
    r=np.random.default_rng(seed); rev=cir(); ts=np.sort(r.uniform(0,T,n)); 
    for i,t in enumerate(ts): put(b,fade(rate(hp(BD[r.integers(3)],900),r.uniform(lo,hi)),.02,.15),t,g*r.uniform(.25,1)*(1-far),r.uniform(-.8,.8),rev,1.2*far/(1-far))
    b+=wetc(rev,IRf)
def loopfill(b,o,g,p=0,x=.4,r=1): # kurze Aufnahme überblendet auslegen
    o=rate(o,r); n=len(o); k=int(x*SR); w=np.ones(n); w[:k]=np.sin(np.linspace(0,np.pi/2,k)); w[-k:]=np.cos(np.linspace(0,np.pi/2,k)); o=o*w[:,None]; c=max(1,int(round(T*SR/(n-k)))); h=N/c
    for i in range(c): put(b,o,i*h/SR,g,p)
def crickets(b,g=.1): c=hp(m('cricket'),2500); loopfill(b,c,g/np.abs(c).max(),-.4,.6); loopfill(b,c,g*.6/np.abs(c).max(),.5,.6,.9)
A={}
def build():
    b=wind(1,.1,200,800); birds(b,2,15,.34); bee=lp(hp(rd(M+'bees.ogg'),200),2500); 
    for t,p in((5,-.5),(16,.6)): put(b,fade(bee,1.2,1.4),t,.05,p)
    A['meadow']=b
    b=wind(5,.12,500,2600)*.8; birds(b,6,20,.32,.75,1.35,.65); [put(b,fade(hp(m('leaves_01'),1200),.2,.5),t,.12,p) for t,p in((3,-.4),(11,.5),(19,-.1))]; bb=bubbles(6,60,500,1900,.02); 
    for i in range(4): put(b,fade(lp(bb,3000),1,1.2)*.035/np.abs(bb).max()*3,i*6-.6*0,.5,.2)
    A['forest']=b
    # Meer: Wellen rollen an, brechen und ziehen sich zurück
    b=cnoise(20,90,600)*.10; r=np.random.default_rng(21)
    for t,g,p in((0,1,-.25),(6.4,.75,.3),(12.2,.95,-.1),(18.3,.8,.2)):
        L_=8.5; n=int(L_*SR); u=np.arange(n)/SR; x=r.standard_normal((n,2)); up=np.clip(u/3.1,0,1)**2.4; dn=np.where(u>3.1,np.exp(-(u-3.1)/1.5),1); e=up*dn*np.clip((L_-u)/1.2,0,1); low=lp(hp(x,120),700)*e[:,None]; e2=np.where(u>2.6,np.minimum(1,(u-2.6)/.35)*np.exp(-np.maximum(0,u-2.95)/1.9),0)*np.clip((L_-u)/1.5,0,1); hi_=lp(hp(x,900),5200)*e2[:,None]; put(b,low*.55+hi_*.30,t,g*.5,p)
    A['sea']=b
    b=wind(9,.07,150,600); crickets(b,.13); rev=cir(); o=fade(m('owl_hoot'),0,.2); [put(b,rate(o,r_),t,.10,p,rev,1.6) for t,p,r_ in((4,.6,1),(6.6,.6,1),(17.2,-.7,.9))]; b+=wetc(rev,IRf); A['night']=b
    b=wind(12,.07,300,1200); c=hp(m('cicada_05'),2500); loopfill(b,c,.07/np.abs(c).max(),.4,.5); birds(b,13,13,.34,.55,.95,.6); fr=fade(m('frog'),0,.1); [put(b,rate(fr,r_),t,.16,p) for t,p,r_ in((2,-.6,1),(2.9,-.6,1.02),(9.5,.7,.85),(15,-.2,1.1),(16.1,-.2,1.08),(21,.6,.86))]
    [put(b,rate(fr,1.25),t,.05,.1) for t in(7,13)]; A['jungle']=b
    b=wind(30,.26,170,800); g_=cnoise(33,2500,6000)*(slow(34,0,1)**3)[:,None]*.05; A['wind']=b+g_
    b=wind(40,.2,260,1100); wh=cnoise(43,620,760)*(slow(44,0,1)**3)[:,None]*.07; rev=cir(); [put(b,I['chimes'].note(P(n),2.5,.4)*1.,t,.05,p,rev,1.5) for n,t,p in(('B5',3,.5),('F#6',10.5,-.5),('D6',17,.2))]; A['snow']=b+wh+wetc(rev,IRf)
    rl=hp(rd(M+'rain_light.ogg').astype(np.float64),250); b=wind(70,.09,200,900); loopfill(b,rl[int(.2*SR):-int(.2*SR)],.32/np.abs(rl).max(),0,.8); birds(b,72,4,.16,.8,1,.7); A['rain']=b
    # Stall: Heu, leises Schnauben, Hufe im Stroh, Vögel draußen
    b=wind(50,.05,150,500); birds(b,51,9,.16,.85,1.15,.85); b=lp(b,3800) if False else b
    hay=[m('leaves_01'),m('leaves_02')]; [put(b,fade(lp(hp(hay[i%2],500),5000),.15,.4),t,.13,p) for i,(t,p) in enumerate(((2,-.5),(8.5,.4),(13,-.2),(20.5,.6)))]
    rev=cir(); [put(b,F[f][0],t,g,p,rev,.7) for f,t,g,p in(('snort1',6,.16,.6),('snort2',18.2,.16,-.6))]; [put(b,lp(F[h][0],900),t,.13,p,rev,.6) for h,t,p in(('hg1',10.8,-.5),('hg3',11.35,-.5),('hg2',22.4,.5))]; b+=wetc(rev,IRs); A['barn']=b
    # Wolkenreich: weicher Wind und schwebende Klangstäbe
    b=wind(60,.09,300,1400); rev=cir(); [put(b,I['chimes'].note(P(n),3,.4),t,.12,p,rev,2) for n,t,p in(('D6',0,.4),('A5',3.5,-.4),('F#6',7,.6),('B5',11,-.6),('E6',14.5,.2),('A6',18,-.2),('F#6',21,.5))]; A['clouds']=b+wetc(rev,IRf)
hoof(); effects(); build()
for n,x in A.items():
    x=np.vstack([x[-SR:],x]); x=hp(x,90)[SR:]; x=level(x,-26,.8); wav(OUT+f'a_{n}.wav',x); s=np.abs(np.fft.rfft(x.mean(1)))**2; fr=np.fft.rfftfreq(N,1/SR); print(n,lufs(x),'Schwerpunkt',int((fr*s).sum()/s.sum()),'Nahtsprung',round(float(np.abs(x[0]-x[-1]).max()),4),'üblich',round(float(np.abs(np.diff(x,axis=0)).max()),4))
