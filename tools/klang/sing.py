# Gesang mit Text: rechnet die Stimmdaten von CHiAKi (千亞紀, DiffSinger) mit onnxruntime. Vocal: CHiAKi (DiffSinger)
import numpy as np, json, os, time, onnxruntime as ort
KLANG=os.environ.get('KLANG',os.path.expanduser('~/klang')); ROOT=os.environ.get('CHIAKI',KLANG+'/stimme/Chiaki')+'/'; HOP=512; FSR=44100/HOP
so=ort.SessionOptions(); so.intra_op_num_threads=2; so.log_severity_level=3; _S={}
def M(f): 
    if f not in _S: _S[f]=ort.InferenceSession(ROOT+f,so,providers=['CPUExecutionProvider'])
    return _S[f]
PH=json.load(open(ROOT+'files/phonemes.json')); PV=json.load(open(ROOT+'files/phonemes-variance.json')); LG=json.load(open(ROOT+'files/languages.json')); EMB=np.fromfile(ROOT+'embeds/chiaki.emb',np.float32); EMV=np.fromfile(ROOT+'dsvariance/embeds/chiaki.emb',np.float32); EMP=np.fromfile(ROOT+'dspitch/embeds/chiaki.emb',np.float32); EMD=np.fromfile(ROOT+'dsdur/embeds/chiaki.emb',np.float32)
VOW={'a','e','i','o','u','ae','eh','oh','an','en','in','on','un','ax','ah','oe','ue','ih','uh','oeh','ueh','ee','oo','u_','i_','i0','u0','y_','AP','SP','au','ei','eu'}
def run(m,d): s=M(m); return dict(zip([o.name for o in s.get_outputs()],s.run(None,{i.name:d[i.name] for i in s.get_inputs()})))
CA=KLANG+'/work/sing/'; os.makedirs(CA,exist_ok=True)
def sing(notes,lang,gender=0.,**k): # fertig Gerechnetes wird aufgehoben
    import hashlib
    t=notes[0][0]; key=hashlib.sha1(repr(([(round(a-t,3),round(b-t,3),round(float(m),2),p) for a,b,m,p in notes],lang,gender,sorted(k.items()))).encode()).hexdigest()[:20]; f=CA+key+'.npz'
    if os.path.exists(f): d=np.load(f); return d['y'],float(d['t'])+t,None
    y,t0,inf=sing_(notes,lang,gender,**k); np.savez(f,y=y,t=t0-t); return y,t0,inf
