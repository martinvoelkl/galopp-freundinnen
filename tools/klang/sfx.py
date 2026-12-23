from seq import *
import sys
from scipy.signal import lfilter
I=load(); K=perc(); OUT=KLANG+'/work/fx/'; os.makedirs(OUT,exist_ok=True); M=KLANG+'/lib/mod-sounds/sounds/sounds_'
R=np.random.default_rng(11); IRs=reverb_ir(.7,6000,3,.006); IRm=reverb_ir(1.5,6500,4,.01)
m=lambda n:trim(rd(M+n+'.ogg'),.03)
def rate(o,r): i=np.arange(0,len(o)-2,r); k=i.astype(int); f=(i-k)[:,None]; return (o[k]*(1-f)+o[k+1]*f).astype(np.float64)
def fade(o,a=.0,r=.05):
    o=o.astype(np.float64).copy(); n=int(r*SR); n=min(n,len(o)); o[-n:]*=np.cos(np.linspace(0,np.pi/2,n))[:,None]**2; k=int(a*SR)
    if k: o[:k]*=np.linspace(0,1,k)[:,None]
    return o
cut=lambda o,t,r=.05:fade(o[:int(t*SR)],0,r)
nrm=lambda o,p=.5:o*(p/(np.abs(o).max()+1e-9))
class Mix:
    def __init__(s,t): s.x=np.zeros((int(t*SR),2)); s.w=np.zeros_like(s.x)
    def add(s,o,t,g=1,rev=0,p=0):
        i=int(t*SR); n=min(len(o),len(s.x)-i)
        if n<=0: return s
        o=pan(o[:n]*g,p) if p else o[:n]*g; s.x[i:i+n]+=o; s.w[i:i+n]+=o*rev; return s
    def n(s,ins,note,t,d,v,g=1,rev=.25,p=0,rr=0): return s.add(I[ins].note(P(note) if isinstance(note,str) else note,d,v,rr),max(0,t-I[ins].lead),g,rev,p)
    def out(s,ir=None): 
        ir=IRm if ir is None else ir; return s.x+fftconvolve(s.w,ir,axes=0)[:len(s.x)]
def noise(t): return R.standard_normal((int(t*SR),2))
def sweep(t,f0,f1,f2,q=1.2,peak=.45): # Luftzug: wanderndes Bandfilter über Rauschen
    n=int(t*SR); x=R.standard_normal(n); y=np.zeros(n); u=np.arange(n)/n; f=np.where(u<peak,f0*(f1/f0)**(u/peak),f1*(f2/f1)**((u-peak)/(1-peak))); lo=bd=0.
    for i in range(n):
        g=2*np.sin(np.pi*min(f[i],9000)/SR); lo+=g*bd; hi=x[i]-lo-q*bd; bd+=g*hi; y[i]=bd
    e=np.where(u<peak,(u/peak)**2,((1-u)/(1-peak))**1.6); y*=e; return np.repeat(y[:,None],2,1)
def bubbles(t,rate_,fl=450,fh=2600,dec=.02,amp=1): # Wasser: viele kleine Blasen
    x=np.zeros((int(t*SR),2)); 
    for _ in range(R.poisson(rate_*t)):
        s=R.uniform(0,t-.06); f=np.exp(R.uniform(np.log(fl),np.log(fh))); d=dec*(900/f)**.5*R.uniform(.6,1.6); k=np.arange(int(min(.12,d*6)*SR))/SR; b=np.sin(2*np.pi*(f*k+f*R.uniform(.5,3)*k*k))*np.exp(-k/d)*np.minimum(1,k/.0015)*R.uniform(.2,1)**2; i=int(s*SR); b=b[:len(x)-i]; p=R.uniform(.25,.75); x[i:i+len(b),0]+=b*(1-p)*amp; x[i:i+len(b),1]+=b*p*amp
    return x
def clapping(t,people=16,dens=5.2):
    x=Mix(t+1); S=K['solo']+K['clap']
    for q in range(people):
        r=R.uniform(.82,1.25); p=R.uniform(-.8,.8); g=R.uniform(.25,.8); tt=R.uniform(0,.4); d=R.uniform(.85,1.15)/dens; s=S[q%len(S)]
        while tt<t: 
            e=min(1,tt/.25)*min(1,max(0,(t-tt)/(t*.55)))**1.3; x.add(rate(cut(s,.25,.1),r*R.uniform(.97,1.03)),tt,g*e*R.uniform(.7,1.1),.35,p); tt+=d*R.uniform(.9,1.1)
    return hp(x.out(IRs),320)
