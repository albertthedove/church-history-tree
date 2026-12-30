// Builds data.js from churches.txt, people.txt, events.txt (dated events), reasons.txt (why each line split off), the first 71 churches (before-map-version/data.js) and the picture lists.
const fs=require('fs'),d=__dirname+'/../',rd=f=>fs.readFileSync(d+f,'utf8').trim();
eval(rd('before-map-version/data.js').replace(/^const /gm,'var '));
const wiki1=Object.fromEntries(fs.readFileSync(__dirname+'/wiki1.txt','utf8').trim().split('\n').map(l=>l.split('|')));
// pages whose title differs from the name in the lists, found on Wikipedia. '' = no page there.
const T={unit:'Unity of the Brethren (Czech Republic)',nbc:'National Baptist Convention, USA',dowi:'Christ Community Church',hick:'Elias Hicks',japo:'Orthodox Church in Japan',molo:'Molokans',newc:'Swedenborgianism',cma:'Alliance World Fellowship',aic:'Africa Inland Mission',muky:'Non-church movement',frik:'Quakers in Africa',chil:'Pentecostal revival movement in Chile',harr:'William Wadé Harris',nomi:'',apcw:'Apostolic Church (1916 denomination)',cher:'Cherubim and Seraphim',cesa:'Reformed Evangelical Anglican Church of South Africa',stjo:'',nine:'African Israel Church Nineveh',cope:'The Church of Pentecost',zaog:'Ezekiel Guti',ihpc:'Frederick Samuel Modise',calv:'Calvary Chapel Association',mfm:'Mountain of Fire and Miracles Ministries',shof:'',evna:'Every Nation Churches & Ministries',nbca:'National Baptist Convention of America International',tile:'',agsa:'',fgc:'',steg:'Zion Christian Church',ppc:'',rhem:'Ray McCauley',ccr:'Catholic Charismatic Renewal'};
const TP={moko:'Ethiopian movement',akin:'Redeemed Christian Church of God',craw:'Apostolic Faith Church',prce:'',tozr:'A. W. Tozer',mute:'Samuel Mutendi',clem:'Clement of Rome',domg:'Dominic de Guzmán',mela:'Philipp Melanchthon',frau:'Louis Francescon',wang:'Wang Ming-Dao'};
// other web pages for names with no Wikipedia page
const ALT={apfb:['https://ebsco.com/research-starters/religion-and-philosophy/apostolic-church','EBSCO'],akpa:['https://drjohnakpami.com/about/','John Akpami’s website'],watk:['https://www.highergroundaaa.com/dr-s-s-watkins','Higher Ground'],sono:['https://gbc.azurewebsites.net/about', 'Grace Bible Church'],bosh:['https://crcchurch.com/about-us', 'CRC'],enen:['https://idomavoice.com/how-i-meet-my-father-bishop-david/amp', 'Idoma Voice'],osay:['https://rcnlagos.netlify.app/about/the-president', 'Remnant Christian Network'],orok:['https://idomavoice.com/profile-of-apostle-michael-orokpo/amp', 'Idoma Voice'],mola:['https://www.mmuso.org.za/', 'Mmuso Church'],rcnm:['https://rcnlagos.netlify.app/about/the-president', 'Remnant Christian Network'],ejmi:['https://idomavoice.com/profile-of-apostle-michael-orokpo/amp', 'Idoma Voice'],mmus:['https://www.mmuso.org.za/', 'Mmuso Church'],crcb:['https://crcchurch.com/about-us','CRC'],gbcs:['https://gbc.azurewebsites.net/about','Grace Bible Church'],strj:['https://outreachmagazine.com/features/78593-joyful-watchman-pastor-jerry-eze.html','Outreach magazine'],lcho:['https://africanchristian.info/biggest-churches-in-africa/','AfricanChristian.info'],tile:['https://dacb.org/stories/southafrica/tile1-nehemiah/','Dictionary of African Christian Biography'],agsa:['https://www.pewresearch.org/religion/2006/10/05/historical-overview-of-pentecostalism-in-south-africa/','Pew Research'],ppc:['https://en.wikipedia.org/wiki/Apostolic_Faith_Mission_of_South_Africa','Wikipedia: the AFM'],fgc:['https://en.wikipedia.org/wiki/Pentecostalism_in_South_Africa','Wikipedia: Pentecostalism in South Africa'],letw:['https://www.scielo.org.za/j/she/a/F9S4hPWqsBXzr4B5TmbtcxH/?lang=en','Studia Historiae Ecclesiasticae']};
const unsure=Object.fromEntries(rd('unsure.txt').split('\n').map(l=>{const [k,v]=l.split('|');return[k,v.split(' ')]})); // lines whose link or start date no source confirmed
const words=s=>s.trim().split(/[\s,]+/);
const noYearC=words('refo msa bsa bogo breco swed molo jamb jw naga tson pcsa hous jesm'), noLinkC=words('shem zcc mara jamb newc lds capo taip ring jw aic muky kome maso lump tspm unif deep wato mfm');
const noLinkP=new Set(words('vlad pala satt menno smyt bunt rogw buny law sime liel vand finc crow irvi kebl mull moll cull dowi wood rama parh barr leka shem harrw kimb baba wang song macd lloy stot hamm thur hudd naud chik mert bhen osbo prin idah benn wimb kell moko akin prce adeb mute'));
const checkedP=new Set(words('akin adeb letw')); // confirmed on the RCCG page or in the article cited
const K1='east b orie b orth d cath d wald b russ s unit g luth b refo b anab b angl b menn g chal u pres g brest u bapt b quak b ngk p oldb b piet r amis b oldc b mora g gena p meth r epis s msa p ame b bsa p rest b sbc b adve g salv g holi r cpsa s drmc p tile b ethi b nbc g dowi i cogic i zion p pent g naza g afm p agsa p fgc p shem b ag g onen b alad g zafm b kimb g zcc b four g mara g heal g steg b rccg b ppc b ethio s char i wof g ccr r anci b rhem i vine g grac i acna b phan i'.split(' ');
const kind1={};for(let i=0;i<K1.length;i+=2)kind1[K1[i]]=K1[i+1];
const par1={ethio:'aksu',russ:'rusk',unit:'huss',bapt:'sepa',ngk:'drcn',ame:'meus',rest:'pcus',sbc:'amb',adve:'mill',holi:'meus',nbc:'amb',rccg:'cher',vine:'calv'};
const more1={ccr:'char:i',afm:'zion:j',wald:'refo:j',refo:'luth:i',meth:'mora:i',mora:'piet:i',bapt:'anab:i',ethi:'ame:j',schw:'anab:i',chil:'pent:i',swpe:'pent:i',luth:'huss:i',salv:'holi:i',zion:'holi:i'};
const pics={};rd('build/pics.txt').split('|').forEach((s,i)=>s.split('&').filter(Boolean).forEach(x=>{const [k,a]=x.split('=');pics[k]=[i,a||'']}));
const lines=(f,n)=>rd(f).split('\n').map(l=>{const a=l.split('|');if(a.length!==n)throw Error(f+': '+l);return a});
const links=s=>(s||'').split(',').filter(Boolean).map(x=>x.split(':'));
const link=(t,alt,name)=>alt?alt:t?['https://en.wikipedia.org/wiki/'+encodeURIComponent(t.replace(/ /g,'_')).replace(/%2C/g,',').replace(/%3A/g,':'),t]:['https://en.wikipedia.org/w/index.php?search='+encodeURIComponent(name),''];
const out=[];
CHURCHES.forEach(n=>{const t=T[n.id]??wiki1[n.id];out.push({id:n.id,name:n.name,s:n.s,e:n.e,p:par1[n.id]||n.p||undefined,k:kind1[n.id],more:links(more1[n.id]),fam:n.fam,reg:n.reg.join(' '),doc:n.doc.join(',').replace(/^,+$/,''),main:n.main?1:undefined,text:n.text,nd:n.chk||!noYearC.includes(n.id)?undefined:1,nl:noLinkC.includes(n.id)&&!n.chk?1:undefined,url:link(t,ALT[n.id],n.name)})});
lines('churches.txt',12).forEach(a=>{const [id,name,s,p,k,fam,reg,doc,main,wt,text,e]=a;const t=T[id]??(wt||name);out.push({id,name,s:+s,e:e?+e:undefined,p,k,more:links(more1[id]),fam,reg:reg.replace(/,/g,' '),doc,main:main?1:undefined,text,nd:unsure.date.includes(id)||noYearC.includes(id)||T[id]===''?1:undefined,nl:unsure.link.includes(id)||noLinkC.includes(id)||T[id]===''?1:undefined,url:link(t,ALT[id],name)})});
const softP=Object.fromEntries(rd('unsure-people.txt').split('\n').map(l=>{const [k,v]=l.split('|');return[k,new Set(v.split(' '))]})); // founders whose start or end year no source gave
const viaChurch={tile:'tile',owal:'nomi',cnku:'stjo',thmo2:'mmus',shad:'alad',odub:'cac'}; // people whose only page is their church's
// African independent churches from the first 71, which had been listed under other families
for(const id of words('zion shem alad zafm kimb zcc mara steg'))out.find(n=>n.id===id).fam='aic';
const ppl=lines('people.txt',11).map(a=>{const [id,name,s,e,p,k,fam,b,wt,text,more]=a,t=TP[id]??(wt||name),now=e==='now';
  const life=id==='jesus'?'c. 4 BC – c. AD 30':b&&now?'born '+b:softP.end.has(id)?(b?'born '+b+', ':'')+'at work from '+(softP.start.has(id)?'about ':'')+s:b?`${b} – ${e}`:e&&!now?'died '+(+e<700?'about ':'')+e:'';
  return{id,name,s:+s,e:e&&!now?+e:undefined,p:p||undefined,k,more:links(more),fam,text,life,nd:softP.start.has(id)?1:undefined,ed:softP.end.has(id)?1:undefined,nl:noLinkP.has(id)&&!checkedP.has(id)&&k!=='x'?1:undefined,url:viaChurch[id]&&out.find(c=>c.id===viaChurch[id])?.url||link(t,ALT[id],name)}});
