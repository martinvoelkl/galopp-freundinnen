# Städtereise und Wurst: 18 eigene Stücke. Aufbau wie songs1–3, nur mit einem Bauhelfer, weil hier alle Stimmen echte Aufnahmen sind.
from land import *
from chor import *
ALL={}
def song(f): ALL[f.__name__]=f; return f
def P(s,n,inst,stem='b',g=0,pan=0,rev=.22,**k): UM.setdefault(s.id,{})[n]=(inst,{}); return s.part(n,None,stem,g,pan,rev,**k)
def bau(s,secs,dbl=(),zwei=(),comps=(),at=0): # secs: (Melodie, Akkorde, führende Stimme, Tonart[, Versatz]); w = nur in diesen Abschnitten
    for i,q in enumerate(secs):
        m,c,ld,k=q[:4]; tr=q[4] if len(q)>4 else 0; e=s.mel(ld,m,at,.77,k=k,lead=True,tr=tr)
        for n,t,v,w in dbl:
            if w is None or i in w: s.mel(n,m,at,v,tr=t,k=k)
        for n,v,up,t,w in zwei:
            if w is None or i in w: s.second(n,m,c,at,v,tr=t,k=k,up=up)
        for n,p,w,kw in comps:
            if w is None or i in w: s.comp(n,c,p,at,**kw)
        at=e
    return at
def D(s,g,d,rep,step=1,at=0): s.drum(g,at,rep,step); s.drum(d,at,rep,step,'d')
def K(s,*q): [s.drum({'crash':'X' if i==0 else 'x'},p) for i,p in enumerate(q)]
@song
def muenchen():
    s=Song('muenchen','Wiesn-Polka',252,192,COIN['dur'],bar=4,takt='2/4',bpm='126',instr='Trompete, Klarinette, Posaune, Tuba, Akkordeon, Hackbrett')
    A="f2ef|a2f2|g2fg|e4|e2de|g2e2|f2ef|d4|f2ef|a2f2|b2ag|e2b2|a2gf|e2c2|d2fa|d'4|"; B="a>ba>f|d2f2|a>ba>f|e4|g>ag>e|c2e2|g>ag>e|f4|a>ba>f|d2f2|b>c'b>g|d'4|d'2c'b|a2f2|e2fe|d4|"; C="b4|g2b2|d'4|b4|c'4|a2c'2|e'4|c'4|d'4|c'2b2|a4|f2a2|g2b2|a2f2|g4|g4|"
    cA='D D A7 A7 A7 A7 D D D D G Em A7 A7 D D'; cB='D D D A7 A7 A7 A7 D D D G G G D A7 D'; cC='G G G G C Am C C D7 D7 D7 D7 G D7 G G'
    P(s,'trp','trompete',g=0,pan=.1,leg=.85); P(s,'kla','klarinette',g=-2,pan=-.25); P(s,'pos','posaune',g=-6,pan=.3,leg=.8); P(s,'tuba','tuba',g=-3,leg=.6,hp_=38,rev=.12); P(s,'akk','akk',g=-9,pan=-.35,leg=.45,rev=.15); P(s,'hack','hackbrett',g=-8,pan=.4,rev=.3)
    P(s,'blm','blech','d',g=-3,pan=.2,leg=.85); P(s,'kl2','klarinette','d',g=-5,pan=-.3); P(s,'pic','piccolo','d',g=-9,pan=.35)
    bau(s,((A,cA,'trp','D'),(B,cB,'kla','D'),(C,cC,'trp','G')),dbl=(('kl2',12,.5,(0,2)),('pic',12,.5,(1,)),('blm',0,.62,(0,1))),zwei=(('blm',.6,False,0,(2,)),('pos',.6,False,-12,None)),comps=(('tuba','b.f.',None,dict(vel=.82,bl=33)),('akk','.x.x',None,dict(vel=.6,lo=57)),('hack','1353',(1,2),dict(vel=.5,lo=62))))
    D(s,{'bd':'x...','snl':'..x.','trio':'x...'},{'bd':'X...','snr':'..x.','ck':'..x.','tam':'x.xx'},48); K(s,0,64,128); s.drum({'clap':'..x.'},128,16,1,'d'); return s
@song
def augsburg():
    s=Song('augsburg','Stadtpfeifer-Galliarde',368,288,COIN['dor'],bar=6,takt='6/4, dorisch',bpm='123',instr='Schalmei, Flöte, Laute, Posaune, Geigen, Trommeln')
    A="d2ef2g|a3a2b|c'2ba2g|f2ed3|d2ef2g|a2ga2b|c'2ag2e|d3d3|"; A2="defgab|a2fd3|gabc'd'b|a3e3|defgab|a2c'b2g|a2fe2c|d6|"; B="a3c'3|b2ag3|g3b3|a2gf3|f2ga2b|c'2bc'2d'|c'2ab2g|a6|"; C="d'3a3|b2ga3|f2ga2f|e3c3|d'3a3|b2gd'3|c'2ba2e|d6|"
    cA='Dm Dm C Dm Dm Dm C Dm'; c2='Dm Dm G Am Dm Am,G Dm,C Dm'; cB='Am G G F F C Am,G Am'; cC='Dm G,Dm F C Dm G Am Dm'; k='Ddor'
    P(s,'sch','schalmei',g=-1,pan=.1,rev=.35); P(s,'fl','flnv',g=0,pan=-.15,rev=.35); P(s,'lau','nylon',g=-4,pan=-.35,strum=.012,leg=.8); P(s,'pos','posaune',g=-8,pan=.3,rev=.35); P(s,'bas','kbass',g=-6,hp_=38); P(s,'cit','zither',g=-9,pan=.4)
    P(s,'gei','geigen','d',g=-2,pan=-.25,rev=.35); P(s,'trp','trompete','d',g=-6,pan=.25,rev=.35); P(s,'cel','celli','d',g=-6,pan=.2)
    bau(s,((A,cA,'fl',k),(A2,c2,'sch',k),(B,cB,'fl',k),(C,cC,'sch',k),(B,cB,'sch',k),(A2,c2,'fl',k)),dbl=(('gei',0,.62,None),('trp',0,.5,(3,4))),zwei=(('pos',.55,False,-12,None),('sch',.45,False,0,(2,)),('cel',.5,False,-12,None)),comps=(('lau','b.xx.x',None,dict(vel=.62,lo=52,bl=40)),('cit','1.2345',(1,3,5),dict(vel=.45,lo=62)),('bas','b..f..',None,dict(vel=.75,bl=33))))
    D(s,{'bodl':'X..x..','tam':'x.xx.x'},{'surdo':'X..x.x','tms':'x.xx.x','snl':'x.xxxx','bodm':'..x..x'},48); K(s,0,144); return s