F={}
def hoof():
    caj=[K['caj1'][i] for i in range(6)]; fr=K['framem']; sl=K['slit']; wd=K['wood']
    # Handy-Lautsprecher geben unter 300 Hz kaum etwas wieder: jeder Tritt braucht auch einen hölzernen Mittenanteil
    for i in range(4):
        th=nrm(lp(cut(rate(caj[i],.72+.05*i),.2,.12),900)*1.1+lp(cut(rate(fr[i%4],.95+.06*i),.2,.14),700)*.8)
        tk=nrm(bp(cut(rate(caj[i],.84+.06*i),.14,.1),330,1500))
        gr=nrm(cut(hp(rate(m('leaves_01')[int((.15+.28*i)*SR):],.8),1200),.13,.09)); F[f'hg{i+1}']=(Mix(.24).add(th,0,.5).add(tk,0,1).add(gr,.006,.16).x,1)
        w1=nrm(lp(cut(rate(wd[[1,2,4,5][i]],.62+.05*i),.11,.08),3800)); w2=nrm(lp(cut(rate(wd[[2,4,1,6][i]],.46+.03*i),.12,.08),2600)); F[f'hp{i+1}']=(Mix(.3).add(w1,.002,.62,.16).add(w2,0,.5,.12).add(tk,0,.7).add(th,0,.45).out(IRs),1)
        sn=nrm(cut(lp(hp(rate(m(f'node_step_snow.{[1,3,5,2][i]}'),.95+.05*i),260),6000),.24,.1)); F[f'hn{i+1}']=(Mix(.27).add(sn,0,1).add(tk,0,.35).add(th,0,.4).x,1)
        sa=nrm(cut(lp(rate(m(f'node_step_sand.{[1,2,3,1][i]}'),.78+.07*i),4200),.22,.12)); F[f'hs{i+1}']=(Mix(.27).add(sa,0,.75).add(tk,0,.45).add(th,0,.5).x,1)
    x=Mix(.55)
    for t,g,r in ((0,1,.7),(.055,.85,.8),(.12,.6,.75)): x.add(nrm(lp(cut(rate(caj[2],r*.9),.3,.2),1000)),t,g*.6); x.add(nrm(bp(cut(rate(caj[2],r*1.1),.2,.14),330,1500)),t,g*.9); x.add(nrm(cut(rate(m('node_step_sand.2'),.7),.2,.1)),t+.004,.3*g)
    F['land']=(nrm(x.out(IRs*0),.75),1)
