# build/founders-source.txt (id|name|start|end|parent|kind|family|birth|page|text|church id or =place|events|reason) -> people, places, events, reasons, unsure-people
import os
d='/mnt/project-files/church-tree/'
rd=lambda f:open(d+f).read().rstrip('\n').split('\n')
R=[l.split('|') for l in rd('build/founders-source.txt')]
B={r[0]:r for r in R}
C=dict(s=2,e=3,p=4,k=5,b=7,w=8,t=9,c=10,v=11,y=12)
def f(i,**k):
    for a,x in k.items(): B[i][C[a]]=str(x)
f('jchu',s=1929)
START='vlnt mont prsc mxim adda andr marn bogm hard hutc born pxu bjon send'.split()
END='marn bogm schm mueh louw denn voro bert creu crum irwi hotc chil hole kumm bagb hutc hoov bron2 gcoo dpwi shad odub mcal sinc groe keab llor nava klib frsr sout davi nsib kivu hawt phun dohe coss kjae rego mira keif stor bjon send litn mitc solo brya cnku owal aoko'.split()
f('hard',s=1098);f('palp',s=1727);f('manz',s=1523);f('kngs',s=1810);f('ewin',s=1810);f('mcad',s=1800);f('clow',s=1810)
f('ston',s=1801);f('tcam',s=1809);f('wsco',s=1826);f('osco',s=1843);f('goss',s=1804);f('tupo',s=1845);f('spur2',s=1886)
f('crum',s=1900);f('irwi',s=1898);f('uchi',v='');f('hotc',s=1902);f('lips',s=1866,t='Editor and teacher who led the Churches of Christ as they parted from the Disciples of Christ.')
f('bagb',s=1882);f('hezm',s=1906);f('fars',s=1920);f('rata',v='1918 His first vision');f('nsib',s=1929);f('akny',s=1924);f('mita',b='')
f('hawt',s=1947);f('phun',s=1947);f('coss',s=1952);f('kjae',s=1953);f('mell',s=1956,v='1956 Founds his church;1986 Leaves the leadership of the church');f('darm',s=1968)
f('soar',v='1980 Founds his church');f('yoha',s=1974);f('arnt',s=1994)
for i in 'pbon murl broo'.split(): f(i,s=1994)
f('evan',s=2004);f('insk',s=1835,p='asbu');f('bori',s=864);f('mura',s=1941)
f('dpwi',s=1916,b='',p='hutc',k='b',t='Welsh preacher and first leader of the Apostolic Church.',v='1916 Leaves Hutchinson’s church',y='Hutchinson claimed all authority as Chief Apostle. Williams and most of the Welsh churches could not accept that, and left.')
f('mcke',k='x',y='')
f('gcoo',s=1914,p='ewar',t='Evangelist who carried the Oneness message to the Midwest of the United States.',y='They baptized each other in the name of the Lord Jesus Christ in April 1914.')
f('ewar',k='x',y='');f('odub',k='x',y='');f('kivu',k='x',y='');f('kjae',c='kiha')
f('muok',v='1994 Leaves the church where he was a pastor;2002 Founds The Lord’s Chosen',k='x',y='')
f('seab',c='=New London');f('doll2',k='x',y='');f('keif',k='x')
for r in R:
    for a in (' The year of his death was not confirmed.',' The year of her death was not confirmed.',' The year of his death is not known.',' The year his work ended was not confirmed.',' The end of his work there is not dated in the sources read.'):
        r[9]=r[9].replace(a,'')
    if r[5]=='x': r[12]=''
P={l.split('|')[0]:l.split('|') for l in rd('people.txt')}
new=set(B)
assert not new&set(P) or os.path.exists(d+'unsure-people.txt'),new&set(P)
S={k:int(v[2]) for k,v in P.items()};S.update({r[0]:int(r[2]) for r in R})
for r in R:
    if S.get(r[4],9999)>int(r[2]): print('late parent',r[0],r[2],r[4],S.get(r[4]))
    if r[5]!='x' and not r[12]: print('no reason',r[0])
    if r[3]!='now' and int(r[3])<int(r[2]): print('ends early',r[0])
    for e in filter(None,r[11].split(';')):
        y=int(e.split(' ')[0]);
        if y<int(r[2])-1 or r[3]!='now' and y>int(r[3]): print('event outside',r[0],e)
PL={l.split('|')[0]:l.split('|') for l in rd('places.txt')}
gz=rd('gazetteer.txt');G={l.split('|')[0] for l in gz}
for g in ['Munich|Germany|48.14|11.58','Axum|Ethiopia|14.13|38.72','Tranquebar|India|11.03|79.85','New Durham|United States|43.44|-71.17','New London|United States|41.36|-72.1']:
    if g.split('|')[0] not in G: gz.append(g)
def place(r): 
    c=r[10]; return c[1:] if c[0]=='=' else PL['c:'+c][1]
def put(file,rows,own):
    keep=[l for l in rd(file) if not own(l)]; open(d+file,'w').write('\n'.join(keep+rows)+'\n')
