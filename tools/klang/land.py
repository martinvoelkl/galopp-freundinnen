# Landesmusik: kleines Notenschreibwerk. Melodien in ABC-Notation, Begleitung als Muster, Tempo frei veränderlich, alles nahtlos im Kreis.
from seq import *
import mido, sys, hashlib
FONT={'M':'/usr/share/sounds/sf2/MuseScore_General_Full.sf2','F':'/usr/share/sounds/sf2/FluidR3_GM.sf2'}
WK=KLANG+'/work/land/'; os.makedirs(WK,exist_ok=True)
QU={'':(0,4,7),'m':(0,3,7),'7':(0,4,7,10),'m7':(0,3,7,10),'maj7':(0,4,7,11),'6':(0,4,7,9),'m6':(0,3,7,9),'sus4':(0,5,7),'sus2':(0,2,7),'5':(0,7),'dim':(0,3,6),'add9':(0,2,4,7),'m9':(0,2,3,7,10),'9':(0,2,4,7,10)}
def chord(c):
    b=None
    if '/' in c: c,b=c.split('/')
    m=re.match(r'([A-G][#b]?)(.*)',c); pc=lambda x:(NN[x[0]]+(x[1:]=='#')-(x[1:]=='b'))%12; r=pc(m[1]); return r,[(r+i)%12 for i in QU[m[2]]],pc(b) if b else r
def near(pc,lo): return lo+(pc-lo)%12
SIG={'D':'F# C#','G':'F#','A':'F# C# G#','E':'F# C# G# D#','C':'','F':'Bb','Bb':'Bb Eb','Dm':'Bb','Am':'','Em':'F#','Gm':'Bb Eb','Bm':'F# C#','Amix':'F# C#','Dmix':'F#','Ddor':'','Dlyd':'F# C# G#','Dhij':'F# Eb Bb','Din':'Eb Bb','Dnik':'G#','Dfre':'Bb Eb','Dhm':'Bb C#'}
def key(k): 
    d={}
    for x in SIG.get(k,k).split(): d[x[0]]={'#':1,'b':-1}[x[1]]
    return d
TOK=re.compile(r"\|+|\(3|\{([^}]*)\}|([~stmvwk.!]*)(?:\[([^\]]+)\]|([_=^]*)([A-Ga-gz])([,']*))(\d*)(/*)(\d*)([<>]?)(-?)|\s+")
PN=re.compile(r"([_=^]*)([A-Ga-g])([,']*)")
def pit(acc,l,o,k): 
    m=60+NN[l.upper()]+(12 if l.islower() else 0)+12*(o.count("'")-o.count(',')); return m+({'^':1,'_':-1,'=':0,'^^':2}[acc] if acc else k.get(l.upper(),0))
def abc(tx,k='D',bar=8,at=0):
    K_=key(k); out=[]; p=at; b0=at; nb=0; brk=None; tri=0; gr=[]; i=0; tie=False; bars=bar if isinstance(bar,(list,tuple)) else [bar]
    while i<len(tx):
        m=TOK.match(tx,i)
        if not m: raise ValueError('ABC? '+tx[i:i+20])
        i=m.end(); s=m[0]
        if s.isspace(): continue
        if s.startswith('|'):
            if p-b0>1e-6: 
                w=bars[nb%len(bars)]
                if abs(p-b0-w)>1e-6: raise ValueError(f'Takt {nb+1}: {round(p-b0,3)} statt {w} … {tx[max(0,i-26):i]}')
                b0=p; nb+=1
            continue
        if s=='(3': tri=3; continue
        if m[1] is not None and s[0]=='{': gr=[pit(*x,K_) for x in PN.findall(m[1])]; continue
        d=(int(m[7]) if m[7] else 1)/((2**len(m[8]) if not m[9] else int(m[9])) if m[8] else 1)
        if tri: d*=2/3; tri-=1
        if brk: d*=brk; brk=None
        if m[10]=='>': d*=1.5; brk=.5
        elif m[10]=='<': d*=.5; brk=1.5
        if m[5]!='z' or m[3]:
            ps=[pit(*x,K_) for x in PN.findall(m[3])] if m[3] else [pit(m[4],m[5],m[6],K_)]
            if tie and out and out[-1]['p']==ps: out[-1]['d']+=d
            else: out.append(dict(t=p,d=d,p=ps,f=m[2] or '',g=gr))
        gr=[]; tie=bool(m[11]); p+=d
    if p-b0>1e-6 and abs(p-b0-bars[nb%len(bars)])>1e-6: raise ValueError(f'letzter Takt {nb+1}: {p-b0} statt {bars[nb%len(bars)]}')
    return out,p
