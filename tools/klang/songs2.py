from land import *
from chor import *
ALL={}
def song(f): ALL[f.__name__]=f; return f
B8=lambda *a:' '.join(a)
@song
def japan():
    s=Song('japan','Jo-ha-kyū',[(0,150),(36,165),(96,245),(224,330)],224,COIN['ins'],takt='4/4, beginnt ruhig und wird immer schneller',bpm='75 bis 165',instr='Koto, Shakuhachi, Shamisen, Taiko')
    J="{b}a6ba|g4e2d2|e2g2a2{b}a2|d8|"; H="d2edBAB2|A4d2e2|g2age2d2|e8|a2bag2e2|g2age2d2|d2ega2ge|d8|"; K1="d'2bab2ag|a2ged2e2|g2gaged2|e2g2a4|d'2bab2ag|a2ged2e2|gagededB|A2B2d4|"; K2="a2a2bage|d2d2edBA|B2d2e2g2|a8|d'2d'2e'd'ba|b2age2g2|a2ged2ed|d8|"
    cJ='D5 G5 A5 D5'; cH='D5 A5 G5 Eb G5 Eb D5 D5'; c1='D5 D5 G5 A5 D5 D5 G5 D5'; c2='A5 D5 G5 A5 D5 G5 D5 D5'; k='Din'
    s.part('shaku',77,g=0,pan=.08,rev=.55,mono=True,vib=(38,4.6,.3),slide=1.2,hp_=200,leg=1); s.part('koto',107,g=-1,pan=-.2,rev=.3,leg=2.2); s.part('kot2',107,g=-8,pan=-.4,rev=.35,leg=2); s.part('shami',106,g=-5,pan=.35,rev=.18,leg=.9); s.part('bk',107,g=-6,pan=-.1,rev=.25,leg=2.5,hp_=45)
    s.part('str',(20,48),'d',g=-2,pan=-.25,rev=.35,slide=.6,mono=True); s.part('sha2',106,'d',g=-4,pan=-.35,rev=.15); s.part('spi','vlasp','d',g=-7,pan=.2,rev=.25); s.part('fue',72,'d',g=-6,pan=.3,rev=.45,mono=True,slide=.8,vib=(25,5.2,.2))
    s.mel('shaku',J,0,.75,k=k,lead=True); s.mel('koto',H,32,.78,k=k,lead=True); s.mel('koto',K1,96,.8,k=k); s.mel('shaku',K1,96,.72,k=k,lead=True); s.mel('shaku',K2,160,.8,k=k,lead=True); s.mel('koto',K2,160,.75,k=k); s.mel('shami',K1,96,.6,tr=-12,k=k); s.mel('shami',K2,160,.65,tr=-12,k=k)
    s.mel('str',H,32,.55,tr=0,k=k); s.mel('str',K1,96,.7,k=k); s.mel('str',K2,160,.75,k=k); s.mel('fue',K1,96,.5,tr=12,k=k); s.mel('fue',K2,160,.5,tr=0,k=k)
    c=B8(cJ,cH,c1,c2); s.comp('bk',B8(cJ,cH),'b.......',0,vel=.7,bl=38); s.comp('bk',B8(c1,c2),'b...f...',96,vel=.75,bl=38); s.comp('kot2',B8(cJ,cH),'..1.2.3.',0,vel=.5,lo=57); s.comp('kot2',B8(c1,c2),'.1.2.3.4',96,vel=.5,lo=57); s.comp('sha2',B8(c1,c2),'b.bbb.bb',96,vel=.65,bl=50); s.comp('spi',B8(c1,c2),'b.bbb.bb',96,vel=.6,bl=50); s.comp('sha2',cH,'b...b.b.',32,vel=.55,bl=50)
    s.drum({'hb':'x'},0); s.drum({'hb':'x'},20); s.drum({'gongs':'x'},16); s.drum({'gong':'x'},0); s.drum({'taiko':'x.......'},32,8); s.drum({'woodl':'x...x...','taiko':'X...x...','rim':'..x.x.xx'},96,16)
    s.drum({'taikoh':'....x.x.'},32,8,stem='d'); s.drum({'taiko':'X..xX.x.','taikoh':'x.xxx.xx','gongs':'x...............','manj':'x.x.x.x.'},96,16,stem='d'); s.drum({'crash':'x'},96); s.drum({'crash':'x'},160)
    return s
