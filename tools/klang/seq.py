# Kleiner Sequenzer: rundlaufender Puffer, damit jede Schleife nahtlos ist
from insts import *
ATT={'vln':.075,'vla':.075,'vc':.07,'horn':.035,'flute':.045,'trp':.03,'picc':.04}
P=lambda s:NN[re.match(r'[A-G]#?',s)[0]]+12*(int(s[-1])+1)
IR=None
class Loop:
    def __init__(s,I,bpm,bars,beats=4,seed=1):
        s.I=I; s.spb=60/bpm; s.N=int(round(bars*beats*s.spb*SR)); s.bpb=beats; s.B={}; s.g=np.random.default_rng(seed); s.rr={}
    def bus(s,n): return s.B.setdefault(n,np.zeros((s.N,2),np.float32))
    def add(s,bus,o,t):
        b=s.bus(bus); i=int(round(t*SR))%s.N; n=len(o); k=0
        while k<n: m=min(n-k,s.N-i); b[i:i+m]+=o[k:k+m]; k+=m; i=0
    def note(s,ins,midi,beat,dur,vel=.7,bus=None,p=0,hum=.006,rel=None,layer=None):
        s.rr[ins]=s.rr.get(ins,-1)+1; o=s.I[ins].note(midi,max(.05,dur*s.spb),float(np.clip(vel*(1+s.g.normal(0,.05)),.05,1)),s.rr[ins],rel,layer)
        s.add(bus or ins,pan(o,p),beat*s.spb-s.I[ins].lead+s.g.normal(0,hum))
    def one(s,o,beat,vel=1,bus='perc',p=0,rate=1,hum=.004):
        if rate!=1: i=np.arange(0,len(o)-2,rate); k=i.astype(int); f=(i-k)[:,None]; o=(o[k]*(1-f)+o[k+1]*f).astype(np.float32)
        s.add(bus,pan(o*vel,p),beat*s.spb+s.g.normal(0,hum))
    def line(s,ins,txt,start,vel=.7,tr=0,leg=.95,**k):
        t=start
        for w in txt.replace('|',' ').split():
            n,d=w.split(':'); d=float(d)
            if n!='r':
                if ins=='vln' and k.get('bus')=='mel': s.note('vlnsp',P(n)+tr,t,min(d,.6),min(1,vel*(1.05 if abs(t%1)<.01 else .85)),p=k.get('p',0),hum=.003,bus='bite') # Bogenansatz für klare Kontur
                a=1.08 if abs(t%4)<.01 else (1.0 if abs(t%1)<.01 else .9)
                s.note(ins,P(n)+tr,t,d*leg,vel*a,**k)
            t+=d
        return t
    def mix(s,cfg,wet=1):
        global IR
        if IR is None: IR=reverb_ir(1.9)
        dry=np.zeros((s.N,2)); snd=np.zeros((s.N,2))
        for n,b in s.B.items():
            c=cfg.get(n,{}); x=b.astype(np.float64)
            if 'hp' in c: x=circ(x,lambda y:hp(y,c['hp']))
            if 'lp' in c: x=circ(x,lambda y:lp(y,c['lp']))
            x=x*10**(c.get('g',0)/20); dry+=x*c.get('dry',1); snd+=x*c.get('rev',.25)
        ir=np.zeros((s.N,2)); m=min(len(IR),s.N); ir[:m]=IR[:m]
        w=np.fft.irfft(np.fft.rfft(snd,axis=0)*np.fft.rfft(ir,axis=0),s.N,axis=0); return dry+w*wet
def circ(x,f): # Filter ohne Naht: zweimal durchlaufen, zweite Runde nehmen
    n=len(x); return f(np.vstack([x[-min(n,SR):],x]))[min(n,SR):]