def loud(x): # Lautheit eines Instruments nur dort messen, wo es spielt
    m=hp(x.mean(1)[:,None],140); n=int(.2*SR); q=len(m)//n; e=(m[:q*n].reshape(q,n)**2).mean(1); 
    if e.max()<=0: return 1e-9
    return np.sqrt(e[e>e.max()*.03].mean())
class Song:
    def __init__(s,id,style,tempo,n,coin,bar=8,warp=None,sw=0,seed=3,takt='',bpm='',instr=''):
        s.id=id; s.style=style; s.n=n; s.bar=bar; s.sw=sw; s.coin=coin; s.g=np.random.default_rng(seed); s.parts={}; s.order=[]; s.info=(style,takt,bpm,instr); s.harm=[]; s.lead=[]
        tempo=tempo if isinstance(tempo,list) else [(0,tempo)]; R_=48; x=np.arange(n*R_+1)/R_; e=np.interp(x,[a for a,_ in tempo],[b for _,b in tempo]); 
        if any(tempo[i][0]==tempo[i+1][0] for i in range(len(tempo)-1)): # Sprung im Tempo
            e=np.empty_like(x)
            for (a,u),(b,v) in zip(tempo,tempo[1:]+[(n+1,tempo[-1][1])]): 
                q=(x>=a)&(x<=b) if b>a else x==a; e[q]=u+(v-u)*(x[q]-a)/max(1e-9,b-a)
        dt=60/((e[1:]+e[:-1])/2)/R_; s.cum=np.concatenate([[0],np.cumsum(dt)]); s.R_=R_; s.e1=60/e[-1]; s.L=s.cum[-1]; s.N=int(round(s.L*SR)); s.L=s.N/SR; s.warp=warp
    def T(s,p,end=False):
        w=0
        if p>=s.n and not end: p-=s.n
        if p<0: p+=s.n
        if s.sw and abs((p%2)-1)<1e-6: p+=s.sw
        if s.warp: b=p//s.bar*s.bar; p=b+np.interp(p-b,[a for a,_ in s.warp],[c for _,c in s.warp])
        if p>s.n: w=(p-s.n)*s.e1; p=s.n
        return float(np.interp(p*s.R_,np.arange(len(s.cum)),s.cum))+w
    def part(s,name,src,stem='b',g=0,pan=0,rev=.25,hp_=60,lp_=None,mono=False,vib=None,leg=.96,trem=0,font='M',hum=.005,strum=0,det=0,tr=0,slide=0,layer=None):
        u=UM.get(s.id,{}).get(name) if not os.environ.get('ALT') else None
        if u: # echte Aufnahme statt GM-Klang
            u,kw=u if isinstance(u,tuple) else (u,{}); src=u; I_=WI(u); det=0; mono=False; tr=kw.get('tr',tr); lp_=kw.get('lp_',lp_)
            if hasattr(I_,'line'): trem=0 if u in('mandotrem','pipatrem') else trem; vib=None if I_.nvib or not vib else (vib[0]*.7,vib[1],vib[2]+.06); leg=max(leg,.93) if u not in('tuba','posaune','blech') else leg
        s.parts[name]=dict(src=src,stem=stem,g=g,pan=pan,rev=rev,hp=hp_,lp=lp_,mono=mono,vib=vib,leg=leg,trem=trem,font=font,hum=hum,strum=strum,det=det,tr=tr,slide=slide,ev=[],layer=layer); return name
    def nt(s,part,t0,t1,p,v,bend=None): s.parts[part]['ev'].append((t0,max(t1,t0+.03),p,float(np.clip(v,.05,1)),bend))
    def raw(s,part,pos,dur,p,v): # einzelner Ton an Position pos (Achtel)
        q=s.parts[part]; t0=s.T(pos)+s.g.normal(0,q['hum']); d=(s.T(pos%s.n+dur*q['leg'],True)-s.T(pos)); s.nt(part,t0,t0+d,p+q['tr'],v*(1+s.g.normal(0,.04)))
    def mel(s,part,tx,at=0,vel=.7,tr=0,k='D',bar=None,acc=1,lead=False,only=None):
        nn,end=abc(tx,k,bar or s.bar,at); K_=key(k); P_=s.parts[part]; bl=bar or s.bar; prev=None
        def inbar(q):
            if not isinstance(bl,(list,tuple)): return q%bl
            q%=sum(bl)
            for w in bl:
                if q<w-1e-6: return q
                q-=w
            return 0
        def st(m,u): # Nachbarton in der Tonleiter
            sc={(NN[l]+K_.get(l,0))%12 for l in 'CDEFGAB'}; q=m+u
            while q%12 not in sc: q+=u
            return q
        for e in nn:
            t0=s.T(e['t'])+s.g.normal(0,P_['hum']); d=s.T(e['t']%s.n+e['d'],True)-s.T(e['t']); f=e['f']; b=inbar(e['t']-at); v=vel*(1+(.13 if b<1e-6 else .05 if abs(b%2)<1e-6 else -.06)*acc)*(1.15 if '!' in f else 1)*(1+s.g.normal(0,.04)); lg=.45 if '.' in f else P_['leg']; te=t0+d*lg
            if lead: s.lead.append((e['t'],e['d'],max(e['p'])+tr))
            for q,m_ in enumerate(e['p']):
                m=m_+tr+P_['tr']; t=t0; vb=P_['vib']; bend=None
                for j,gx in enumerate(e['g']): # Vorschläge
                    dg=min(.05,d*.22); s.nt(part,t0+j*dg-.012,t0+(j+1)*dg,gx+tr+P_['tr'],v*.8); t=t0+(j+1)*dg
                sl=1.5 if 's' in f else float(np.clip(m-prev,-P_['slide'],P_['slide'])) if (P_['slide'] and prev is not None and prev!=m and d>.27) else 0 # leichtes Hinüberziehen vom vorigen Ton, nur bei längeren Tönen
                if 'k' in f and prev is not None: sl=m-prev # Meend: vom vorigen Ton herüberziehen
                if P_['mono'] or vb or sl:
                    bend=[]; dur=te-t; sg=min(.16 if 'k' in f else .09 if 's' in f else .065,dur*.45)
                    for z in np.arange(0,dur+.05,.012):
                        y=0
                        if sl and z<sg: y-=(sl if 'k' in f or 's' in f else sl)*(1-np.sin(z/sg*np.pi/2))
                        if vb and z>vb[2] and dur>vb[2]+.12: y+=vb[0]/100*min(1,(z-vb[2])/.2)*(1.6 if 'w' in f else 1)*np.sin(2*np.pi*vb[1]*(z-vb[2]))
                        bend.append((z,y))
                if '~' in f and d>.16: # Rolle: kurzer Schlag von oben und unten
                    c=.038; w=(te-t-2*c)/3; seq_=[(m,w*1.15),(st(m,1),c),(m,w*.95),(st(m,-1),c),(m,w*.9)]
                    for pp,dd in seq_: s.nt(part,t,t+dd,pp,v*(1 if pp==m else .75)); t+=dd
                elif 'm' in f: 
                    c=min(.055,d*.2); s.nt(part,t,t+c,m,v); s.nt(part,t+c,t+2*c,st(m,1),v*.85); s.nt(part,t+2*c,te,m,v*.95,bend)
                elif 't' in f and d>.2:
                    r=1/13.5; i_=0
                    while t<te-.02: s.nt(part,t,min(te,t+r),st(m,1) if i_%2 else m,v*(.95 if i_%2==0 else .8)); t+=r; i_+=1
                elif P_['trem'] and d>1.7/P_['trem']:
                    k_=max(2,int(round((te-t)*P_['trem']))); r=(te-t)/k_
                    for i_ in range(k_): s.nt(part,t+i_*r,t+(i_+1.1)*r,m,v*(1 if i_==0 else .74+.12*(i_%2==0)))
                else: s.nt(part,t,te,m,v,bend)
            prev=max(e['p'])+tr+P_['tr']
        return end
    def bars(s,ch,bar=None): # "D G,A7 D" → [(Akkord, Länge)…]
        bl=bar if isinstance(bar,(list,tuple)) else [bar or s.bar]; out=[]
        for i,c in enumerate(ch.replace('|',' ').split()): 
            q=c.split(','); w=bl[i%len(bl)]; out.append([(x,w/len(q)) for x in q])
        return out
    def comp(s,part,ch,pat,at=0,bar=None,step=1,vel=.55,lo=52,bl=36,n=4,note=True): # Begleitmuster
        P_=s.parts[part]; bs=s.bars(ch,bar); pats=pat if isinstance(pat,list) else [pat]; p=at
        for i,b in enumerate(bs):
            w=sum(x[1] for x in b); pt=pats[i%len(pats)].replace(' ',''); assert abs(len(pt)*step-w)<1e-6,(s.id,part,pt,len(pt)*step,w); q=0; seg=[]; 
            for c,l in b: seg.append((q,q+l,c)); q+=l
            if note: s.harm+= [(p+a,p+z,c) for a,z,c in seg]
            j=0
            while j<len(pt):
                c=pt[j]; u=j+1
                while u<len(pt) and pt[u]=='-': u+=1
                x=j*step; d=(u-j)*step
                if c not in '.-':
                    cc=[y for y in seg if y[0]<=x+1e-6<y[1]][0][2]; r,to,ba=chord(cc); v=vel*(1.1 if x<1e-6 else 1 if abs(x%2)<1e-6 else .88)
                    vo=sorted(near(t,lo) for t in to); 
                    while len(vo)<n: vo.append(vo[len(vo)-len(to)]+12)
                    vo=vo[:n]
                    if c=='b': s.raw(part,p+x,d,near(ba,bl),v)
                    elif c=='B': s.raw(part,p+x,d,near(ba,bl)+12,v*.95)
                    elif c=='f': y=near((r+7)%12,bl-5); s.raw(part,p+x,d,y,v*.9)
                    elif c=='t': y=near(to[1],bl); s.raw(part,p+x,d,y,v*.9)
                    elif c.isdigit(): i_=int(c)-1; full=vo+[y+12 for y in vo[:len(to)]]; s.raw(part,p+x,d,full[min(i_,len(full)-1)],v)
                    elif c in 'xXuo':
                        vv=v*{'x':1,'X':1.25,'u':.68,'o':.5}[c]; q_=vo if c!='u' else vo[::-1]
                        for i_,y in enumerate(q_): 
                            t0=s.T(p+x)+i_*P_['strum']+s.g.normal(0,P_['hum']*.6); s.nt(part,t0,t0+(s.T((p+x)%s.n+d*(P_['leg'] if c!='o' else .4),True)-s.T(p+x)),y+P_['tr'],vv*(1+s.g.normal(0,.05)))
                    elif c=='r': # Rasgueado
                        for z in range(4):
                            for i_,y in enumerate(vo if z%2==0 else vo[::-1]): t0=s.T(p+x)+z*.034+i_*.005; s.nt(part,t0,t0+.09 if z<3 else t0+(s.T((p+x)%s.n+d*.8,True)-s.T(p+x)),y+P_['tr'],v*(.6+.16*z))
                j=u
            p+=w
        return p
    def drum(s,pats,at=0,rep=1,step=1,stem=None,vel=1): # {'dum':'X...'}: Schlagwerk aus Aufnahmen
        for nm,pt in pats.items():
            pt=pt.replace(' ','').replace('|',''); st=stem or DK[nm].get('stem','b'); P_=s.parts.setdefault('*'+nm+st,dict(src='*'+nm,stem=st,g=DK[nm]['g'],pan=DK[nm].get('pan',0),rev=DK[nm].get('rev',.18),hp=DK[nm].get('hp',50),lp=None,ev=[]))
            for r in range(rep):
                for j,c in enumerate(pt):
                    if c in '.-': continue
                    v={'x':.72,'X':1,'o':.45}.get(c) or int(c)/9; p=at+(r*len(pt)+j)*step
                    if p<s.n+1e-6: P_['ev'].append((s.T(p)+s.g.normal(0,.0035),0,0,vel*v*(1+s.g.normal(0,.06)),None))
        return at+rep*len(pt)*step
    # ---------- Rechnen ----------
    def render(s):
        L=s.L+5.5; gm=[n for n,P_ in s.parts.items() if isinstance(P_['src'],(tuple,int)) and P_['ev'] and P_['src'] not in SLOW]; A={}
        for font in 'MF':
            ns=[n for n in gm if s.parts[n]['font']==font]
            if not ns: continue
            ev=[]; dts=[]
            for k_,n in enumerate(ns): 
                P_=s.parts[n]; dts.append((n,0)); 
                if P_['det']: dts.append((n,P_['det']))
            for k_,(n,dt) in enumerate(dts):
                P_=s.parts[n]; src=P_['src']; bk,pr=src if isinstance(src,tuple) else (0,src); o=k_*L+.3-LAT.get(src,0); cs=[0,1,2,3] if P_['mono'] or P_['vib'] or P_['slide'] else [0]
                for c in cs:
                    ev+=[(o-.28,0,mido.Message('control_change',channel=c,control=120,value=0)),(o-.27,0,mido.Message('control_change',channel=c,control=0,value=bk)),(o-.26,1,mido.Message('program_change',channel=c,program=pr)),(o-.25,1,mido.Message('control_change',channel=c,control=101,value=0)),(o-.25,2,mido.Message('control_change',channel=c,control=100,value=0)),(o-.25,3,mido.Message('control_change',channel=c,control=6,value=12)),(o-.24,4,mido.Message('pitchwheel',channel=c,pitch=int(dt/1200*8192))),(o-.24,4,mido.Message('control_change',channel=c,control=7,value=110)),(o-.24,5,mido.Message('control_change',channel=c,control=11,value=127))]
                for i_,(t0,t1,p,v,bd) in enumerate(sorted(P_['ev'],key=lambda e:e[0])):
                    t0%=s.L; t1=t0+(t1-(t0 if t1>=t0 else 0)) if False else t1; c=cs[i_%len(cs)]; b0=int(round(p)); fr=p-b0+dt/100; V_=int(np.clip(28+96*v,1,127))
                    if len(cs)>1:
                        for z,y in (bd or [(0,0)]): ev.append((o+t0+z-.001,3,mido.Message('pitchwheel',channel=c,pitch=int(np.clip((y+fr)/12*8192,-8192,8191)))))
                    ev.append((o+t0,5,mido.Message('note_on',channel=c,note=b0,velocity=V_))); ev.append((o+t1,1,mido.Message('note_off',channel=c,note=b0,velocity=0)))
            ev.sort(key=lambda e:(round(e[0],4),e[1])); mf=mido.MidiFile(ticks_per_beat=5000); tk=mido.MidiTrack(); mf.tracks.append(tk); last=0
            for t,_,m in ev: tt=max(last,int(round(t*10000))); tk.append(m.copy(time=tt-last)); last=tt
            tk.append(mido.MetaMessage('end_of_track',time=int(L*10000))); f=WK+s.id+font; mf.save(f+'.mid')
            subprocess.run(['fluidsynth','-ni','-q','-R','0','-C','0','-g','0.55','-r',str(SR),'-o','synth.dynamic-sample-loading=1','-o','synth.polyphony=512','-O','float','-T','wav','-F',f+'.wav',FONT[font],f+'.mid'],check=True,capture_output=True)
            a=rd(f+'.wav'); os.remove(f+'.wav')
            for k_,(n,dt) in enumerate(dts):
                i0=int((k_*L+.3)*SR); x=a[i0:i0+int((L-.35)*SR)]; y=np.zeros((s.N,2),np.float64); y[:min(s.N,len(x))]+=x[:s.N]; r=x[s.N:s.N*2]; y[:len(r)]+=r; A[n]=A.get(n,0)+y
        for n,P_ in s.parts.items():
            if not P_['ev'] or n in A: continue
            if P_['src']=='!': A[n]=P_['arr'].astype(np.float64); continue
            src=P_['src']
            if isinstance(src,str) and src[0]!='*' and hasattr(WI(src),'line'): A[n]=WI(src).line([e for e in P_['ev']],s.N,s.g); continue
            y=np.zeros((s.N,2),np.float32)
            for i_,(t0,t1,p,v,bd) in enumerate(P_['ev']):
                if not isinstance(src,str): z=FZ(src); o=z.note(p+P_['det']/100,t1-t0,v,0,None,None,bd); ld=z.lead
                elif src[0]=='*': 
                    d=DK[src[1:]]; o=d['s'][int(s.g.integers(len(d['s'])))]*v**1.3; ld=0
                else: o=WI(src).note(p,t1-t0,v,i_,None,P_['layer'],bd); ld=WI(src).lead
                j=int(round((t0-ld)*SR))%s.N; q=0
                while q<len(o): m=min(len(o)-q,s.N-j); y[j:j+m]+=o[q:q+m]; q+=m; j=0
            A[n]=y.astype(np.float64)
        global IR_L
        ir=IR_L; st={}; rep=[]
        for sm in 'bd':
            dry=np.zeros((s.N,2)); snd=np.zeros((s.N,2))
            for n,P_ in s.parts.items():
                if P_['stem']!=sm or n not in A: continue
                x=circ(A[n],lambda y:hp(y,P_['hp'])); 
                if P_['lp']: x=circ(x,lambda y:lp(y,P_['lp']))
                l=loud(x); x=x*(10**((P_['g']-26)/20)/l); rep.append((n,sm,P_['g'],round(20*np.log10(l))))
                if P_['pan']: q=P_['pan']; x=x*.6+x.mean(1)[:,None]*.4; x=x*np.array([np.cos((q+1)*np.pi/4)*1.414,np.sin((q+1)*np.pi/4)*1.414])
                dry+=x; snd+=x*P_['rev']
            m=min(len(ir),s.N); r=np.zeros((s.N,2)); r[:m]=ir[:m]; st[sm]=dry+np.fft.irfft(np.fft.rfft(snd,axis=0)*np.fft.rfft(r,axis=0),s.N,axis=0)
        s.rep=rep; return st
    def check(s): # Halbton-Reibungen zwischen Melodie und Akkord auf betonten Zeiten
        bad=[]
        for t,d,p in s.lead:
            if d<1.4: continue
            for a,z,c in s.harm:
                if a<=t%s.n+1e-6<z: 
                    _,to,_=chord(c); 
                    if p%12 not in to and any((p-x)%12==1 for x in to): bad.append((round(t,1),p,c))
                    break
        return bad