@song
def kenya():
    s=Song('kenya','Polyrhythmus und Rufgesang',352,288,COIN['dur'],bar=12,takt='12/8, drei gegen zwei',bpm='117',instr='Rufchor auf Suaheli, Mbira, Kalimba, Balafon, Gitarre, Congas')
    A="a3f2df3z3|g3e2ce3z3|f2ab2af3d3|e3c3d6|"; R="z6z3[dfa]3|z6z3[ceg]3|z6z3[dfa]3|z3[ceg]3[dfa]6|"; B="d'3b2ab3a3|f3a2ba6|g3b2ag3e3|f3e3d6|"; B2="[Bdg]3[Bdg]3[Bdg]3[Ada]3|[Adf]3[Adf]3[Ada]6|[Beg]3[Beg]3[Beg]3[Ace]3|[Adf]3[Ace]3[FAd]6|"; C="dfdafadfdafa|gbgd'bd'gbgd'bd'|cecaeacecaea|dfad'afd3z3|"
    cA='D A7 D A7,D'; cB='G D Em,A7 D,D'; cC='D G A7 D'
    s.part('git1',25,g=0,pan=.2,rev=.2,leg=1.1,hp_=140); s.part('mb','mbira',g=-5,pan=-.35,rev=.22); s.part('kal','kalimba',g=-8,pan=.4,rev=.25); s.part('bal','balafon',g=-2,pan=-.15,rev=.2); s.part('bass',32,g=-3,rev=.06,hp_=38,leg=.85)
    s.part('fl',75,'d',g=-4,pan=-.3,rev=.3); s.part('bal2','balafon','d',g=-5,pan=.4,rev=.2); s.part('git2',24,'d',g=-9,pan=-.45,rev=.15,leg=.7)
    # Rufgesang auf Suaheli: „Twende, twende, haya, farasi“ (los geht's, Pferd) und „Farasi wangu, haya, anakimbia leo“ (mein Pferd läuft heute)
    R1="z6z3[dfa][dfa]2|z6z3[ceg][ceg]2|z6z3[dfa][dfa]2|z3[ceg][ceg]2[dfa]6|"; r1='t.w.e n.d.e t.w.e n.d.e h.a j.a f.a r.a s.i'; r2='f.a r.a s.i w.a ng.g.u h.a j.a a n.a k.i m.b.i a l.e o'; LB=[[],[],[]]; LD=[[],[],[]]
    def ruf(tx,ly,at,vv):
        for j in vv[0]: LB[j]+=score(s,tx,ly,at,tr=-12,voice=j)
        for j in vv[1]: LD[j]+=score(s,tx,ly,at,tr=0 if j<2 and tx[0]!='z' or j==0 or tx is R1 else -12,voice=j)
    at=0
    for i,(m,c) in enumerate(((A,cA),(A,cA),(B,cB),(A,cA),(C,cC),(C,cC))):
        if m is A: s.mel('git1',m,at,.78,lead=True); s.mel('fl',m,at,.6); ruf(R1,r1,at,((0,1,2),(0,1)))
        if m is B: ruf(B2,r2,at,((0,1,2),(0,1))); s.mel('git1',m,at,.7,lead=True); s.mel('fl',m,at,.6)
        if m is C: s.mel('bal',m,at,.75,lead=True); s.second('bal2',m,c,at,.6); ruf("[Ada]6z6|[Bdg]6z6|[Ace]6z6|[Ada]6z6|",'h.e h.e h.e h.e',at,((0,1,2),())); ruf("z6[Ada]2[Ada]4|z6[Bdg]2[Bdg]4|z6[Ace]2[Ace]4|z6[FAd]2[FAd]4|",' '.join(['dj.a m.b.o']*4),at,((),(1,2)))
        s.comp('mb',c,'1.32.41.32.5',at,vel=.6,lo=57); s.comp('kal',c,'5..3..4..6..',at,vel=.55,lo=62); s.comp('bass',c,'b..b.f..b.f.',at,vel=.8,bl=38); s.comp('git2',c,'.x..x..x..x.',at,vel=.55,lo=60); at+=48
    chor(s,'chor',[('AT',LB[2]),('A',LB[1]),('TB',LB[0])],'sw',{0:[(0,-.3,1,0,10),(-.35,.3,.9,9,16)],1:[(.2,.15,.9,5,14)],2:[(-.5,-.1,1,4,12)]},real=.8,text=1,dyn='f',g=-2,rev=.38,hp_=110)
    chor(s,'chh',[('S',LD[1]),('SA',LD[0]),('A',LD[2])],'sw',{0:[(.1,.3,1,0,12)],1:[(0,-.3,1,8,12)],2:[(-.2,0,.9,5,12)]},real=.8,text=.9,dyn='f',stem='d',g=-4,rev=.4,hp_=160,seed=40)
    s.drum({'agh':'x.x.xx.x.x.x','shl':'x..x..x..x..','coo':'x..x.xx..x.x','coh':'..x.x...x.x.','slitl':'x.....x.....'},0,24); s.drum({'bodl':'X.....X..x..','clap':'...x.....x..','boh':'x.xx.xx.xx.x','cab':'xoxxoxxoxxox','agl':'...x.....x..'},0,24,stem='d'); s.drum({'crash':'x'},0); s.drum({'crash':'x'},192)
    return s
