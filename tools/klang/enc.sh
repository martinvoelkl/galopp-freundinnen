#!/bin/bash
# WAV → MP3 für das Spiel. Schleifen bekommen vorn und hinten ein Stück Überhang, damit die Naht trotz MP3-Verzögerung unhörbar bleibt.
set -e; HIER=$(cd "$(dirname "$0")" && pwd); export KLANG=${KLANG:-$HOME/klang}; W=$KLANG/work; D=$HIER/../../public/snd; rm -rf $D/fx $D/amb $D/musik/*.mp3; mkdir -p $D/fx $D/amb $D/musik
python3 - <<'PY'
import numpy as np, wave, os, glob, json
W=os.environ['KLANG']+'/work/'; os.makedirs(W+'pre',exist_ok=True); L={}
def go(src,dst):
    w=wave.open(src); n=w.getnframes(); a=np.frombuffer(w.readframes(n),'<i2').reshape(-1,w.getnchannels()); p=11025; b=np.vstack([a[-p:],a,a[:p]]); o=wave.open(dst,'wb'); o.setnchannels(a.shape[1]); o.setsampwidth(2); o.setframerate(44100); o.writeframes(b.tobytes()); L[os.path.basename(dst)[:-4]]=n/44100
for s,d in (('menu','stall'),('bells','schellen'),('race_base','rennen'),('race_drive','rennen-tempo'),('boss','boss')): go(W+s+'.wav',W+'pre/'+d+'.wav')
for f in glob.glob(W+'fx/a_*.wav'): go(f,W+'pre/'+os.path.basename(f))
print(json.dumps(L))
PY
for f in $W/fx/*.wav; do n=$(basename $f .wav); case $n in a_*) ;; *) lame_ch=$(ffprobe -v error -show_entries stream=channels -of csv=p=0 $f); [ "$lame_ch" = 2 ] && q=96k || q=64k; ffmpeg -v error -y -i $f -c:a libmp3lame -b:a $q -map_metadata -1 $D/fx/$n.mp3;; esac; done
for f in $W/pre/a_*.wav; do n=$(basename $f .wav); ffmpeg -v error -y -i $f -c:a libmp3lame -b:a 72k -joint_stereo 1 -map_metadata -1 $D/amb/${n#a_}.mp3; done
for n in stall rennen rennen-tempo boss; do ffmpeg -v error -y -i $W/pre/$n.wav -c:a libmp3lame -b:a 128k -joint_stereo 1 -map_metadata -1 $D/musik/$n.mp3; done
ffmpeg -v error -y -i $W/pre/schellen.wav -ac 1 -c:a libmp3lame -b:a 64k -map_metadata -1 $D/musik/schellen.mp3
du -sh $D $D/*; ls $D/fx | wc -l
