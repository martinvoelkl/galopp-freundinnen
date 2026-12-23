# Chor aus echten Sängern (epic-choir, aus VocalSet, CC BY 4.0) plus Textstimmen (sing.py)
from land import *
from sing import sing
CP=KLANG+'/stimme/chor/samples/'; _C={}
def cs(part,vow,dyn): # eine Stimmlage, ein Vokal, eine Lautstärke: {MIDI: Aufnahme}
    k=(part,vow,dyn)
    if k not in _C:
        d={}
        for f in glob.glob(CP+f'{part}/{part}_{vow}_{dyn}_*.wav'):
            m=re.search(r'_([A-G]s?)(\d)\.wav',f); a=rd(f)[3528:]; e=np.sqrt((a[int(.5*SR):int(2.5*SR)]**2).mean()); d[NN[m[1].replace('s','#')]+12*(int(m[2])+1)]=(a/(e+1e-9)*.1).astype(np.float32)
        _C[k]=d
    return _C[k]
VC=dict(a='ah',ae='eh',e='eh',eh='eh',i='ee',o='oh',oh='oh',u='oo',an='ah',en='eh',ax='ah',ee='ee',oo='oo',ah='ah',oe='eh',ue='oo',y='ee',ih='ee',uh='oo',i_='ee',u_='oo',e_='eh',o_='oh',oe_='eh')
def seg(part,vow,dyn,m,n,off): # n Abtastwerte auf Tonhöhe m, ab off s in der Aufnahme
    d=cs(part,vow,dyn); k=min(d,key=lambda x:abs(x-m)); a=d[k]; r=2**((m-k)/12); p=off*SR+np.arange(n)*r; L_=len(a)-int(.9*SR)
    # über das Ende hinaus: weich im gehaltenen Teil zurückspringen
    lo=1.0*SR; hi=max(L_-1,lo+SR*1.2); q=np.where(p<hi,p,lo+np.mod(p-lo,hi-lo)); i=np.minimum(q.astype(np.int64),len(a)-2); f=(q-i)[:,None]; y=a[i]*(1-f)+a[i+1]*f
    if p[-1]>hi: # Sprungstelle überblenden
        x=int(.18*SR); c=int((hi-off*SR)/r); 
        while c<n:
            w=min(x,n-c,c); 
            if w<200: break
            p2=lo-(np.arange(w)[::-1])*r; i2=np.clip(p2.astype(np.int64),0,len(a)-2); t=np.linspace(0,1,w)[:,None]; y[c-w:c]=y[c-w:c]*np.cos(t*np.pi/2)+a[i2]*np.sin(t*np.pi/2); c+=int((hi-lo)/r)
    return y
def linie(part,notes,dyn='mf',glide=.07): # notes wie bei sing(): gebunden gesungene Linie, Vokal je Silbe
    t0=notes[0][0]-.05; end=notes[-1][1]+.5; Y=np.zeros((int((end-t0)*SR)+SR,2)); vw='ah'; pm=None; xf=int(.075*SR)
    for j,(a,b,m,ph) in enumerate(notes):
        if ph: vw=VC[next(p for p in ph if p in VC)]
        first=j==0 or notes[j-1][1]<a-.12; last=j==len(notes)-1 or notes[j+1][0]>b+.12; n=int((b-a+(.42 if last else .075))*SR); y=seg(part,vw,dyn,m,n,.0 if first else .32+.23*(j%4))
        if not first: 
            y[:xf]*=np.sin(np.linspace(0,np.pi/2,xf))[:,None]
        if last: k=int(.42*SR); y[-k:]*=(np.cos(np.linspace(0,np.pi/2,k))**1.6)[:,None]
        else: y[-xf:]*=np.cos(np.linspace(0,np.pi/2,xf))[:,None]
        i=int((a-t0-(.05 if first else .03))*SR); i=max(0,i); Y[i:i+n]+=y[:len(Y)-i]
    return Y,t0
def env(y,win=.028): e=np.sqrt(np.convolve(y**2,np.ones(int(win*SR))/int(win*SR),'same')); return e
def silben(tx): # "twe-nde fa-ra-si": Silben getrennt durch - oder Leerzeichen, Laute durch Punkt: "t.w.e-n.d.e"; _ = Ton binden
    return [None if s=='_' else s.split('.') for s in re.split(r'[-\s]+',tx.strip())]