@song
def jungle():
    s=Song('jungle','Samba',236,192,COIN['dur'],bar=4,takt='2/4',bpm='118',instr='Samba-Chor, Cavaquinho, Gitarre, Flöte, Surdo, Tamborim, Agogô, Cuíca')
    A="z/a/a/b/a/f/d|z/a/a/b/a/f/e|z/g/g/a/g/e/B|z/g/g/a/g/f/e|z/e/e/f/g/b/a|z/g/f/e/c/e/g|f/a/f/d/Ad|d2z2|"; A2="z/a/a/b/a/f/d|z/a/a/b/a/f/e|z/g/g/a/g/e/B|z/g/g/a/g/f/e|z/b/b/c'/b/g/e|z/a/a/b/a/f/d|e/g/b/a/g/e/c|d2z2|"; B="a2-a/b/a|f2-f/e/^d|g2-g/a/g|e4|b2-b/c'/b|a2-a/g/f|e/f/g/a/b/a/g|f2z2|"
    cA='D6 D6 Em7 Em7 A7 A7 D6 D6'; c2='D6 D6 Em7 Em7 G6 D6 A7 D6'; cB='D6 B7 Em7 A7 G6 D6 A7 D6'
    s.part('fl',73,g=0,pan=.1,rev=.28,vib=(12,5.6,.25),hp_=200); s.part('cav',(8,24),g=-6,pan=-.35,rev=.12,strum=.006,leg=.55); s.part('git',24,g=-6,pan=.35,rev=.12,strum=.008,leg=.7); s.part('bass',32,g=-5,rev=.05,hp_=38,leg=.8); CH=[]; C2=[]; OB=[]
    s.part('br',61,'d',g=-5,pan=.2,rev=.25,leg=.6,hp_=160); s.part('pic',72,'d',g=-5,pan=.35,rev=.3)
    for i,(m,c) in enumerate(((A,cA),(A2,c2),(B,cB),(A2,c2),(None,cA),(B,cB))):
        at=i*32
        if m and m is not B: s.mel('fl',m,at,.78,lead=True); s.mel('pic',m,at,.55); OB+=score(s,"z2[fa][fa]|",'o b.a',at+28,tr=-12)
        if m is B: n_=score(s,B,'l.a l.a j.a '*3+'l.a '+'l.a l.a j.a '*2+'l.a l.a j.a l.a l.a j.a l.a l.a',at,tr=-12); CH+=n_; C2+=zweite(s,n_,c,at); lead_(s,B,at); s.mel('fl',m,at,.5,tr=0); s.mel('pic',m,at,.55,tr=12)
        s.comp('cav',c,['x.xx.xx.','x.x.xx.x'],at,step=.5,vel=.62,lo=62); s.comp('git',c,['b..xb.x.','f.xxb..x'],at,step=.5,vel=.6,lo=55,bl=40); s.comp('bass',c,'b..bf..f',at,step=.5,vel=.8,bl=33); s.comp('br',c,['...x..x.','X.......','...x..x.','..x..x..'],at,step=.5,vel=.62,lo=58)
    tief=[(a,b,m-12,q) for a,b,m,q in CH]
    chor(s,'chor',[('SA',CH),('TB',tief)],'pt',{0:[(0,-.25,1,0,10),(.2,.25,.8,10,16)],1:[(-.5,.1,1,5,12)]},real=.8,text=1,dyn='mf',g=-1,rev=.33,hp_=110)
    chor(s,'ch2',[('A',C2+OB),('T',[(a,b,m-12,q) for a,b,m,q in C2+OB])],'pt',{0:[(-.1,.3,1,0,14)],1:[(-.55,-.3,1,7,14)]},real=.8,text=1,dyn='f',stem='d',g=-4,rev=.33,hp_=130,seed=60)
    s.drum({'surdom':'x.......','surdo':'....X...','shk':'xoxoxoxo'},0,48,.5); s.drum({'rim':'x.x.xx.x.x.xx.x.','agh':'x.x..x.x........','agl':'........xx.x..x.'},0,24,.5); s.drum({'cuh':'x..x..x.........','cul':'........x..x....'},128,8,.5); s.drum({'cuh':'x.....x.........','cul':'............x...'},32,4,.5)
    s.drum({'surdo':'....X..x','surdoh':'x.xx..x.','snl':'XooXooXo','tam':'x..x..x.','bd':'x...X...'},0,48,.5,'d'); s.drum({'rim':'xx.xx.xxx.xx.xx.','clap':'....x..x....x..x'},128,8,.5,'d'); s.drum({'crash':'x'},0); s.drum({'crash':'x'},64); s.drum({'crash':'X'},160)
    return s