// mentors.txt: id|who shaped this person|source|address. No source means the page the card links to. For someone placed in the nearest stream (kind x) it names a person who is not on the tree.
rd('mentors.txt').split('\n').forEach(l=>{const [id,t,src,url]=l.split('|'),n=ppl.find(q=>q.id===id);if(!n||n.mo||!t||(src&&!/^https:/.test(url)))throw Error('mentors.txt '+l);n.mo=[t,...(src?[src,url]:[n.url[1]?'Wikipedia':'',n.url[0]])];if(!n.mo[1])throw Error('no page '+l)});
ppl.forEach(n=>{const o=PEOPLE.find(q=>q.id===n.id);if(o&&o.text.length>n.text.length)n.text=o.text}); // keep the fuller first stories
if(!ppl.some(n=>n.id==='letw')){const o=PEOPLE.find(q=>q.id==='letw');ppl.push({id:'letw',name:o.name,s:o.s,e:o.e,p:'lake',k:'w',more:[],fam:'pent',text:o.text,life:o.life,url:ALT.letw})}
const wp={w1:'c:early',w2:'p:atha',w3:'p:hus',w4:'p:luthm',w5:'p:wesl',w6:'p:alle',w7:'p:palm',w8:'p:lake',w9:'p:seym',w10:'c:heal',w11:'c:ccr',w12:'p:hagi',w13:'p:prin'}, wn={w2:'Athanasius',w3:'Jan Hus',w4:'Martin Luther',w5:'John Wesley',w6:'Richard Allen',w7:'Phoebe Palmer',w8:'John G. Lake',w9:'William J. Seymour',w11:'The dove, sign of the Holy Spirit',w12:'Kenneth E. Hagin',w13:'Joseph Prince',w1:'Cenacle'};
const wt={w1:'Christianity in the 1st century',w2:'Early Christianity',w3:'Christianity in the Middle Ages',w4:'Reformation',w5:'First Great Awakening',w6:'Black church',w7:'Holiness movement',w8:'African Zionism',w9:'Azusa Street Revival',w10:'Healing revival',w11:'Charismatic movement',w12:'Word of Faith',w13:'Joseph Prince'};
WAVES.find(n=>n.id==='w8').fam='aic';
const wav=WAVES.map(n=>({id:n.id,name:n.name,s:n.s,e:n.e,p:n.p||undefined,k:{w4:'b',w8:'i',w13:'i'}[n.id]||'g',more:[],fam:n.fam,text:n.text,verse:n.verse,url:link(wt[n.id]),pic:pics[wp[n.id]]&&[pics[wp[n.id]][0],wn[n.id]||'']}));
// c: is a church, p: a person and w: a move of the Spirit. A * after the id in reasons.txt means some names or dates in it are not in the article the card links to.
const evs=Object.fromEntries(rd('events.txt').split('\n').map(l=>{const [k,v]=l.split('|');return[k,v.split(';').map(x=>{const m=x.match(/^(\d+) (.+)$/);if(!m)throw Error('event '+k+' '+x);return[+m[1],m[2].replace(/'/g,'’')]})]}));
const why=Object.fromEntries(rd('reasons.txt').split('\n').map(l=>{const i=l.indexOf('|'),k=l.slice(0,i);return[k.replace('*',''),[l.slice(i+1),k.endsWith('*')]]}));
const fin=(l,pre)=>{const id={};l.forEach(n=>{if(id[n.id])throw Error('dup '+n.id);id[n.id]=n});
  l.forEach(n=>{if(pre!=='w:'&&pics[pre+n.id])n.pic=pics[pre+n.id];{if(evs[pre+n.id])n.ev=evs[pre+n.id];const w=n.k!=='x'&&why[pre+n.id];if(w){n.why=w[0];if(w[1])n.wu=1}if(n.mo&&n.k!=='x'){n.why=n.mo[0];delete n.wu}}if(n.p){const p=id[n.p];if(!p)throw Error('parent '+n.id);if(p.s>n.s)throw Error(`time ${n.id} ${n.s} < ${p.id} ${p.s}`)}
    n.more=n.more.filter(([m])=>{if(!id[m])throw Error('more '+n.id+' '+m);return 1});if(!n.more.length)delete n.more;if(!'btcgridpsumwxj'.includes(n.k||'i'))throw Error('kind '+n.id+n.k)});
  const seen=new Set(),o=[],add=n=>{if(seen.has(n.id))return;if(n.p)add(id[n.p]);seen.add(n.id);o.push(n)};l.slice().sort((a,b)=>a.s-b.s).forEach(add);return o};
// The four yardsticks: creed (Trinity and Christ), bible (Scripture alone), faith (faith alone), christ (Christ alone). Answers: y yes, n no, m mixed, e not yet debated. l likely, because no statement of its own was found and its tradition teaches it. No answer means not checked.
// creed also has o (outside, drawn hollow), d (disputed, drawn with diamonds) and w (within but worth a note).
// marks.txt: id|yardstick|answer|teaching|source|address. traditions.txt: tradition|its name|yardstick|answer|teaching|source|address. members.txt: tradition|ids that take its answers unless marks.txt has their own.
// conduct.txt: id|harm found by a court or inquiry, or in the group's own record|source|address
const YARDSTICKS={creed:'odwynmel',bible:'ynmel',faith:'ynmel',christ:'ynmel'};
const all={};for(const [l,pre] of [[out,'c:'],[ppl,'p:']])l.forEach(n=>all[pre+n.id]=n);
rd('marks.txt').split('\n').forEach(l=>{const a=l.split('|'),n=all[a[0]];if(a.length!==6||!n||!YARDSTICKS[a[1]]||!YARDSTICKS[a[1]].includes(a[2])||!/^https:/.test(a[5])||n.mk&&n.mk[a[1]])throw Error('marks.txt '+l);(n.mk=n.mk||{})[a[1]]=a.slice(2)});
const trad={};rd('traditions.txt').split('\n').forEach(l=>{const a=l.split('|');if(a.length!==7||!YARDSTICKS[a[2]]||!YARDSTICKS[a[2]].includes(a[3])||!/^https:/.test(a[6]))throw Error('traditions.txt '+l);(trad[a[0]]=trad[a[0]]||[]).push(a)});
rd('members.txt').split('\n').forEach(l=>{const [t,ids]=l.split('|');ids.split(' ').forEach(id=>{const n=all[id];if(!n||!trad[t])throw Error('members.txt '+t+' '+id);trad[t].forEach(a=>{n.mk=n.mk||{};if(!n.mk[a[2]])n.mk[a[2]]=[...a.slice(3),a[1]]})})});
rd('conduct.txt').split('\n').forEach(l=>{const a=l.split('|');if(a.length!==4||!all[a[0]]||!/^https:/.test(a[3]))throw Error('conduct.txt '+l);all[a[0]].cd=a.slice(1)});
// sizes.txt: id|why it is here (B began a new branch, L among the largest, S shaped other churches, N a newer church added to show recent years)|size|year|o the church's own claim or r as reported|Wikipedia page
rd('sizes.txt').split('\n').forEach(l=>{const a=l.split('|');if(a.length!==6||!all[a[0]]||!/^[BLSN]*$/.test(a[1])||!'or'.includes(a[4]))throw Error('sizes.txt '+l);all[a[0]].big=[a[1],a[2],a[3]&&+a[3],a[4],a[5]]});
// reach.txt: id|congregations or countries|year|o the church's own claim or r as reported|Wikipedia page
rd('reach.txt').split('\n').forEach(l=>{const a=l.split('|');if(a.length!==5||!all[a[0]]||!a[1]||!'or'.includes(a[3]))throw Error('reach.txt '+l);all[a[0]].rch=[a[1],a[2]&&+a[2],a[3],a[4]]});
// impact.txt: id|what the person did or built that reached many, from the page linked on the card
rd('impact.txt').split('\n').forEach(l=>{const a=l.split('|');if(a.length!==2||!/^p:/.test(a[0])||!all[a[0]]||all[a[0]].imp)throw Error('impact.txt '+l);all[a[0]].imp=a[1]});
// leaders.txt: id|key figures at the start, separated by ; (or = and a sentence where there is no single founder)|who leads it now, and the office, as Wikipedia gave it in 2026 (or = and a sentence where no one person leads it)
const who=Object.fromEntries(ppl.map(n=>[n.name,n.id]));
const person=x=>{const m=x.match(/^(.+?)( \(by tradition\))?$/);return[m[1],who[m[1]]||0,m[2]?1:0]};
rd('leaders.txt').split('\n').forEach(l=>{const a=l.split('|'),n=all['c:'+a[0]];if(a.length!==3||!n||n.ld)throw Error('leaders.txt '+l);n.ld=[a[1][0]==='='?a[1].slice(1):a[1]?a[1].split(';').map(person):0,a[2][0]==='='?a[2].slice(1).replace(/\.$/,''):a[2]?a[2].split(';').map(q=>[...person(q.split(', ')[0]).slice(0,2),q.split(', ').slice(1).join(', ')]):0]});
// follows.txt: church (or p:person)|the church whose answers it takes where it has none of its own, such as a branch or a break-away that kept its teaching.
// A person who began or leads a church takes that church's answers where nothing is known of their own. own.txt lists people who do not, and why. The church's id goes in a[5], so that the card can say so.
const lend=(n,c)=>{if(!c.mk)return;for(const k in YARDSTICKS){const a=c.mk[k];if(a&&!(n.mk&&n.mk[k]))(n.mk=n.mk||{})[k]=[...a.slice(0,4),a[4]||0,a[5]||c.id]}};
rd('follows.txt').split('\n').forEach(l=>{const [x,y]=l.split('|'),n=all[x.startsWith('p:')?x:'c:'+x];if(!n||!all['c:'+y])throw Error('follows.txt '+l);lend(n,all['c:'+y])});
const own=new Set(rd('own.txt').split('\n').map(l=>{const [x,why]=l.split('|');if(!all['p:'+x]||!why)throw Error('own.txt '+l);return x}));
for(const i of [1,0])out.forEach(c=>{if(c.ld&&Array.isArray(c.ld[i]))c.ld[i].forEach(q=>{if(q[1]&&!(i===0&&q[2])&&!own.has(q[1]))lend(all['p:'+q[1]],c)})});
// today.txt: church id|year of birth|year this office began|where the years come from|name of the source|its address. The source is p the leader's own Wikipedia page, l Wikipedia's list of religious leaders, c the church's page or s another source, which also names the leader and needs the last two columns.
// A church with more than one leader today has -0, -1 and so on after its id. Someone who has a line on the People tree keeps that card, and the row gives only the source. A leader without a row gets a card that says the year is not confirmed.
rd('today.txt').split('\n').forEach(l=>{const a=l.split('|'),m=a[0].match(/^(.+?)(?:-(\d+))?$/),n=m&&all['c:'+m[1]],t=n&&n.ld&&Array.isArray(n.ld[1])&&n.ld[1],q=t&&(m[2]?t[+m[2]]:t.length===1&&t[0]),s=a[3]==='s';
  if(!q||q.length!==3||a.length!==(s?6:4)||s&&(!a[4]||!/^https?:/.test(a[5]))||!/^(\d{4})?$/.test(a[1])||!/^(\d{4})?$/.test(a[2])||!['p','l','c','s'].includes(a[3]))throw Error('today.txt '+l);
  q.push(+a[1]||0,+a[2]||0,a[3]);if(s)q.push(0,[a[4],a[5]])});
Object.values(all).forEach(n=>n.ld&&Array.isArray(n.ld[1])&&n.ld[1].forEach((q,k)=>{const x=pics['l:'+n.id+'-'+k];if(x&&!q[1]){while(q.length<6)q.push(q.length===5?'c':0);q[6]=x}}));
// revivals.txt: for each move of the Spirit, who led it, what kind of move it was, its focus, what took place, its impact, where its verse comes from and the churches linked with it
rd('revivals.txt').split(/^\[(w\d+)\]$/m).slice(1).forEach((x,i,l)=>{if(i%2)return;const n=wav.find(w=>w.id===x),o=Object.fromEntries(l[i+1].trim().split('\n').map(q=>{const j=q.indexOf(': ');return[q.slice(0,j),q.slice(j+2)]}));
  n.rv={lead:o.lead.split(' | ').map(q=>{const j=q.indexOf(', '),k=q.slice(0,j),p=ppl.find(z=>z.id===k);if(!p&&/^[a-z]/.test(k))throw Error('revivals.txt '+q);return[p?p.name:k,p?k:0,q.slice(j+2)]}),kind:o.kind,focus:o.focus,took:o.took.split(' | '),impact:o.impact,used:o.verse==='chosen'?0:o.verse.split(' | ')[1],ch:o.churches.split(' ').map(k=>{if(!all['c:'+k])throw Error('revivals.txt '+k);return k})};
  if(o.text)n.verse=o.text;if(o.why)n.why0=o.why});
// stories.txt, if there is one: c:id|a paragraph for the card|source|address (no address where the page linked on the card is the source)
if(fs.existsSync(d+'stories.txt'))rd('stories.txt').split('\n').filter(Boolean).forEach(l=>{const a=l.split('|'),n=all[a[0]];if(a.length<2||a.length>4||!n||n.story||!a[1]||a[3]&&!/^https:/.test(a[3]))throw Error('stories.txt '+l);n.story=a.slice(1).filter(Boolean)});
// practices.txt: [church id], then a summary of what it believes and does, one paragraph a row, then "verse: text|where" and "source: label|address" rows
rd('practices.txt').split(/^\[(\w+)\]$/m).slice(1).forEach((x,i,l)=>{if(i%2)return;const n=all['c:'+x],r=l[i+1].trim().split('\n'),of=k=>r.filter(q=>q.startsWith(k+': ')).map(q=>{const a=q.slice(k.length+2).split('|');if(a.length!==2||!a[1])throw Error('practices.txt '+q);return a}),s=of('source');
  if(!n||n.pr||!s.length||s.some(a=>!/^https?:/.test(a[1])))throw Error('practices.txt '+x);n.pr=[r.filter(q=>q&&!/^(verse|source): /.test(q)),of('verse'),s]});
// Someone who began or leads a church shows its summary on their own card: n.pc is the church's id. Left out are people in own.txt, founders by tradition, and anyone whose own belief answers differ from the church's. A short card for a leader today finds its church by itself.
const differs=(p,c)=>Object.keys(YARDSTICKS).some(k=>{const x=p.mk?.[k]?.[0],y=c.mk?.[k]?.[0];return x&&y&&x!==y&&y!=='l'&&x!=='l'&&!(x==='e'&&y!=='n')});
for(const i of [1,0])out.forEach(c=>{if(c.pr&&c.ld&&Array.isArray(c.ld[i]))c.ld[i].forEach(q=>{const p=q[1]&&all['p:'+q[1]];if(p&&!(i===0&&q[2])&&!own.has(q[1])&&!p.pc&&!differs(p,c))p.pc=c.id})});
// journeys.txt: [id] title|what it is|church whose line it follows, then one stop a row: year|church|heading|text|source|address|verse|where the verse is
const TRIPS=rd('journeys.txt').split(/^\[(\w+)\] /m).slice(1).reduce((o,x,i,l)=>{if(i%2)return o;const [h,...r]=l[i+1].trim().split('\n'),[title,about,follow]=h.split('|');if(!all['c:'+follow])throw Error('journeys.txt '+h);
  o.push({id:x,title,about,follow,stops:r.map(q=>{const a=q.split('|');if(![6,8].includes(a.length)||!+a[0]||!all['c:'+a[1]]||!/^https:/.test(a[5]))throw Error('journeys.txt '+q);return{y:+a[0],c:a[1],h:a[2],t:a[3],u:[a[4],a[5]],v:a[6]&&a.slice(6)}})});return o},[]);
const J=(name,l)=>`const ${name} = [\n${l.map(n=>JSON.stringify(n)).join(',\n')}\n];\n`;
const cr=Object.fromEntries(rd('build/cred.txt').split('|').map(s=>{const [i,l,a]=s.split('~');return[i,[a,l==='GFDL'?l:l==='FREE'?'free to use with credit':'CC '+l]]}));
rd('build/files.txt').split('|').forEach(s=>{const k=s.indexOf('~');cr[s.slice(0,k)].push(s.slice(k+1))});
let C=fin(out,'c:'),P=fin(ppl,'p:'),V=fin(wav,'w:');
// The test version shows only the names in lite.txt. Run "node build/build.js full" for everything.
const full=process.argv[2]==='full', FULL=[C.length,P.length];
// Every start in the full set, so that the ruler counts them all even while the tree shows only part.
const STARTS=[C,P].map(l=>l.filter(n=>n.p).map(n=>[n.id,n.name,n.s,n.k||'i',n.fam,n.reg||'',n.main?1:0,n.nd?1:0]));
if(!full){const keep=Object.fromEntries(rd('lite.txt').split('\n').map(l=>{const a=l.split(' ');return[a[0],new Set(a.slice(1))]}));
  const cut=(l,s)=>l.filter(n=>s.has(n.id)).map(n=>{if(n.p&&!s.has(n.p))throw Error('lite.txt leaves out the parent of '+n.id);if(n.more){n.more=n.more.filter(([m])=>s.has(m));if(!n.more.length)delete n.more}return n});
  C=cut(C,keep['c:']);P=cut(P,keep['p:'])}
// places.txt: id|where it began or was based|year place;... for events elsewhere. gazetteer.txt: place|country|latitude|longitude.
const gaz=Object.fromEntries(rd('gazetteer.txt').split('\n').map(l=>{const a=l.split('|');return[a[0],[a[0],a[1],+a[2],+a[3]]]})), PLACES=[], ix={};
const spot=k=>{if(!gaz[k])throw Error('no such place: '+k);if(!(k in ix)){ix[k]=PLACES.length;PLACES.push(gaz[k])}return ix[k]};
const plc=Object.fromEntries(rd('places.txt').split('\n').map(l=>{const a=l.split('|');return[a[0],a]}));
for(const [l,pre] of [[C,'c:'],[P,'p:'],[V,'w:']])l.forEach(n=>{const a=plc[pre+n.id];if(!a){throw Error("no place for "+pre+n.id)}
  n.pl=spot(a[1]);(a[2]||'').split(';').filter(Boolean).forEach(x=>{const y=parseInt(x),e=(n.ev||[]).filter(e=>e[0]===y);if(!e.length)throw Error('no event '+pre+n.id+' '+x);e.forEach(e=>{e[2]=spot(x.replace(/^\d+ /,''))})})});
// history.txt: year|c church history or w world history|name|place|what happened|what it led to in the church|what it led to in the world|what is debated|Wikipedia page
const HIST=rd('history.txt').split('\n').map(l=>{const a=l.split('|');if(a.length!==9||!'cw'.includes(a[1])||!+a[0])throw Error('history.txt '+l);return{y:+a[0],k:a[1],n:a[2],pl:spot(a[3]),t:a[4],c:a[5],w:a[6],d:a[7]||undefined,u:link(a[8])}}).sort((a,b)=>a.y-b.y);
fs.writeFileSync(d+'data.js',`// Made by build/build.js. Edit churches.txt and people.txt, then run it again.
// s start, e end, p came from, k kind of link, more other links, nd date not confirmed, nl link not confirmed, ev [year, event, place if not pl], pl place, mk {yardstick: [answer, teaching, source, address, tradition it is taken from, church it is taken from]}, cd [documented harm, source, address], why reason for the split or link, wu reason partly outside the linked article, pic [picture number, caption]
${J('CHURCHES',C)}${J('WAVES',V)}${J('PEOPLE',P)}const FAMILIES = ${JSON.stringify({...FAMILIES,aic:'African independent churches',other:'Other movements'})};
const REGIONS = ${JSON.stringify({...REGIONS,oc:'Australia and the Pacific'})};
const DOCTRINES = ${JSON.stringify(DOCTRINES).replace(/#\w{6}/g,c=>({'#f2c14e':'#89b501','#c0d86c':'#89b501','#e9a7b4':'#f85ba8','#7fd0e8':'#96ffec','#c3a6f0':'#db97fd','#7fe0a8':'#7483fe'})[c]||c)}; // gold is kept for the line of Jesus alone
// lines across the tree for major events: y year, k church or world, n name, pl place, t what happened, c and w what it led to, d what is debated, u page
const EVENTS = ${JSON.stringify(HIST)};
// guided journeys: y year, c church whose line glows, h heading, t text, u source, v verse
const JOURNEYS = ${JSON.stringify(TRIPS)};
const CREDITS = ${JSON.stringify(cr)};
// place, country, latitude, longitude
const PLACES = ${JSON.stringify(PLACES)};
// churches and people in the full set
const FULL = ${JSON.stringify(FULL)};
// all starts, churches then people: id, name, year, kind of link, family, regions, in Major splits, date not confirmed
const STARTS = ${JSON.stringify(STARTS)};
`);
console.log(C.length,P.length,V.length,'pictures',C.filter(n=>n.pic).length,P.filter(n=>n.pic).length,'unconfirmed dates',C.filter(n=>n.nd).length,'links',C.filter(n=>n.nl).length,P.filter(n=>n.nl).length,'x',P.filter(n=>n.k==='x').length);
