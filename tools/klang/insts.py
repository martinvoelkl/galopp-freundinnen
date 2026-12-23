from smp import *
V='VCSL/'; O='VSCO-2-CE/'; SI=V+'Idiophones/Struck Idiophones/'
def vl(b):
    m=re.search(r'_vl?(\d)',b); return int(m[1]) if m else {'soft':1,'med':2,'medium':2,'loud':3,'pp':1,'p':1,'mp':1,'mf':2,'f':3,'ff':3,'fff':4}.get((re.search(r'(soft|medium|med|loud|fff|ff|mf|mp|pp|f|p)(?=\d*[_.])',b) or [0,'mf'])[1],2)
def load():
    I={}
    I['harp']=Inst('harp',V+'Chordophones/Composite Chordophones/Folk Harp/*.wav',2,vel=vl,rel=.5)
    I['harp2']=Inst('harp2',O+'Strings/Harp/*.wav',1,rel=.6)
    I['strum']=Inst('strum',V+'Chordophones/Composite Chordophones/Strumstick/Finger/*.wav',2,filt='Main',vel=vl,rel=.18)
    I['glock']=Inst('glock',SI+'Glockenspiel/*.wav',2,vel=vl,rel=.8)
    I['marimba']=Inst('marimba',SI+'Marimba/*.wav',2,vel=vl,rel=.4)
    I['vibes']=Inst('vibes',SI+'Vibraphone/Soft Mallets/*.wav',2,vel=vl,rel=.6)
    I['chimes']=Inst('chimes',SI+'Hand Chimes/*.wav',2,rel=.8)
    I['kalimba']=Inst('kalimba',V+'Idiophones/Plucked Idiophones/Kalimba, Tanzania/*.wav',2,rel=.4)
    I['vln']=Inst('vln',O+'Strings/Violin Section/susVib/*.wav',2,vel=vl,rel=.35)
    I['vlnsp']=Inst('vlnsp',O+'Strings/Violin Section/Spic/*.wav',2,vel=vl,rel=.2)
    I['vlnpz']=Inst('vlnpz',O+'Strings/Violin Section/Pizz/*.wav',2,vel=vl,rel=.3)
    I['vla']=Inst('vla',O+'Strings/Viola Section/susvib/*.wav',2,vel=vl,rel=.35)
    I['vlasp']=Inst('vlasp',O+'Strings/Viola Section/spic/*.wav',2,vel=vl,rel=.2)
    I['vc']=Inst('vc',O+'Strings/Cello Section/susvib/*.wav',2,vel=vl,rel=.4)
    I['vcsp']=Inst('vcsp',O+'Strings/Cello Section/spic/*.wav',2,vel=vl,rel=.2)
    I['vcpz']=Inst('vcpz',O+'Strings/Cello Section/pizzT/*.wav',2,vel=vl,rel=.3)
    I['bass']=Inst('bass',O+'Strings/Solo Contrabass/Pizz/*.wav',2,vel=vl,rel=.18)
    I['horn']=Inst('horn',O+'Brass/F Horn/sus/*.wav',2,vel=vl,rel=.25)
    I['hornst']=Inst('hornst',O+'Brass/F Horn/stac/*.wav',2,vel=vl,rel=.2)
    I['trp']=Inst('trp',O+'Brass/Trumpet/sus/*.wav',2,vel=vl,rel=.2)
    I['trpst']=Inst('trpst',O+'Brass/Trumpet/stac/*.wav',2,vel=vl,rel=.2)
    I['flute']=Inst('flute',O+'Woodwinds/Flute/susvib/*.wav',2,vel=vl,rel=.2)
    I['flutst']=Inst('flutst',O+'Woodwinds/Flute/stac/*.wav',2,vel=vl,rel=.15)
    I['clst']=Inst('clst',O+'Woodwinds/Clarinet/stac/*.wav',2,vel=vl,rel=.15)
    I['picc']=Inst('picc',O+'Woodwinds/Piccolo/Sus/*.wav',2,vel=vl,rel=.15)
    for k,v in dict(vln=.05,vla=.05,vc=.045,horn=.04,flute=.035,trp=.03,picc=.03,vlnsp=.022,vlasp=.022,vcsp=.022,vlnpz=.014,vcpz=.014,hornst=.025,trpst=.022,flutst=.022,clst=.02,bass=.02).items(): I[k].lead=v
    return I
if __name__=='__main__':
    for k,i in load().items():
        n,ks,c=i.info(); al=[x for v in c.values() for x in v]; print(n,len(al),'Töne',ks[0] if ks else None,ks[-1] if ks else None,'Cent',(min(al),max(al)) if al else None, 'Stufen',{len(d) for d in i.S.values()})
