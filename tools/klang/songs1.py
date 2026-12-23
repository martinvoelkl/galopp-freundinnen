from land import *
ALL={}
def song(f): ALL[f.__name__]=f; return f
B8=lambda *a:' '.join(a)
@song
def farm():
    s=Song('farm','Zwiefacher',368,320,COIN['dur'],bar=[6,6,4,4],takt='3/4 und 2/4 im Wechsel',bpm='184',instr='Akkordeon, Klarinette, Tuba, Gitarre, Hackbrett'); s.bar=[6,6,4,4]
    bl=[6,6,4,4]
    A="f2a2f2|d2fga2|g2e2|c2e2|e2g2e2|c2efg2|f2d2|d4|f2a2f2|d'2a2f2|g2b2|b2g2|a2g2e2|c2e2a2|g2e2|d4|"
    A2="fefaf2|dfa2f2|gfge|c2e2|egbge2|c2efg2|fafd|d4|fefaf2|d'afad'2|gbd'b|b2g2|abagec|c2e2a2|gfec|d4|"
    B="abagfe|f2a2d'2|c'bag|f2a2|gfedcB|A2d2f2|edcB|d4|abagfe|f2a2d'2|b2g2|g2b2|a2f2d2|c2e2g2|f2e2|d4|"
    C="b2d'2b2|g2b2d'2|c'2a2|f2a2|a2c'2a2|f2a2c'2|b2g2|g4|b2d'2b2|g'2d'2b2|c'2e'2|e'2c'2|d'2b2g2|a2c'2f2|a2f2|g4|"
    cA='D D A7 A7 A7 A7 D D D D G G A7 A7 A7 D'; cB='A7 D A7 D A7 D A7 D A7 D G G D A7 A7 D'; cC='G G D7 D7 D7 D7 G G G G C C G D7 D7 G'
    s.part('akk',21,g=0,pan=-.1,rev=.2,hp_=120); s.part('kla',71,g=-1.5,pan=.25,rev=.3,hp_=130,vib=(12,5.2,.25)); s.part('tuba',58,g=-4,pan=.05,rev=.15,leg=.7,hp_=38); s.part('git',24,g=-11,pan=-.35,rev=.15,leg=.5,strum=.012); s.part('hack',15,g=-8,pan=.4,rev=.35,hp_=180)
    s.part('trp',56,'d',g=-5,pan=.2,rev=.35,hp_=180,leg=.85); s.part('kl2',71,'d',g=-6,pan=-.3,rev=.3,hp_=160)
    for i,(m,c,k) in enumerate(((A,cA,'D'),(A2,cA,'D'),(B,cB,'D'),(C,cC,'G'))):
        at=i*80; s.mel('kla' if i==3 else 'akk',m,at,.72,k=k,bar=bl,lead=True); 
        if i in(1,2): s.mel('kla',m,at,.5,k=k,bar=bl)
        if i==3: s.second('akk',m,c,at,.5,bar=bl,k=k)
        s.comp('tuba',c,['b-....','f-....','b-..','f-..'],at,bl,vel=.8,bl=33); s.comp('git',c,['..x.x.','..x.x.','..x.','..x.'],at,bl,vel=.6,lo=55)
        if i in(2,3): s.comp('hack',c,['135351','351353','1353','3531'],at,bl,vel=.5,lo=62)
        s.second('trp',m,c,at,.62,k=k,bar=bl); s.mel('kl2',m,at,.5,tr=12 if i<2 else 0,k=k,bar=bl)
    s.drum({'bd':'x.....x.....x...x...','snl':'..x.x...x.x...x...x.','trio':'....................x...................'},0,16)
    s.drum({'snr':'..x.x...x.x...x...x.','ck':'..x.x...x.x...x...x.','bd':'X.....X.....X...X...','tam':'x.x.x.x.x.x.x.x.x.x.'},0,16,stem='d'); s.drum({'crash':'X'},0,1); s.drum({'crash':'x'},160,1); s.drum({'crash':'x'},240,1)
    return s