@song
def wurstwelt():
    s=Song('wurstwelt','Bratwurst-Polka',408,320,COIN['dur'],takt='2/2 zum Schunkeln',bpm='204',instr='Tuba, Posaune, Xylofon, Klarinette, Piccolo, Hackbrett, Holzlöffel')
    A=".d2.f2.a2.f2|.g.b.a.g.f2.d2|.e2.g2.c2.e2|.d.f.a.d'a2z2|.d2.f2.a2.f2|.g.b.a.g.f2.d2|.e.f.g.e.c2.A2|.d2.d2d4|"; B="sb4sg4|d'2b2g4|sa4sf4|a2f2d4|sg4se4|b2g2e4|a2b2c'2e2|d4z2A2|"; C="fefaf2d2|gfgbg2e2|fefad'2a2|bagfe4|fefaf2d2|gfgbg2e2|agfedecA|d2f2d4|"
    cA='D G,D A7 D D G,D A7 D'; cB='G G D D Em Em A7 D'; cC='D G,Em D A7 D G,Em A7 D'
    P(s,'tub','tuba',g=1,pan=-.05,rev=.12,hp_=36); P(s,'pos','posaune',g=0,pan=.2,slide=1.2); P(s,'kla','klarinette',g=-1,pan=-.2); P(s,'xyl','xylo',g=-6,pan=.35,rev=.2); P(s,'bas','kbass',g=-6,hp_=38); P(s,'hac','hackbrett',g=-9,pan=-.4,rev=.25); P(s,'akk','akk',g=-10,pan=.3,leg=.35,rev=.12)
    P(s,'pic','piccolo','d',g=-6,pan=.3); P(s,'ble','blech','d',g=-3,pan=-.2,leg=.7); P(s,'pi2','fluegel','d',g=-9,pan=.4,leg=.5)
    bau(s,((A,cA,'tub','D',-24),(A,cA,'kla','D'),(B,cB,'pos','D',-12),(A,cA,'tub','D',-24),(C,cC,'kla','D')),dbl=(('xyl',12,.6,(0,1,3)),('pic',12,.55,(1,4)),('ble',0,.55,(1,2,4))),zwei=(('ble',.55,False,0,(0,3)),('xyl',.5,True,12,(4,))),comps=(('bas','b.f.b.f.',(1,2,4),dict(vel=.78,bl=33)),('akk','.x.x.x.x',None,dict(vel=.55,lo=59)),('hac','.1.3.5.3',(2,4),dict(vel=.5,lo=62)),('pi2','b.x.f.x.',None,dict(vel=.55,lo=60,bl=38))))
    D(s,{'bd':'x...x...','spoon':'..x...xx','trim':'x.x.x.x.'},{'bd':'X...X...','snl':'..x...x.','spoon':'x.xxx.xx','wood':'....x..x','tam':'..x...x.'},40); s.drum({'cuh':'....x...','cul':'......x.'},128,8,1,'d'); s.drum({'whip':'......X.'},248); K(s,0,64,128,256); return s
@song
def berlin():
    s=Song('berlin','Charleston mit Bassdrum',412,320,COIN['moll'],sw=.2,takt='4/4, geswingt',bpm='103, doppelt gezählt',instr='Klarinette, Trompete, Klavier, Banjo, Kontrabass, Klatschen')
    A="a2za4f|g2zg4e|f2zf4d|e3^cA4|a2za4f|g2zg4b|a2fde2^c2|d4z4|"; B="d'c'd'af2d2|c'bc'ge2c2|babfd2B2|agfea4|d'c'd'af2d2|c'bc'ge2c2|f2e2d2^c2|d4z4|"; C="f4a4|c'6a2|b4g4|d'6b2|c'4a4|f2a2c'2a2|g2a2g2e2|f8|"
    cA='Dm C7 Dm A7 Dm Gm Dm,A7 Dm'; cB='Dm C7 Bb A7 Dm C7 Dm,A7 Dm'; cC='F F Gm Bb F F C7 F'
    P(s,'kla','klarinette',g=0,pan=-.15,slide=.6); P(s,'trp','trompete',g=0,pan=.2,leg=.85); P(s,'pno','honky',g=-4,pan=-.3,leg=.55,rev=.12); P(s,'ban','banjo',g=-9,pan=.38,leg=.4,strum=.006,rev=.1); P(s,'bas','kbass',g=-3,hp_=36,rev=.06); P(s,'pos','posaune',g=-7,pan=.3)
    P(s,'gei','geigen','d',g=-3,pan=-.3,rev=.35); P(s,'ble','blech','d',g=-4,pan=.25,leg=.6); P(s,'vio','violine','d',g=-4,pan=-.1)
    bau(s,((A,cA,'kla','Dm'),(B,cB,'trp','Dm'),(C,cC,'trp','F'),(A,cA,'kla','Dm'),(B,cB,'kla','Dm')),dbl=(('gei',0,.6,(0,2,3)),('vio',0,.6,(1,4))),zwei=(('pos',.55,False,-12,(1,2,4)),('ble',.5,True,0,(1,4))),comps=(('pno','b.x.f.x.',None,dict(vel=.66,lo=57,bl=38)),('ban','x.xux.xu',None,dict(vel=.55,lo=57)),('bas','b.t.f.t.',None,dict(vel=.8,bl=31)),('ble','x..x....',(0,2,3),dict(vel=.55,lo=62))))
    D(s,{'bd':'x...x...','snl':'..x...x.','trim':'x.xxx.xx'},{'bd':'X.x.X.x.','surdo':'x...x...','clap':'..X...X.','shk':'.x.x.x.x','cow':'x..x....'},40); K(s,0,128,192); return s
