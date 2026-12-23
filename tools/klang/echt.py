# Echte Einzelaufnahmen aus freien Sammlungen: Laden, Stimmen und menschliches Spiel (gebundene Bögen, Zungenstöße, wechselnde Aufnahmen)
from smp import *
from insts import vl
from pitch_fn import yin
import zlib
Q=os.environ.get('QUELLEN',KLANG+'/quellen')+'/'; VC_='VCSL/'; VS='VSCO-2-CE/'; EW=L+VC_+'Aerophones/Edge-blown Aerophones/'; CK=KLANG+'/work/echt/'; os.makedirs(CK,exist_ok=True)
def n2m(n,o): n=n[0].upper()+n[1:].replace('s','#'); return NN[n[0]]+(n[1:]=='#')-(n[1:]=='b')+12*(int(o)+1)
RX=r'[_ ]([A-Ga-g][#sb]?)(-?\d)(?=[_.\- ]|$)'
def ab(a,db=-30,vor=.004): # ab dem wirklichen Toneinsatz
    e=np.sqrt(np.convolve((a[:int(2*SR)]**2).mean(1),np.ones(220)/220,'same')); i=int(np.argmax(e>e.max()*10**(db/20))); return a[max(0,i-int(vor*SR)):]
def hs(x,t,w=1.2): # tiefe Töne: gemeinsame Stimmung der ersten zehn Teiltöne
    x=x[int(.04*SR):int(w*SR)]; n=1<<18; s=np.abs(np.fft.rfft(x*np.hanning(len(x)),n)); c=np.arange(-60,61,2); r=[]
    for z in c: f=t*2**(z/1200)*np.arange(1,11); r.append(sum(np.sqrt(s[(f*n/SR).astype(int)])))
    return float(c[int(np.argmax(r))])
def load(name,pats,rx=RX,vel=None,mode='pl',maxlen=7,octv=None,skip=None,keys=None,free=False,pre=None):
    """Alle Aufnahmen eines Instruments laden: {MIDI: {Stufe: [(Signal, Cent)]}}. Oktave und Stimmung werden gemessen, nicht dem Dateinamen geglaubt."""
    c=CK+name+'.pkl'
    if os.path.exists(c): return pickle.load(open(c,'rb'))
    raw=[]
    for p in [f for q in (pats if isinstance(pats,list) else [pats]) for f in sorted(glob.glob(q) if '~' not in q else [])]:
        b=os.path.basename(p); st=os.path.splitext(b)[0]
        if skip and re.search(skip,b): continue
        if keys: 
            if b not in keys: continue
            k=keys[b]
        else:
            m=re.search(rx,st) or re.search(rx,'_'+st)
            if not m: continue
            k=int(m[1]) if m.lastindex==1 else n2m(m[1],m[2])
        t=440*2**((k-69)/12); a=rd(p)
        if len(a)<2000: continue
        a=sosfiltfilt(butter(3,max(24,t*(.25 if octv is None else .5*2**(octv/12)))/(SR/2),'high',output='sos'),a,axis=0) # Rumpeln unter dem Grundton weg
        a=ab(a)[:int(maxlen*SR)].astype(np.float32); z=a[int(.03*SR):int(1.2*SR)]
        if np.abs(z[:,0]-z[:,1]).max()>1e-4 and np.corrcoef(z[:,0],z[:,1])[0,1]<.55: j=int((z[:,1]**2).sum()>(z[:,0]**2).sum()); a=np.repeat(a[:,j:j+1],2,1) # weit gestellte Mikrofone löschen sich am Handylautsprecher aus: nur das nähere nehmen
        x=a.mean(1)
        if pre: x=lp(x,pre,3)
        if mode=='bar': r=f0(a); f=r[1][np.argmax(r[0]*(r[1]>60))] if r else t; qf=0
        else:
            at=int((.25 if mode=='sus' else .06)*SR) if len(x)>.7*SR else int(.03*SR); f,qf=yin(x[at:],max(28,t/4.6),min(3600,t*4.6))
        raw.append((k,vel(b) if vel else 0,a,12*np.log2(f/t),qf,b))
    o=octv if octv is not None else int(round(np.median([r[3] for r in raw])/12))*12; S={}; bad=[]
    for k,v,a,df,qf,b in raw:
        nk=k+o; t=440*2**((nk-69)/12); a=sosfiltfilt(butter(3,max(24,t*.55)/(SR/2),'high',output='sos'),a,axis=0); a=ab(a); x=a.mean(1); x=lp(x,pre,3) if pre else x
        if mode=='bar': r=f0(a); s,f=r[0],r[1]; m=(f>t*.92)&(f<t*1.08); cn=1200*np.log2(f[m][np.argmax(s[m])]/t)
        else: at=int((.25 if mode=='sus' else .06)*SR) if len(x)>.7*SR else int(.03*SR); f,qf=yin(x[at:],t*.92,t*1.08); cn=1200*np.log2(f/t)
        if pre: # tiefe, leise Töne: an mehreren Stellen messen und die klarste nehmen
            cn=hs(x,t); qf=1 if abs(cn)>48 else 0
        if qf>.45: bad.append((b,round(cn),round(float(qf),2))); cn=np.nan
        elif abs(cn)>70:
            bad.append((b,round(cn),round(float(qf),2)))
            if not free: continue
        if mode=='sus': # Ausklang abschneiden, damit gehaltene Töne nie in ihn hineinlaufen; langsame Schwankungen halb ausgleichen
            w=int(.2*SR); v2=np.concatenate([np.full(w,(a[:w]**2).mean()),(a**2).mean(1)]); cs=np.cumsum(v2); E=np.sqrt(np.maximum((cs[w:]-cs[:-w])[:len(a)]/w,1e-14)); md_=np.median(E[E>.25*E.max()]); g_=np.where(E>.6*md_)[0]; en=int(g_[-1])-int(.1*SR); en=max(en,int(.35*SR)); a=a[:en]; E=E[:len(a)]
            if len(a)>.6*SR: q_=np.clip((E/md_)**-.9,.45,4.5); q_[:w]=q_[min(w,len(q_)-1)]; a=a*q_[:,None]
            e=np.sqrt((a[int(.1*SR):]**2).mean())
        else: e=np.sqrt((a[:int(.4*SR)]**2).mean())
        S.setdefault(nk,{}).setdefault(v,[]).append(((a/(e+1e-9)*.1).astype(np.float32),float(cn)))
    for d in S.values(): # unsicher gemessene Aufnahmen bekommen die Stimmung ihrer Nachbarn
        g=[x[1] for l in d.values() for x in l if x[1]==x[1]]; md=float(np.median(g)) if g else 0.
        for l in d.values(): l[:]=[(a,ct if ct==ct else md) for a,ct in l]
    pickle.dump(S,open(c,'wb')); al=[x[1] for d in S.values() for l in d.values() for x in l]
    print(f"{name:10s} {len(raw)} Aufnahmen, Oktavversatz {o}, {min(S)}–{max(S)} ({len(S)} Tonhöhen, {max(len(d) for d in S.values())} Stufen, bis {max(len(l) for d in S.values() for l in d.values())} Wechsel), Cent {min(al):.0f}…{max(al):.0f}, auffällig {bad[:4]}{len(bad)}",flush=True)
    return S