def effects():
    w=sweep(.42,260,1500,420,.9); F['jump']=(nrm(Mix(.5).add(nrm(w),0,1,.1).add(nrm(cut(hp(m('leaves_02'),1500),.3,.2)),.02,.12).out(IRs),.42),1)
    x=Mix(1.0); 
    for t,g,r,k in ((0,1,.7,0),(.05,.6,.95,1),(.13,.55,.82,2),(.22,.42,1.05,0),(.31,.3,.9,1),(.42,.2,1.1,2)): x.add(nrm(bp(cut(rate(K['slit'][k],r*1.7),.3,.2),220,2500)),t,g*.9,.2,(-1)**k*.2); x.add(nrm(cut(rate(K['wood'][[4,1,5][k]],r*.6),.25,.15)),t+.002,g*.6,.2)
    x.add(nrm(lp(rate(K['caj1'][3],.6),900)),0,.6).add(nrm(bp(rate(K['caj2'][0],.9),300,1800)),0,.8); F['crash']=(nrm(cut(x.out(IRs),.95,.3),.75),1)
    c=Mix(.75).n('glock','D6',0,.3,.6,1,.12).add(nrm(cut(m('coin'),.4,.2)),0,.1); c.add(nrm(cut(hp(K['fing'][0],2500),.45,.4)),0,.05); F['coin']=(nrm(fade(c.out(IRs),0,.45),.5),1)
    g=Mix(1.7); [g.n('glock',n,i*.055,.5,.55,1,.4,(-.4+.2*i)) for i,n in enumerate(('F#6','A6','D7','F#7'))]; g.add(nrm(cut(K['bell'][1],1.2,.8)),.05,.1,.2); F['gem']=(nrm(fade(g.out(),0,.7),.5),2)
    F['up']=(nrm(fade(Mix(.8).n('harp','D5',0,.2,.7).n('harp','A5',.05,.2,.7).n('harp','D6',.1,.35,.8).out(IRs),0,.35),.5),1)
    F['down']=(nrm(fade(Mix(.8).n('harp','A5',0,.2,.55).n('harp','E5',.07,.2,.5).n('harp','B4',.14,.3,.5).out(IRs),0,.35),.38),1)
    p=Mix(2.0); [p.n('harp',n,i*.04,.6,.6+.03*i,1,.35,-.4+.08*i) for i,n in enumerate(CHp('D4 F#4 A4 B4 D5 F#5 A5 B5 D6 F#6'))]; p.add(nrm(cut(K['bell'][0],1.5,.9)),.3,.16,.3); [p.n('hornst',n,.38,.35,.8,.8,.35) for n in('D4','F#4','A4')]; F['power']=(nrm(fade(p.out(),0,.9),.6),2)
    j=Mix(2.0); [j.n('glock',n,t,.4,.6,.8,.35,.25) for n,t in(('G5',0),('B5',.1),('D6',.2),('G6',.36))]; [j.n('vibes',n,t,.6,.7,1,.3,-.25) for n,t in(('G4',0),('B4',.1),('D5',.2),('G5',.36))]
    [j.n('vlnpz',n,.36,.4,.8,.6,.35) for n in('D5','B4')]; [j.n('vcpz',n,.36,.4,.8,.9,.2) for n in('G2','D3')]; j.add(nrm(cut(K['tri'][1],1.2,.9)),.36,.08,.2,.4); F['win']=(nrm(fade(j.out(),0,.8),.6),2)
    b=Mix(1.1).n('marimba','D5',0,.2,.8).n('marimba','A5',.09,.3,.8).n('glock','D6',.09,.4,.5,.6); b.add(nrm(m('coin')),.02,.3,.2).add(nrm(cut(rate(m('coin'),1.15),.7,.3)),.12,.25,.2); F['buy']=(nrm(fade(b.out(IRs),0,.5),.55),1)
    F['pop']=(nrm(lp(cut(I['marimba'].note(P('G5'),.05,.35),.16,.12),3500),.34),1)
    F['mail']=(nrm(fade(Mix(1.6).n('chimes','D6',0,.6,.7).n('chimes','G6',.13,.9,.7).add(nrm(cut(hp(m('leaves_01'),1500),.3,.2)),0,.12).out(),0,.8),.5),1)
    u=Mix(2.6); u.add(nrm(cut(hp(m('leaves_02'),900),.5,.2)),0,.5,.1,-.2).add(nrm(cut(rate(hp(m('leaves_01'),900),1.2),.5,.25)),.18,.45,.1,.2); [u.n('harp',n,.42+i*.045,.7,.55+.03*i,1,.4,-.5+.09*i) for i,n in enumerate(CHp('G4 A4 B4 D5 E5 G5 A5 B5 D6 E6 G6'))]; u.add(nrm(K['bell'][3]),.85,.14,.3); [u.n('glock',n,.95,.6,.5,.5,.4) for n in('G6','B6')]; F['unwrap']=(nrm(fade(u.out(),0,1),.6),2)
    for i in range(3): r=K['rub'][i]; o=lp(hp(rate(r,.62+.1*i),500),4200); e=nrm(cut(o,.34,.22)); F[f'brush{i+1}']=(nrm(fade(e+nrm(cut(lp(hp(m('leaves_02')[int(.2*i*SR):],700),3500),.3,.2),.12)[:len(e)] if len(e)<=int(.3*SR) else e,.03,.2),.4),1)
    ap=m('apple_bite'); q=Mix(1.25); q.add(nrm(lp(ap,4200,3)),0,1); [q.add(nrm(cut(lp(rate(ap[int(.02*SR):],.72+.05*i),3200),.16,.1)),t,g) for i,(t,g) in enumerate(((.42,.42),(.68,.36),(.95,.28)))]; F['munch']=(nrm(fade(q.out(IRs*0),0,.15),.5),1)
    s=Mix(.62); [s.add(nrm(cut(rate(m(f'node_dig_gravel.{a}'),r),.22,.1)),t,g) for a,r,t,g in((1,.8,0,.7),(2,.75,.17,.9),(1,.7,.34,.6))]; s.add(nrm(lp(cut(rate(K['wood'][4],.6),.1,.07),2500)),.18,.35); F['scrape']=(nrm(lp(s.out(IRs*0),7500),.45),1)
    b=bubbles(.95,150,400,2400,.022); e=np.exp(-np.arange(len(b))/SR/.32)[:,None]; sp=lp(hp(noise(.95),700),5200)*np.exp(-np.arange(len(b))/SR/.09)[:,None]*.35; F['splash']=(nrm(fade(nrm(b*e)+sp*.4,.004,.3),.5),1)
    b=bubbles(1.1,42,350,1300,.03); F['drink']=(nrm(fade(lp(b,2600),.02,.2),.45),1)
    nh=hp(rd(M+'horse_neigh_02.ogg').astype(np.float64),350); nh=fade(nh,.02,.35); F['neigh']=(nrm(Mix(2.5).add(nh,0,1,.18).out(),.62),1)
    F['snort1']=(nrm(fade(hp(m('horse_snort_01'),70),0,.25),.55),1); F['snort2']=(nrm(fade(hp(m('horse_snort_02'),120),0,.12),.5),1)
    # Start-Signal: Holz, Holz, Glocke
    F['ready']=(nrm(lp(cut(rate(K['wood'][3],.8),.25,.15),5000),.4),1)