@song
def wien():
    s=Song('wien','Wiener Walzer',[(0,320),(48,384),(240,384),(288,410),(336,410)],336,COIN['dur'],bar=6,takt='3/4, mit vorgezogenem zweitem Schlag',bpm='64 ganze Takte',instr='Geigen, Celli, Querflöte, Hörner, Harfe, Celesta',warp=[(0,0),(2,1.82),(4,4),(6,6)])
    A="A2d2f2|a6|a2b2a2|g6|A2c2e2|g6|g2a2g2|f6|"; B="d'4c'2|b2a2g2|f4e2|d2f2a2|b4a2|g2f2e2|a2g2f2|e6|"; B2="d'4c'2|b2a2g2|f4e2|d2f2a2|b2d'2b2|a2f2d2|e2f2e2|d6|"; C="b2.b2.b2|b4a2|g2.g2.g2|g4f2|e2a2c'2|e'4d'2|c'2a2f2|g6|"
    cA='D D A7 A7 A7 A7 A7 D'; cB='D G D D G Em A7 A7'; c2='D G D D G D A7 D'; cC='G G Em Em Am Am D7 G'
    P(s,'gei','geigen',g=0,pan=-.2,rev=.38); P(s,'flo','querfl',g=-3,pan=.2,rev=.4); P(s,'cel','celli',g=-5,pan=.3,rev=.35); P(s,'bas','kbass',g=-4,hp_=36,rev=.15); s.part('har','harp',g=-6,pan=-.4,rev=.35); P(s,'bra','bratschen',g=-9,pan=.35,leg=.4,rev=.3); P(s,'ces','celesta',g=-10,pan=.4,rev=.45)
    P(s,'hor','hoerner','d',g=-3,pan=.25,rev=.4); P(s,'ge2','geigen','d',g=-1,pan=-.3,rev=.38); P(s,'pic','piccolo','d',g=-10,pan=.35)
    bau(s,((A,cA,'cel','D',-12),(A,cA,'gei','D'),(B,cB,'gei','D'),(B2,c2,'gei','D'),(C,cC,'flo','G'),(C,cC,'gei','G'),(B2,c2,'gei','D')),dbl=(('ge2',0,.65,None),('flo',12,.45,(3,6)),('pic',12,.5,(5,6)),('ces',12,.45,(1,4))),zwei=(('hor',.55,False,-12,None),('gei',.45,False,0,(0,))),comps=(('bas','b.....',None,dict(vel=.8,bl=33)),('bra','..x.x.',None,dict(vel=.58,lo=59)),('har','1.3.5.',None,dict(vel=.5,lo=50))))
    D(s,{'trio':'x.....','bd':'x.....'},{'bd':'X.....','snl':'..x.x.','tam':'..x.x.'},56); K(s,48,192,240); return s
@song
def paris2():
    s=Song('paris2','Jazz Manouche',412,320,COIN['hm'],sw=.28,takt='4/4, geswingt',bpm='206',instr='Violine, Gitarren, Klarinette, Musette-Akkordeon, Kontrabass')
    A="d2efa2f2|a2gfe4|^g2abd'2b2|a8|d'2c'bc'2a2|b2agf2d2|e2^c2A2e2|d8|"; B="f2a2c'2a2|c'4a2f2|g2b2d'2b2|d'4b2g2|e2g2c'2g2|b4g2e2|a2c'bagfe|f4z4|"; C="dfad'afda|g2bgd'2b2|agfed^cde|f2d2A4|d'^c'd'af2d2|b2agf2e2|fde^cdBAG|d8|"
    cA='Dm A7 E7 A7 F Gm A7 Dm'; cB='F F Gm Gm C7 C7 F,C7 F'; cC='Dm Gm A7 Dm Dm Gm A7 Dm'
    P(s,'vio','violine',g=0,pan=-.1,rev=.25,slide=.8); P(s,'kla','klarinette',g=-1,pan=.2); P(s,'gi1','martin',g=-4,pan=-.4,rev=.1,strum=.006,leg=.38); P(s,'gi2','nylon',g=-2,pan=.35,rev=.15); P(s,'bas','kbass',g=-3,hp_=36,rev=.06)
    P(s,'gi3','martin','d',g=-5,pan=.42,rev=.1,strum=.006,leg=.3); P(s,'mus','musette','d',g=-3,pan=.15); P(s,'vi2','violine','d',g=-5,pan=-.35)
    bau(s,((A,cA,'vio','Dm'),(A,cA,'gi2','Dm'),(B,cB,'kla','F'),(C,cC,'vio','Dm'),(A,cA,'vio','Dm')),dbl=(('mus',0,.6,None),('gi2',0,.5,(3,)),('kla',0,.5,(4,))),zwei=(('vi2',.55,False,0,None),('vio',.45,False,0,(2,))),comps=(('gi1','x.X.x.X.',None,dict(vel=.62,lo=52)),('bas','b...f...',(0,1,2),dict(vel=.8,bl=33)),('bas','b.t.f.t.',(3,4),dict(vel=.8,bl=33)),('gi3','.x.x.x.x',None,dict(vel=.55,lo=57))))
    D(s,{'trim':'..x...x.'},{'snl':'..x...x.','ck':'..o...o.','bd':'x...x...','clap1':'..x...x.','shk':'x.xxx.xx'},40); K(s,128,192); return s
@song
def london():
    s=Song('london','Marsch der Garde',242,192,COIN['dur'],takt='2/2, Marsch',bpm='121',instr='Trompeten, Hörner, Piccolo, Posaune, Tuba, Rührtrommeln')
    A="d2d>ef2d2|a2f>ga4|b2g>ba2f2|e2f>ee4|d2d>ef2d2|a2f>ga2d'2|c'2b>ag2e2|d2f2d4|"; B="d'4a4|b2a>gf4|g2g>ab2g2|a6f2|d'4a4|b2c'>d'e'4|d'2a2f2e2|d4z4|"; C="g4b4|d'4b4|c'2b>ab2g2|a8|g4b4|d'4g'4|f'2d'2c'2a2|g8|"
    cA='D D G,D A7 D D A7 D'; cB='D G,D G D D G,A D,A7 D'; cC='G G D7,G D7 G G D7 G'
    P(s,'trp','trompete',g=0,pan=.12,rev=.3,leg=.88); P(s,'pic','piccolo',g=-4,pan=-.25,rev=.3); P(s,'hor','hoerner',g=-4,pan=-.3,rev=.35); P(s,'pos','posaune',g=-6,pan=.3,rev=.3,leg=.8); P(s,'tub','tuba',g=-3,rev=.15,leg=.7,hp_=36); P(s,'gei','geigen',g=-6,pan=-.1,rev=.35)
    P(s,'ble','blech','d',g=-1,pan=.15,rev=.3,leg=.85); P(s,'glo','xylo','d',g=-10,pan=.4); P(s,'str','streich','d',g=-6,pan=-.2,rev=.35)
    bau(s,((A,cA,'trp','D'),(B,cB,'pic','D',12),(C,cC,'hor','G',-12)),dbl=(('ble',0,.62,(0,1)),('glo',12,.5,(0,1)),('str',0,.6,None),('gei',0,.55,(1,2)),('trp',0,.6,(2,))),zwei=(('pos',.55,False,-12,None),('ble',.55,True,0,(2,))),comps=(('tub','b.f.b.f.',None,dict(vel=.8,bl=33)),('hor','.x.x.x.x',(0,1),dict(vel=.5,lo=55))))
    D(s,{'snr':'x..xx.x.x..xxxxx','bd':'x.......x.......'},{'snr':'X.xxX.x.X.xxXxxx','bd':'X.......X...X...','ck':'....x.......x...','tam':'x.x.x.x.x.x.x.x.'},24,.5); K(s,0,64,128,160); return s