def sfzkeys(f): # Tasten aus einer sfz-Datei
    d={}; tx=open(f,errors='ignore').read()
    for m in re.finditer(r'<region>(.*?)(?=<region>|<group>|$)',tx,re.S):
        s=re.search(r'[Ss]ample=(.+?\.(?:flac|wav))',m[1]); k=re.search(r'(?:pitch_keycenter|key)=(\S+)',m[1])
        if s and k: v=k[1]; d[os.path.basename(s[1].replace('\\','/'))]=int(v) if v.isdigit() else n2m(*re.match(r'([a-gA-G][#b]?)(-?\d)',v).groups())
    return d
class Pl:
    """Gezupftes, Geschlagenes, Tasten: klingt aus; wechselnde Aufnahmen, auf Wunsch doppelte Saiten."""
    def __init__(s,S,rel=.25,ring=0,dbl=None,lpf=None,near=1,low=.25,maxd=99,hammer=None): s.S=S; s.rel=rel; s.ring=ring; s.dbl=dbl; s.lpf=lpf; s.near=near; s.lead=0; s.low=low; s.hammer=hammer; s.last={}
    def pick(s,m,vel,i):
        ks=sorted(s.S,key=lambda k:(abs(k-m),k)); d0=abs(ks[0]-m); c=[k for k in ks[:4] if abs(k-m)<=max(d0,s.near)]; pool=[]
        for k in c:
            d=s.S[k]; vs=sorted(d); v=vs[min(len(vs)-1,int(vel*len(vs)*.999))]; pool+=[(k,x) for x in d[v]]
        j=(i*7+int(m)*3)%len(pool)
        if len(pool)>1 and s.last.get(m)==j: j=(j+1)%len(pool)
        s.last[m]=j; return pool[j]
    def one(s,m,dur,vel,i,bend=None,off=0):
        k,(a,ct)=s.pick(m,vel,i); r=2**((m-k-ct/100)/12); d=max(dur,s.ring); n=int((d+s.rel)*SR); 
        pos=np.arange(n)*r+off*SR if not bend else np.concatenate([[0],np.cumsum(r*2**(np.interp(np.arange(n-1)/SR,[z for z,_ in bend],[y for _,y in bend])/12))])
        g=pos<len(a)-2; pos=pos[g]; q=pos.astype(np.int64); f=(pos-q)[:,None].astype(np.float32); o=a[q]*(1-f)+a[q+1]*f; h=int(d*SR)
        if len(o)>h: t=np.minimum(1,np.arange(len(o)-h)/max(1,int(s.rel*SR))); o[h:]*=(np.cos(t*np.pi/2)**2)[:,None]
        e=min(len(o),300); o[-e:]*=np.linspace(1,0,e)[:,None]; return o
    def note(s,m,dur,vel=.8,rr=0,rel=None,layer=None,bend=None):
        o=s.one(m,dur,vel,rr,bend)
        if s.dbl: # Doppelsaite: zweite Aufnahme, minimal verstimmt und verspätet
            for ct,dl,lv in s.dbl: b=s.one(m+ct/100,dur,vel,rr+3,bend)*lv; d=int(dl*SR); n=max(len(o),len(b)+d); z=np.zeros((n,2),np.float32); z[:len(o)]+=o; z[d:d+len(b)]+=b; o=z
        if s.lpf: o=lp(o,s.lpf*(.6+.6*vel),1)
        return (o*(s.low+(1-s.low)*vel)**1.5).astype(np.float32)
