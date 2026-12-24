import sys,importlib,time,json
from land import *
def air(x,db=5,f=3800): return x+circ(x,lambda y:hp(y,f,1))*(10**(db/20)-1)
def ride(x,amt=.5,lim=5): # leise Stellen etwas anheben, laute etwas zurücknehmen (über die Naht hinweg)
    n=int(.25*SR); q=len(x)//n; e=np.sqrt((hp(x,150)[:q*n]**2).mean(1).reshape(q,n).mean(1))+1e-6; k=np.hanning(15); k/=k.sum(); E=np.exp(np.convolve(np.concatenate([np.log(e)[-14:],np.log(e),np.log(e)[:14]]),k,'same')[14:-14]); g=np.clip((E/np.exp(np.median(np.log(E))))**-amt,10**(-lim/20),10**(lim/20)); t=(np.arange(q)+.5)*n; G=np.interp(np.arange(len(x)),np.concatenate([t-q*n,t,t+q*n]),np.concatenate([g,g,g])); return x*G[:,None]
def run(names,mods=('songs1','songs2','songs3','songs4')):
    al={}
    for m in mods:
        try: al.update(importlib.import_module(m).ALL)
        except ModuleNotFoundError: pass
    for n in (names or al):
        t=time.time(); s=al[n](); b=s.check(); st=s.render(); st={k_:ride(x) for k_,x in st.items()}; 
        k=10**((-18-lufs(st['b']*.5)[0])/20)*.5; B=st['b']*k; D=st['d']*k; ld=lufs(D)[0]; D*=10**((-18-ld)/20) if ld>-18 else 10**(min(3,-18.3-ld)/20) if ld<-18.3 else 1
        B=glue(air(B,3),.4,1.8); D=glue(air(D,2),.35,2); v=soft(B+D); np.savez_compressed(WK+n+'.npz',b=soft(B,.8).astype(np.float32),d=soft(D,.8).astype(np.float32)); json.dump(dict(n=s.N,coin=s.coin,info=s.info),open(WK+n+'.json','w'),ensure_ascii=False); wav(WK+n+'_voll.wav',v); wav(WK+n+'_tempo.wav',soft(D,.8)); wav(WK+n+'_grund.wav',soft(B,.8))
        print(f"{n:8s} {s.L:5.1f}s Grund {lufs(B)[0]:.1f} Tempo {ld:.1f}→{lufs(D)[0]:.1f} voll {lufs(v)[0]:.1f} Spitze {np.abs(v).max():.2f} | Reibungen {b[:6]}{'…'+str(len(b)) if len(b)>6 else ''} | {time.time()-t:.0f}s",flush=True)
if __name__=='__main__': run(sys.argv[1:])