@song
def paris():
    s=Song('paris','Valse musette',[(0,350),(96,360),(288,410)],288,COIN['hm'],bar=6,takt='3/4, wird schneller',bpm='175 bis 205',instr='Musette-Akkordeon, Gitarre, Klarinette, Kontrabass, Geigen')
    A="A2d2f2|a4mgf|e2g2b2|a4mgf|e2c2A2|B2g2f2|e2dcde|d4z2|"; A2="A2d2f2|a4mgf|e2g2b2|d'4=c'b|a2f2d2|g2e2c2|d2fedc|d4z2|"; B="fefgaf|edefge|dcdefd|cBcdec|fefgaf|g^fgabg|agfedc|d4z2|"; C="a4f2|d'4a2|g2b2a2|g6|e4g2|c'4b2|a2g2e2|f6|"; C2="a4f2|d'4a2|b2d'2c'2|b6|g2b2e'2|d'2a2f2|e2g2c2|d6|"
    cA='Dm Dm Gm6 Dm A7 Gm A7 Dm'; c2='Dm Dm Gm6 Gm Dm A7 Dm Dm'; cB='Dm A7 Dm A7 Dm Gm A7 Dm'; cC='D D Em7 Em7 A7 A7 A7 D'; cD='D D G G Em7 D A7 D'
    s.part('mus',(8,21),g=0,pan=-.05,rev=.25,det=9,hp_=130); s.part('mu2',(8,21),g=-6,pan=.2,rev=.25,det=-8,hp_=130); s.part('git',25,g=-8,pan=-.4,rev=.12,strum=.007,leg=.4); s.part('bass',32,g=-3,rev=.08,hp_=36,leg=.9); s.part('kla',71,g=-5,pan=.35,rev=.35,vib=(16,5.4,.2)); s.part('glo','glock',g=-13,pan=.4,rev=.4)
    s.part('vl','vln','d',g=-1,pan=-.3,rev=.4); s.part('pno',0,'d',g=-7,pan=.4,rev=.2,leg=.5); s.part('vc','vc','d',g=-6,pan=.3,rev=.35); s.part('mu3',(8,21),'d',g=-5,pan=.1,rev=.25,det=7)
    for i,(m,c,k) in enumerate(((A,cA,'Dhm'),(A2,c2,'Dhm'),(B,cB,'Dhm'),(A2,c2,'Dhm'),(C,cC,'D'),(C2,cD,'D'))):
        at=i*48; s.mel('mus',m,at,.76,k=k,lead=True); s.second('mu2',m,c,at,.58,k=k); s.mel('vl',m,at,.65,k=k,tr=0 if i!=2 else 0); s.mel('mu3',m,at,.6,tr=12 if i<2 else 0,k=k) 
        s.comp('git',c,'..x.x.',at,vel=.62,lo=57); s.comp('bass',c,['b.....','f.....'],at,vel=.8,bl=33); s.comp('pno',c,'b.x.x.',at,vel=.6,lo=60,bl=38); s.comp('vc',c,'b-----',at,vel=.55,bl=43)
        if i in(1,3,5): s.comp('kla',c,'1.3.5.',at,vel=.5,lo=62)
        if i>=4: s.mel('glo',m,at,.5,tr=12,k=k)
    s.drum({'ck':'..o.o.','snl':'..o.o.'},0,48); s.drum({'bd':'X.....','snl':'..x.x.','ck':'..x.x.','trio':'x.....','tam':'..x.x.'},0,48,stem='d'); s.drum({'crash':'x'},0); s.drum({'crash':'x'},192)
    return s