class Mix: # mehrere Klangquellen gleichzeitig: [(Instrument, Versatz Halbtöne, Pegel)]
    lead=0
    def __init__(s,*l): s.l=l
    def note(s,m,dur,vel=.8,rr=0,rel=None,layer=None,bend=None):
        q=[x.note(m+t,dur,vel,rr,rel,layer,bend)*g for x,t,g in s.l]; n=max(map(len,q)); o=np.zeros((n,2),np.float32)
        for x in q: o[:len(x)]+=x
        return o
class Sus:
    """Gestrichenes und Geblasenes als zusammenhängende Linie: Bögen und Zungenstöße wie bei Menschen, kurze Töne aus echten Staccato-Aufnahmen."""
    lead=0
    def __init__(s,S,stac=None,slur=2,atk=.05,xf=.035,rel=.12,glide=.35,sdur=.15,near=0,vib=True,hold=(.35,.5),air=0,stg=1.,gleich=True,oct_=0): s.S=S; s.stac=stac; s.slur=slur; s.atk=atk; s.xf=xf; s.rel=rel; s.glide=glide; s.sdur=sdur; s.near=near; s.nvib=vib; s.hold=hold; s.air=air; s.stg=stg; s._st={}; s.oct=oct_
    def onset(s,a,key):
        if key not in s._st: e=np.sqrt(np.convolve((a[:int(.62*SR)]**2).mean(1),np.ones(441)/441,'same')); s._st[key]=int(np.argmax(e>.5*e[:int(.5*SR)].max()))
        return s._st[key]
    def pick(s,m,vel,i,S=None):
        S=S or s.S; ks=sorted(S,key=lambda k:(abs(k-m),k)); d0=abs(ks[0]-m); c=[k for k in ks[:3] if abs(k-m)<=max(d0,s.near)]; k=c[i%len(c)]; d=S[k]; vs=sorted(d); v=vs[min(len(vs)-1,int(vel*len(vs)*.999))]; j=i%len(d[v]); return k,d[v][j],(id(S),k,v,j)
    def body(s,m,n,vel,i,slur,bend,pm):
        k,(a,ct),key=s.pick(m,vel,i); r=2**((m-k-ct/100)/12); on=s.onset(a,key); L_=len(a)
        if slur: off=on+int((s.hold[0]+s.hold[1]*((i*37)%100)/100)*SR); off=min(off,max(on,int(L_-.75*SR)))
        else: off=max(0,on-int(s.atk*SR*r))
        t=np.arange(n)/SR; b=np.zeros(n)
        if bend: b+=np.interp(t,[z for z,_ in bend],[y for _,y in bend])
        elif slur and pm is not None and s.glide: st=float(np.clip(pm-m,-2.2,2.2)); b+=st*s.glide*np.exp(-t/.014)
        elif not slur and s.glide: b-=.22*np.exp(-t/.03)
        p=off+np.concatenate([[0],np.cumsum(r*2**(b[:-1]/12))]); lo=on+int(.38*SR); hi=L_-int(.03*SR)
        if hi-lo<int(.5*SR): lo=on+int(.12*SR); hi=max(lo+int(.2*SR),L_-int(.08*SR))
        if p[-1]>=min(hi,L_-2): # länger als die Aufnahme: weich im gehaltenen Teil weiterlaufen
            x=min(int(.05*SR),(hi-lo)//3); o=np.zeros((n,2)); 
            def rd_(q): i_=np.clip(q.astype(np.int64),0,L_-2); f=np.clip(q-i_,0,1)[:,None]; return a[i_]*(1-f)+a[i_+1]*f
            sh=0; c0=0
            while c0<n:
                e=np.searchsorted(p-sh,hi); e=max(e,c0+400); q=p[c0:min(n,e)]-sh; y=rd_(q); o[c0:c0+len(y)]=y if c0==0 else y
                if e>=n: break
                w=min(x,e-c0,n-e+x) ; J=s.jump(a,key,hi,lo,x,SR/(440*2**((k+ct/100-69)/12))); nsh=sh+J; u=np.linspace(0,np.pi/2,w)[:,None]; qa=p[e-w:e]-sh; qb=p[e-w:e]-nsh; o[e-w:e]=rd_(qa)*np.cos(u)+rd_(qb)*np.sin(u); c0=e; sh=nsh
        else: i_=p.astype(np.int64); f=(p-i_)[:,None]; o=a[i_]*(1-f)+a[i_+1]*f
        if not slur: q=min(n,max(8,int(s.atk*.5*SR))); o[:q]*=(np.sin(np.linspace(0,np.pi/2,q))**1.2)[:,None]
        return o
    def jump(s,a,key,hi,lo,x,T): # Sprungweite so wählen, dass sich beide Hälften in gleicher Phase überblenden
        c=s.__dict__.setdefault('_jp',{}); q=(key,hi,lo)
        if q not in c:
            m=a.mean(1); J0=hi-lo-x; w=min(x,4000); e=m[hi-w:hi]; r=int(2.2*T)+2; b=-1e18; bj=J0
            for d in range(-r,r+1):
                j=J0-r+d
                if hi-w-j<0 or hi-j>len(m): continue
                v=float(np.dot(e,m[hi-w-j:hi-j]))/(np.linalg.norm(m[hi-w-j:hi-j])+1e-9)
                if v>b: b=v; bj=j
            c[q]=bj
        return c[q]
    def line(s,ev,N,g):
        Y=np.zeros((N,2)); ev=sorted(ev,key=lambda e:(e[0],-e[2])); V=[]
        for e in ev: # Stimmen trennen
            c=[v for v in V if v[-1][1]<=e[0]+.045]; b=min(c,key=lambda v:(abs(v[-1][2]-e[2])+20*(e[0]-v[-1][1]>.4)),default=None)
            if b is None or (abs(b[-1][2]-e[2])>14 and len(V)<4 and e[0]-b[-1][1]<.02 and len(ev)>400): V.append([e])
            else: b.append(e)
        for v in V:
            cnt=0; i=zlib.crc32(repr(v[0][:3]).encode())%50; pm=None; pe=-9
            for j,(t0,t1,m,vel,bd) in enumerate(v):
                i+=1; d=t1-t0; nx=v[j+1] if j+1<len(v) else None; con=t0-pe<max(.05,.09*d); cnxt=nx is not None and nx[0]-t1<max(.05,.09*(nx[1]-nx[0])); gap=(nx[0]-t0) if cnxt else d
                slur=bool(con and s.slur>1 and cnt<s.slur-1 and pm is not None and 0<abs(m-pm)<=9); cnt=cnt+1 if slur else 0; mm=m+s.oct
                if s.stac and not slur and gap<s.sdur*1.25 and not (nx is not None and cnxt and s.slur>1 and nx[1]-nx[0]>gap*1.4):
                    k,(a,ct),key=s.pick(mm,vel,i,s.stac); r=2**((mm-k-ct/100)/12); on=s.onset(a,key); lead=int(min(.03,s.atk)*SR); n=int((max(d,.07)+.1)*SR); p=max(0,on-int(lead*r))+np.arange(n)*r; p=p[p<len(a)-2]; q=p.astype(np.int64); f=(p-q)[:,None]; o=a[q]*(1-f)+a[q+1]*f; h=int(max(d,.07)*SR); 
                    if len(o)>h: o[h:]*=(np.cos(np.linspace(0,np.pi/2,len(o)-h))**2)[:,None]
                    o=o*s.stg; st=t0-lead/SR; q=min(len(o),200); o[:q]*=np.linspace(0,1,q)[:,None]
                else:
                    x=s.xf if cnxt else s.rel; lead=0 if slur else s.atk; n=int((gap+lead+x)*SR); o=s.body(mm,n,vel,i,slur,bd,pm+s.oct if pm is not None else None); k=int(x*SR); o[-k:]*=(np.cos(np.linspace(0,np.pi/2,k))**(1 if cnxt else 1.7))[:,None]; st=t0-lead
                    if slur: q=min(len(o),int(s.xf*SR)); o[:q]*=np.sin(np.linspace(0,np.pi/2,q))[:,None]
                    if not cnxt and d>.5: q=int(min(.3,d*.3)*SR); w=np.ones(len(o)); w[-k-q:-k]=np.linspace(1,.72,q); w[-k:]=.72; o=o*w[:,None] # Phrasenende etwas zurücknehmen
                o=o*(.3+.7*vel)**1.4*(1 if slur else 1.06); i0=int(round(st*SR)); ix=(i0+np.arange(len(o)))%N
                if len(o)<=N: Y[ix]+=o
                else: np.add.at(Y,ix,o)
                pm=m; pe=t1
        if s.air: # Anblasgeräusch folgt dem Ton
            e=np.sqrt(np.convolve((Y**2).mean(1),np.ones(900)/900,'same')); z=np.random.default_rng(5).standard_normal((N,2)); z=bp(z,1300,5200,1)*.5+bp(z,600,1800,1)*.5; Y=Y+z*e[:,None]*s.air
        return Y
class SusMix:
    lead=0; nvib=True
    def __init__(s,*l): s.l=l
    def line(s,ev,N,g): return sum(x.line([(a+dt,b+dt,m+t,v,bd) for a,b,m,v,bd in ev],N,g)*q for x,t,q,dt in s.l)
class Wechsel: # lange Töne als echtes Tremolo, kurze als einzelner Anschlag
    lead=0; nvib=True
    def __init__(s,kurz,lang,ab_=.34,g=1): s.k=kurz; s.l=lang; s.ab=ab_; s.g=g
    def line(s,ev,N,g):
        a=[e for e in ev if e[1]-e[0]<s.ab]; b=[e for e in ev if e[1]-e[0]>=s.ab]; Y=s.l.line(b,N,g)*s.g if b else np.zeros((N,2))
        for i,(t0,t1,m,v,bd) in enumerate(a): o=s.k.note(m,t1-t0,v,i); ix=(int(round(t0*SR))+np.arange(len(o)))%N; Y[ix]+=o
        return Y
class Split:
    lead=0; nvib=True
    def __init__(s,*l): s.l=l # [(bis MIDI, Instrument)]
    def line(s,ev,N,g):
        Y=0; lo=-1
        for hi,x in s.l:
            q=[e for e in ev if lo<e[2]<=hi]; lo=hi
            if q: Y=Y+x.line(q,N,g)
        return Y
def vsc(b): m=re.search(r'_v(\d)',b); return int(m[1]) if m else 1
fp=lambda b:1 if re.search(r'_p\.|piano|_pp_|_p_',b) else 2
D=Q+'Discord-SFZ-GM-Bank/Discord GM/Melodic/'; T_=Q+'music-harness/instruments/builtin/'
BANK=dict(
 geige=lambda:load('geige',L+VS+'Strings/Solo Violin/Arco Vib/*.wav',vel=fp,mode='sus'), geigest=lambda:load('geigest',L+VS+'Strings/Solo Violin/spic/*.wav',vel=fp),
 cello=lambda:load('cello',Q+'karoryfer-bigcat.cello/Samples/sus/*.wav',vel=vl,mode='sus',maxlen=6), cellost=lambda:load('cellost',Q+'karoryfer-bigcat.cello/Samples/staccato/*_[12].wav',vel=vl),
 erhu=lambda:load('erhu',[Q+'aliexpress-erhu/Samples/sus/*.wav'],mode='sus'), erhust=lambda:load('erhust',Q+'aliexpress-erhu/Samples/stac/*.wav'), erhulang=lambda:load('erhulang',T_+'bowed/erhu/*.wav',rx=r'Erhu[-_ ]([A-G]#?)(\d)',mode='sus',maxlen=9),
 akk=lambda:load('akk',Q+'button-accordion-HN/*.flac',mode='sus'), mharm=lambda:load('mharm',L+VC_+'Aerophones/Free Aerophones/Harmonica-Hohner-Super64/Sustains/Normal/*.wav',mode='sus',octv=12),
 mando=lambda:load('mando',Q+'philharmonia-samples/audio/mandolin/*normal.mp3',vel=None), mandotr=lambda:load('mandotr',Q+'philharmonia-samples/audio/mandolin/*tremolo.mp3',mode='sus'),
 banjo=lambda:load('banjo',Q+'ganjo/Common/*.wav',rx=r'- ([A-G]#?)(\d)'), banjo5=lambda:load('banjo5',Q+'philharmonia-samples/audio/banjo/*.mp3',vel=fp),
 martin=lambda:load('martin',D+'026-Acoustic Guitar (steel)/*.wav',rx=r'GM2_(\d+)_'), nylon=lambda:load('nylon',Q+'philharmonia-samples/audio/guitar/*normal.mp3',vel=fp), nylon2=lambda:load('nylon2',Q+'spanish-classical-guitar/samples/*.flac'), uke=lambda:load('uke',Q+'ukulele1/samples/*',skip='tap|chuck'),
 kbass=lambda:load('kbass',Q+'karoryfer.sneakybass/Samples/finger/*.wav',maxlen=4,octv=-12,pre=300),
 sitar=lambda:load('sitar',D+'105-Sitar/Str*.flac',keys=sfzkeys(D+'105-Sitar/Sitar.sfz')), shanai=lambda:load('shanai',D+'112-Shanai/*.flac',keys=sfzkeys(D+'112-Shanai/Shanai.sfz'),mode='sus'),
 guzheng=lambda:load('guzheng',Q+'XSXB-Band-Samples/samples/guzheng/*.flac',rx=r'guzheng-(\d+)-',pre=5000,octv=0), zither=lambda:load('zither',Q+'hungarian_zither/Samples/mel/*.flac',maxlen=5),
 dudel=lambda:load('dudel',Q+'bagpipe/samples/[A-G]*.flac',mode='sus'), dbord=lambda:load('dbord',Q+'bagpipe/samples/drone*.flac',mode='sus',maxlen=9),
 pan=lambda:load('pan',Q+'jlearman.SteelDrum/flac/*.flac',rx=r'SteelDrum_(\d+)_',vel=lambda b:int(re.search(r'_[A-G]b?\d_(\d)',b.replace('__','_'))[1]),maxlen=4,octv=0),
 xylo=lambda:load('xylo',L+VC_+'Idiophones/Struck Idiophones/Xylophone/Hard Mallets/*.wav',vel=lambda b:2 if '_ff_' in b else 1,mode='bar',maxlen=3),
 spieluhr=lambda:load('spieluhr',Q+'instrument-tones/music-box/*.ogg',mode='bar'), celesta=lambda:load('celesta',Q+'instrument-tones/celesta/*.ogg',mode='bar'),
 orgel=lambda:load('orgel',EW+'Renaissance Organ/Full/*.wav',mode='sus'), orgel8=lambda:load('orgel8',EW+"Renaissance Organ/8'/*.wav",mode='sus'),
 fluegel=lambda:load('fluegel',L+VC_+'Chordophones/Zithers/Grand Piano, Steinway B/Sus/*.wav',vel=vl,maxlen=5), honky=lambda:load('honky',Q+'old-piano-FB/samples/*.flac',maxlen=4),
 trpt=lambda:load('trpt',L+VS+'Brass/Trumpet/susvib/*.wav',vel=vsc,mode='sus'), trptst=lambda:load('trptst',L+VS+'Brass/Trumpet/stac/*.wav',vel=vsc), pos=lambda:load('pos',L+VS+'Brass/Tenor Trombone/sus/*.wav',vel=vsc,mode='sus'), posst=lambda:load('posst',L+VS+'Brass/Tenor Trombone/stac/*.wav',vel=vsc),
 tuba=lambda:load('tuba',L+VS+'Brass/Tuba/sus/*.wav',vel=vsc,mode='sus'), tubast=lambda:load('tubast',L+VS+'Brass/Tuba/stac/*.wav',vel=vsc), hornsu=lambda:load('hornsu',L+VS+'Brass/F Horn/sus/*.wav',vel=vsc,mode='sus'), hornstc=lambda:load('hornstc',L+VS+'Brass/F Horn/stac/*.wav',vel=vsc),
 klar=lambda:load('klar',L+VS+'Woodwinds/Clarinet/susLong/*.wav',vel=vsc,mode='sus',octv=12,free=True), klarst=lambda:load('klarst',L+VS+'Woodwinds/Clarinet/stac/*.wav',vel=vsc), oboe=lambda:load('oboe',L+VS+'Woodwinds/Oboe/Vib/*.wav',vel=vsc,mode='sus'), oboest=lambda:load('oboest',L+VS+'Woodwinds/Oboe/Stacc/*.wav',vel=vsc),
 picc=lambda:load('picc',L+VS+'Woodwinds/Piccolo/Sus/*.wav',vel=vsc,mode='sus'), piccst=lambda:load('piccst',L+VS+'Woodwinds/Piccolo/Stac/*.wav',vel=vsc,octv=12), flv=lambda:load('flv',L+VS+'Woodwinds/Flute/susvib/*.wav',vel=vsc,mode='sus'), flnv=lambda:load('flnv',L+VS+'Woodwinds/Flute/susNV/*.wav',vel=vsc,mode='sus'), flx=lambda:load('flx',L+VS+'Woodwinds/Flute/expvib/*.wav',vel=vsc,mode='sus'), flst=lambda:load('flst',L+VS+'Woodwinds/Flute/stac/*.wav',vel=vsc),
 sopfl=lambda:load('sopfl',EW+'Baroque Soprano Recorder/Sustain/*.wav',mode='sus',octv=12), sopflst=lambda:load('sopflst',EW+'Baroque Soprano Recorder/Staccato/*.wav'), tenfl=lambda:load('tenfl',EW+'Baroque Tenor Recorder/Sustain/*.wav',mode='sus'), tenflst=lambda:load('tenflst',EW+'Baroque Tenor Recorder/Staccato/*.wav'),
 tranh=lambda:load('tranh',L+VC_+'Chordophones/Zithers/Dan Tranh/Normal/*.wav',rx=r'^([A-G]#?)(\d)_',vel=vl), geigen=lambda:load('geigen',L+VS+'Strings/Violin Section/susVib/*.wav',vel=vl,mode='sus'), bratschen=lambda:load('bratschen',L+VS+'Strings/Viola Section/susvib/*.wav',vel=vl,mode='sus'), celli=lambda:load('celli',L+VS+'Strings/Cello Section/susvib/*.wav',vel=vl,mode='sus'), kbass2=lambda:load('kbass2',L+VS+'Strings/Solo Contrabass/Pizz/*.wav',vel=vl,pre=400,octv=12,maxlen=4),
 pferdz=lambda:load('pferdz',Q+'Karoryfer.HorsePulse/Samples/[fp]/*.wav',maxlen=4,pre=500), lyra=lambda:load('lyra',Q+'cithara-barbarica/Samples/*nail*/*.wav',skip='mute',maxlen=5),
)
_B={}
def bk(n):
    if n not in _B: _B[n]=BANK[n]()
    return _B[n]
# Spielbare Instrumente. Zahl in der Klammer hinter jedem Namen in den Liedern = früherer GM-Klang
_I={}
INSTR=dict(
 fidel=lambda:Sus(bk('geige'),bk('geigest'),slur=2,atk=.035,xf=.03,rel=.12), violine=lambda:Sus(bk('geige'),bk('geigest'),slur=3,atk=.045,xf=.04,rel=.2),
 solocello=lambda:Sus(bk('cello'),bk('cellost'),slur=2,atk=.05,xf=.045,rel=.18), pferdegeige=lambda:Sus(bk('cello'),None,slur=3,atk=.05,xf=.05,rel=.2,glide=.5),
 erhu=lambda:Sus({**bk('erhulang'),**{k:v for k,v in bk('erhu').items() if k>70}},None,slur=3,atk=.05,xf=.05,rel=.18,glide=.55),
 akk=lambda:Sus(bk('akk'),None,slur=1,atk=.018,xf=.018,rel=.05,glide=0), musette=lambda:SusMix((INSTR_('akk'),0,1,0),(INSTR_('akk'),.14,.75,.004)), bando=lambda:SusMix((INSTR_('mundharm'),-12,1,0),(INSTR_('mundharm'),0,.7,.003)), mundharm=lambda:Sus(bk('mharm'),None,slur=1,atk=.02,xf=.02,rel=.06,glide=.2),
 mandoline=lambda:Pl(bk('mando'),rel=.25,ring=.25), martin=lambda:Pl(bk('martin'),rel=.3,ring=.22,near=3), bouzouki=lambda:Mix((Pl(bk('martin'),rel=.2,ring=.16,near=3,dbl=[(5,.004,.7)]),0,1),(Pl(bk('mando'),rel=.2,ring=.16),0,.55)), tambura=lambda:Pl(bk('martin'),rel=.15,ring=.1,near=3,dbl=[(6,.005,.8)]),
 nylon=lambda:Pl(bk('nylon2'),rel=.3,ring=.2), oud=lambda:Pl(bk('nylon2'),rel=.2,ring=.2,dbl=[(6,.006,.8)]), ukulele=lambda:Pl(bk('uke'),rel=.22,ring=.16,near=1), cavaco=lambda:Mix((Pl(bk('uke'),rel=.12,ring=.1),0,1),(Pl(bk('mando'),rel=.12,ring=.1),0,.6)),
 banjo=lambda:Pl(bk('banjo'),rel=.2,ring=.35), banjo5=lambda:Pl(bk('banjo5'),rel=.2,ring=.35), kbass=lambda:Pl(bk('kbass'),rel=.12,ring=.16,near=1),
 shami=lambda:Pl(bk('banjo'),rel=.15,ring=.4,low=.35), pipa=lambda:Pl(bk('mando'),rel=.15,ring=.12),
 sitar=lambda:Pl(bk('sitar'),rel=.5,ring=.5), tanpura=lambda:Pl(bk('sitar'),rel=1.2,ring=1.2,lpf=5000), guzheng=lambda:Pl(bk('guzheng'),rel=.8,ring=1.2,near=2),
 zither=lambda:Pl(bk('zither'),rel=.5,ring=.6), hackbrett=lambda:Mix((Pl(bk('zither'),rel=.8,ring=.8,dbl=[(5,.0008,.9),(-6,.0018,.8)],lpf=9000),0,1),(Pl(bk('honky'),rel=.6,ring=.8,near=0),0,.5)), santur=lambda:Mix((Pl(bk('zither'),rel=1.,ring=1.1,dbl=[(4,.0008,.9),(-5,.0018,.8)]),0,1),(Pl(bk('honky'),rel=.6,ring=.9,near=0),0,.3)),
 qanun=lambda:Pl(bk('tranh'),rel=.35,ring=.35,dbl=[(4,.003,.8)],near=2), koto=lambda:Pl(bk('tranh'),rel=.8,ring=1.4,near=2,lpf=5200), kotobass=lambda:Mix((Pl(bk('nylon2'),rel=.6,ring=1.2,lpf=2600),0,1),(Pl(bk('tranh'),rel=.5,ring=.9,near=2,lpf=3500),12,.4)), mandotrem=lambda:Wechsel(Pl(bk('mando'),rel=.25,ring=.25),Sus(bk('mandotr'),None,slur=1,atk=.012,xf=.05,rel=.2,glide=0)), pipatrem=lambda:Wechsel(Pl(bk('mando'),rel=.15,ring=.2),Sus(bk('mandotr'),None,slur=1,atk=.012,xf=.05,rel=.15,glide=0)),
 geigen=lambda:Sus(bk('geigen'),None,slur=4,atk=.07,xf=.07,rel=.3,glide=.2), bratschen=lambda:Sus(bk('bratschen'),None,slur=4,atk=.07,xf=.07,rel=.3,glide=.2), celli=lambda:Sus(bk('celli'),None,slur=4,atk=.07,xf=.08,rel=.35,glide=.2), streich=lambda:Split((54,INSTR_('celli')),(60,INSTR_('bratschen')),(127,INSTR_('geigen'))), dudel=lambda:Sus(bk('dudel'),None,slur=9,atk=.02,xf=.014,rel=.05,glide=0,hold=(.2,.4)), bordun=lambda:Sus(bk('dbord'),None,slur=1,atk=.3,xf=.3,rel=.4,glide=0),
 pan=lambda:Pl(bk('pan'),rel=.4,ring=.45,near=1,low=.4), xylo=lambda:Pl(bk('xylo'),rel=.4,ring=.4), spieluhr=lambda:Pl(bk('spieluhr'),rel=.8,ring=1.2), celesta=lambda:Pl(bk('celesta'),rel=.5,ring=.6),
 orgel=lambda:Sus(bk('orgel'),None,slur=1,atk=.02,xf=.02,rel=.06,glide=0), orgel8=lambda:Sus(bk('orgel8'),None,slur=1,atk=.02,xf=.02,rel=.06,glide=0), fluegel=lambda:Pl(bk('fluegel'),rel=.2,ring=.1,low=.35), honky=lambda:Pl(bk('honky'),rel=.12,ring=.08,near=0),
 trompete=lambda:Sus(bk('trpt'),bk('trptst'),slur=1,atk=.03,xf=.025,rel=.09,glide=.2), posaune=lambda:Sus(bk('pos'),bk('posst'),slur=1,atk=.03,xf=.03,rel=.09,sdur=.24), blech=lambda:Split((57,INSTR_('posaune')),(99,INSTR_('trompete'))), blechm=lambda:SusMix((INSTR_('trompete'),0,1,0),(INSTR_('posaune'),-12,.8,.004)),
 tuba=lambda:Sus(bk('tuba'),bk('tubast'),slur=1,atk=.035,xf=.03,rel=.09,sdur=.3), alphorn=lambda:Sus(bk('hornsu'),None,slur=2,atk=.05,xf=.05,rel=.3), hoerner=lambda:Sus(bk('hornsu'),None,slur=1,atk=.12,xf=.12,rel=.3),
 klarinette=lambda:Sus(bk('klar'),bk('klarst'),slur=3,atk=.03,xf=.022,rel=.09,glide=.15), oboe=lambda:Sus(bk('oboe'),bk('oboest'),slur=3,atk=.03,xf=.022,rel=.09), schalmei=lambda:Sus(bk('shanai'),None,slur=3,atk=.03,xf=.03,rel=.09,glide=.4),
 piccolo=lambda:Sus(bk('picc'),bk('piccst'),slur=3,atk=.03,xf=.02,rel=.08,glide=.1), querfl=lambda:Sus(bk('flv'),bk('flst'),slur=4,atk=.035,xf=.025,rel=.12,glide=.15), flnv=lambda:Sus(bk('flnv'),bk('flst'),slur=4,atk=.035,xf=.025,rel=.1,glide=.15,vib=False),
 bambus=lambda:Sus(bk('flnv'),None,slur=4,atk=.045,xf=.035,rel=.14,glide=.6,vib=False,air=.55), hauch=lambda:Sus(bk('flnv'),None,slur=3,atk=.05,xf=.04,rel=.18,glide=.7,vib=False,air=.8), dizi=lambda:Sus(bk('picc'),None,slur=4,atk=.03,xf=.022,rel=.1,glide=.4,vib=False,air=.25),
 whistle=lambda:Sus(bk('sopfl'),bk('sopflst'),slur=3,atk=.025,xf=.016,rel=.07,glide=.1,vib=False), kaval=lambda:Sus(bk('tenfl'),None,slur=4,atk=.03,xf=.02,rel=.09,glide=.3,vib=False,air=.45),
)
def INSTR_(n):
    if n not in _I: _I[n]=INSTR[n]()
    return _I[n]
if __name__=='__main__':
    import sys
    for n in sys.argv[1:] or BANK:
        try: bk(n); _B.clear()
        except Exception as e: print(n,'FEHLER',repr(e)[:200],flush=True)
