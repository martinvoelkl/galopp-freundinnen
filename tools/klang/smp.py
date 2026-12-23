# Sampler: lädt echte Aufnahmen, stimmt sie und spielt Noten daraus
import numpy as np, glob, re, os, subprocess, pickle
from scipy.signal import resample_poly, butter, sosfilt, sosfiltfilt, fftconvolve
KLANG=os.environ.get('KLANG',os.path.expanduser('~/klang')) # Arbeitsordner: lib/ mit den Aufnahmen, work/ für Zwischenergebnisse
SR=44100; L=KLANG+'/lib/'
NN={'C':0,'C#':1,'D':2,'D#':3,'E':4,'F':5,'F#':6,'G':7,'G#':8,'A':9,'A#':10,'B':11}
def rd(p):
    r=subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True); a=np.frombuffer(r.stdout,np.float32).reshape(-1,2).astype(np.float32); return a
def trim(a,th=.02,pre=.002):
    m=np.abs(a).max(1); pk=m.max(); i=np.argmax(m>pk*th); return a[max(0,i-int(pre*SR)):]
def f0(a,lo=30,hi=4500):
    x=a.mean(1); i=np.argmax(np.abs(x)); x=x[i+int(.03*SR):i+int(.33*SR)]
    if len(x)<4000: return 0
    n=1<<17; w=x*np.hanning(len(x)); s=np.abs(np.fft.rfft(w,n)); f=np.fft.rfftfreq(n,1/SR); ac=np.fft.irfft(s**2); 
    return s,f,ac
def tune(a,midi):
    # Abweichung in Cent vom Sollton (stärkster Teilton nahe Grundton oder 2. Teilton)
    r=f0(a)
    if not r: return 0
    s,f,_=r; best=(0,0)
    for h in (1,2,3):
        t=440*2**((midi-69)/12)*h; m=(f>t*.965)&(f<t*1.036)
        if m.sum()<3: continue
        k=np.argmax(s[m]); v=s[m][k]
        if v>best[0]: best=(v,1200*np.log2(f[m][k]/t))
    return best[1]
class Inst:
    def __init__(self,name,pat,octv,rx=r'_([A-G]#?)(-?\d)(?:_|\.)',vel=None,filt=None,gain=1,rel=.12,maxlen=None):
        self.name=name; self.rel=rel; self.gain=gain; self.S={}; c=KLANG+f'/work/{name}.pkl'
        if os.path.exists(c): self.S=pickle.load(open(c,'rb')); return
        for p in sorted(glob.glob(L+pat)):
            b=os.path.basename(p)
            if filt and not re.search(filt,b): continue
            m=re.search(rx,b)
            if not m: continue
            midi=NN[m[1]]+12*(int(m[2])+octv); a=trim(rd(p)); 
            if maxlen: a=a[:int(maxlen*SR)]
            ct=tune(a,midi); v=vel(b) if vel else 0; e=np.sqrt((a[:int(.4*SR)]**2).mean()); a=a/(e+1e-9)*.1
            self.S.setdefault(midi,{}).setdefault(v,[]).append((a.astype(np.float32),ct))
        pickle.dump(self.S,open(c,'wb'))
    def info(self): return self.name,sorted(self.S),{k:[round(x[1]) for v in d.values() for x in v] for k,d in sorted(self.S.items())}
    lead=0 # so viel Anlauf vor dem Schwerpunkt des Tons bleibt stehen, der Rest wird weggeschnitten
    def start(self,a,*key): # Zeitpunkt, an dem der Ton wirklich da ist (60 % der Lautstärke)
        c=self.__dict__.setdefault('_st',{})
        if key not in c: e=np.sqrt(np.convolve((a[:int(.62*SR)]**2).mean(1),np.ones(441)/441,'same')); c[key]=int(np.argmax(e>.6*e[:int(.45*SR)].max()))
        return c[key]
    def note(self,midi,dur,vel=.8,rr=0,rel=None,layer=None,bend=None):
        k=min(self.S,key=lambda x:(abs(x-midi),x)); d=self.S[k]; vs=sorted(d); v=vs[layer] if layer is not None else vs[min(len(vs)-1,int(vel*len(vs)*.999))]; lst=d[v]; a,ct=lst[rr%len(lst)]
        r=2**((midi-k-ct/100)/12); s0=self.start(a,k,v,rr%len(lst)) if self.lead else 0; s0=max(0,s0-int(self.lead*SR*r)); a=a[s0:]; rel=self.rel if rel is None else rel; n=int((dur+rel)*SR); pos=np.arange(n)*r if not bend else np.concatenate([[0],np.cumsum(r*2**(np.interp(np.arange(n-1)/SR-self.lead,[z for z,_ in bend],[y for _,y in bend])/12))]); m=pos<len(a)-2; pos=pos[m]; i=pos.astype(np.int64); f=(pos-i)[:,None].astype(np.float32); o=a[i]*(1-f)+a[i+1]*f
        nr=int(rel*SR); h=int(dur*SR)
        if len(o)>h: t=np.minimum(1,np.arange(len(o)-h)/max(1,nr)); o[h:]*=((1-t)**2)[:,None]
        ed=min(len(o),int(.008*SR)); 
        if len(o)==m.sum() and len(o)<n and ed: o[-ed:]*=np.linspace(1,0,ed)[:,None]
        if s0: q=int(self.lead*.6*SR); o[:q]*=(np.sin(np.linspace(0,np.pi/2,q))**1.5)[:,None]
        return o*self.gain*(.25+.75*vel)**1.6
def bp(x,lo,hi,o=2): 
    s=butter(o,[lo/(SR/2),min(.99,hi/(SR/2))],'band',output='sos'); return sosfilt(s,x,axis=0)
def lp(x,f,o=2): return sosfilt(butter(o,f/(SR/2),output='sos'),x,axis=0)
def hp(x,f,o=2): return sosfilt(butter(o,f/(SR/2),'high',output='sos'),x,axis=0)
def reverb_ir(t=1.6,bright=5000,seed=1,pre=.012):
    g=np.random.default_rng(seed); n=int(t*2.2*SR); x=g.standard_normal((n,2)); tt=np.arange(n)/SR; hi=x*np.exp(-6.9*tt/t*1.9)[:,None]; lo=lp(x,1800)*np.exp(-6.9*tt/t)[:,None]*1.6
    y=lp(hi,bright)*.8+lo; y=hp(y,180); er=np.zeros_like(y)
    for d,a in [(.011,.8),(.017,.6),(.023,.55),(.031,.45),(.041,.35),(.053,.28)]: er[int(d*SR),g.integers(0,2)]+=a*18
    y=y*np.minimum(1,tt/.03)[:,None]+lp(er,7000); y=np.vstack([np.zeros((int(pre*SR),2)),y]); return y/np.sqrt((y**2).sum(0).mean())
def pan(o,p): # p -1..1
    l=np.cos((p+1)*np.pi/4)*1.414; r=np.sin((p+1)*np.pi/4)*1.414; return o*np.array([min(l,1.25),min(r,1.25)],dtype=np.float32)