@song
def steppe():
    s=Song('steppe','Pferdekopfgeigen-Galopp',264,224,COIN['moll'],takt='4/4, Pentatonik',bpm='132',instr='Pferdekopfgeige, Kehlkopfgesang, Wölbbrettzither, Rahmentrommel')
    A="A4{c}d4|c2A2G2A2|sf6d2|c8|d4f2g2|a4g2f2|d2c2A2G2|A8|"; A2="A2c2d4|f2g2a4|sc'4a2g2|a8|g2a2g2f2|d4f2d2|c2A2G2c2|d8|"; B="dddcdfgf|g2agf2d2|cccAcdfd|f2gfd2c2|dddcdfgf|g2aga2c'2|agfdc2A2|d4d4|"; H="a4d'4|e'4d'2a2|d'4a4|a8|"
    cA='Dm C Dm C Dm F Gm Am'; c2='Dm F C Am Gm Dm C Dm'; cB='Dm Gm F Dm Dm C F Dm'; cH='D5 D5 D5 D5'
    s.part('morin',42,g=0,pan=-.08,rev=.35,mono=True,vib=(28,5.6,.18),slide=1.0,tr=-12,leg=1.0); s.part('igil',41,g=-6,pan=.3,rev=.35,mono=True,vib=(20,5.2,.2),slide=.8,tr=-12)
    s.part('ostc','vcsp',g=-7,pan=.3,rev=.2); s.part('osta','vlasp',g=-10,pan=.12,rev=.2); s.part('bass','bass',g=-6,rev=.08,hp_=36); s.part('yat','tranh',g=-9,pan=-.45,rev=.3)
    s.part('kehl',52,g=-5,pan=0,rev=.35,lp_=1500,tr=-24); s.part('pfeif',78,g=-6,pan=0,rev=.5,mono=True,vib=(18,5.5,.2),slide=1.5,hp_=600); s.part('brumm',(0,58),g=-9,rev=.2,lp_=900)
    s.part('vlh','vln','d',g=-1,pan=-.25,rev=.35); s.part('hr',60,'d',g=-6,pan=.3,rev=.4,leg=1); s.part('vls','vlnsp','d',g=-8,pan=-.35,rev=.25)
    for at,m,c in((0,A,cA),(64,A2,c2),(160,B,cB)):
        s.mel('morin',m,at,.75,k='Dm',lead=True); s.second('igil',m,c,at,.6,tr=0,k='Dm',lo=5,hi=12); s.mel('vlh',m,at,.7,k='Dm')
        s.comp('hr',c,'x-------',at,vel=.55,lo=50,n=3)
    s.mel('pfeif',H,128,.7,k='D'); s.comp('kehl',cH,'x-------',128,vel=.7,lo=62,n=2); s.comp('brumm',cH,'b-------',128,vel=.6,bl=38); s.mel('vlh',"a8|a8|f8|e8|",128,.4,tr=0)
    c=B8(cA,c2,cH,cB); s.comp('ostc',c,'1.111.111.112.11',0,step=.5,vel=.62,lo=38); s.comp('osta',c,'2.222.223.332.22',0,step=.5,vel=.55,lo=50); s.comp('bass',c,'b---f-b-',0,vel=.7,bl=28); s.comp('yat',c,'1.3.4.3.',0,vel=.5,lo=57)
    s.comp('vls',c,'4.444.444.445.44',0,step=.5,vel=.55,lo=62)
    s.drum({'bodl':'X.......x.......','bodh':'..xx..xx..xx..xx','jing':'x...x...x...x...'},0,28,.5); s.drum({'taiko':'X.....x.X.......','woodl':'x.xxx.xxx.xxx.xx','bodm':'..x...x...x.x.x.'},0,28,.5,'d'); s.drum({'gong':'x'},0); s.drum({'crash':'x'},160)
    return s
