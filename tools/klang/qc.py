import numpy as np,wave,importlib,sys
from land import SR,Song,WK,np
AL={}
for m in('songs1','songs2','songs3'): AL.update(importlib.import_module(m).ALL)
def rdw(p): w=wave.open(p); return np.frombuffer(w.readframes(w.getnframes()),'<i2').reshape(-1,2)/32768
SC={'farm':[2,4,6,7,9,11,1,0],'steppe':[2,5,7,9,0,4,10],'desert':[2,3,6,7,9,10,0],'beach':[2,4,6,7,9,11,1],'scot':[9,11,1,2,4,6,7],'tusc':[2,4,5,7,9,10,0,1],'norway':[2,4,6,8,9,11,1],'west':[7,9,11,0,2,4,6],'japan':[2,3,7,9,10],'kenya':[2,4,6,7,9,11,1],'jungle':[2,4,6,7,9,11,1,3],'paris':[2,4,5,7,9,10,0,1,6,11],'iceland':[2,4,5,7,9,11,0],'ireland':[2,4,6,7,9,11,1],'nl':[7,9,11,0,2,4,6],'swiss':[2,4,6,7,9,11,1,8],'greece':[2,4,5,7,9,10,0,1],'canada':[2,4,6,7,9,11,1,0],'pampa':[2,4,5,7,9,10,0,1],'outback':[2,4,6,7,9,11,0],'india':[2,4,6,7,9,11,1,0],'guilin':[2,4,6,9,11],'forest':[2,4,5,8,9,11,0],'clouds':[2,4,6,8,9,11,1]}
if __name__=='__main__': print('Name      Höhen  Bass  L/R  leiseste/lauteste Sek.  leiterfremd  Naht')
for n in ((sys.argv[1:] or AL) if __name__=='__main__' else []):
    v=rdw(WK+n+'_voll.wav'); g=rdw(WK+n+'_grund.wav'); m=v.mean(1); S=np.abs(np.fft.rfft(m))**2; f=np.fft.rfftfreq(len(m),1/SR); t=S.sum(); hi=10*np.log10(S[f>3000].sum()/t); lo=10*np.log10(S[f<150].sum()/t); q=len(m)//SR; e=10*np.log10((m[:q*SR].reshape(q,SR)**2).mean(1)); eg=g.mean(1); eg=10*np.log10((eg[:q*SR].reshape(q,SR)**2).mean(1))
    M=(f>110)&(f<2000); mi=69+12*np.log2(f[M]/440); pc=np.round(mi).astype(int)%12; c=np.bincount(pc,S[M],12); c/=c.sum(); out=[(int(i),round(c[i],3)) for i in range(12) if i not in SC[n] and c[i]>.012]
    j=np.abs(v[0]-v[-1]).max(); u=np.abs(np.diff(v,axis=0)).max()
    print(f"{n:9s} {hi:5.1f} {lo:5.1f} {np.corrcoef(v.T)[0,1]:.2f}  voll {e.min():.0f}/{e.max():.0f} Grund {eg.min():.0f}/{eg.max():.0f} (Sek. {eg.argmin()})  {out}  {j:.3f}/{u:.2f}")
