# Schlagwerk und Zupfinstrumente der Welt
from smp import *
from insts import vl,SI,V,load
from pitch_fn import yin
B_=V+'Membranophones/Struck Membranophones/'; Rg=np.random.default_rng(77)
def gl(p,th=.02): return [trim(a,th) for a in (rd(f) for f in sorted(glob.glob(L+p))) if len(a)>100]
def rt(o,r): i=np.arange(0,len(o)-2,r); k=i.astype(int); f=(i-k)[:,None]; return (o[k]*(1-f)+o[k+1]*f).astype(np.float32)
def ct(o,t,r=.08): o=o[:int(t*SR)].astype(np.float32).copy(); n=min(len(o),int(r*SR)); o[-n:]*=(np.cos(np.linspace(0,np.pi/2,n))**2)[:,None]; return o
def N_(l): return [(a/(np.abs(a).max()+1e-9)*.5).astype(np.float32) for a in l]
def modal(parts,noise,t,glide=None): # angeschlagenes Fell: Teiltöne mit eigener Abklingzeit
    n=int(t*SR); u=np.arange(n)/SR; x=np.zeros(n)
    for f,a,d in parts:
        ph=2*np.pi*f*np.cumsum(glide(u) if glide else np.ones(n))/SR; x+=a*np.sin(ph)*np.exp(-u/d)
    if noise: g,lo,hi,d=noise; x+=g*bp(Rg.standard_normal((n,1)),lo,hi)[:,0]*np.exp(-u/d)
    x*=np.minimum(1,u/.0012); return np.repeat(x[:,None],2,1).astype(np.float32)