def CHp(s): return [P(x) for x in s.split()]
def fanfares():
    f=Mix(6.2); q=60/138
    mel=[('A4',0,.3),('A4',.5,.25),('A4',.75,.25),('D5',1,.45),('F#5',1.5,.45),('A5',2,1.4),('F#5',3.5,.4),('A5',4,.4),('D6',4.5,3.4)]
    har={'A4':('F#4','D4'),'D5':('A4','F#4'),'F#5':('D5','A4'),'A5':('F#5','D5'),'D6':('A5','F#5')}
    for n,b,d in mel:
        f.n('trp',n,b*q,d*q,.85,1.1,.35,-.15); f.n('horn',P(n)-12,b*q,d*q,.8,.9,.4,.3); f.n('horn',P(har[n][0])-12,b*q,d*q,.75,.7,.4,.35); f.n('trp',har[n][0],b*q,d*q,.6,.55,.35,-.3); f.n('trpst' if d<.6 else 'vln',n,b*q,d*q,.7,.5,.4,-.4); f.n('glock',P(n)+12,b*q,.5,.5,.35,.4,.4)
    for b,n in((0,'D2'),(1,'D3'),(2,'D2'),(3.5,'A2'),(4.5,'D2')): f.n('bass',P(n) if P(n)>=28 else P(n)+12,b*q,.6,.9,1.1,.1); f.n('vc',P(n)+12 if P(n)<36 else P(n),b*q,.6 if b<4 else 1.4,.8,.7,.3,.2); f.add(nrm(K['bd'][4]),b*q,.55,.25)
    for i in range(10): f.add(nrm(rate(K['timp'][2][i%2],2**((50-53.6)/12))),(2.5+i*.2)*q,.12+.045*i,.3)
    f.add(nrm(cut(K['cres'][0],3.2,2)),max(0,4.5*q-1.5),.28,.3)
    F['fanfare']=(nrm(fade(Mix(6.2).add(soft(nrm(f.out(),.85)),0).add(nrm(clapping(3.4,20),.32),1.7).x,0,.8),.8),2)
    g=Mix(3.6); 
    for n,b,d in(('D5',0,.4),('F#5',.5,.4),('A5',1,.9),('F#5',2,.4),('D6',2.5,1.6)):
        g.n('flute',n,b*q,d*q,.6,1,.35); g.n('vlnpz',n,b*q,.4,.7,.7,.3,-.2); g.n('glock',P(n)+12,b*q,.5,.5,.4,.4,.3)
    for n,b in(('D3',0),('A2',1),('D3',2.5)): g.n('vcpz',n,b*q,.5,.8,1,.2)
    [g.n('harp',n,2.5*q+i*.03,.8,.6,.8,.4) for i,n in enumerate(CHp('D4 F#4 A4 D5 F#5'))]
    F['place']=(nrm(fade(Mix(3.6).add(nrm(g.out(),.7),0).add(nrm(clapping(1.9,9,4.6),.16),1.05).x,0,.7),.62),2)
if __name__=='__main__':
    hoof(); effects(); fanfares()
    LV={'hoof':-17,'land':-17,'crash':-13,'jump':-21,'coin':-21,'gem':-19,'up':-22,'down':-25,'power':-17,'win':-16.5,'buy':-18,'pop':-23,'mail':-19.5,'unwrap':-17.5,'brush':-23,'munch':-22,'scrape':-19,'splash':-19,'drink':-21,'neigh':-15.5,'snort':-18.5,'ready':-20,'fanfare':-13.5,'place':-16}
    for n,(x,ch) in F.items():
        x=x if ch==2 else x.mean(1)[:,None].repeat(2,1); k=next(q for q in LV if n.startswith(q) or (q=='hoof' and re.match(r'h[gpns]\d',n))); z=hp(x,300); e=np.convolve((z**2).mean(1),np.ones(2205)/2205,'same'); x=soft(x*10**(LV[k]/20)/np.sqrt(e.max()),.85)
        y=x if ch==2 else np.repeat(x.mean(1)[:,None],2,1); wav(OUT+n+'.wav',y if ch==2 else y[:,:1]); e=np.abs(y).max(1); on=np.argmax(e>.1*e.max())/SR*1000; s=np.abs(np.fft.rfft(y.mean(1)))**2; fr=np.fft.rfftfreq(len(y),1/SR); r=np.sqrt((y**2).mean()); print(f"{n:9s} {len(y)/SR:4.2f}s peak {e.max():.2f} rms {20*np.log10(r+1e-9):.0f} dB Einsatz {on:.0f} ms Schwerpunkt {int((fr*s).sum()/s.sum())} Hz, 300-4000 Hz: {s[(fr>300)&(fr<4000)].sum()/s.sum():.2f} Ende {20*np.log10(np.abs(y[-300:]).max()/e.max()+1e-9):.0f} dB")