@song
def iceland():
    bl=[8,6]; s=Song('iceland','Tvísöngur und Rímur',252,224,COIN['dor'],bar=bl,takt='4/4 und 3/4 im Wechsel (7/4)',bpm='126',instr='Männerchor auf Isländisch in Quinten, Langspil, tiefe Streicher, Trommeln')
    A="d2d2e2f2|e2d2c2|d2f2g2a2|g2f2e2|f2f2g2a2|b2a2g2|a2g2f2e2|d4z2|"; B="a4a2g2|f2e2f2|g4g2f2|e2d2c2|d2e2f2g2|a2b2c'2|b2a2g2e2|d4z2|"; C="d4f4|e6|d4a4|g6|f4a4|g4e2|f2e2d2c2|d6|"
    cA='D5 C5 D5 C5 F5 G5 D5 D5'; cB='D5 F5 G5 C5 D5 A5 G5 D5'; cC='D5 C5 D5 G5 F5 C5 D5 D5'; k='Ddor'
    s.part('lang','psalt',g=-7,pan=.35,rev=.45); s.part('hf','harp',g=-8,pan=-.4,rev=.3); s.part('tief','vcsp',g=-5,pan=.15,rev=.25); s.part('ba','bass',g=-6,rev=.1,hp_=36)
    s.part('fid',110,'d',g=-1,pan=-.2,rev=.35,slide=.5,mono=True); s.part('hr','horn','d',g=-3,pan=.3,rev=.45); s.part('spi','vlasp','d',g=-7,pan=-.35,rev=.25); s.part('pos',57,'d',g=-7,pan=.15,rev=.35)
    # eigene Verse: „Hestur hleypur heim í dal, yfir fjöll og yfir sand, vindur syngur háan hljóm, fram um ís og land“ (Das Pferd läuft heim ins Tal, über Berge und Sand …)
    v1='h.e.s t.y.r l.e.j p.y.r h.e.j.m i_ t.a.l i v.i.r f.j.oe.t.l o i v.i.r s.a.n.t v.i.n t.y.r s.i.ng k.y.r h.a.u a.n l.j.o_.m f.r.a.m y.m i_.s o l.a.n.t'
    v2='s.o_ l.i.n r.i_.s h.a.u o l.i_ n.o_.h t.i.n f.e.r f.j.oe.t l.y.m f.r.a.u h.e.s t.y.r l.e.j p.y.r h.e.j.m i_ t.a.l f.r.a.m y.m i_.s o l.a.n.t'
    v3='f.l.j.u_ t.u_ h.e.j.m f.l.j.u_ t.u_ h.e.j.m i v.i.r f.j.oe.t.l o f.r.a.m y.m i_.s o l.a.n.t'; LY=(v1,v2,v3,v1); M1=[]
    for i,(m,c) in enumerate(((A,cA),(B,cB),(C,cC),(A,cA))):
        at=i*56; M1+=score(s,m,LY[i],at,k=k,bar=bl,tr=-24); lead_(s,m,at,k,bl,-12); s.mel('fid',m,at,.7,k=k,bar=bl); s.mel('hr',m,at,.6,tr=-12,k=k,bar=bl)
        if i in(1,3): s.mel('lang',m,at,.55,k=k,bar=bl)
        s.comp('hf',c,['1.3.4.3.','1.3.4.'],at,bl,vel=.55,lo=50); s.comp('tief',c,['b.bb.bb.','b.bb.b'],at,bl,vel=.65,bl=38); s.comp('ba',c,['b...b...','b...f.'],at,bl,vel=.75,bl=28); s.comp('spi',c,['b.bbb.bb','b.bbbb'],at,bl,vel=.6,bl=50); s.comp('pos',c,['x...x...','x...x.'],at,bl,vel=.6,lo=45,n=2)
    chor(s,'chor',[('BT',M1),('T',[(a,b,m+7,q) for a,b,m,q in M1]),('B',[(a,b,m,q) for a,b,m,q in M1])],'fi',{0:[(-.5,-.2,1,0,9),(-.62,.2,.9,12,13)],1:[(-.38,.3,.8,7,11)],2:[(-.72,0,.8,16,12)]},real=1,text=.75,dyn='f',g=1,rev=.5,hp_=80)
    s.drum({'toml':'X...x...X...x.','foot':'x...x...x...x.','bodh':'..x...x...x..x'},0,16); s.drum({'taiko':'X..xX.x.X..xx.','tom':'..x..x.x..x.xx','clap':'....x.......x.','snl':'..x...x...x.xx'},0,16,stem='d'); s.drum({'gong':'x'},0); s.drum({'crash':'x'},56); s.drum({'crash':'x'},168)
    return s