def build():
    d={}; g=gl
    def add(n,l,g=-6,pan=0,rev=.18,hp=50,stem='b'): d[n]=dict(s=N_(l),g=g,pan=pan,rev=rev,hp=hp,stem=stem)
    db=[g(B_+f'Darbuka/Darbuka_{i}_*.wav') for i in range(1,6)]
    add('dum',db[0][2:],-4); add('tek',db[1],-8,.25); add('ka',db[2],-11,-.25); add('slap',db[3][2:],-9,.1)
    bh,bl=g(B_+'Bongos/BongoH_Hit1_v3*'),g(B_+'Bongos/BongoL_Hit1_v3*'); add('boh',bh,-9,.3); add('bol',bl,-8,.2)
    add('coo',g(B_+'Conga/Conga_HitN_v3*'),-7,-.25); add('coh',g(B_+'Conga/Quinto_HitN_v3*'),-8,-.35); add('cot',g(B_+'Conga/Tumba_HitN_v3*'),-6,-.15); add('com',g(B_+'Conga/Conga_HitFM_v2*'),-10,-.25)
    bd=g(B_+'Bass Drum 2/bassdrum_hit_f.wav')+g(B_+'Bass Drum 2/bassdrum_hit_mf*.wav'); b1=g(B_+'Bass Drum 1/*'); add('bd',[ct(x,1.3,.8) for x in b1[2:6]],-4,rev=.2,hp=34); add('surdo',[ct(x,.75,.45) for x in bd],-3,hp=40); add('surdom',[ct(x,.16,.1) for x in bd],-8,hp=40); add('surdoh',[ct(rt(x,1.35),.55,.3) for x in bd],-5,.1,hp=45)
    fr,fm=g(B_+'Frame Drum/HDrumL_Hit_*'),g(B_+'Frame Drum/HDrumL_HitMuted*'); add('bodl',[ct(x,.9,.5) for x in fr],-5,hp=42); add('bodh',[rt(ct(x,.4,.2),1.5) for x in fm],-9,.12); add('bodm',[ct(x,.35,.2) for x in fm],-7)
    add('snr',g(B_+'Snare Drum, Rope Tension/Hi/*_sn_*vl3*'),-8,.1,hp=150); add('snl',g(B_+'Snare Drum, Rope Tension/Hi/*_sn_*vl[12]*'),-14,.1,hp=180); add('sn',[ct(x,.35,.2) for x in g(B_+'Snare Drum, Modern 1/Snare2_HitSN_v5*')],-10,.1,hp=160); add('tom',[ct(x,1,.5) for x in g(B_+'Tom 1/Mallet/TomH_HitM_v4*')],-7); add('toml',[ct(rt(x,.66),1.2,.6) for x in g(B_+'Tom 1/Mallet/TomH_HitM_v4*')],-5,hp=40)
    tk=[ct(rt(x,.8),1.8,1) for x in bd]; add('taiko',[a+ct(np.pad(rt(b,.5),((0,len(a)),(0,0)))[:len(a)],1.8,1)*.6 for a in tk for b in g(B_+'Tom 1/Mallet/TomH_HitM_v4*')[:1]],-2,rev=.35,hp=36); add('taikoh',[ct(rt(x,1.1),.7,.4) for x in g(B_+'Tom 1/Mallet/TomH_HitM_v3*')],-7,.25,rev=.3); add('rim',[ct(rt(x,.8),.12,.06) for x in g(SI+'Claves/Claves1_Hit_v2*')],-13,.3,.3,300)
    add('claves',g(SI+'Claves/Claves1_Hit_v2*'),-13,.4,.25,400); add('stick',[ct(rt(x,r),.25,.12) for x in g(SI+'Claves/Claves2_Hit_v2*')+g(SI+'Claves/Claves1_Hit_v2*') for r in (.72,.76)],-9,.3,.3,300)
    add('agh',g(SI+'Agogo Bells/Agogo_High*'),-14,.4,.2,400); add('agl',g(SI+'Agogo Bells/Agogo_Low*'),-14,.4,.2,400); add('cow',g(SI+'Cowbells/Cowbell1_Normal*')+g(SI+'Cowbells/Cowbell1_Hit_v3*'),-14,-.35,.2,300); add('alm',[ct(rt(x,r),1.1,.8) for x in g(SI+'Cowbells/Cowbell2_Normal*')+g(SI+'Cowbells/Cowbell1_Hit_v4*') for r in (.8,1.05,1.3)],-14,-.5,.6,300)
    add('gui',g(SI+'Guiro/Guiro_Hit*'),-14,-.45,.15,500); add('guil',[ct(x,.4,.1) for x in g(SI+'Guiro/Guiro_Fast*')],-15,-.45,.15,500); add('gong',[ct(x,5,3.5) for x in g(SI+'Gong 1/gong_2_mp*')],-8,.1,.4,60); add('gongs',[ct(rt(x,2.2),1.6,1.1) for x in g(SI+'Gong 1/gong_2_mp*')],-13,.2,.4,200); add('gongb',[ct(x,6,4.5) for x in g(SI+'Gong 1/gong_mf*')],-6,0,.4,45)
    add('hb',g(SI+'Hand Bells, Nepalese/*'),-17,.4,.4,600); add('whip',g(SI+'Slapstick/slapstick_rr*'),-9,.4,.4,300); add('trio',g(SI+'Triangles/Triangle1_Hit_v1*'),-19,.45,.2,1500); add('trim',[ct(x,.12,.06) for x in g(SI+'Triangles/Triangle1_HitFM*')],-20,.45,.2,1500); add('crash',[ct(x,3.2,2.4) for x in g(SI+'Clash Cymbals 1/cymbal_crash1_mf*')],-10,-.1,.25,200,'d'); add('ck',[ct(hp(x,900),.18,.1) for x in g(SI+'Clash Cymbals 1/cymbal_crash1_short*')],-15,.1,.2,700)
    add('shk',g(SI+'Shaker, Small/*_Down_*.wav'),-17,.4,.12,700); add('shu',g(SI+'Shaker, Small/*_Up_*.wav'),-19,.4,.12,700); add('shl',g(SI+'Shaker, Large/*Shake1D*'),-15,-.4,.12,500); add('tam',g(SI+'Tambourine 1/*Hit*')+g(SI+'Tambourine 2/*Hit*'),-13,.35,.2,500); add('tms',g(SI+'Tambourine 1/*Shake*')+g(SI+'Tambourine 2/*Shake*'),-17,.35,.15,700); add('jing',[ct(x,.5,.3) for x in g(SI+'Sleigh Bells/*Hit*')],-18,-.4,.2,900); add('cab',g(SI+'Cabasa/*Hit*'),-15,-.3,.12,600)
    add('clap',g(SI+'Claps/Clap*'),-10,0,.35,300); add('clap1',g(SI+'Claps/Solo*'),-13,.2,.3,300); add('foot',[ct(x,.3,.2) for x in g(SI+'Cajon/Cajon_hit1_f_*')],-6,0,.12); add('caj',g(SI+'Cajon/*hit1*'),-6); add('cajs',g(SI+'Cajon/*hit2*'),-9,.1); add('wood',[ct(x,.3,.15) for x in g(SI+'Woodblock/wood_click_f*')+g(SI+'Woodblock/wood_click_mp*')],-13,.35,.25,300); add('woodl',[ct(rt(x,.66),.35,.18) for x in g(SI+'Woodblock/wood_click_f*')],-12,-.35,.25,250); add('klomp',[ct(rt(x,r),.25,.12)+.7*ct(rt(y,1.3),.25,.12)[:int(.25*SR)] for x,y in zip(g(SI+'Woodblock/wood_click_f*'),g(SI+'Cajon/Cajon_hit3_f*')) for r in (.5,.56)],-7,.1,.25,150)
    add('spoon',[ct(rt(x,r),.09,.05) for x in g(SI+'Claves/Claves2_Hit_v3*')+g(SI+'Woodblock/wood_click_ff*') for r in (1.05,1.2)],-14,.35,.15,900); add('slitl',g(SI+'Slit Drum/LogDrumLo*'),-6,-.15); add('slith',g(SI+'Slit Drum/LogDrumHi*'),-7,.15); add('fing',[ct(x,2,1.2) for x in g(SI+'Finger Cymbals/*')],-17,.35,.35,1200); add('manj',[ct(x,.35,.25) for x in g(SI+'Finger Cymbals/*')],-17,.35,.2,1200)
    add('boot',[ct(rt(x,.85),.22,.12) for x in g(SI+'Cajon/Cajon_hit3_f*')],-9,0,.2)
    # Tabla: die rechte Trommel ist auf den Grundton gestimmt und hat fast harmonische Teiltöne, die linke gleitet in der Tonhöhe
    S0=293.66
    add('na',[modal([(S0,.35,.09),(2*S0,1,.16),(3*S0,.6,.12),(4*S0,.25,.07),(5*S0,.12,.04)],(.5,1800,7000,.008),.5) for _ in range(2)],-8,.22,.15,120)
    add('tin',[modal([(S0,1,.32),(2*S0,.55,.26),(3*S0,.2,.14)],(.25,900,4000,.012),.8) for _ in range(2)],-9,.22,.15,120)
    add('te',[modal([(S0*1.3,.35,.03),(S0*2.45,.4,.025),(S0*3.6,.3,.02)],(.9,700,4500,.018),.15) for _ in range(3)],-12,.22,.12,150)
    gls=lambda a,b,tt:(lambda u:1+a*np.exp(-u/.02)+b*np.clip((u-.05)/tt,0,1)*np.exp(-np.clip(u-.05-tt,0,9)/.3)); add('ge',[modal([(82,1,.34),(165,.5,.22),(248,.22,.12),(330,.12,.07)],(.35,250,1400,.012),.9,gls(.12,q,.14)) for q in (.32,.42,.24)],-3,-.2,.15,45); add('gem',[modal([(88,1,.09),(176,.6,.07),(264,.3,.05)],(.5,250,1500,.012),.3)],-8,-.2,.12,50); add('ke',[modal([(140,.4,.02)],(1,500,2600,.016),.12) for _ in range(2)],-14,-.2,.12,150)
    # echte Tabla (Freesound, CC0, aus der Sonic-Pi-Sammlung), auf D gestimmt
    TB=os.environ.get('QUELLEN',KLANG+'/quellen')+'/sonicpi/etc/samples/tabla_'; tb=lambda ns,r=1.048,t=9,rl=.08:[ct(rt(trim(rd(TB+n+'.flac'),.03),r),t,rl) for n in ns.split()]
    add('na',tb('na na_s'),-8,.22,.15,120); add('tin',tb('na_o tun1 tun2',t=1.3,rl=.4),-9,.22,.15,120); add('te',tb('te1 te2 te_m te_ne'),-12,.22,.12,150); add('ge',tb('ghe4 ghe2 ghe3 ghe7',1.,1.2,.4),-3,-.2,.15,45); add('gem',tb('ghe8 ghe1',1.,.32,.12),-8,-.2,.12,50); add('ke',tb('ke3 re dhec'),-12,-.2,.12,120)
    # Cuíca: gleitender Reibeton
    def cui(f0,f1,t): u=np.arange(int(t*SR))/SR; f=f0+(f1-f0)*np.sin(np.minimum(1,u/t)*np.pi/2); ph=2*np.pi*np.cumsum(f)/SR; x=np.sin(ph)+.5*np.sin(2*ph)+.28*np.sin(3*ph)+.12*np.sin(5*ph); x*=np.minimum(1,u/.012)*np.clip((t-u)/.05,0,1)*(1+.1*bp(Rg.standard_normal((len(u),1)),20,60)[:,0]); return np.repeat(x[:,None],2,1).astype(np.float32)
    add('cuh',[cui(520,760,.13),cui(560,800,.12)],-14,-.5,.25,200); add('cul',[cui(430,330,.2),cui(450,340,.19)],-14,-.5,.25,200)
    # Didgeridoo: echte Phrasen, auf D gestimmt
    return d