@song
def desert():
    s=Song('desert','Maqam Hidschas',224,192,COIN['hij'],takt='4/4, Maqsum-Rhythmus',bpm='112',instr='Ney, Qanun, Oud, Streicher, Darbuka, Riq')
    A="z2def2gf|{f}e4d4|defga2ba|g4f4|z2gab2ag|agfef4|gfede2fe|d8|"; Q="a2aba2gf|z8|g2gag2fe|z8|f2fgf2ed|z8|e2gfe2fe|d8|"; R="z8|a/b/a/g/fga4|z8|g/a/g/f/efg4|z8|f/g/f/e/def4|z8|z8|"; C="d'4c'2ba|b4a4|abc'ba2gf|g8|b2aga2gf|g2fef2ed|defgabc'b|a2gfe2d2|"
    cA='D D D Gm Gm D Cm D'; cB='D D Cm Cm D D Cm D'; cC='Gm Gm D Gm Gm Cm D D'; k='Dhij'
    s.part('ney',77,g=0,pan=.05,rev=.45,mono=True,vib=(30,5.0,.25),slide=1,hp_=200,leg=1); s.part('str',(20,48),g=-1,pan=-.2,rev=.35,mono=True,slide=.8,vib=(14,5.5,.2),leg=.95); s.part('qan',15,g=-2,pan=.4,rev=.3,trem=13,hp_=180); s.part('oud',24,g=-5,pan=-.3,rev=.18,leg=.6,lp_=4200); s.part('bas','vc',g=-9,rev=.3); s.part('oud2',24,g=-7,pan=-.3,rev=.18,trem=11,tr=-12,lp_=4200)
    s.part('strh','vln','d',g=-1,pan=-.25,rev=.35); s.part('strl','vc','d',g=-5,pan=.3,rev=.3); s.part('qan2','tranh','d',g=-7,pan=.45,rev=.3)
    s.mel('ney',A,0,.75,k=k,lead=True); s.mel('oud2',A,0,.6,k=k); s.mel('str',Q,64,.75,k=k,lead=True); s.mel('qan',R,64,.75,k=k); s.mel('ney',C,128,.8,k=k,lead=True); s.mel('str',C,128,.55,tr=-12,k=k)
    s.mel('strh',A,0,.6,k=k); s.mel('strh',Q,64,.7,k=k,tr=0); s.mel('strh',C,128,.75,k=k); s.mel('strl',C,128,.6,tr=-24,k=k); s.mel('strl',Q,64,.6,tr=-24,k=k)
    c=B8(cA,cB,cC); s.comp('oud',c,'b.bB.fb.',0,vel=.7,bl=38); s.comp('bas',c,'b-------',0,vel=.5,bl=38); s.comp('qan2',c,'1323132313231323',0,step=.5,vel=.5,lo=62)
    s.drum({'dum':'X.......X.......','tek':'..x...x.....x...','ka':'.....o.o..o...oo','tam':'x...x.x.x...x.x.'},0,24,.5); s.drum({'dum':'X.....x.X.......','slap':'..x...x.....x...','ka':'...xo.oxx.xo.xox','tms':'x.x.x.x.x.x.x.x.','bd':'X.......x.......','clap':'............x...'},0,24,.5,'d'); s.drum({'manj':'x.......'},64,16)
    return s
@song
def beach():
    s=Song('beach','Calypso',228,192,COIN['dur'],takt='4/4, Tresillo',bpm='114',instr='Steeldrums, Ukulele, Marimba, Congas, Claves, Güiro')
    A="f2fazfa2|b2agz2d2|g2gbzgb2|a2zf-f4|e2egzeg2|c'2baz2e2|f2edz2e2|d2z2z4|"; B="a2a2zfa2|b2b2zgb2|c'2c'2ze'd'c'|d'2za-a4|b2b2zd'b2|a2a2zfa2|g2fezgfe|d2z2z4|"; C="z2d'2a2f2|z2d'2b2g2|z2c'2a2e2|zfa2f4|z2d'2a2f2|z2d'2b2g2|a2gfe2gf|d8|"
    cA='D G G D A7 A7 D D'; cB='D G A7 D G D A7 D'; cC='D G A7 D D G A7 D'
    s.part('pan1',114,g=0,pan=-.12,rev=.3,trem=0); s.part('pan2',114,g=-7,pan=.35,rev=.3); s.part('uku',(8,24),g=-10,pan=-.4,rev=.15,strum=.01,leg=.5); s.part('bass',32,g=-3,rev=.06,hp_=38,leg=.8); s.part('mar','marimba',g=-9,pan=.45,rev=.2); s.part('fl',73,g=-1,pan=.1,rev=.3,vib=(12,5.4,.25))
    s.part('br',61,'d',g=-5,pan=.2,rev=.3,leg=.6,hp_=160); s.part('pan3',114,'d',g=-6,pan=-.4,rev=.3); s.part('git',25,'d',g=-10,pan=.4,rev=.15,strum=.008,leg=.5)
    for at,m,c,p in((0,A,cA,'pan1'),(64,B,cB,'pan1'),(128,C,cC,'fl')):
        s.mel(p,m,at,.75,lead=True); s.second('pan2',m,c,at,.55); s.mel('pan3',m,at,.55,tr=12 if at==0 else 0)
    c=B8(cA,cB,cC); s.comp('uku',c,'x.xu.uxu',0,vel=.6,lo=60); s.comp('bass',c,'b--b--f-',0,vel=.8,bl=33); s.comp('mar',c,'1.353.53',0,vel=.5,lo=57); s.comp('br',c,['X..x..x.','..x..x..'],0,vel=.7,lo=57); s.comp('git',c,'.x.x.x.x',0,vel=.6,lo=58)
    s.drum({'coo':'....x.......x.xx','coh':'..x...x...x...x.','claves':'x.....x.....x...','gui':'x...o.x.x...o.x.','shk':'x.o.x.o.x.o.x.o.'},0,24,.5); s.drum({'claves':'....x...x.......'},0,1,.5)
    s.drum({'surdo':'X.....x.....x...','snl':'..x..x...x..x.x.','cow':'x...x...x...x...','agh':'x.x...x...x.x...','shu':'.o.o.o.o.o.o.o.o','clap':'....x.......x...'},0,24,.5,'d'); s.drum({'crash':'x'},0); s.drum({'crash':'x'},64); s.drum({'crash':'x'},128)
    return s
