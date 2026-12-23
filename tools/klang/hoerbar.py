# Ist die Melodie in der Mischung wirklich zu hören? Für jeden Melodieton: gehört er zu den stärksten Klängen im Moment?
from qc import *
from land import rd
def main():
    for n,f in AL.items():
        s=f(); 
        for tag in('grund','voll'):
            v=rdw(WK+n+f'_{tag}.wav').mean(1); ok=[];
            for t,d,p in s.lead:
                a=s.T(t); b=a+(s.T(t%s.n+d,True)-s.T(t)); 
                if b-a<.11: continue
                i=int((a+.02)*SR); m=int(min(.35,(b-a)*.8)*SR); x=v[i:i+m]
                if len(x)<3000: continue
                S=np.abs(np.fft.rfft(x*np.hanning(len(x)),1<<16)); fr=np.fft.rfftfreq(1<<16,1/SR); mi=np.arange(55,109); e=np.array([S[(fr>440*2**((q-69-.45)/12))&(fr<440*2**((q-69+.45)/12))].max() for q in mi]); r=(-e).argsort().argsort(); k=[p+o-55 for o in(0,12) if 0<=p+o-55<len(mi)]; ok.append(min(r[z] for z in k)<5)
            print(f"{n:8s} {tag}: {np.mean(ok)*100:3.0f}% der {len(ok)} Melodietöne deutlich",end='   ')
        print()
main()