def score(s,tx_abc,lyr,at,k='D',bar=None,tr=0,voice='top',leg=.98):
    nn,_=abc(tx_abc,k,bar or s.bar,at); sy=silben(lyr); out=[]; assert len(sy)==len(nn),(len(sy),len(nn),lyr)
    for e,q in zip(nn,sy):
        a=s.T(e['t']); b=a+(s.T(e['t']%s.n+e['d'],True)-s.T(e['t']))*(.5 if '.' in e['f'] else leg); out.append((a,b,(max(e['p']) if voice=='top' else sorted(e['p'])[voice])+tr,q))
    return out
def zweite(s,notes,ch,at,lo=3,hi=9,bar=None,up=False):
    H=[]; p=at
    for b in s.bars(ch,bar):
        for c,l in b: H.append((s.T(p),s.T(p)+(s.T(p%s.n+l,True)-s.T(p)),chord(c)[1])); p+=l
    out=[]
    for a,b,m,q in notes:
        to=next((h[2] for h in H if h[0]-.02<=a<h[1]-.02),H[-1][2]); z=next((d for d in range(lo,hi+1) if (m-(d if not up else -d))%12 in to),0); out.append((a,b,m-(z if not up else -z),q))
    return out
def vok(notes,v): # nur Vokale, ohne Text: ein Vokal oder eine Folge
    v=v if isinstance(v,list) else [v]; return [(a,b,m,[v[i%len(v)]]) for i,(a,b,m,_) in enumerate(notes)]
def akkorde(s,ch,at=0,lo=62,n=3,bar=None,v='oo',leg=.99): # gehaltene Akkorde als n Linien mit möglichst kleinen Schritten
    L_=[[] for _ in range(n)]; p=at; prev=None; i=0
    for b in s.bars(ch,bar):
        for c,l in b:
            to=chord(c)[1]; vo=sorted(near(t,lo) for t in to)
            while len(vo)<n: vo.append(vo[len(vo)-len(to)]+12)
            vo=vo[:n]
            if prev: # Lage wählen, die sich am wenigsten bewegt
                cand=[]; 
                for r in range(len(vo)): w=sorted(vo[r:]+[x+12 for x in vo[:r]]); cand+=[w,[x-12 for x in w]]
                vo=min(cand,key=lambda w:sum(abs(x-y) for x,y in zip(w,prev))+(8 if w[0]<lo-5 or w[-1]>lo+16 else 0))
            for j,x in enumerate(vo): L_[j].append((s.T(p),s.T(p)+(s.T(p%s.n+l,True)-s.T(p))*leg,x,[v[i%len(v)] if isinstance(v,list) else v]))
            prev=vo; p+=l; i+=1
    return L_
def lead_(s,tx,at,k='D',bar=None,tr=0): s.lead+=[(e['t'],e['d'],max(e['p'])+tr) for e in abc(tx,k,bar or s.bar,at)[0]]
def phr(notes,gap=.16): # in Atemphrasen teilen
    o=[[notes[0]]]
    for n in notes[1:]:
        if n[0]-o[-1][-1][1]>gap: o.append([])
        o[-1].append(n)
    return o
def legen(Y,y,t): i=int(round(t*SR)); idx=(i+np.arange(len(y)))%len(Y); np.add.at(Y,idx,y) if len(y)>len(Y) else Y.__setitem__(idx,Y[idx]+y); return Y
def text_stimmen(s,notes,lang,takes,seed=1,**k): # takes: [(gender, pan, Pegel, Versatz ms, Streuung Cent)]
    Y=np.zeros((s.N,2)); lead=None; E=[]
    for q,p in enumerate(phr(notes)):
        for i,(g,pn,lv,dt,sp) in enumerate(takes):
            y,t0,_=sing(p,lang,gender=g,spread=sp,seed=seed+i*7+q*31,**k); y=y/(np.sqrt((y[np.abs(y)>.02]**2).mean())+1e-6)*.1*lv; legen(Y,pan(np.repeat(y[:,None],2,1),pn),t0+dt/1000)
            if i==0: E.append((env(y),t0))
    return Y,E