@song
def rom():
    s=Song('rom','Wagenrennen',384,288,COIN['moll'],bar=6,takt='6/8 im Galopp',bpm='128',instr='Hörner, Blechbläser, Celli, Geigen, große Trommeln, Gong')
    A="d3d2e|f3e2d|a3g2f|e3c3|d3d2e|f2ga2b|a3g2e|d6|"; A2="dAddAd|fdffdf|afaafa|gegcec|dAddAd|fdfafd'|c'ac'bge|d3d3|"; B="a3d'3|c'3a3|b3g3|a6|f3b3|a2gf3|g2fe3|d6|"
    cA='Dm Dm F C Dm F C Dm'; c2='Dm Dm F C Dm Dm F,C Dm'; cB='Dm F Gm Dm Bb F C Dm'
    P(s,'hor','hoerner',g=0,pan=-.15,rev=.45); P(s,'trp','trompete',g=-1,pan=.2,rev=.4); s.part('vcs','vcsp',g=-3,pan=.25,rev=.25); s.part('vls','vlasp',g=-6,pan=-.35,rev=.25); P(s,'cel','celli',g=-6,pan=.3,rev=.35); P(s,'bas','kbass',g=-4,hp_=34); P(s,'gei','geigen',g=-3,pan=-.25,rev=.4)
    P(s,'ble','blech','d',g=0,pan=.1,rev=.4); P(s,'pos','posaune','d',g=-4,pan=.3,rev=.4); P(s,'ge2','geigen','d',g=-3,pan=-.3,rev=.4); P(s,'tub','tuba','d',g=-5,hp_=34)
    bau(s,((A,cA,'hor','Dm',-12),(A2,c2,'gei','Dm'),(B,cB,'trp','Dm'),(A2,c2,'gei','Dm'),(A,cA,'trp','Dm'),(B,cB,'hor','Dm',-12)),dbl=(('ble',0,.62,(0,2,4,5)),('ge2',0,.65,None),('gei',12,.45,(4,)),('trp',0,.5,(5,))),zwei=(('pos',.55,False,-12,None),('cel',.5,False,-12,(2,5))),comps=(('vcs','b.bbbb',None,dict(vel=.68,bl=38)),('vls','1.1212',None,dict(vel=.55,lo=57)),('bas','b..b..',None,dict(vel=.8,bl=33)),('tub','b..f..',None,dict(vel=.7,bl=33))))
    D(s,{'taiko':'X..x..','bodm':'..x..x','tom':'....xx'},{'taiko':'X.xX.x','snr':'x.xxxx','toml':'X..X..','ck':'x..x..'},48); s.drum({'gong':'x'},0); s.drum({'gong':'x'},144); K(s,0,96,192); return s
@song
def venedig():
    s=Song('venedig','Concerto alla veneziana',486,384,[82,84,86,87,91,93,94,98],takt='2/4 in Sechzehnteln, barock',bpm='122',instr='Mandoline, Solovioline, Geigen, Bratschen, Celli, Laute')
    A="g2d2g2ab|b2a2g2f2|e2e2e2fg|f4d4|g2d2g2ab|b2c'2d'2b2|a2g2^f2a2|g4z4|"; A2="gdgbgdgb|fcfafcfa|ebegebeg|d^fad^fad^f|gabc'd'bag|c'd'e'c'bc'd'b|abc'agag^f|g4z4|"; B="d'4b4|f4b4|c'2d'2e'2c'2|d'8|e'4c'4|d'4b4|c'2b2a2c'2|b8|"; C="b4d'4|a4d'4|a4c'4|g4c'4|g4e'4|g4d'4|c'2b2a2^f2|g8|"
    cA='Gm Gm Cm Bb Gm Gm D7 Gm'; c2='Gm F Eb D7 Gm Cm,Gm D7 Gm'; cB='Bb Bb F7 Bb Cm Gm F7 Bb'; cC='Gm D/F# F C/E Cm/Eb Gm/D D7 Gm'
    P(s,'vio','violine',g=0,pan=-.1,rev=.38); P(s,'man','mandoline',g=-1,pan=.25,rev=.3); s.part('vcs','vcsp',g=-4,pan=.3,rev=.25); s.part('vls','vlasp',g=-7,pan=-.35,rev=.25); P(s,'lau','nylon',g=-7,pan=.4,rev=.25); P(s,'bas','kbass',g=-6,hp_=36,rev=.15); P(s,'gei','geigen',g=-3,pan=-.25,rev=.38)
    P(s,'ge2','geigen','d',g=0,pan=-.2,rev=.38); P(s,'bra','bratschen','d',g=-5,pan=.3,rev=.35); P(s,'cel','celli','d',g=-4,pan=.2,rev=.35); P(s,'obo','flnv','d',g=-6,pan=.15,rev=.35)
    k='Gm'; bau(s,((A,cA,'gei',k),(A2,c2,'man',k),(B,cB,'vio','Bb'),(A,cA,'vio',k),(C,cC,'vio',k),(A2,c2,'vio',k)),dbl=(('ge2',0,.65,None),('obo',0,.5,(0,2,3,4)),('man',0,.5,(5,))),zwei=(('bra',.55,False,0,None),('gei',.45,False,0,(2,4))),comps=(('vcs','b.b.b.b.',None,dict(vel=.65,bl=43)),('vls','1313x3x3',None,dict(vel=.5,lo=57,n=3)),('lau','1.345434',None,dict(vel=.5,lo=55)),('bas','b...b...',None,dict(vel=.72,bl=31)),('cel','b---f---',None,dict(vel=.55,bl=43))))
    D(s,{'trio':'x...............'},{'tam':'x...x.x.x...x.x.','bodl':'x.......x.......','shk':'x.x.x.x.x.x.x.x.'},24); return s