@song
def scot():
    s=Song('scot','Strathspey und Reel',[(0,250),(118,250),(128,310),(128,440),(256,440)],256,COIN['amix'],takt='4/4 punktiert, dann schneller Reel',bpm='125, dann 220',instr='Dudelsack mit Bordun, Fiddle, Trommeln')
    S1="A<Ac>Ae>Ac<e|G<GB>Gd>GB<d|A<Ac>Ae>fa>e|g>ed>Bc<AA2|A<Ac>Ae>Ac<e|G<GB>Gd>eg2|a>fe>cd>Bg>e|c<AB>GA2A2|"; S2="a>ec<ea>ec<e|g>dB<dg>dB<d|a>ec<ea>fe>c|d<BG>Bc<AA2|a>ec<ea>ec<e|g>dB<dg>ag>e|d<fa>fg>ed>B|c<AB>GA2A2|"
    R1="AAcAeAcA|GGBGdGBd|AAcAeAce|gedBcAAB|AAcAeAcA|GGBGdGBd|aefagedB|cABGA2z2|"; R2="c2ecaece|B2dBgBdB|c2ecaefa|gedBcAAc|c2ecaece|B2dBgdBd|aefagedB|cABGA4|"
    c1='A G A G,A A G D,G A'; c2='A G A G,A A G A,G A'
    s.part('pipe',109,g=0,pan=-.05,rev=.25,hp_=180,leg=1); s.part('dro',20,g=-13,rev=.2,lp_=1800,leg=1.02); s.part('fid',110,g=-3,pan=.3,rev=.3,vib=(12,5.5,.25)); s.part('git',25,g=-10,pan=-.4,rev=.15,strum=.012,leg=.7); s.part('bass',32,g=-7,rev=.08,hp_=36)
    s.part('fid2',110,'d',g=-1,pan=-.3,rev=.3); s.part('harm',109,'d',g=-7,pan=.25,rev=.25,hp_=200); s.part('str','vc','d',g=-7,rev=.35)
    for i,(m,c) in enumerate(((S1,c1),(S2,c1),(R1,c2),(R2,c2))):
        at=i*64; s.mel('pipe',m,at,.8,k='Amix',lead=True); s.mel('fid',m,at,.6,k='Amix'); s.mel('fid2',m,at,.65,tr=12 if i in(0,2) else 0,k='Amix'); s.second('harm',m,c,at,.6,k='Amix'); s.comp('dro',' '.join(['A5']*8),'x-------',at,vel=.6,lo=45,n=3,note=False); s.comp('git',c,'x..ux..u' if i<2 else 'b.xub.xu',at,vel=.6,lo=52,bl=40); s.comp('bass',c,'b...f...',at,vel=.75,bl=33); s.comp('str',c,'b-------',at,vel=.6,bl=45)
    s.drum({'snl':'x..xx..xx..xx.xx','bd':'X.......x.......','bodh':'...x...x...x..xx'},0,16,.5); s.drum({'snr':'X..xX..xX..xXxxx','bd':'X...x...X...x.x.','tom':'....x.......x...'},0,16,.5,'d')
    s.drum({'snl':'x.xxx.xxx.xxx.xx','bd':'X.......X.......','bodh':'..x...x...x...x.'},128,16,.5); s.drum({'snr':'x.oxXoxox.oxXoxx','bd':'X...X...X...X...','tam':'x...x...x...x...','clap':'....x.......x...'},128,16,.5,'d'); s.drum({'crash':'X'},128); s.drum({'crash':'x'},0)
    return s