def chor(s,name,lines,lang=None,takes=(),real=1,text=.6,dyn='mf',stem='b',g=0,pan_=0,rev=.5,hp_=110,atmen=.85,seed=1,lp_=None,**kw):
    """lines: [(Stimmlagen, Noten)], erste Zeile trägt den Text. Echte Sänger folgen dem Lautstärkeverlauf der Textstimme."""
    Y=np.zeros((s.N,2)); T=np.zeros((s.N,2)); E=[]; lines=[(a,sorted(b,key=lambda e:e[0])) for a,b in lines]
    if lang:
        for li,(pt,nt) in enumerate(lines): 
            y,e=text_stimmen(s,nt,lang,takes if not isinstance(takes,dict) else takes[li],seed+li*101,**kw); T+=y
            if li==0: E=e
    for pt,nt in lines:
        for p_ in pt:
            for ph in phr(nt):
                y,t0=linie(p_,ph,dyn)
                if E: # Silbenrhythmus übernehmen
                    c=min(E,key=lambda z:abs(z[1]-t0)); e=c[0]/(np.percentile(c[0],85)+1e-9); x=np.interp(np.arange(len(y))/SR+t0-c[1],np.arange(0,len(e),64)/SR,e[::64],left=1,right=0); x=np.clip(x,0,1)**.7; u=np.arange(len(y))/SR+t0; y=y*np.where(u<ph[-1][1],1-atmen+atmen*x,1)[:,None]
                legen(Y,pan(y,{'S':-.35,'A':.3,'T':-.2,'B':.25}[p_]),t0)
    r=lambda x:x/(loud(x)+1e-9)*.1 if np.abs(x).max()>0 else x
    s.audio(name,r(Y)*real+r(T)*text,stem=stem,g=g,pan=pan_,rev=rev,hp_=hp_,lp_=lp_)
def kehlgesang(s,at,ln,g_t='D'): # echter Kehlkopfgesang (Kargyraa und Sygyt), auf den Bordunton D gestimmt
    from pitch_fn import yin
    P=os.environ.get('QUELLEN',KLANG+'/quellen')+'/music-harness/instruments/builtin/vocals/throat/'; t0=s.T(at); t1=s.T(at+ln); Y1=np.zeros((s.N,2)); Y2=np.zeros((s.N,2))
    def stimm(x,ziel,lo,hi): # Grundton verfolgen und auf den Zielton bringen
        h=int(.05*SR); r=[]
        for i in range(0,len(x)-16384,h): f,q=yin(x[i:i+16384],lo,hi); r.append(1200*np.log2(f/ziel) if q<.35 else np.nan)
        r=np.array(r); md=np.nanmedian(r); r=np.where(np.abs(r-md)<60,r,md); r=np.where(np.isnan(r),md,r); k=np.ones(9)/9; r=np.convolve(np.pad(r,4,'edge'),k,'valid'); st=2**(-np.interp(np.arange(len(x)),np.arange(len(r))*h+8192,r)/1200); p=np.cumsum(st); n=int(p[-1]); return np.interp(np.arange(n),p,x)
    D2=73.416
    a=stimm(hp(rd(P+'240917_Overtone_singing_-Kargyraa.wav').mean(1)[:,None],50)[:,0][int(.85*SR):int(8.4*SR)],D2,55,85); b=stimm(hp(rd(P+'732443_Kargyraa_Throat_Chant_Singing_Lower_Register_Vocal_Folds.wav').mean(1)[:,None],50)[:,0][int(1.6*SR):int(9.6*SR)],D2,55,85)
    c_=stimm(rd(P+'240915_Overtone_singing_-Sygyt.wav').mean(1)[int(7.1*SR):int(20.4*SR)],2*D2,150,240)
    dur=t1-t0
    def lay(Y,x,start,d,fi=.12,fo=.5,pn=0): 
        x=x[:int((d+fo)*SR)].copy(); x/=np.sqrt((x**2).mean())*10; q=int(fi*SR); x[:q]*=np.linspace(0,1,q)**.7; q=min(len(x),int(fo*SR)); x[-q:]*=np.cos(np.linspace(0,np.pi/2,q)); legen(Y,pan(np.repeat(x[:,None],2,1),pn),start)
    lay(Y1,a,t0-.05,dur,pn=-.2); lay(Y1,b,t0+.02,dur,.3,.6,pn=.25); n2=int((dur+.4)*SR); lay(Y2,c_[:n2] if len(c_)>=n2 else c_,t0,dur,.25,.6); return Y1,Y2
if __name__=='__main__':
    for p in 'SATB': d=cs(p,'ah','mf'); print(p,min(d),max(d),len(d),[round(len(a)/SR,1) for a in d.values()][:4])