# Instrumente mit weichem Anstrich: einmal Ton für Ton aufnehmen und dann ohne die träge Einschwingzeit spielen
SLOW={40:(48,94,.035,.14),41:(43,82,.035,.16),42:(36,74,.035,.16),110:(50,94,.028,.1),52:(38,82,.07,.3),53:(48,82,.05,.25),48:(36,90,.05,.25),(20,48):(52,92,.045,.18),49:(36,90,.06,.35),60:(36,78,.04,.2),77:(58,92,.045,.16),73:(58,96,.032,.12),72:(72,104,.028,.1),109:(55,84,.02,.05),68:(58,90,.03,.12),19:(40,96,.025,.12),43:(26,58,.035,.18),58:(26,62,.025,.12),57:(38,74,.03,.12),75:(58,92,.032,.14)}
LAT={21:.03,(8,21):.03,71:.022,61:.025,20:.03,32:.014,22:.024,23:.03,56:.01,78:.04,(0,58):.03,74:.025,3:.006,16:.008,17:.02,111:.008}
def frozen(pr):
    c=WK+f"gm_{str(pr).replace(' ','')}.pkl"; i=Inst.__new__(Inst); i.name=str(pr); i.gain=1; lo_,hi_,i.lead,i.rel=SLOW[pr]
    if not os.path.exists(c):
        ks=list(range(lo_,hi_+1,2)); bk,p=pr if isinstance(pr,tuple) else (0,pr); mf=mido.MidiFile(ticks_per_beat=5000); tk=mido.MidiTrack(); mf.tracks.append(tk); ev=[(0,mido.Message('control_change',control=0,value=bk)),(1,mido.Message('program_change',program=p))]; o=.2
        for k in ks:
            for v in (72,108): ev+=[(o,mido.Message('note_on',note=k,velocity=v)),(o+7.2,mido.Message('note_off',note=k,velocity=0))]; o+=8
        last=0
        for t,m in ev: tt=int(t*10000) if t>=.2 else int(t); tk.append(m.copy(time=max(0,tt-last))); last=max(last,tt)
        tk.append(mido.MetaMessage('end_of_track',time=5000)); f=WK+'fz'; mf.save(f+'.mid'); subprocess.run(['fluidsynth','-ni','-q','-R','0','-C','0','-g','0.5','-r',str(SR),'-o','synth.dynamic-sample-loading=1','-O','float','-T','wav','-F',f+'.wav',FONT['M'],f+'.mid'],check=True,capture_output=True); a=rd(f+'.wav'); S={}; o=.2
        for k in ks:
            for v in (1,2): x=a[int(o*SR):int((o+7.15)*SR)]; e=np.sqrt((x[int(.1*SR):int(.8*SR)]**2).mean()); S.setdefault(k,{})[v]=[((x/(e+1e-9)*.1).astype(np.float32),0)]; o+=8
        pickle.dump(S,open(c,'wb'))
    i.S=pickle.load(open(c,'rb')); return i