def sing_(notes,lang,gender=0.,steps=20,expr=1.,jodel=False,lead=.35,tail=.45,spread=0.,seed=0):
    """notes: [(Beginn s, Ende s, MIDI, [Laute] oder None für gebundenen Folgeton)], Laute mit genau einem Vokal je Silbe. Ergebnis: (Mono-Signal, Zeit des Signalanfangs)"""
    g=np.random.default_rng(seed); F=lambda t:int(round(t*FSR)); t0=notes[0][0]-lead; isv=lambda p:p in VOW or (lang=='fi' and p in {'y','e_','o_','oe_','y_'}); notes=[tuple(q) for q in notes]
    if notes[0][3] and isv(notes[0][3][0]): notes[0]=(*notes[0][:3],['vf']+list(notes[0][3]))
    # Wörter beginnen jeweils beim Vokal, die Anlaute gehören noch zur Zeit davor
    groups=[['SP']]; mid=[[notes[0][2]]]; start=[t0]
    for a,b,m,ph in notes:
        if ph is None: continue
        v=next(i for i,p in enumerate(ph) if isv(p)); groups[-1]+=ph[:v]; mid[-1]+=[m]*v; groups.append(ph[v:]); mid.append([m]*len(ph[v:])); start.append(a)
    # Pausen zwischen Silben als kurze Stille
    end=notes[-1][1]; groups.append(['SP']); mid.append([notes[-1][2]]); start.append(end); start.append(end+tail)
    fr=[F(s-t0) for s in start]; wd=np.maximum(1,np.diff(fr)); toks=[p for q in groups for p in q]; name=lambda p:p if p in('SP','AP','cl','vf') else f'{lang}/{p}'
    T=np.array([[PV[name(p)] for p in toks]],np.int64); LI=np.array([[0 if p in('SP','AP','cl','vf') else LG[lang] for p in toks]],np.int64); n=T.shape[1]
    e=run('files/linguistic-dur.onnx',dict(tokens=T,languages=LI,word_div=np.array([[len(q) for q in groups]],np.int64),word_dur=wd[None].astype(np.int64)))
    d=run('files/dur.onnx',dict(e,ph_midi=np.array([[int(round(x)) for q in mid for x in q]],np.int64),spk_embed=np.repeat(EMD[None,None],n,1)))['ph_dur_pred'][0]
    dur=[]; i=0
    for q,w in zip(groups,wd):
        x=np.maximum(d[i:i+len(q)],.5); i+=len(q)
        if len(q)>1: # Mitlaute behalten ihre Länge, der Vokal bekommt den Rest
            c=np.minimum(x[1:],11); s=c.sum(); lim=.55*w
            if s>lim: c*=lim/s
            c=np.maximum(1,np.round(c)).astype(int); dur+=[max(1,int(w-c.sum()))]+list(c)
        else: dur+=[int(w)]
    D=np.array([dur],np.int64); N=int(D.sum()); st=np.array(steps,np.int64)
    # Tonhöhe: das Modell singt Übergänge und Vibrato selbst
    nm=[notes[0][2]]; nd=[fr[1]]; 
    for j,(a,b,m,ph) in enumerate(notes): e_=notes[j+1][0] if j+1<len(notes) else end; nm.append(m); nd.append(F(e_-t0)-F(a-t0))
    nm.append(notes[-1][2]); nd.append(N-sum(nd)); nd=np.array(nd); e=run('files/linguistic-pitch.onnx',dict(tokens=T,languages=LI,ph_dur=D))
    pt=run('files/pitch.onnx',dict(encoder_out=e['encoder_out'],ph_dur=D,note_midi=np.array([nm],np.float32),note_dur=nd[None].astype(np.int64),pitch=np.full((1,N),60,np.float32),expr=np.full((1,N),expr,np.float32),retake=np.ones((1,N),bool),spk_embed=np.repeat(EMP[None,None],N,1),steps=np.array(10,np.int64)))['pitch_pred']
    if spread: k=np.cumsum(g.normal(0,1,N))*.004; pt=pt+(spread*g.normal(0,.6)/100+ (k-k.mean())*spread/20).astype(np.float32)
    if jodel: # Registerwechsel: Töne springen hart zwischen Brust- und Kopfstimme, lange Töne schwingen leicht
        tt=np.arange(N)/FSR+t0; z=np.full(N,float(notes[0][2]))
        for j,(a,b,m,ph) in enumerate(notes):
            i=tt>=a-.012; z[i]=m; h=np.clip(tt-a,0,9); up=m-notes[j-1][2] if j else 0; z[i]+=(-.9 if up>0 else .5 if up<0 else 0)*np.exp(-h[i]/.028)+ (.16*np.clip((h[i]-.28)/.2,0,1)*np.sin(2*np.pi*5.4*h[i]) if b-a>.5 else 0)
        k5=np.array([.2,.6,.2]); z=np.convolve(np.pad(z,1,'edge'),k5,'valid'); pt=(z+(pt[0]-z).clip(-.3,.3)*.4)[None].astype(np.float32)
    e=run('files/linguistic-variance.onnx',dict(tokens=T,languages=LI,ph_dur=D)); v=run('files/variance.onnx',dict(encoder_out=e['encoder_out'],ph_dur=D,pitch=pt,breathiness=np.zeros((1,N),np.float32),tension=np.zeros((1,N),np.float32),retake=np.ones((1,N,2),bool),spk_embed=np.repeat(EMV[None,None],N,1),steps=np.array(20,np.int64)))
    f0=(440*2**((pt-69)/12)).astype(np.float32); A=np.array([[PH[name(p)] for p in toks]],np.int64)
    mel=run('files/acoustic.onnx',dict(tokens=A,languages=LI,durations=D,f0=f0,tension=v['tension_pred'],breathiness=v['breathiness_pred'],gender=np.full((1,N),gender,np.float32),velocity=np.ones((1,N),np.float32),spk_embed=np.repeat(EMB[None,None],N,1),depth=np.array(.3,np.float32),steps=st))['mel']
    y=run('dsvocoder/chiaki_vocoder_2026.12.2.onnx',dict(mel=mel,f0=f0))['waveform'][0]; return y.astype(np.float32),t0,dict(ph=toks,dur=dur,pitch=pt[0])
if __name__=='__main__':
    q=.28; m=[62,64,66,69]; syl=[['h','a'],['y','a'],['t','w','e'],['n','d','e']]; syl[1]=['j','a']
    nt=[(i*q*2,(i+1)*q*2,m[i],syl[i]) for i in range(4)]+[(4*q*2,4*q*2+1.4,66,['f','a'])]
    t=time.time(); y,t0,inf=sing(nt,'sw'); print('Rechenzeit',round(time.time()-t,1),'s für',round(len(y)/44100,1),'s'); print(list(zip(inf['ph'],inf['dur']))); print('Tonhöhe',np.round(inf['pitch'][::12],1)); print('Pegel',np.abs(y).max())
    import wave; w=wave.open('probe.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(44100); w.writeframes((np.clip(y,-1,1)*32767).astype('<i2').tobytes()); w.close()