def lufs(x):
    import tempfile; p=tempfile.mktemp('.wav'); wav(p,x); r=subprocess.run(['ffmpeg','-nostats','-i',p,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr; os.remove(p); s=r[r.rfind('Summary'):]
    return float(re.search(r'I:\s+(-?[\d.]+|-inf)',s)[1]),float(re.search(r'Peak:\s+(-?[\d.]+|-?inf)',s)[1])
def wav(p,x):
    import wave; y=(np.clip(x,-1,1)*32767).astype('<i2'); w=wave.open(p,'wb'); w.setnchannels(y.shape[1] if y.ndim>1 else 1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(y.tobytes()); w.close()
def glue(x,thr=.32,ratio=2.2,att=.012,rel=.16,loop=True):
    # sanfter Buskompressor, läuft über die Naht hinweg
    y=np.vstack([x[-SR:],x]) if loop else x; e=np.abs(y).max(1); h=64; n=len(e)//h+1; e=np.pad(e,(0,n*h-len(e))).reshape(n,h).max(1); g=np.zeros(n); v=0; a=np.exp(-h/SR/att); r=np.exp(-h/SR/rel)
    for i in range(n): v=e[i]+(v-e[i])*(a if e[i]>v else r); g[i]=1 if v<thr else (v/thr)**(1/ratio-1)
    G=np.interp(np.arange(len(y)),np.arange(n)*h+h/2,g); y=y*G[:,None]; return y[SR:] if loop else y
def soft(x,c=.92): k=c*.75; a=np.abs(x); return np.where(a<k,x,np.sign(x)*(k+(c-k)*np.tanh((a-k)/(c-k))))
def level(x,target,ceil=.89):
    l,_=lufs(x); return soft(x*10**((target-l)/20),ceil)
def perc():
    B=V+'Membranophones/Struck Membranophones/'; g=lambda p:[trim(a) for a in (rd(f) for f in sorted(glob.glob(L+p))) if len(a)>100]
    c=KLANG+'/work/perc.pkl'
    if os.path.exists(c): return pickle.load(open(c,'rb'))
    d=dict(shD=g(SI+'Shaker, Small/*_Down_*.wav'),shU=g(SI+'Shaker, Small/*_Up_*.wav'),caj1=g(SI+'Cajon/*hit1*'),caj2=g(SI+'Cajon/*hit2*'),caj3=g(SI+'Cajon/*hit3*'),clap=g(SI+'Claps/Clap*'),solo=g(SI+'Claps/Solo*'),tamb=g(SI+'Tambourine 1/*Hit*'),tshake=g(SI+'Tambourine 1/*Shake*'),sleigh=g(SI+'Sleigh Bells/*Hit*')+g(SI+'Sleigh Bells/*hit*'),slsh=g(SI+'Sleigh Bells/*shake*'),tri=g(SI+'Triangles/Triangle1_Hit_*'),fing=g(SI+'Finger Cymbals/*'),wood=g(SI+'Woodblock/*'),cab=g(SI+'Cabasa/*Hit*'),rub=g(SI+'Cabasa/*Rub*'),slit=g(SI+'Slit Drum/*'),frame=g(B+'Frame Drum/HDrumL_Hit_*'),framem=g(B+'Frame Drum/HDrumL_HitMuted*'),bd=g(B+'Bass Drum 1/*'),timp={i:g(B+f'Timpani 1/Hit/Timpani{i}_Hit_v4*') or g(B+f'Timpani 1/Hit/Timpani{i}_Hit*') for i in range(1,6)},cres=g(SI+'Suspended Cymbal 1/*'),bell=g(SI+'Bell Tree/Stroke/*'),mark=g(SI+'Mark Trees/*.wav'))
    for k,v in d.items():
        for l in (v.values() if isinstance(v,dict) else [v]):
            for i,a in enumerate(l): l[i]=(a/(np.abs(a).max()+1e-9)*.5).astype(np.float32)
    pickle.dump(d,open(c,'wb')); return d
if __name__=='__main__':
    load(); p=perc()
    for k,v in p.items(): print(k,{a:len(b) for a,b in v.items()} if isinstance(v,dict) else [round(len(x)/SR,1) for x in v])