def dk():
    c=KLANG+'/work/worldkit.pkl'
    if os.path.exists(c): return pickle.load(open(c,'rb'))
    d=build(); pickle.dump(d,open(c,'wb')); return d
def tuned(i,mode): # Oktave und Stimmung jeder Aufnahme bestimmen
    c=KLANG+f'/work/w_{i.name}.ok'
    if os.path.exists(c): return i
    off=[]
    for k,dd in i.S.items():
        for v,l in dd.items():
            for a,_ in l:
                x=a.mean(1); t=440*2**((k-69)/12)
                if mode=='bar': s,f,_z=f0(a); off.append(12*np.log2(f[np.argmax(s*(f>60))]/t))
                else: f,q=yin(x[int(.06*SR):],max(35,t/2.3),min(2400,t*4.6)); off.append(12*np.log2(f/t))
    o=int(round(np.median(off)/12))*12; S={}; bad=0
    for k,dd in i.S.items():
        nk=k+o; t=440*2**((nk-69)/12)
        for v,l in dd.items():
            for a,_ in l:
                if mode=='bar': s,f,_z=f0(a); m=(f>t*.9)&(f<t*1.11); cn=1200*np.log2(f[m][np.argmax(s[m])]/t)
                else: f,q=yin(a.mean(1)[int(.06*SR):],t*.9,t*1.11); cn=1200*np.log2(f/t); bad+=q>.4
                S.setdefault(nk,{}).setdefault(v,[]).append((a,cn))
    i.S=S; pickle.dump(S,open(KLANG+f'/work/{i.name}.pkl','wb')); open(c,'w').write('ok'); al=[x[1] for d in S.values() for l in d.values() for x in l]; print(i.name,'Oktavversatz',o,'Umfang',min(S),max(S),'Cent',round(min(al)),round(max(al)),'unsicher',bad); return i