@song
def ireland():
    s=Song('ireland','Jig',376,288,COIN['dur'],bar=6,takt='6/8',bpm='125',instr='Tin Whistle, Fiddle, Harfe, Uilleann Pipes, Bodhrán')
    a="dAFDFA|dfedBA|BGBdBG|AFDE2A|dAFDFA|dfedBA|gfedBe|d3d2A|"; b="afddfa|bgeefg|afddBA|BABdAF|afddfa|bgeefg|agfgec|d3d3|"; c_="~e3BGB|dBGAGE|~e3bge|fdBe2f|gfgbge|fafdBA|BedBAG|~E3E3|"; d_="gfge2b|gfebge|fafd2a|fedafd|gfge2b|gfebge|fdB~A3|Bede3|"
    ca='D D G D,A7 D D G,A7 D'; cb='D Em D G,D D Em A7 D'; cc='Em G Em Bm Em D G Em'; cd='Em Em D D Em Em D Em'
    s.part('wh',74,g=0,pan=.12,rev=.35,hp_=350,tr=12); s.part('fid',110,g=-2,pan=-.2,rev=.28); s.part('harp','harp',g=-6,pan=-.4,rev=.3); s.part('git',25,g=-9,pan=.4,rev=.14,strum=.01,leg=.7); s.part('bass',32,g=-6,rev=.06,hp_=38)
    s.part('pip',109,'d',g=-2,pan=.25,rev=.25,hp_=200); s.part('fi2',110,'d',g=-3,pan=-.35,rev=.28); s.part('akk',21,'d',g=-6,pan=.35,rev=.2,hp_=160); s.part('str','vc','d',g=-9,rev=.35)
    for i,(m,c) in enumerate(((a,ca),(b,cb),(c_,cc),(d_,cd),(a,ca),(b,cb))):
        at=i*48; s.mel('wh',m,at,.74,lead=True); s.mel('fid',m,at,.7); s.mel('pip',m,at,.65); s.second('fi2',m,c,at,.6,up=False); s.mel('akk',m,at,.55)
        s.comp('harp',c,'135353',at,vel=.55,lo=50); s.comp('git',c,'x.ux.u',at,vel=.6,lo=52); s.comp('bass',c,'b..f..',at,vel=.72,bl=33); s.comp('str',c,'b-----',at,vel=.5,bl=45)
    s.drum({'bodl':'X..x..','bodh':'..xoox'},0,48); s.drum({'bodl':'X.xX.x','bodh':'.xoxxo','spoon':'xoxxox','tam':'x..x..','clap':'...x..'},0,48,stem='d'); s.drum({'crash':'x'},0); s.drum({'crash':'x'},96)
    return s