mine=lambda l:l.startswith('p:') and l[2:].split('|')[0].rstrip('*') in new
put('people.txt',['|'.join([r[0],r[1],r[2],r[3],r[4],r[5],r[6],r[7],'' if r[8]==r[1] else ('' if r[8][0]=='=' else r[8]),r[9],'']) for r in R],lambda l:l.split('|')[0] in new)
put('places.txt',[f'p:{r[0]}|{place(r)}|' for r in R],mine)
put('events.txt',[f'p:{r[0]}|{r[11]}' for r in R if r[11]],mine)
put('reasons.txt',[f'p:{r[0]}|{r[12]}' for r in R if r[12]],mine)
open(d+'gazetteer.txt','w').write('\n'.join(gz)+'\n')
open(d+'unsure-people.txt','w').write('start|'+' '.join(i for i in START if i in new)+'\nend|'+' '.join(END)+'\n')
# whose page is really the church's page
own=[r for r in R if r[8][0]!='=' and r[8]!=r[1]]
print(len(R),'imported')
# creed marks for founders, resting on what their church's own mark rests on (same source)
M='''vlnt|gnos|o|He was a Gnostic teacher. Many Gnostics held that a lesser being made the world, not the supreme God. The creed, written later, says one God made all things.
basl|gnos|o|He was a Gnostic teacher. Many Gnostics held that a lesser being made the world, not the supreme God. The creed, written later, says one God made all things.
bogm|bogo|o|His followers taught that matter was the work of Satan. The creed says one God made all things, visible and invisible.
cons|paul|d|Many accounts say his followers believed in two gods, a good one and an evil one. Some historians doubt this, because most of it comes from their opponents.
sozz|soci|o|He rejected the Trinity.
lins|unir|o|He opened a Unitarian church. Unitarians believe that God is one person and reject the Trinity.
annl|shak|o|Her followers taught that God is both male and female, and that she fulfilled the promise of Christ’s second coming.
elhi|hick|d|He put the inward light above creeds, and said that Jesus became divine by being joined with God. Other Friends objected.
hong|taip|o|He said that he was the younger brother of Jesus. He rejected the Nicene Creed and said that Arius was right.
cran2|cgse|d|He believed that the Father alone is God.
jsm3|coch|w|The church he led generally accepts the Trinity, unlike other Latter Day Saints. It asks no one to sign a creed.
ruth|jw|o|He led Jehovah’s Witnesses, who reject the Trinity. They say that Jesus is not equal to Jehovah.
eddy|csci|o|She gave new meanings to the Trinity, the divinity of Jesus and the resurrection. She thought the Trinity suggested many gods.
mana|incr|o|He founded a church that calls the Trinity a heresy and teaches that God is one person.
ewar|onen|d|He taught that God is one and that Jesus is fully God, but he rejected three persons in God. Most other churches say this departs from the creed.
gcoo|onen|d|He taught that God is one and that Jesus is fully God, but he rejected three persons in God. Most other churches say this departs from the creed.
aaro|lldm|o|The church he founded does not teach the Trinity, and regards its leaders as living apostles.
rata|rata|d|His church confesses the Father, the Son and the Holy Spirit. It also adds the Faithful Angels and his own role as God’s mouthpiece.
mita|mita|d|Her church says that it believes in the Trinity. It also teaches that God has a third manifestation with a new name, Mita, revealed through her.
msow|maso|d|A study of one branch says that members see Jesus as sent to white people and the Spirit as sent to Africa through him. Other branches may differ.
moon|unif|o|He taught that the work of Jesus was left unfinished and that he came as the Messiah to complete it.
onde|legi|o|His church teaches that he was the Son of God come again as a Black man.
ahns|wmsc|o|One group of his followers teaches that he was the second coming of Jesus.
mhle|shin|o|His followers hold that he is the Promised Pastor of the New Testament and the successor to Jesus Christ.
quib|kojc|o|He calls himself the “Appointed Son of God”.
zhao|eali|o|His church rejects the Trinity and teaches that Christ has returned as a Chinese woman.'''.split('\n')
src={l.split('|')[0][2:]:l.split('|')[4:] for l in rd('marks.txt') if l.startswith('c:') and l.split('|')[1]=='creed'}
mk=[]
for l in M:
    i,c,a,t=l.split('|'); mk.append('|'.join(['p:'+i,'creed',a,t]+src[c]))
put('marks.txt',mk,mine)
jl=[l for l in rd('conduct.txt') if l.startswith('c:manm|')][0].split('|')
put('conduct.txt',['|'.join(['p:jaer','In 2018 a Seoul court sentenced him to 15 years in prison for sexually assaulting eight followers.']+jl[2:])],mine)
s=open(d+'leaders.txt').read()
for a,b in [('geor|Andrew the Apostle and Saint Nino (by tradition)','geor|Andrew the Apostle (by tradition);Saint Nino'),('syri|Peter and Paul (by tradition)','syri|Peter (by tradition);Paul (by tradition)'),('anti|Peter and Paul (by tradition)','anti|Peter (by tradition);Paul (by tradition)'),('mala|Thomas the Apostle (by tradition)','mala|Thomas (by tradition)'),('ncsg|Joseph Prince and others','ncsg|Joseph Prince'),('mita|Mita Tomokichi','mita|Juanita García Peraza')]:
    s=s.replace(a,b)
open(d+'leaders.txt','w').write(s)
