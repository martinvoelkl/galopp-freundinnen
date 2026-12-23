# Nachstimmen: jede Aufnahme einzeln vermessen, unsichere Aufnahmen aussortieren
from insts import *
from pitch_fn import yin
I=load(); BAR={'glock','marimba','vibes','chimes','kalimba'}
for n,i in I.items():
    drop=0; ch=[]
    for k,d in i.S.items():
        for v,l in d.items():
            new=[]
            for a,ct in l:
                t=440*2**((k-69)/12); x=a.mean(1); pk=np.argmax(np.abs(x))
                if n in BAR:
                    s,f,_=f0(a); m=(f>t*2**(-1.2/12))&(f<t*2**(1.2/12)); c=1200*np.log2(f[m][np.argmax(s[m])]/t); ok=True
                else:
                    st=int(.05*SR) if n.endswith('sp') or n.endswith('st') else int(.1*SR); cs=[]
                    for o in (st,st+int(.12*SR),st+int(.25*SR)):
                        if o+9000<len(x) and np.sqrt((x[o:o+8192]**2).mean())>.08*np.sqrt((x[st:st+8192]**2).mean()): cs.append(yin(x[o:],t*2**(-1.7/12),t*2**(1.7/12)))
                    if not cs: new.append((a,ct)); continue
                    fs=[1200*np.log2(f/t) for f,q in cs]; q=min(q for f,q in cs); c=float(np.average(fs,weights=[1/(q+.02) for f,q in cs])); ok=q<.35 and np.ptp(fs)<45
                if ok: new.append((a,c)); ch.append(abs(c-ct))
                else: drop+=1; new.append((a,None))
            good=[x for x in new if x[1] is not None]; d[v]=good
    for k in list(i.S):
        for v in list(i.S[k]):
            if not i.S[k][v]: del i.S[k][v]
        if not i.S[k]: del i.S[k]
    ks=sorted(i.S); print(n,'verworfen',drop,'Korrektur Mittel/Max',round(np.mean(ch),1),round(np.max(ch)),'Grundtöne',len(ks),'größte Lücke',max(np.diff(ks)))
    pickle.dump(i.S,open(KLANG+f'/work/{n}.pkl','wb'))
