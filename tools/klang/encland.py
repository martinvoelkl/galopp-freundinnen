# Landesmusik als MP3 ins Spiel schreiben, dazu content/musik.js mit Längen, Münztönen und Angaben zum Stück
import wave,json,subprocess,os,sys,numpy as np
from concurrent.futures import ThreadPoolExecutor
W=os.environ.get('KLANG','/home/claude/snd')+'/work/land/'; G=os.environ.get('SPIEL','/home/claude/galopp-freundinnen')+'/public/'
O='farm steppe desert beach scot tusc norway west japan kenya jungle paris iceland ireland nl swiss greece canada pampa outback india guilin forest clouds muenchen augsburg wurstwelt berlin wien paris2 london rom venedig newyork sanfran rio dubai tokio sydney taumata wurstfabrik zauber'.split()
os.makedirs(G+'snd/musik/land',exist_ok=True)
def go(a):
    n,t=a; w=wave.open(W+n+('_tempo' if t else '_grund')+'.wav'); L0=w.getnframes()
    if len(sys.argv)>1 and n not in sys.argv[1:]: return n,L0 # nur die genannten neu schreiben
    x=np.frombuffer(w.readframes(L0),'<i2').reshape(-1,2); p=11025; y=np.vstack([x[-p:],x,x[:p]]).tobytes(); d=G+f"snd/musik/land/{n}{'-tempo' if t else ''}.mp3"
    subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar','44100','-ac','2','-i','-','-c:a','libmp3lame','-b:a','96k' if t else '112k','-joint_stereo','1','-map_metadata','-1',d],input=y,check=True); return n,len(x)
with ThreadPoolExecutor(2) as ex: r=list(ex.map(go,[(n,t) for n in O for t in(0,1)]))
L=[]
for n in O:
    j=json.load(open(W+n+'.json')); s,t,b,i=j['info']; assert dict(r)[n]==j['n']; q=lambda x:"'"+x.replace("'","\\'")+"'"; L.append(f"  {n}: {{ s: {q(s)}, t: {q(t)}, i: {q(i)}, n: {j['n']}, coin: {json.dumps(j['coin'])} }}")
open(G+'js/content/musik.js','w').write("'use strict';\n// ===================== Landesmusik =====================\n// Erzeugt von tools/klang/encland.py. s: Stil, t: Takt, i: Instrumente, n: Länge der Schleife (Abtastwerte bei 44,1 kHz), coin: Töne der Münzen (MIDI), passend zur Tonart\nconst LANDMUSIK = {\n"+',\n'.join(L)+'\n};\n')
print(sum(os.path.getsize(G+'snd/musik/land/'+f) for f in os.listdir(G+'snd/musik/land'))/1e6,'MB')