@song
def newyork():
    s=Song('newyork','Big-Band-Swing',420,320,COIN['amix'],sw=.3,takt='4/4, geswingt',bpm='210',instr='Trompeten, Posaunen, Klarinette, Flügel, Kontrabass, Schlagzeug')
    A="d2zfz2a2|c'2a2f4|g2zbz2d'2|c'2a2f4|a2zc'z2e2|g2zbz2d2|a2f2d2A2|d4z4|"; B="b4d'4|c'2b2g4|a4c'4|b2a2f4|g4b4|a2g2e4|f2a2g2e2|f4z4|"; C="z2a2z2a2|z2a2c'4|z2b2z2b2|z2b2d'4|z2a2z2a2|c'2a2f2d2|e2g2f2e2|d4z4|"
    cA='D7 D7 G7 D7 Am7 G7 D7,A7 D7'; cB='G7 G7 D7 Bm7 Em7 A7 Em7,A7 D7'; cC='D7 D7 G7 G7 D7 D7 Em7,A7 D7'; k='Dmix'
    P(s,'trp','trompete',g=0,pan=.15,rev=.25,leg=.8); P(s,'kla','klarinette',g=0,pan=-.2,slide=1); P(s,'pno','fluegel',g=-5,pan=-.35,rev=.12,leg=.5); P(s,'bas','kbass',g=-2,hp_=34,rev=.06); P(s,'pos','posaune',g=-6,pan=.3,leg=.7); P(s,'git','martin',g=-10,pan=.4,leg=.35,strum=.006,rev=.08)
    P(s,'ble','blech','d',g=1,pan=.1,rev=.25,leg=.7); P(s,'po2','posaune','d',g=-3,pan=.25,rev=.25,leg=.7); P(s,'tr2','trompete','d',g=-4,pan=-.25,rev=.25,leg=.7)
    bau(s,((A,cA,'trp',k),(A,cA,'kla',k),(B,cB,'kla',k),(C,cC,'trp',k),(A,cA,'trp',k)),dbl=(('ble',0,.62,(0,1,3,4)),('tr2',0,.55,(2,4))),zwei=(('pos',.55,False,-12,None),('po2',.6,False,-12,None),('tr2',.5,True,0,(3,))),comps=(('pno','..x..x..',(0,1,2,4),dict(vel=.6,lo=57)),('pno','x..x..x.',(3,),dict(vel=.62,lo=57)),('bas','b.t.f.t.',None,dict(vel=.82,bl=31)),('git','x.X.x.X.',None,dict(vel=.55,lo=54)),('ble','x.....x.',(2,),dict(vel=.5,lo=60))))
    D(s,{'trim':'x.xxx.xx','snl':'..o...o.','bd':'o...o...'},{'snr':'..x...x.','ck':'x.oxx.ox','bd':'X...x..x','tom':'.......x'},40); s.drum({'tom':'x.xxx.xx','toml':'..x..x..','snr':'.x.x.xxx'},184,1,1,'d'); K(s,0,64,192,256); return s
@song
def sanfran():
    s=Song('sanfran','Flower-Power-Folkrock',252,192,COIN['amix'],takt='4/4, mixolydisch',bpm='126',instr='Mundharmonika, Westerngitarren, Orgel, Geigen, Tamburin, Klatschen')
    A="a4f2d2|g2a2g2e2|c2e2g4|f8|a4f2d2|g2a2b2g2|a2g2e2c2|d8|"; B="d'4c'2a2|b4g4|c'2b2a2g2|a8|d'4c'2a2|b2c'2d'4|c'2a2g2e2|d8|"; C="f2fgf2d2|e2efe2c2|g2gag2e2|f2d2A4|f2fgf2d2|e2efg2e2|f2e2d2c2|d8|"
    cA='D C C D D G C D'; cB='D G C D D G C D'; cC='D C C D D C D,C D'; k='Dmix'
    P(s,'mun','mundharm',g=0,pan=.1,rev=.3); P(s,'gi1','martin',g=-3,pan=-.35,rev=.14,strum=.014,leg=.9); P(s,'gi2','martin',g=-6,pan=.38,rev=.14); P(s,'org','orgel',g=-11,pan=.25,rev=.3); P(s,'bas','kbass',g=-4,hp_=36,rev=.06); P(s,'uku','ukulele',g=-10,pan=.45,strum=.01,leg=.6); P(s,'vio','violine',g=-1,pan=-.15,rev=.3)
    P(s,'gei','geigen','d',g=-1,pan=-.25,rev=.35); P(s,'ban','banjo','d',g=-7,pan=.4,rev=.1); P(s,'hor','hoerner','d',g=-7,pan=.2,rev=.35)
    bau(s,((A,cA,'mun',k),(B,cB,'vio',k),(C,cC,'mun',k)),dbl=(('gei',0,.62,None),('mun',0,.5,(1,))),zwei=(('vio',.45,False,0,(0,2)),('hor',.5,False,-12,None)),comps=(('gi1','b.xuxuxu',None,dict(vel=.62,lo=52,bl=40)),('gi2','13543545',None,dict(vel=.5,lo=57)),('org','x-------',None,dict(vel=.45,lo=57)),('bas','b..bf.b.',None,dict(vel=.8,bl=33)),('uku','..x...xu',None,dict(vel=.5,lo=64)),('ban','24625426',None,dict(vel=.55,lo=57))))
    D(s,{'tam':'x.x.x.x.x.x.x.x.','foot':'x.......x.......'},{'bd':'X.....x.X.......','sn':'....x.......x...','clap':'....x.......x...','tms':'xoxoxoxoxoxoxoxo','cow':'x...x...x...x...'},24,.5); K(s,0,64,128); return s
@song
def rio():
    s=Song('rio','Choro',408,320,COIN['hm'],takt='2/4 in Sechzehnteln',bpm='102',instr='Querflöte, Klarinette, Cavaquinho, Gitarre, Kontrabass, Pandeiro')
    A="z^cdefa^ga|d'2a2f2d2|z^fgabd'bg|e'2d'2b2g2|zefgabag|f2e2d2A2|B2e2g2^c2|d4z4|"; B="c'2ac'bagf|e2g2b4|b2gbagfe|f2a2c'4|d'2bd'c'bag|a2f2d2a2|g2b2e2g2|f4z4|"; C="f2afd2f2|a2d'af2a2|g2bge2g2|c'bagf2e2|f2afd2f2|b2d'bg2b2|a2f2e2c2|d4z4|"
    cA='Dm Dm Gm Gm6 A7 Dm Gm6,A7 Dm'; cB='F C7 C7 F Bb F,Dm C7 F'; cC='D D Em A7 D G D,A7 D'
    P(s,'flo','querfl',g=0,pan=.12,rev=.25); P(s,'kla','klarinette',g=-1,pan=-.2); P(s,'cav','cavaco',g=-6,pan=.4,rev=.1,strum=.006,leg=.4); P(s,'git','nylon',g=-3,pan=-.35,rev=.14); P(s,'bas','kbass',g=-4,hp_=36,rev=.06)
    P(s,'pic','piccolo','d',g=-7,pan=.3); P(s,'akk','akk','d',g=-6,pan=-.3); P(s,'ban','bando','d',g=-4,pan=.2); P(s,'gei','geigen','d',g=-6,pan=-.2,rev=.3)
    bau(s,((A,cA,'flo','Dm'),(A,cA,'kla','Dm'),(B,cB,'flo','F'),(A,cA,'flo','Dm'),(C,cC,'kla','D')),dbl=(('pic',0,.55,(1,3,4)),('ban',0,.6,None),('gei',0,.55,(2,4))),zwei=(('kla',.45,False,0,(2,3)),('akk',.5,False,0,None)),comps=(('cav','x.xxx.xx',None,dict(vel=.55,lo=62)),('git','b.3b.53.',None,dict(vel=.62,lo=50,bl=40)),('bas','b..bf..f',None,dict(vel=.78,bl=33))))
    D(s,{'tam':'xooxoxoo','bodm':'x...x...'},{'surdo':'x...X...','surdom':'..x...x.','shk':'xoxoxoxo','agh':'x.x..x..','agl':'...xx..x','rim':'x..x..x.','cab':'xxxxxxxx'},40); s.drum({'cuh':'x...x.x.','cul':'..x.....'},256,8,1,'d'); K(s,0,128,256); return s