_F={}
def FZ(pr):
    if pr not in _F: _F[pr]=frozen(pr)
    return _F[pr]
IR_L=reverb_ir(1.7,5200,21)
from worldkit import dk,WORLD_INST
DK=dk(); _I={}
from echt import INSTR,INSTR_
from umbau import UM
def WI(n):
    if n in INSTR: return INSTR_(n)
    if n in WORLD_INST and n not in _I: _I[n]=WORLD_INST[n](); _I[n].lead={'psalt':.05,'mundh':.03}.get(n,0)
    if n not in _I: _I.update(load())
    return _I[n]
def _second(s,part,tx,ch,at=0,vel=.55,tr=0,k='D',bar=None,lo=3,hi=9,up=False): # zweite Stimme: nächster passender Akkordton unter der Melodie
    nn,end=abc(tx,k,bar or s.bar,at); H=[]; p=at
    for b in s.bars(ch,bar):
        for c,l in b: H.append((p,p+l,c)); p+=l
    for e in nn:
        c=next((h[2] for h in H if h[0]<=e['t']+1e-6<h[1]),None); m=max(e['p'])
        if not c: continue
        to=chord(c)[1]; q=next((m-(d if not up else -d) for d in range(lo,hi+1) if (m-(d if not up else -d))%12 in to),None)
        if q is not None: s.raw(part,e['t'],e['d'],q+tr,vel*(.9 if e['t']%2 else 1))
    return end
Song.second=_second
def _audio(s,name,arr,stem='b',g=-6,pan=0,rev=.15,hp_=45,lp_=None): s.parts[name]=dict(src='!',stem=stem,g=g,pan=pan,rev=rev,hp=hp_,lp=lp_,ev=[1],arr=arr)
Song.audio=_audio
COIN=dict(dur=[81,83,86,88,90,93,95,98],moll=[81,84,86,89,91,93,96,98],hij=[81,82,86,87,90,91,93,98],amix=[81,83,85,88,90,93,95,97],hm=[81,85,86,88,89,93,94,98],ins=[81,82,86,87,91,93,94,98],lyd=[81,85,86,88,90,92,93,98],g=[83,86,88,91,93,95,98,100],dor=[81,83,86,88,89,93,95,98],nik=[81,83,86,88,89,92,93,98])