@song
def tusc():
    s=Song('tusc','Saltarello und Tarantella',[(0,390),(96,405),(384,480)],384,COIN['hm'],bar=6,takt='6/8, wird schneller',bpm='130 bis 160',instr='Mandoline, Akkordeon, Gitarre, Tamburin')
    A="d2ef2e|d2AF2A|d2ef2g|a3a2g|f2ga2f|g2fe2d|c2de2c|d3d2A|"; B="=c'2af2a|=c'2af2a|b2ge2g|b2ge2g|a2fd2f|g2ec2e|d2cd2e|f2ed3|"; C="a2ba2g|fgfe2d|g2ag2f|efed2c|f2ed2c|d2ef2g|a2gf2e|d3d3|"
    cA='Dm Dm Dm A7 Dm Gm A7 Dm'; cB='F F C7 C7 Dm A7 Dm Dm'; cC='Dm Dm Gm A7 Dm Dm A7 Dm'; k='Dhm'
    s.part('man',(16,25),g=0,pan=.15,rev=.25,trem=13,hp_=170); s.part('akk',(8,21),g=-4,pan=-.25,rev=.22,hp_=140); s.part('git',24,g=-8,pan=-.4,rev=.15,strum=.01,leg=.6); s.part('bass',32,g=-5,rev=.07,hp_=38)
    s.part('vio',110,'d',g=0,pan=-.2,rev=.3); s.part('picc',72,'d',g=-6,pan=.3,rev=.35); s.part('kl',71,'d',g=-6,pan=.35,rev=.3); s.part('strum',(16,25),'d',g=-9,pan=-.45,rev=.15,strum=.006,leg=.4)
    for i,(m,c) in enumerate(((A,cA),(A,cA),(B,cB),(B,cB),(C,cC),(C,cC),(A,cA),(B,cB))):
        at=i*48; q=i in(2,3,7); s.mel('akk' if q else 'man',m,at,.78,k=k,lead=True); (s.second('man',m,c,at,.6,k=k) if q else s.second('akk',m,c,at,.5,k=k) if i%2 else None); s.mel('vio',m,at,.68,k=k); s.mel('picc',m,at,.5,tr=12,k=k) if i>=4 else None; s.second('kl',m,c,at,.55,k=k)
        s.comp('git',c,'b.xf.x',at,vel=.62,lo=55,bl=40); s.comp('bass',c,'b..f..',at,vel=.75,bl=33); s.comp('strum',c,'x.ux.u',at,vel=.6,lo=62)
    s.drum({'tam':'X..x..','tms':'o.xo.x'},0,64); s.drum({'tam':'XoxxoxXoxxxx','bd':'X..x..X..x..','clap':'...x.....x..','ck':'x..x..x..x..'},0,32,stem='d'); s.drum({'crash':'x'},0); s.drum({'crash':'x'},192)
    return s
@song
def norway():
    s=Song('norway','Springar',270,216,COIN['lyd'],bar=6,warp=[(0,0),(2,2.32),(4,4.3),(6,6)],takt='3/4 mit ungleichen Schlägen (lang, mittel, kurz)',bpm='135',instr='Hardangerfiedel mit Resonanzsaiten, Streichpsalter, Langeleik, Fußstampfen')
    I_="a6|g6|f6|e6|"; A="A2d2ef|g2fed2|f2a2gf|e6|A2d2ef|g2aba2|gfedef|d6|"; B="a2agfe|f2fed2|e2efgf|a6|b2bagf|a2gfe2|f2edcB|A2d4|"; C="d'2c'ba2|b2agf2|a2gfe2|f6|d'2c'ba2|b2c'd'e'2|d'2c'bg2|a6|"
    cI='D E Bm A'; cA='D E D A D E A D'; cB='D D E A E A Bm D'; cC='D E A Bm D E E A'; k='Dlyd'
    s.part('har',110,g=0,pan=-.1,rev=.45,vib=(14,5.4,.3),slide=.6,mono=True,leg=1,hp_=170); s.part('bord',110,g=-9,pan=.2,rev=.45,leg=1.02,hp_=170); s.part('psa','psalt',g=-6,pan=.35,rev=.6); s.part('lang','harp',g=-7,pan=-.4,rev=.4); s.part('tief','vc',g=-9,rev=.45); s.part('gl','chimes',g=-12,pan=.4,rev=.7)
    s.part('vl2','vln','d',g=-1,pan=.25,rev=.45); s.part('nyk',41,'d',g=-4,pan=-.35,rev=.4,vib=(12,5,.3),tr=-12); s.part('hrn','horn','d',g=-7,pan=.3,rev=.5)
    s.mel('psa',I_,0,.6,k=k); at=24
    for m,c in((A,cA),(B,cB),(C,cC),(A,cA)):
        s.mel('har',m,at,.74,k=k,lead=True); s.mel('vl2',m,at,.62,k=k); s.second('nyk',m,c,at,.6,tr=12,k=k,lo=5,hi=12); s.comp('hrn',c,'x-----',at,vel=.5,lo=50,n=2); at+=48
    s.mel('psa',C,120,.5,k=k); s.mel('gl',"d'6|z6|a6|z6|d'6|z6|c'6|a6|",120,.5,k=k)
    c=B8(cI,cA,cB,cC,cA); s.comp('bord',' '.join(['D5']*36),'x-----',0,vel=.5,lo=62,n=2,note=False); s.comp('lang',c,'1.3.53',0,vel=.55,lo=50); s.comp('tief',c,'b-----',0,vel=.5,bl=38)
    s.drum({'foot':'X...x.'},24,32); s.drum({'foot':'X...x.','bodl':'x...x.','bodh':'..x..x','jing':'x.x.x.'},24,32,stem='d'); s.drum({'hb':'x'},0); s.drum({'bodl':'x'},0)
    return s