@song
def dubai():
    s=Song('dubai','Chalidschi',440,352,[81,82,86,87,91,93,94,98],takt='2/4, hinkender Khaleeji-Rhythmus',bpm='110',instr='Oud, Qanun, Ney, Geigen, Rahmentrommeln, Klatschen')
    I_="d8|a8|g4f4|d8|"; A="d2efg2f2|e2d2d4|f2gab2a2|g2f2e4|a2bag2f2|g2agf2e2|f2e2d2c2|d8|"; B="d'4c'2b2|a4g4|b2c'ba2g2|a8|d'4c'2b2|c'2bag4|f2gfe2d2|d8|"
    cI='Dm Dm Gm Dm'; cA='Dm Eb,Dm F Eb Gm Cm Eb,Cm Dm'; cB='Gm Dm,Gm Gm Dm Gm Cm Eb,Dm Dm'; k='Dfre'
    P(s,'oud','oud',g=0,pan=-.15,rev=.2); P(s,'ney','hauch',g=-1,pan=.15,rev=.45); P(s,'qan','qanun',g=-5,pan=.38,rev=.25); P(s,'vio','violine',g=-1,pan=-.25,rev=.35,slide=1); P(s,'bas','kbass',g=-5,hp_=36); P(s,'cel','celli',g=-9,pan=.25,rev=.35)
    P(s,'gei','geigen','d',g=0,pan=-.2,rev=.38,slide=.8); P(s,'ou2','oud','d',g=-5,pan=.35,rev=.15); P(s,'str','streich','d',g=-5,pan=.2,rev=.38)
    at=bau(s,((I_,cI,'ney',k),(A,cA,'oud',k),(A,cA,'vio',k),(B,cB,'ney',k),(A,cA,'oud',k),(B,cB,'vio',k)),dbl=(('gei',0,.65,None),('ou2',0,.55,(1,2,4)),('str',0,.5,(3,5)),('oud',0,.5,(2,))),zwei=(('cel',.5,False,-12,(3,5)),),comps=(('qan','1.3.5.43',None,dict(vel=.48,lo=62)),('bas','b..b..f.',None,dict(vel=.78,bl=33)),('cel','b-------',(1,2,4),dict(vel=.5,bl=45))))
    D(s,{'dum':'X..X....','tek':'......x.','ka':'..o.o..o'},{'taikoh':'X..X....','surdo':'x..x....','clap':'......X.','clap1':'.x..x.xx','tms':'xoxoxoxo','slap':'......x.'},44); s.drum({'hb':'x'},0); K(s,32,160,288); return s
def chip(s,tx,at,k,duty=.25,tr=0,v=.5): # selbst gerechneter Rechteckklang wie auf alten Spielkonsolen
    y=np.zeros(s.N)
    for e in abc(tx,k,s.bar,at)[0]:
        t0=s.T(e['t']); d=(s.T(e['t']%s.n+e['d'],True)-t0)*.92; n=int(d*SR); u=np.arange(n)/SR; f=440*2**((max(e['p'])+tr-69)/12); vb=1+.004*np.sin(2*np.pi*6*u)*np.clip((u-.18)/.15,0,1); ph=2*np.pi*f*np.cumsum(vb)/SR; x=np.zeros(n)
        for h in range(1,min(30,int(13000/f))+1): x+=2/(h*np.pi)*np.sin(np.pi*h*duty)*np.cos(h*ph)
        x*=np.minimum(1,u/.004)*np.minimum(1,(d-u)/.012)*(.62+.38*np.exp(-u*5))*v; j=(int(t0*SR)+np.arange(n))%s.N; y[j]+=x
    return np.repeat(y[:,None],2,1)