@song
def nl():
    s=Song('nl','Drehorgel und Klompendans',246,192,COIN['g'],bar=4,takt='2/4',bpm='123',instr='Drehorgel, Holzschuhe, Akkordeon, Tuba, Glockenspiel vom Turm')
    A="d2B>d|g2d2|e>fg>e|d4|c2e>c|B2d>B|A>Bc>A|d4|d2B>d|g2d2|e>fg>e|d2b2|a>gf>e|d>cB>A|G2B2|G4|"; B="a2f>a|d'2a2|b>ag>b|a4|g2e>g|c'2g2|f>ga>f|g4|b2g>b|d'2b2|c'>ba>c'|b4|a>bc'>a|f>ga>f|g2b2|g4|"; C="g2d2|B4|c2e2|d4|e2c2|d2B2|A2d2|d4|g2d2|B4|c2e2|g4|f2a2|d'2c'2|b2a2|g4|"
    cA='G G C G C G D7 D7 G G C G D7 D7 G G'; cB='D7 D7 G D7 C C D7 G G G Am G D7 D7 G G'; cC='G G C G C G D7 D7 G G C C D7 D7 G,D7 G'
    s.part('org',19,g=0,pan=-.05,rev=.18,hp_=150,vib=(9,6.2,.05),leg=.88); s.part('pfe',72,g=-4,pan=.2,rev=.2,tr=12,leg=.85); s.part('akk',21,g=-9,pan=-.35,rev=.15,leg=.45); s.part('tuba',58,g=-4,rev=.12,leg=.6,hp_=38); s.part('car','glock',g=-6,pan=.35,rev=.6); s.part('tur',14,g=-7,pan=.15,rev=.6)
    s.part('trp',56,'d',g=-2,pan=.2,rev=.25,leg=.8,hp_=170); s.part('org2',19,'d',g=-5,pan=-.3,rev=.18,leg=.85,tr=12); s.part('xyl',13,'d',g=-6,pan=.4,rev=.15)
    for i,(m,c) in enumerate(((A,cA),(B,cB),(C,cC))):
        at=i*64; 
        if i<2: s.mel('org',m,at,.78,k='G',lead=True); s.mel('pfe',m,at,.6,k='G'); s.second('org',m,c,at,.55,k='G')
        else: s.mel('car',m,at,.75,tr=12,k='G',lead=True); s.mel('tur',m,at,.65,k='G'); s.comp('org',c,'1212',at,vel=.45,lo=62)
        s.mel('trp',m,at,.68,k='G'); s.second('org2',m,c,at,.5,k='G'); s.mel('xyl',m,at,.6,tr=12,k='G')
        s.comp('akk',c,'.x.x',at,vel=.6,lo=57); s.comp('tuba',c,'b.f.',at,vel=.8,bl=33)
    s.drum({'klomp':'x.xxx.x.','bd':'x.......'},0,48,.5); s.drum({'klomp':'x.xxx.xxx.x.x...'},112,4,.5); s.drum({'bd':'X.......','snr':'..x...xx','ck':'..x...x.','klomp':'xxxxx.xx','trio':'x.......'},0,48,.5,'d'); s.drum({'crash':'x'},0); s.drum({'crash':'x'},64); s.drum({'crash':'x'},128)
    return s