Z=V+'Chordophones/Zithers/'; PL=V+'Idiophones/Plucked Idiophones/'
WORLD_INST={
 'tranh':lambda:tuned(Inst('tranh',Z+'Dan Tranh/Normal/[A-G]*.wav',1,rx=r'^([A-G]#?)(\d)_',vel=vl,rel=.7),'pl'),
 'tranhv':lambda:tuned(Inst('tranhv',Z+'Dan Tranh/Vibrato/*.wav',1,rx=r'^([A-Ga-g]#?)(\d)_',vel=vl,rel=.7),'pl'),
 'balafon':lambda:tuned(Inst('balafon',SI+'Balafon/Traditional Mallet/*.wav',1,rx=r'_([A-G]#?)(\d)_',vel=vl,rel=.4),'bar'),
 'mbira':lambda:tuned(Inst('mbira',PL+'Mbira dzaVadzimu Nyamaropa, Zimbabwe, Low B/*.wav',1,rx=r'_([A-G]#?)(\d)_',rel=.5),'bar'),
 'psalt':lambda:tuned(Inst('psalt',Z+'Psaltery, Bowed and Plucked/LongBow/*.wav',1,rx=r'_([A-G]#?)(\d)_',rel=.6),'pl'),
 'psaltp':lambda:tuned(Inst('psaltp',Z+'Psaltery, Bowed and Plucked/Pluck/*.wav',1,rx=r'_([A-G]#?)(\d)_',rel=.8),'pl'),
 'mundh':lambda:tuned(Inst('mundh',V+'Aerophones/Free Aerophones/Harmonica-Hohner-Special20-C/Sustains/Normal/*.wav',1,rx=r'_([A-G]#?)(\d)',rel=.12),'pl'),
 'tubular':lambda:tuned(Inst('tubular',SI+'Tubular Bells 1/*.wav',1,rx=r'_([A-G]#?)(\d)_',vel=vl,rel=1.2),'pl'),
}
if __name__=='__main__':
    d=dk(); print(len(d),'Schlagklänge'); 
    for n,f in WORLD_INST.items():
        try: i=f(); print(n,sorted(i.S))
        except Exception as e: print(n,'FEHLER',repr(e))