def arp(c,n=8): # schnelle Akkordzerlegung als Notentext
    o=[]; N='C ^C D ^D E F ^F G ^G A ^A B'.split()
    for b in c.split():
        q=b.split(',')
        for x in q:
            r,to,_=chord(x); to=sorted(to,key=lambda z:(z-2)%12)
            for i in range(n//len(q)): z=to[i%3]; m=near(z,62)+(12 if i%6>2 else 0); nn=N[z]; o.append(('=' if '^' not in nn else '')+nn.lower().replace('^','^') if m>=72 else ('=' if '^' not in nn else '')+nn)
        o.append('|')
    return ''.join(o)
@song
def tokio():
    s=Song('tokio','Neon-Pop mit 8-Bit-Klängen',290,224,COIN['dur'],takt='4/4',bpm='145',instr='Spielkonsolen-Klang, Shamisen, Flügel, Kontrabass, Geigen, Taiko')
    I_="a2b2d'2b2|a4f4|b2d'2e'2d'2|e'8|"; A="a3ba2f2|e2f2a4|b3c'b2a2|f8|a3ba2f2|e2f2d'4|c'2b2a2e2|f8|"; B="d'3d'c'2b2|a2b2c'4|e'3d'c'2a2|b8|d'3d'c'2b2|a2b2d'4|e'2d'2c'2e'2|d'8|"
    cI='G A Em A'; cA='G A F#m Bm G A F#m,A Bm'; cB='G A F#m Bm G A A7 D'
    P(s,'sha','shami',g=-2,pan=-.2,rev=.2); P(s,'pno','fluegel',g=-4,pan=.3,rev=.18); P(s,'bas','kbass',g=-2,hp_=34,rev=.05); P(s,'kot','koto',g=-8,pan=-.4,rev=.3); P(s,'fl','dizi',g=-3,pan=.15,rev=.35)
    P(s,'gei','geigen','d',g=0,pan=-.2,rev=.35); P(s,'ble','blech','d',g=-6,pan=.25,leg=.6); P(s,'xyl','xylo','d',g=-10,pan=.4)
    at=bau(s,((I_,cI,'fl','D'),(A,cA,'sha','D'),(B,cB,'fl','D'),(A,cA,'sha','D')),dbl=(('gei',0,.65,None),('xyl',12,.5,(1,3)),('kot',0,.5,(2,))),zwei=(('ble',.5,False,0,(2,3)),),comps=(('pno','b.x.xx.x',None,dict(vel=.6,lo=59,bl=43)),('bas','b.bb.bfb',None,dict(vel=.8,bl=33)),('ble','x..x....',(1,),dict(vel=.55,lo=62)))) if False else None
    at=0
    for i,(m,c,ld) in enumerate(((I_,cI,'fl'),(A,cA,'sha'),(B,cB,'fl'))):
        s.mel(ld,m,at,.77,k='D',lead=True); s.mel('gei',m,at,.65,k='D'); s.mel('xyl',m,at,.5,tr=12,k='D') if i==1 else None; s.mel('kot',m,at,.5,k='D') if i==2 else None; s.second('ble',m,c,at,.5,k='D') if i==2 else None
        s.comp('pno',c,'b.x.xx.x',at,vel=.6,lo=59,bl=43); s.comp('bas',c,'b.bb.bfb',at,vel=.8,bl=33); at=at+len(c.split())*8
    # dritter Teil: die Spielkonsole übernimmt die Melodie
    s.comp('pno',cA,'b.x.xx.x',160,vel=.6,lo=59,bl=43); s.comp('bas',cA,'b.bb.bfb',160,vel=.8,bl=33); s.mel('gei',A,160,.65,k='D'); s.mel('sha',A,160,.6,k='D'); s.comp('ble',cA,'x..x....',160,vel=.55,lo=62)
    y=chip(s,A,160,'D',.5,0,.6)+chip(s,I_,0,'D',.5,0,.5); s.audio('chip',y,g=-3,pan=.05,rev=.18,hp_=150)
    a=np.zeros((s.N,2)); 
    for p,c in ((0,cI),(32,cA),(96,cB),(160,cA)): a+=chip(s,arp(c),p,'C',.125,12,.3)
    s.audio('arp',a,g=-12,pan=-.3,rev=.25,hp_=250); s.audio('arpd',a,'d',g=-8,pan=.3,rev=.25,hp_=250)
    D(s,{'bd':'x.......x.x.....','clap1':'....x.......x...','trim':'x.x.x.x.x.x.x.x.'},{'bd':'X...x...X...x...','sn':'....x.......x...','clap':'....x.......x...','shk':'xoxoxoxoxoxoxoxo','taikoh':'x..x..x.........'},28,.5); K(s,0,32,96,160); return s
@song
def sydney():
    s=Song('sydney','Hafen-Shanty',366,288,COIN['dur'],bar=6,takt='6/8',bpm='122',instr='Akkordeon, Fiddle, Tin Whistle, Gitarre, Kontrabass, Stiefel und Löffel')
    A="d2fa2f|g2fe2d|c2eg2e|f3d3|d2fa2f|g2bd'2b|a2fe2c|d3d3|"; B="d'3a2b|c'2ba3|b3f2g|a2gf3|g2bd'2b|a2fd2f|e2fg2e|d3d3|"; C="f2df2a|b2ag3|e2ce2g|a2gf3|f2df2a|b2c'd'3|c'2ag2e|d6|"
    cA='D Em A7 D D G D,A7 D'; cB='D A Bm D G D A7 D'; cC='D G A7 D D G A7 D'
    P(s,'akk','akk',g=0,pan=-.1,rev=.2); P(s,'fid','fidel',g=-1,pan=.2,rev=.25); P(s,'whi','whistle',g=-2,pan=-.25,rev=.35); P(s,'git','martin',g=-5,pan=-.38,rev=.14,strum=.01,leg=.6); P(s,'bas','kbass',g=-4,hp_=36,rev=.06); P(s,'ban','banjo',g=-10,pan=.4,rev=.1)
    P(s,'fi2','fidel','d',g=-2,pan=-.3,rev=.25); P(s,'mun','mundharm','d',g=-5,pan=.3,rev=.3); P(s,'cel','celli','d',g=-7,pan=.2,rev=.3); P(s,'dud','dudel','d',g=-9,pan=.1,rev=.35)
    bau(s,((A,cA,'akk','D'),(B,cB,'whi','D'),(C,cC,'fid','D'),(A,cA,'fid','D'),(B,cB,'akk','D'),(C,cC,'akk','D')),dbl=(('fi2',0,.62,None),('mun',0,.5,(1,4)),('dud',0,.5,(5,)),('whi',12,.4,(5,))),zwei=(('fid',.45,False,0,(0,1,4)),('mun',.5,False,0,(0,2,3,5))),comps=(('git','b.xx.x',None,dict(vel=.62,lo=54,bl=40)),('bas','b..f..',None,dict(vel=.8,bl=33)),('ban','135353',(2,3,5),dict(vel=.5,lo=57)),('cel','b-----',None,dict(vel=.5,bl=43))))
    D(s,{'foot':'x..x..','spoon':'x.xx.x'},{'bodl':'X..X..','boot':'x.xx.x','tam':'x.xx.x','clap':'...x..','surdo':'x.....'},48); K(s,0,96,192); return s
@song
def taumata():
    s=Song('taumata','Insel-Strumming mit Chor',236,192,COIN['g'],takt='4/4',bpm='118',instr='Chor ohne Worte, Gitarren, Ukulele, Querflöte, Fußstampfen, Stäbe')
    A="b2d'2b2g2|a2b2a4|c'2e'2c'2a2|b8|b2d'2b2g2|a2c'2e'4|d'2c'2a2f2|g8|"; B="e'4c'4|d'4b4|c'2b2a2c'2|b8|e'4c'4|d'2b2g4|a2b2c'2a2|g8|"; C="gbd'bgbd'b|fac'afac'a|eac'aeac'a|dgbgdgbg|egc'gegc'g|dgbgdgbg|dfac'a2f2|g8|"
    cA='G D7 Am G G C D7 G'; cB='C G D7 G C G D7 G'; cC='G D7 Am G C G D7 G'; k='G'
    P(s,'flo','querfl',g=0,pan=.12,rev=.35); P(s,'uku','ukulele',g=-2,pan=-.25,rev=.2); P(s,'gi1','martin',g=-3,pan=-.35,rev=.14,strum=.012,leg=.8); P(s,'gi2','nylon',g=-7,pan=.38,rev=.18); P(s,'bas','kbass',g=-4,hp_=36,rev=.06); P(s,'akk','akk',g=-7,pan=.2,rev=.25)
    P(s,'gei','geigen','d',g=-3,pan=-.2,rev=.38); P(s,'uk2','ukulele','d',g=-6,pan=.4,strum=.008,leg=.5); P(s,'pan','pan','d',g=-8,pan=.3,rev=.3)
    bau(s,((A,cA,'flo',k),(B,cB,'akk',k),(C,cC,'uku',k)),dbl=(('gei',0,.6,(0,1)),('pan',0,.5,None),('flo',0,.45,(1,))),zwei=(('uku',.5,False,0,(0,1)),('gei',.5,True,0,(2,))),comps=(('gi1','b.xub.xu',None,dict(vel=.64,lo=52,bl=43)),('gi2','.3.5.4.5',None,dict(vel=.48,lo=57)),('bas','b...f...',None,dict(vel=.8,bl=31)),('uk2','x.xuxuxu',None,dict(vel=.5,lo=67))))
    c=' '.join((cA,cB,cC)); ak=akkorde(s,c,0,lo=55,n=4,v=['oo']*8+['ah']*8+['oh']*8); chor(s,'chor',[('S',ak[3]),('A',ak[2]),('T',ak[1]),('B',ak[0])],dyn='mf',g=-4,rev=.5,hp_=110)
    D(s,{'foot':'x.......x.......','stick':'....x.......x.x.'},{'boot':'X.......X.......','clap':'....x.......x...','bodl':'x..x....x..x....','shk':'xoxoxoxoxoxoxoxo','stick':'x..x..x.x..x..x.'},24,.5); K(s,64,128); return s
@song
def wurstfabrik():
    s=Song('wurstfabrik','Maschinen-Polka',[(0,268),(96,290),(224,316)],224,COIN['hm'],takt='4/4, wird immer schneller',bpm='134 bis 158',instr='Posaune, Tuba, Celli, Xylofon, Klarinette, Hammer, Ketten und Peitsche')
    I_=".D.D.d.D.F.D.A.D|.D.D.d.D.G.D.B.D|.D.D.d.D.F.D.A.D|.C.C.c.C.E.C.G.C|"; A="d2.f2.a2.f2|^g2a2z4|b2.g2.e2.g2|f2d2z4|d2.f2.a2.f2|b2a2g2e2|c2e2a2g2|f2e2d4|"; B="a2a2a2ba|g4e4|g2g2g2ag|f4d4|d'2c'2b2a2|g2f2e2g2|f2a2e2c2|d4z4|"; C="d'8|c'8|b8|a8|g4b4|a4f4|e4c4|d8|"
    cI='Dm Gm Dm A7'; cA='Dm Dm Gm Dm Dm Gm A7 Dm'; cB='Dm A7 A7 Dm Gm Gm Dm,A7 Dm'; cC='Dm A7 Gm Dm Gm Dm A7 Dm'; k='Dhm'
    P(s,'kla','klarinette',g=0,pan=-.15,slide=.5); P(s,'pos','posaune',g=0,pan=.2,slide=1.2); s.part('vcs','vcsp',g=-2,pan=.25,rev=.2); P(s,'tub','tuba',g=-3,leg=.55,hp_=34,rev=.12); P(s,'xyl','xylo',g=-6,pan=.38,rev=.18); P(s,'hac','hackbrett',g=-9,pan=-.4,rev=.2); P(s,'akk','akk',g=-10,pan=.3,leg=.35)
    P(s,'ble','blech','d',g=0,pan=.1,leg=.65); P(s,'gei','geigen','d',g=-4,pan=-.25,rev=.3); P(s,'orf','orgel','d',g=-8,pan=-.3,rev=.25)
    s.mel('vcs',I_,0,.75,tr=-12,k=k,lead=True); s.mel('xyl',I_,0,.55,tr=12,k=k); s.comp('tub',cI,'b...f...',0,vel=.8,bl=33)
    bau(s,((A,cA,'kla',k),(B,cB,'pos',k,-12),(C,cC,'pos',k,-12)),dbl=(('ble',0,.6,None),('gei',0,.55,(1,2)),('xyl',12,.5,(0,1))),zwei=(('kla',.5,True,0,(2,)),('orf',.5,False,0,None)),comps=(('tub','b.f.b.f.',None,dict(vel=.82,bl=33)),('akk','.x.x.x.x',None,dict(vel=.55,lo=57)),('vcs','b.bbb.bb',None,dict(vel=.6,bl=43)),('hac','35343534',(1,2),dict(vel=.45,lo=62))),at=32)
    D(s,{'klomp':'x.x.x.x.x.x.x.x.','woodl':'x...x...x...x...','guil':'......x.......x.'},{'taiko':'X.......X.......','klomp':'x.xxx.xxx.xxx.xx','cow':'..x...x...x...x.','ck':'....x.......x...','gui':'x.x.x.x.x.x.x.x.','snl':'..x...x...x.x.x.'},28,.5); s.drum({'whip':'X'},31); s.drum({'whip':'X'},95); s.drum({'gongs':'x'},0); K(s,32,96,160); return s
@song
def zauber():
    s=Song('zauber','Mitternachts-Tarantella',428,336,COIN['hm'],bar=6,takt='6/8',bpm='143',instr='Klarinette, Xylofon, Kirchenorgel, Geigen, gezupfte Streicher, Glocken')
    A="dcdf2d|a^gaf3|b2ag2e|c2eA3|dcdf2d|a^gad'3|c'2ag2e|d3z3|"; A2="adfadf|gdbgdb|ecgecg|f2ed3|adfadf|bd'bg2b|agfedc|d3z3|"; B="f3a3|c'3b2a|g3b3|d'3c'2b|a3f3|g2ab2g|a3^c3|d6|"; C="d'3^c'3|d'2af3|b3a3|g2ec3|f2ga2b|a2gf2e|d2fe2^c|d6|"
    cA='Dm Dm Gm A7 Dm Dm A7 Dm'; c2='Dm Gm A7 Dm Dm Gm A7 Dm'; cB='F F Gm Bb F Gm A7 Dm'; cC='Dm,A7 Dm Gm C F Dm Dm,A7 Dm'; k='Dhm'
    P(s,'kla','klarinette',g=0,pan=-.15,rev=.4); P(s,'xyl','xylo',g=-3,pan=.3,rev=.35); P(s,'org','orgel8',g=-2,pan=.05,rev=.5); s.part('pzz','vlnpz',g=-6,pan=-.35,rev=.35); s.part('vcp','vcpz',g=-3,pan=.25,rev=.3,hp_=38); P(s,'ces','celesta',g=-10,pan=.42,rev=.5); P(s,'vio','violine',g=-1,pan=-.1,rev=.38)
    P(s,'gei','geigen','d',g=0,pan=-.25,rev=.4); P(s,'hor','hoerner','d',g=-3,pan=.25,rev=.45); P(s,'pic','piccolo','d',g=-8,pan=.35,rev=.35); P(s,'tur','tubular' if False else 'orgel','d',g=-7,pan=0,rev=.5)
    bau(s,((A,cA,'kla',k),(A2,c2,'xyl',k),(B,cB,'org','Dm'),(A,cA,'vio',k),(C,cC,'org','Dm'),(C,cC,'vio','Dm'),(A2,c2,'kla',k)),dbl=(('gei',0,.65,None),('pic',12,.5,(1,3,6)),('xyl',12,.45,(0,3)),('tur',0,.45,(2,4,5))),zwei=(('hor',.55,False,-12,None),('kla',.45,False,0,(2,4,5))),comps=(('vcp','b..f..',None,dict(vel=.75,bl=38)),('pzz','..x..x',None,dict(vel=.58,lo=62)),('ces','135453',(2,4),dict(vel=.45,lo=74))))
    D(s,{'tam':'x..x.x','rim':'..x..x'},{'taiko':'X..x..','tms':'x.xx.x','snl':'x.xxxx','bodl':'X..X..'},56); s.drum({'hb':'x'},0); s.drum({'hb':'x'},96); s.drum({'gongs':'x'},192); K(s,48,96,192,288); return s