@song
def swiss():
    s=Song('swiss','Alphornruf und Ländler',[(0,262),(44,262),(48,330),(288,330)],288,COIN['dur'],bar=6,takt='3/4, erst frei gerufen',bpm='131, dann 165',instr='Alphorn (Naturtonreihe), Jodel, Hackbrett, Schwyzerörgeli, Klarinette, Kuhglocken')
    AL="A2d4|f2a4|d'6|z6|a2d'4|f'2^g'2a'2|f'2d'2a2|d'6|"; L1="f2edef|a4f2|g2fefg|e6|e2dcde|g4e2|f2edcd|d6|"; L2="f2edef|a4f2|b2agab|g6|c'2bagf|e2g2f2|e2dcde|d6|"; Y="d2f2d'2|a6|e2g2c'2|a6|d2f2d'2|b2a2g2|f2a2e2|d6|"; H="dfafdf|eagecA|gbd'bgb|afdfa2|gbd'bgb|fad'afa|egc'gec|d2f2d2|"
    c0='D5 D5 D5 D5 D5 E D5 D5'; c1='D D A7 A7 A7 A7 D D'; c2='D D G G A7 A7 A7 D'; cY='D D A7 A7 D G A7 D'; cH='D A7 G D G D A7 D'
    s.part('alp',60,g=0,pan=-.1,rev=.7,tr=-24,leg=1,hp_=60,slide=.25,mono=True); s.part('ech',60,g=-12,pan=.6,rev=.9,tr=-24,hp_=200,lp_=1500); s.part('oer',21,g=-1,pan=-.2,rev=.2,hp_=130); s.part('hack',15,g=0,pan=.35,rev=.3,hp_=170); s.part('kla',71,g=-3,pan=.15,rev=.3); s.part('git',24,g=-10,pan=-.4,rev=.12,leg=.5,strum=.01); s.part('bass','vcpz',g=-3,rev=.1,hp_=40); s.part('fl','vla',g=-14,rev=.5)
    s.part('kl2',71,'d',g=-1,pan=.3,rev=.3); s.part('trp',56,'d',g=-5,pan=-.3,rev=.3,leg=.85,hp_=170); s.part('hac2',15,'d',g=-5,pan=.45,rev=.3); s.part('oe2',21,'d',g=-5,pan=-.35,rev=.2)
    s.mel('alp',AL,0,.8); s.parts['alp']['ev']=[(a,b,p-.49 if round(p)%12==8 else p,v,d) for a,b,p,v,d in s.parts['alp']['ev']]; s.parts['ech']['ev']=[(a+.42,b+.42,p,v*.7,d) for a,b,p,v,d in s.parts['alp']['ev']]; # Alphorn-Fa: der 11. Naturton liegt fast einen Viertelton tiefer
    s.comp('fl',c0,'x-----',0,vel=.4,lo=62,n=2,note=False); s.mel('kl2',"z6|z6|z6|a4f2|z6|z6|z6|a4f2|",0,.4)
    for i,(m,c) in enumerate(((L1,c1),(L2,c2),(Y,cY),(H,cH),(L2,c2))):
        at=48+i*48; w={2:'jod',3:'hack'}.get(i,'oer'); s.mel(w,m,at,.76,lead=True) if i!=2 else lead_(s,Y,at); s.second('kla',m,c,at,.6) if i in(1,2,4) else None
        s.mel('kl2',m,at,.62,tr=12 if i in(0,1,4) else 0) if i!=3 else s.second('kl2',m,c,at,.6); s.second('trp',m,c,at,.6); s.mel('oe2',m,at,.55); s.comp('hac2',c,'135353',at,vel=.5,lo=62)
        s.comp('git',c,'..x.x.',at,vel=.6,lo=57); s.comp('bass',c,['b.....','f.....'],at,vel=.8,bl=38)
        if i in(1,4): s.comp('hack',c,'135353',at,vel=.4,lo=62)
    jo=score(s,Y,'j.oh l.oh h.ih d.uh j.oh l.oh h.ih d.uh j.oh l.oh h.ih d.ih r.ih d.ih h.oh l.uh j.oh l.oh',144,tr=-12); chor(s,'jod',[('',jo)],'de',[(0,0,1,0,0)],real=0,text=1,g=0,rev=.6,hp_=130,jodel=True)
    ak=akkorde(s,cY,144,lo=50,n=3,v='oo'); chor(s,'jodchor',[('B',ak[0]),('T',ak[1]),('T',ak[2])],dyn='mf',g=-8,rev=.5,hp_=90)
    s.drum({'alm':'x....x..x...'},0,4); s.drum({'alm':'x.......x...........x...'},48,10); s.drum({'bd':'X.....','spoon':'..x.xx','snl':'..x.x.','hb':'x.....'},48,40,stem='d'); s.drum({'crash':'x'},48); s.drum({'whip':'x'},46)
    return s