@song
def west():
    s=Song('west','Bluegrass-Hoedown',500,384,COIN['g'],takt='2/2',bpm='125 in Halben',instr='Banjo, Fiddle, Mundharmonika, Westerngitarre, Löffel, Peitsche')
    A="GABde2dB|c2ecB2GB|A2cAFAdc|BGABG2DF|GABde2dB|c2ecB2GB|ABcAd2fd|g2fag4|"; B="g2bgd'gbg|e2gec'ege|d2fdafdf|g2age2dB|g2bgd'gbg|e2gec'ege|dfafd'c'af|g2b2g4|"; C="B4d4|e6d2|B4G4|A8|c4e4|d6B2|A4F4|G8|"; C2="B4d4|e6d2|g4e4|d8|c4e4|d4B4|A4d4|G8|"
    cA='G C,G D7 G G C,G D7 G'; cB='G C D7 G,Em G C D7 G'; cC='G C G D7 C G D7 G'; cD='G C Em D7 C G D7 G'
    s.part('fid',110,g=0,pan=.15,rev=.2,hp_=170); s.part('ban',105,g=-3,pan=-.3,rev=.12,leg=1.4); s.part('git',25,g=-7,pan=.35,rev=.12,strum=.008,leg=.6); s.part('bass',32,g=-4,rev=.05,hp_=38); s.part('mh','mundh',g=0,pan=-.05,rev=.35); s.part('man',(16,25),g=-11,pan=-.45,rev=.12,leg=.25,strum=.004)
    s.part('fid2',110,'d',g=-3,pan=-.25,rev=.2); s.part('pno',3,'d',g=-7,pan=.4,rev=.15,leg=.5); s.part('ban2',105,'d',g=-4,pan=.3,rev=.12)
    for i,(m,c) in enumerate(((A,cA),(A,cA),(B,cB),(B,cB),(C,cC),(C2,cD))):
        at=i*64
        if i<4: s.mel('fid',m,at,.75,k='G',lead=True); s.mel('ban2',m,at,.7,k='G',tr=0)
        else: s.mel('mh',m,at,.8,k='G',tr=0,lead=True); s.second('fid',m,c,at,.55,k='G',tr=12,lo=3); 
        s.second('fid2',m,c,at,.6,k='G',up=i<2)
        s.comp('ban',c,['24625426','25426254'],at,vel=.62,lo=55); s.comp('git',c,'b.x.f.xu',at,vel=.65,lo=52,bl=40); s.comp('bass',c,'b...f...',at,vel=.8,bl=31); s.comp('man',c,'..x...x.',at,vel=.6,lo=62); s.comp('pno',c,'b.x.f.x.',at,vel=.6,lo=60,bl=36)
    s.drum({'spoon':'x.xxx.xx','boot':'x...x...'},0,48); s.drum({'snl':'xxXxxxXx','bd':'X...X...','tam':'..x...x.','spoon':'x.xxx.xx'},0,48,stem='d'); s.drum({'whip':'X'},256); s.drum({'whip':'x'},320); s.drum({'whip':'X'},380); s.drum({'crash':'x'},0); s.drum({'crash':'x'},128)
    return s
