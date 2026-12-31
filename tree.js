{
// the size of the window, read once and kept, because asking for it while drawing makes the browser work out the whole page again
let VW=innerWidth, VH=innerHeight;
const $=i=>document.getElementById(i), NOW=new Date().getFullYear();
// chosen so that every two stay apart in hue or in lightness, also for colour-blind readers, and each stands out on every tab's background
const COL={root:'#f3f6ee',orth:'#89b501',cath:'#f85ba8',luth:'#7483fe',ref:'#96ffec',angl:'#db97fd',meth:'#b08759',bapt:'#01a4c1',pent:'#fd9681',aic:'#399100',other:'#b9c3c2'};
const VIEWS={churches:'Churches',people:'People',revivals:'Revival moves'};
// each tab: its own dark background, always cool or neutral, because the red, pink and orange lines sink into a warm one, and the bright colour of its button
const TINT={churches:['#0d2227','#5cc3d6'],people:['#0f2b1c','#6fd596'],revivals:['#0d0d0f','#ffa274']};
let bg=TINT.churches[0];
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
// Churches has one tree and four menus. show: the major splits or every church. fam and reg: one family or region, or '' for all. by: what the colours stand for, a family or one of the doctrines.
const st={view:'churches',show:'main',fam:'',reg:'',by:'family',pos:'',pfam:'',more:false,follow:{}}; // pos: chosen positions on the doctrine that gives the colours. pfam: chosen families on the People tab. fam, pos and pfam can hold several, with commas.
const among=(s,k)=>!s||s.split(',').includes(k);
const DOC={grace:0,baptism:1,gifts:2}, placed=n=>DOCTRINES[st.by][1][(n.doc||'').split(',')[DOC[st.by]]];
const stand=n=>(n.doc||'').split(',')[DOC[st.by]]||'none';
const picks=(n,o={})=>{const q={...st,...o};return(q.show==='all'||n.main)&&among(q.fam,n.fam)&&(!q.pos||st.by==='family'||among(q.pos,stand(n)))&&(!q.reg||n.reg.split(' ').includes(q.reg))};
const howMany=o=>CHURCHES.filter(n=>picks(n,o)).length;
// the seven tabs this page had before: links to them open the matching menus
const OLD={splits:{},all:{show:'all'},families:{show:'all',fam:'pent'},regions:{show:'all',reg:'af'},doctrines:{by:'grace'}};
const fromHash=v=>{if(OLD[v]){Object.assign(st,{show:'main',fam:'',reg:'',by:'family'},OLD[v]);return'churches'}return v==='waves'?'revivals':VIEWS[v]?v:''};
// how one line is linked to another: [church to church, person to person, short form for "led to"]
const KIND={b:['Broke away from','Broke with','broke away'],g:['Grew out of','','grew out of it'],r:['Began as a renewal within','','renewal within'],i:['Inspired by','Inspired by','inspired'],p:['Planted by','','planted'],
 u:['United with Rome, leaving','','united with Rome'],d:['One side of the split in','','split'],s:['Became self-governing from','Succeeded','became self-governing'],m:['Formed by a union that included','','union'],
 j:['Later joined with','','joined'],t:['','Taught or mentored by','taught'],c:['','Came to faith through','came to faith'],w:['','Worked with','worked with'],x:['','No mentor is confirmed. Placed in the stream of','later in the same stream']};
const SOFT='ix'; // links of influence only, drawn as dashes
// years to pixels: later centuries get more room
const SC=[[-5,3],[500,1.3],[1000,2],[1500,5],[1800,9],[1900,24]];
let V=1; // how tall each year is drawn: over 1 gives the years more room
const VMIN=.4, VMAX=4;
const S=t=>{let y=0;for(let i=0;i<SC.length;i++){const a=SC[i][0],b=SC[i+1]?SC[i+1][0]:1e9;if(t<=a)break;y+=(Math.min(t,b)-a)*SC[i][1]}return y*V};
const inv=y=>{y/=V;for(let i=0;i<SC.length;i++){const a=SC[i][0],b=SC[i+1]?SC[i+1][0]:1e9,h=(b-a)*SC[i][1];if(y<=h)return a+y/SC[i][1];y-=h}};
const T0=()=>st.view==='people'?-4:30, isP=()=>st.view==='people';
const key=()=>st.view+(st.view==='churches'?[st.show,st.fam,st.reg,st.pos].join():st.view==='people'?st.pfam:'');
const fy=t=>t<1?'c. '+(1-Math.round(t)-(t===-4?1:0))+' BC':t<1000?'AD '+Math.round(t):''+Math.round(t);
const ease=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

let ROW=8; // how far apart the lines are measured; coarser while two fingers stretch the years
const BEND=92, TAIL=120;
let L; // current layout
// Every line gets one place in a single left-to-right order, with younger branches nearest their parent.
// A line takes up width only while it exists, so the tree widens as history does and lines never cross.
function layout(){
  const v=st.view, src=v==='revivals'?WAVES:v==='people'?PEOPLE:CHURCHES, by={};src.forEach(n=>by[n.id]=n);
  const hit=v==='churches'?n=>picks(n):v==='people'?n=>among(st.pfam,n.fam):()=>true;
  const keep=new Map();src.filter(hit).forEach(n=>{keep.set(n.id,1);let p=by[n.p];while(p){if(!keep.has(p.id))keep.set(p.id,hit(p)?1:0);p=by[p.p]}});
  const nodes=src.filter(n=>keep.has(n.id)).map(n=>({...n,on:keep.get(n.id),kids:[],out:[]})), id={};
  nodes.forEach(n=>id[n.id]=n);nodes.forEach(n=>{if(n.p)id[n.p].kids.push(n)});
  nodes.forEach(n=>(n.more||[]).forEach(([m,k])=>{if(id[m])id[m].out.push([n,k])}));
  const root=nodes.find(n=>!n.p), size=n=>n.sz||(n.sz=1+n.kids.reduce((a,k)=>a+size(k),0));
  const spread=n=>{const l=[],r=[],m=n.id==='cath';let lw=0,rw=0;
    n.kids.slice().sort((a,b)=>a.s-b.s).forEach(k=>{if(m?lw<rw:lw<=rw){l.push(k);lw+=size(k)}else{r.unshift(k);rw+=size(k)}});
    return[...l.flatMap(spread),n,...r.flatMap(spread)]};
  const order=spread(root);order.forEach((n,i)=>n.o=i);
  const y0=S(T0()), H=S(NOW)-y0+BEND+20, R=Math.ceil(H/ROW)+2, N=order.length;
  nodes.forEach(n=>{n.y=S(n.s)-y0;n.ye=n.e?S(n.e)-y0:1e9;n.last=Math.max(n.ye,...n.kids.map(k=>S(k.s)-y0+10));n.x=new Float32Array(R)});
  L={v,nodes,id,root,order,y0,H,R};tens(hit);scale()}
// how many lines begin in each ten years, counted over the full set of names even when the tree shows fewer
function tens(hit){const all=L.v==='revivals'?WAVES.filter(n=>n.p):STARTS[L.v==='people'?1:0].map(([id,name,s,k,fam,reg,main,nd])=>({id,name,s,k,fam,reg,main,nd,doc:BY.c.get(id)?.doc})).filter(hit), by=new Map();
  all.sort((a,b)=>a.s-b.s).forEach(n=>{const d=Math.floor(n.s/10)*10;if(!by.has(d))by.set(d,{d,l:[],on:0});const q=by.get(d);q.l.push(n);if(L.id[n.id])q.on++});
  L.tens=by;L.most=Math.max(1,...[...by.values()].map(q=>q.l.length));L.part=[...by.values()].some(q=>q.on<q.l.length);
  L.busy=[...by.values()].filter(q=>q.l.length>2).sort((a,b)=>b.l.length-a.l.length||a.d-b.d).slice(0,6)}
function scale(){ // needs the width of the view
  const {nodes,order,root,R}=L, vw=viewW(), gmin=vw<560?30:40, gmax=vw<560?58:72, avail=vw-(vw<560?70:170), w=new Float32Array(order.length);
  let max=0;L.half=new Float32Array(R);
  const share=y=>order.forEach((n,i)=>{w[i]=n===root?Math.max(.001,1-ease((y-n.last)/TAIL)):ease((y-n.y)/BEND)*(1-ease((y-n.last)/TAIL))});
  // The gold line runs between two lines, never on top of one, so that no church seems to be His alone. G is the place in the order that keeps both sides most even.
  const off=new Float32Array(order.length+1);for(let r=0;r<R;r+=6){share(r*ROW);const sum=w.reduce((a,b)=>a+b,0);if(sum<3)continue;let a=-sum/2;for(let i=0;i<=order.length;i++){off[i]+=(a/sum)**2;a+=w[i]||0}}
  const G=off.indexOf(Math.min(...off));
  for(let r=0;r<R;r++){const y=r*ROW;let sum=0;
    share(y);let left=0;w.forEach((q,i)=>{sum+=q;if(i<G)left+=q});const move=(left-sum/2)*ease((sum-1)/1.5); // the first line starts on the gold one
    const g=Math.max(gmin,Math.min(gmax,avail/Math.max(1,sum)));let a=-sum/2;
    order.forEach((n,i)=>{n.x[r]=(a+w[i]/2-move)*g;a+=w[i]});
    for(const n of nodes){if(!n.p||y>=n.y+BEND)continue;const p=L.id[n.p].x[r];if(y<=n.y){n.x[r]=p;continue}
      const x=p+(n.x[r]-p)*ease((y-n.y)/BEND);n.x[r]=n.o>L.id[n.p].o?Math.max(x,p):Math.min(x,p)}
    L.half[r]=(sum/2+Math.abs(move))*g;max=Math.max(max,L.half[r])}
  L.max=max}
const X=(n,y)=>{const r=Math.max(0,Math.min(L.R-1.001,y/ROW)),i=r|0,f=r-i;return n.x[i]*(1-f)+n.x[i+1]*f};
// outside the Nicene Creed: always grey, whatever the view colours show
const OUT='#9aa3a4';
const GOLD='#ffd873'; // for Jesus alone: no church or view uses it
const LIGHT=Object.fromEntries(Object.entries(COL).map(([k,c])=>[k,mix(c,'#ffffff',.25)]));
const colour=n=>{if(n.id==='jesus')return GOLD;if(n.mk?.creed&&n.mk?.creed[0]==='o')return OUT;if(st.view==='churches'&&st.by!=='family'){const c=placed(n);return c?c[1]:'#d3dbda'}return st.view==='churches'&&st.fam&&!st.fam.includes(',')?LIGHT[n.fam]:COL[n.fam]}; // one family alone fills the tree, so its lines are drawn lighter
// the four belief questions, answered on each card
const BOX={creed:'Trinity and Christ',bible:'Scripture alone',faith:'Faith alone',christ:'Christ alone'}, ASK={creed:'Holds the Nicene Creed: one God, Father, Son and Holy Spirit, and Jesus fully God and fully man',bible:'The Bible is the final authority, above tradition, popes or new revelations',faith:'We are made right with God through faith, not faith plus works',christ:'No prayers to Mary or the saints'}, ANS={y:'Yes',n:'No',m:'Mixed',e:'Not yet debated',l:'Likely yes','?':'Not checked'};
const ans=(n,k)=>{const v=n.mk?.[k]?.[0];return{o:'n',d:'m',w:'y'}[v]||v||'?'};
const tag=n=>sign(n);
const MARK={o:'Outside the Nicene Creed',d:'Disputed against the Nicene Creed',w:'Within the Nicene Creed'}, sign=n=>(n.mk?.creed?{o:'⊘ ',d:'◇ '}[n.mk.creed[0]]||'':'')+(n.cd?'⚠ ':'');
const chain=n=>{const a=[];for(;n;n=L.id[n.p])a.unshift(n);return a};
// the part of a line of descent that is alive at height y
const tip=(path,y)=>path.filter(n=>n.y<=y).pop()||path[0];

// ---------- drawing ----------
// writes to the page only when the value is new
const css=(e,k,v)=>{const m=e.was||(e.was={});if(m[k]!==v){m[k]=v;e.style[k]=v}}, text=(e,s)=>{if(e.said!==s){e.said=s;e.textContent=s}};
let fine=2; // how many dots the canvas has for each point, at most. Fewer where the phone can't keep up.
const fit=cv=>{const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,fine),W=Math.round(r.width*d),H=Math.round(r.height*d);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}const c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,r.width,r.height);return[c,r.width,r.height]};
// a phone, upright or on its side: the tree gets the whole screen, and both maps open when asked for
const phone=()=>VW<800||VH<480, side2=()=>VW>VH&&VW>=560, open={map:false,world:false};
const mapW=()=>phone()?0:VW<1000?110:168;
const viewH=()=>Math.min(VH,1400);
// what a visitor chose, kept between visits where the browser allows it
const keep=(k,v)=>{try{if(v===undefined)return localStorage.getItem('cht-'+k);v===null?localStorage.removeItem('cht-'+k):localStorage.setItem('cht-'+k,v)}catch{return null}};
// the world map: a column on the right that can be dragged wider or narrower, or on a phone a strip that opens above the year buttons
const WMIN=220, wMax=()=>Math.max(WMIN,Math.min(VW*.6,VW-leftW()-360));
let wide=+keep('w')||0; // the chosen width, 0 for the usual one
let trip=null; // the guided journey under way: {j: which journey, i: which stop}
const worldW=()=>phone()?trip&&side2()?Math.round(Math.min(360,VW*.5)):side2()&&!$('key').hidden?Math.round(Math.min(300,VW*.42)):open.world&&side2()?Math.round(VW*.42):0:Math.round(Math.max(WMIN,Math.min(wMax(),wide||(VW>=1200?Math.min(430,VW*.29):250))));
const stripH=()=>phone()&&open.world&&!side2()?Math.round(viewH()*.36):0;
const rulW=()=>phone()?44:VW<1000?60:80, leftW=()=>mapW()+rulW(); // the year ruler stands between the small map and the tree
// the menu slides away as the reader scrolls down. inset: whether it still takes up room at the top
let gone=false, inset=true;
// topH: how much of the tree the menu covers, which is nothing at the very start, where the tree begins right below it. barB: where the menu ends on the screen
const topH=()=>{if(!inset)return 0;const b=$('bar').offsetHeight;return Math.max(0,Math.min(b,b-$('tree').getBoundingClientRect().top))}, barB=()=>inset?Math.max(0,$('bar').getBoundingClientRect().bottom):0;
let Z=1; // how wide the main tree is drawn: under 1 shows more of it
const zMin=()=>Math.min(1,viewW()/2/(L.max+30)), ZMAX=3;
let docW=document.documentElement.clientWidth;
const viewW=()=>docW-leftW()-worldW();
// g: ox + X*kx, oy + y*ky; draws y in [a,b] of the tree
function trace(c,n,a,b,g){const step=ROW/(g.fine||1);c.beginPath();c.moveTo(g.ox+X(n,a)*g.kx,g.oy+a*g.ky);for(let y=Math.ceil((a+.01)/step)*step;y<b;y+=step)c.lineTo(g.ox+X(n,y)*g.kx,g.oy+y*g.ky);c.lineTo(g.ox+X(n,b)*g.kx,g.oy+b*g.ky);c.stroke()}
function lines(c,g,a,b,o={}){
  for(const n of L.nodes){if(n.y>=b||n.last<a)continue;
    if(g.w){const x1=g.ox+X(n,b)*g.kx,x0=g.ox+X(n,Math.max(a,n.y))*g.kx;if(Math.max(x0,x1)<g.l-80||Math.min(x0,x1)>g.w+80)continue}
    const lit=o.lit&&o.lit.has(n), dim=(n.on?1:.55)*(o.lit&&!lit?o.dim:1)*1, end=Math.min(b,n.ye);
    c.strokeStyle=colour(n);c.lineWidth=lit?o.wide:o.width;
    const s=Math.max(a,n.y), m=Math.min(end,n.y+BEND), out=o.kinds&&n.mk?.creed&&n.mk?.creed[0]==='o';if(out)c.lineWidth=5;
    if(lit&&o.glow&&end>s){c.globalAlpha=.16;c.lineWidth=9;trace(c,n,s,end,g);c.lineWidth=o.wide}
    c.globalAlpha=dim*o.alpha;
    if(o.kinds&&SOFT.includes(n.k)&&m>s){c.setLineDash([6,5]);trace(c,n,s,m,g);c.setLineDash([]);if(end>m)trace(c,n,m,end,g)}
    else if(end>s)trace(c,n,s,end,g);
    if(out&&end>s){const q=c.lineWidth;c.globalAlpha=1;c.strokeStyle=bg;c.lineWidth=2;trace(c,n,s,end,g);c.strokeStyle=OUT;c.lineWidth=q} // a hollow line
    if(o.kinds&&n.mk?.creed&&n.mk?.creed[0]==='d'){c.globalAlpha=dim;for(let v=Math.ceil((s-n.y-70)/150)*150+n.y+70;v<end;v+=150){if(v<s)continue;const x=g.ox+X(n,v)*g.kx,Y=g.oy+v*g.ky;c.fillStyle=bg;c.lineWidth=1.6;c.beginPath();c.moveTo(x,Y-7);c.lineTo(x+6,Y);c.lineTo(x,Y+7);c.lineTo(x-6,Y);c.closePath();c.fill();c.stroke()}}
    if(n.last>n.ye&&b>n.ye){c.setLineDash([2,6]);c.globalAlpha=dim*.45;trace(c,n,Math.max(a,n.ye),Math.min(b,n.last),g);c.setLineDash([])}
    if(o.kinds&&(n.why||n.k==='b')&&n.y+FORK>=a&&n.y+FORK<b)fork(c,n,g,dim)
  }c.globalAlpha=1}
// the point where a line leaves its parent: a circle to click for the reason, with a cross in it when the two broke apart
const FORK=20;
// the circle that opens the reason for a link glows under the pointer, and for as long as its card is open. Touch screens have no pointer, so there each circle gives one soft pulse when it first comes into view.
let forkHot=null, forkOn=null;const met=new Map(), touch=()=>matchMedia('(hover: none)').matches;
function glowForks(c,g){const now=performance.now(),R=forkR(g.kx);let more=false;
  for(const q of forks){if(!q.why)continue;const k=colour(q.n);
    if(q.n===forkHot||q.n===forkOn&&shown===forkOn){c.globalAlpha=1;const a=c.createRadialGradient(q.x,q.Y,R,q.x,q.Y,R+18);a.addColorStop(0,k+'cc');a.addColorStop(.45,k+'55');a.addColorStop(1,k+'00');c.fillStyle=a;c.beginPath();c.arc(q.x,q.Y,R+18,0,7);c.fill();
      c.fillStyle=mix(bg,k,.35);c.strokeStyle='#ffffff';c.lineWidth=2.4;c.beginPath();c.arc(q.x,q.Y,R+3,0,7);c.fill();c.stroke();
      if(q.n.k==='b'){c.lineWidth=2;c.beginPath();c.moveTo(q.x-4,q.Y-4);c.lineTo(q.x+4,q.Y+4);c.moveTo(q.x+4,q.Y-4);c.lineTo(q.x-4,q.Y+4);c.stroke()}}
    else if(touch()&&!calm()&&g.kx>.5){if(!met.has(q.n))met.set(q.n,now);const t=(now-met.get(q.n))/1100;if(t<1){more=true;c.globalAlpha=.8*(1-t);c.strokeStyle=k;c.lineWidth=2.5;c.beginPath();c.arc(q.x,q.Y,R+16*t,0,7);c.stroke()}}}
  if(more)tick()}
const setFork=n=>{if(n!==forkHot){forkHot=n;tick()}};
// Circles are only noted while the lines are drawn, and drawn last, so that no line can cover one.
let forks=[];const forkR=kx=>Math.max(touch()?5:4,Math.min(touch()?9.5:8,(touch()?9.5:8)*Math.sqrt(kx)));
function fork(c,n,g,dim){const y=n.y+FORK,q={n,x:g.ox+g.kx*X(n,y),Y:g.oy+y,r:touch()?24:17,why:n.why?1:0,dim:Math.max(.7,dim)};forks.push(q);if(q.why)hits.push(q)}
function drawForks(c,g,bar){const R=forkR(g.kx),z=R*.45;for(const {n,x,Y,why,dim} of forks){if(x<g.l-20||x>g.w+20)continue;c.globalAlpha=1;c.strokeStyle=colour(n);
  if(why){c.beginPath();c.arc(x,Y,R+1.5,0,7);c.fillStyle=bg;c.fill();c.globalAlpha=dim*Math.max(.35,Math.min(1,.35+(Y-bar)/150));c.lineWidth=R<5.5?1.5:2.2;c.beginPath();c.arc(x,Y,R,0,7);c.stroke()}
  if(n.k==='b'&&R>=5){c.lineWidth=1.9;c.beginPath();c.moveTo(x-z,Y-z);c.lineTo(x+z,Y+z);c.moveTo(x+z,Y-z);c.lineTo(x-z,Y+z);c.stroke()}}c.globalAlpha=1}
// dated events: short marks across the line, like a ruler, with the words where nothing else is in the way
function ticks(c,g,y,lit,open,low,busy,under){
  const seen=L.nodes.filter(n=>n.y<=y&&n.last>y-g.oy-y);c.font='13px Figtree,sans-serif';c.textBaseline='middle';c.textAlign='left';
  const all=[];for(const n of L.nodes){if(!n.ev||n.y>y)continue;n.ev.forEach((e,i)=>{if(e[0]<n.s||n.e&&e[0]>n.e)return;
    const v=Math.max(S(e[0])-L.y0,n.y+FORK+16),Y=g.oy+v;if(v>=y-4||v>n.ye||Y<low)return;const x=g.ox+g.kx*X(n,v);if(x<g.l+2||x>g.w-2||under(x,Y))return;all.push({n,i,e,v,Y,x,top:n===open})})}
  all.sort((p,q)=>q.top-p.top||(lit?lit.has(q.n)-lit.has(p.n):0)||(q.n.main||0)-(p.n.main||0)||q.v-p.v);
  const quiet=q=>g.kx<.75&&!q.top&&!(lit&&lit.has(q.n)), words=Math.max(0,Math.min(1,(g.kx-.5)/.3)), ink=Math.max(0,Math.min(1,(g.kx-.3)/.3));
  const marks=[...all,...hits];
  for(const q of all){if(quiet(q)&&!ink)continue;const {n,e,v,x,Y}=q, on=!lit||lit.has(n), k=colour(n), sl=g.kx*(X(n,v+4)-X(n,Math.max(0,v-4)))/8, d=Math.hypot(1,sl), a=(q.top?8:6)/d;
    c.globalAlpha=(n.on?1:.65)*(on?1:.5)*(quiet(q)?ink:1);c.strokeStyle=k;c.lineWidth=q.top?2.6:2;c.beginPath();c.moveTo(x-a,Y+a*sl);c.lineTo(x+a,Y-a*sl);c.stroke();hits.push({n,x,Y,r:13,i:q.i});
    // room on each side up to the next line. On a wide screen the words may cross other lines, but never another mark.
    let R=g.w-x,Lf=x-g.l;for(const m of seen){if(m===n||m.y>v||m.last<v)continue;const z=g.ox+g.kx*X(m,v)-x;if(z>=0)R=Math.min(R,z);else Lf=Math.min(Lf,-z)}
    const free=(A,B)=>!busy.some(b=>Math.abs(b[2]-Y)<17&&A<b[1]&&B>b[0]), clear=(A,B)=>!marks.some(m=>m!==q&&Math.abs(m.Y-Y)<18&&m.x>A-9&&m.x<B+9), full=e[0]+'  '+e[1];
    const put=(s,must)=>{const w=c.measureText(s).width;for(const r of R>=Lf||must?[1,0]:[0,1]){const A=r?x+12:x-12-w;if(must<2&&(r?R:Lf)<w+20&&!(must&&clear(A,A+w))||A<g.l+4||A+w>g.w-4||!free(A-4,A+w+4))continue;
      if(must){c.save();c.globalAlpha=.88;c.fillStyle=bg;c.fillRect(A-4,Y-10,w+8,20);c.restore()}
      c.fillStyle=q.top?'#eef3f1':k;c.fillText(s,A,Y);busy.push([A-4,A+w+4,Y]);hits.push({n,x:A+w/2,Y,r:11,w:w/2+4,i:q.i});return 1}};
    if(quiet(q)){if(!words)continue;c.globalAlpha*=words}
    put(full,q.top?2:g.w>=800?1:0)||put(String(e[0]),0)}
  c.globalAlpha=1}
// a line in full glow: the one under the pointer, or the one whose card is open
function glow(c,n,g,a,b){const s=Math.max(a,n.y),e=Math.min(b,n.ye);if(e<=s)return;c.save();c.strokeStyle=colour(n);c.lineCap='round';[[16,.13],[9,.22],[5,.4],[2.8,1]].forEach(([w,q])=>{c.lineWidth=w;c.globalAlpha=q;trace(c,n,s,e,g)});c.strokeStyle='#ffffff';c.lineWidth=1;c.globalAlpha=.75;trace(c,n,s,e,g);c.restore()}
function overview(){ // whole tree behind the title
  const [c,w,h]=fit($('over')), wide=w>800, k=(wide?w*.27:w*.47)/L.max;
  c.save();if(!wide)c.globalAlpha=.4;
  band(c,wide?w*.71:w*.5,0,h,0,1.3);
  lines(c,{ox:wide?w*.71:w*.5,oy:h*.03,kx:k,ky:h*.97/L.H,fine:.25},0,L.H,{width:1.1,alpha:wide?.75:.35});c.restore();
  const G=c.createLinearGradient(0,wide?h*.8:h*.3,0,h);G.addColorStop(0,bg+'00');G.addColorStop(wide?1:.45,wide?bg:bg+'e8');G.addColorStop(1,bg);c.fillStyle=G;c.fillRect(0,0,w,h)}
let M; // overview map geometry
const mapOn=()=>!phone()||open.map;
function drawMap(){
  if(!mapOn()){M=null;return}
  const [c,w,h]=fit($('mapc')), pad=VW<600?4:10, half=Math.max(L.max+30,viewW()/2);
  M={w,h,cx:w/2,kx:(w/2-pad)/half,ky:(h-16)/L.H,top:8};
  if(w>90){c.font='13px Figtree,sans-serif';c.fillStyle='#b3c0c0';c.textBaseline='middle';[500,1000,1500,1800,1900,2000].forEach(t=>{const y=M.top+(S(t)-L.y0)*M.ky;c.fillText(t,8,y);})}
  EVENTS.forEach(e=>{if(!EV[e.k]||e.y<T0())return;const y=M.top+(S(e.y)-L.y0)*M.ky;c.fillStyle='#ffffff';c.globalAlpha=e.k==='c'?.75:.4;c.fillRect(w-(w>90?9:5),y-.5,w>90?9:5,1)});c.globalAlpha=1;
  c.save();[[14,.1],[8,.16],[3.5,.32]].forEach(([q,a])=>{c.globalAlpha=a;c.fillStyle=GOLD;c.fillRect(M.cx-q/2,0,q,h)});c.restore();
  lines(c,{ox:M.cx,oy:M.top,kx:M.kx,ky:M.ky,fine:.25},0,L.H,{width:.8,alpha:.8,lit:follow()&&new Set(chain(follow())),wide:2,dim:.45})}

const ERAS=[[-10,'The life of Jesus'],[30,'The first churches'],[313,'Councils and creeds'],[600,'The medieval church'],[1517,'The Reformation'],[1738,'Awakenings and missions'],[1901,'Pentecost and the global church']];
const follow=()=>L.id[st.follow[st.view]]||null;
let cam={path:null,off:0}; // sideways position of the view: a line to keep in place, and how far from it we are
const camX=y=>cam.path?X(tip(cam.path,y),y)+cam.off:cam.off;
const posY=()=>Math.max(0,Math.min(L.H-22,-$('tree').getBoundingClientRect().top));
let G0, hot=null, hotAt=null, shown=null, hits=[], pool=new Map(); // shown: the line whose card is open
const said=n=>{const p=L.id[n.p];return p?`${KIND[n.k][isP()?1:0]||KIND[n.k][0]||KIND[n.k][1]} ${p.name}`:''};
// lines for major events: which kinds are drawn, the one whose card is open, the one under the pointer, and where they are on screen
const EV={c:true,w:true};let evOn=null, evHot=null, evHits=[];const evPool=new Map();
function evTags(tags,mw,top,slots){const cl=$('clock'),low=top+cl.offsetHeight+8,edge=leftW()+viewW()/2-(phone()?70:140);evPool.forEach((a,i)=>{if(!tags.has(i)){a.remove();evPool.delete(i)}});
  const mid=leftW()+viewW()/2, words=['era','now'].map(k=>{const q=$(k);return[top+q.offsetTop,top+q.offsetTop+q.offsetHeight,mid-q.offsetWidth/2-6]});
  tags.forEach((Y,i)=>{Y=Math.round(Y);let a=evPool.get(i);if(!a){const e=EVENTS[i];a=document.createElement('button');a.type='button';a.className='ev '+e.k;a.dataset.e=i;a.innerHTML=`<b>${e.y}</b> ${esc(e.n)}`;a.setAttribute('aria-label',`${e.y}, ${e.n}. ${e.k==='c'?'Church':'World'} history`);$('evs').append(a);evPool.set(i,a)}
    a.w??=a.offsetWidth;let x=mw+6;const q0=slots&&slots.get(i);
    if(q0){for(const q of forks.filter(q=>q.why&&Math.abs(q.Y-Y)<21).sort((p,q)=>p.x-q.x))if(q.x>x-10&&q.x<x+a.w+10)x=q.x+13;if(x+a.w>mid+viewW()*.1)x=mw+6;q0[0]+=x-mw-6;q0[1]+=x-mw-6} // a label steps aside for a circle
    css(a,'transform',`translate(${Math.round(x)}px,${Y}px) translateY(-50%)`);a.classList.toggle('hot',i===evOn||i===evHot);
    css(a,'visibility',Y<low&&x+a.w>edge||words.some(q=>Y>q[0]-13&&Y<q[1]+13&&x+a.w>q[2])?'hidden':'')})} // a label never covers the year or the words under it
let dec=null, decHot=null; // the ten years whose card is open, and those under the pointer
const perYear=t=>{let k=SC[0][1];SC.forEach(([a,b])=>{if(t>=a)k=b});return k*V};
// The ruler. Ticks stand one, five or ten years apart, whichever has room. Bar length is a count, so it can be compared where the scale differs.
function ruler(y,py,bar){
  const [c,w,h]=fit($('rulc')), top=py-y-bar, at=t=>top+S(t)-L.y0, wide=w>=70, hi=TINT[st.view][1], t0=Math.max(T0(),inv(Math.max(0,-top)+L.y0)-1), t1=Math.min(NOW+1,inv(Math.max(1,h-top)+L.y0)+1);
  c.textBaseline='middle';
  for(let d=Math.floor(t0/10)*10;d<t1;d+=10){const Y=at(Math.max(d,T0())), H=at(Math.min(d+10,NOW+1))-Y, q=L.tens.get(d);
    if(d===dec||d===decHot){c.globalAlpha=1;c.fillStyle=mix(bg,'#ffffff',.2);c.fillRect(0,Y,w,H)}
    if(q){const b=n=>Math.max(3,n/L.most*(w-4)), dim=Y>top+y+1?.5:1;c.fillStyle=hi;c.globalAlpha=.3*dim;c.fillRect(0,Y+.5,b(q.l.length),Math.max(1,H-1));if(q.on){c.globalAlpha=.55*dim;c.fillRect(0,Y+.5,b(q.on),Math.max(1,H-1))}}}
  c.globalAlpha=1;c.strokeStyle='#d5dfdd';c.lineWidth=1;c.lineJoin='round';
  const word=(s,x,Y,al,f,k)=>{c.font=f;c.textAlign=al;c.strokeStyle=bg;c.lineWidth=3.5;c.strokeText(s,x,Y);c.fillStyle=k;c.fillText(s,x,Y)};
  const marks=[];
  for(let t=Math.floor(t0);t<=t1;t++){if(t<T0()||t>NOW)continue;const k=perYear(t), one=k>=8?1:k>=2?5:10, lab=[1,2,5,10,20,50,100].find(s=>s*k>=(s<10?125:44));if(t%one)continue;
    const Y=Math.round(at(t))+.5, big=t%lab===0;c.strokeStyle='#d5dfdd';c.lineWidth=big?1.6:1;c.globalAlpha=big?1:t%10===0?.8:.5;const n=big?12:t%10===0?9:t%5===0?7:4;c.beginPath();c.moveTo(w-n,Y);c.lineTo(w,Y);c.stroke();if(big&&t>0)marks.push([t,Y])}
  c.globalAlpha=1;marks.forEach(([t,Y])=>word(String(t),w-15,Y,'right','500 13px Figtree,sans-serif','#f1f4f3'));
  L.tens.forEach(q=>{const Y=at(Math.max(q.d,T0())),H=at(Math.min(q.d+10,NOW+1))-Y;if(H<(wide?26:40)||Y>h||Y+H<0)return;
    word(L.part?`${q.on}${wide?' of ':'/'}${q.l.length}`:wide?q.l.length+' new':'+'+q.l.length,4,Y+H/2,'left','600 13px Figtree,sans-serif',L.busy.includes(q)?hi:'#d5dfdd')})}
// ---------- the layer behind the tree ----------
// The gold line, a few of His words (King James Version) and simple icons. It scrolls slower than the tree, so it seems to lie far behind it.
const WORDS=[[31,'“Upon this rock I will build my church”','Matthew 16:18'],[240,'“Be thou faithful unto death, and I will give thee a crown of life.”','Revelation 2:10'],[1054,'“That they all may be one”','John 17:21'],[1517,'“That they all may be one”','John 17:21'],[1792,'“Go ye therefore, and teach all nations”','Matthew 28:19']];
const ring=(x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0`;
const ICON={cross:'M24 5v38M13 16h22',
 lamb:'M12 22a5 5 0 0 1 5-7 6 6 0 0 1 10-1 5 5 0 0 1 8 4 5 5 0 0 1-2 9 5 5 0 0 1-8 3 6 6 0 0 1-9-1 5 5 0 0 1-4-7zM17 31v9M21 32v8M28 32v8M32 30v10M34 15c3-3 8-2 9 2 0 4-3 6-7 5M37 13l-3-3',
 dove:'M5 28c7 2 11-1 14-6 2-8 8-13 18-14-1 5-2 8-5 11 4-2 8-2 11 1-4 1-5 3-6 6-2 9-12 14-22 11 3-1 5-2 6-4-7 1-13-1-16-5zM19 22c3 3 7 3 13-3',
 vine:'M7 9c10-4 21 0 34-3M24 7c0 4-1 6-2 8M30 7c1 5 6 7 11 6 0-4-2-6-5-7'+[[17,19],[24,19],[31,19],[20.5,26],[27.5,26],[24,33]].map(([x,y])=>ring(x,y,3.4)).join(''),
 lamp:'M5 25c4 11 23 13 30 4l7-6c-5-2-8 0-11 2H16c-4 0-8-1-11 0zM16 36l-3 5h17l-3-5M42 19c-5-4 0-7 0-13 5 5 5 10 0 13M5 26c-3 5 0 8 5 7',
 fish:'M5 24C14 11 30 12 43 33M5 24C14 37 30 36 43 15',
 bread:'M8 8h20c0 10-4 15-10 15S8 18 8 8zM18 23v15M10 40h16'+ring(37,33,7)+'M37 28v10M32 33h10',
 thorns:'M6 26a18 10 0 1 0 36 0a18 10 0 1 0-36 0M8 21c6 12 22 16 32 9M8 31c5-12 22-16 32-9M14 17l-4-6M24 16l1-8M34 18l5-5M42 27l5 1M35 35l4 6M23 36l-2 7M12 33l-6 4M5 25l-4-2M18 30l3 4M30 22l-3-4',
 tomb:'M3 41h42M7 41V25a15 15 0 0 1 30 0v16M14 41V28a7 7 0 0 1 14 0v13'+ring(36,33,8),
 star:'M24 4l4 16 16 4-16 4-4 16-4-16-16-4 16-4z',
 crown:'M8 34V15l9 9 7-14 7 14 9-9v19zM8 40h32',
 staff:'M18 44V14a8 8 0 1 1 16 0v4',
 book:'M24 13c-5-4-11-4-18-3v27c7-1 13-1 18 3 5-4 11-4 18-3V10c-7-1-13-1-18 3zM24 13v27',
 wheat:'M24 44V10M24 12c-4-3-4-6 0-9 4 3 4 6 0 9M24 21c-6 0-8-3-8-7 5 0 8 2 8 7M24 21c6 0 8-3 8-7-5 0-8 2-8 7M24 30c-6 0-8-3-8-7 5 0 8 2 8 7M24 30c6 0 8-3 8-7-5 0-8 2-8 7'};
const SPRINKLE=['cross','fish','lamp','vine','dove','bread','lamb','thorns','book','staff','tomb','wheat','star','crown'], ART={};
const DEPTH=()=>calm()?1:.4; // how far the layer moves for each step of the tree; the same as the tree where less motion is asked for
const chance=k=>{const v=Math.sin(k*127.1+3.7)*43758.5453;return v-Math.floor(v)};
const beamW=()=>VW<600?84:150;
// a wide, soft band of gold with slow glints of light in it
function band(c,x,a,b,shift,al=1){const w=beamW(), g=c.createLinearGradient(x-w/2,0,x+w/2,0);[[0,0],[.3,.07],[.4,.17],[.5,.21],[.6,.17],[.7,.07],[1,0]].forEach(([p,q])=>g.addColorStop(p,`rgba(255,216,115,${q*al})`));c.fillStyle=g;c.fillRect(x-w/2,a,w,b-a);
  for(let k=Math.floor((a+shift)/520)-1;k*520-shift<b;k++){const Y=k*520+260-shift, m=c.createRadialGradient(0,0,0,0,0,1);m.addColorStop(0,`rgba(255,232,170,${.2*al})`);m.addColorStop(1,'rgba(255,232,170,0)');c.save();c.beginPath();c.rect(x-w,a,w*2,b-a);c.clip();c.translate(x,Y);c.scale(w*.3,190);c.fillStyle=m;c.fillRect(-1,-1,2,2);c.restore()}}
function icon(c,k,x,y,z,al){c.save();c.translate(x-z/2,y-z/2);c.scale(z/48,z/48);c.globalAlpha=al;c.strokeStyle=GOLD;c.lineWidth=1.5;c.lineCap=c.lineJoin='round';c.stroke(ART[k]||(ART[k]=new Path2D(ICON[k])));c.restore()}
function backdrop(c,y,py,bar,mw,w,h,foot,gx,side){
  y+=slid;const f=DEPTH(), vw=w-mw, small=vw<560, end=h-foot+6, home=Math.max(bar+(h-bar)*.25,py-150)*(small?0:1)+(small?end-78:0); // home: where a verse stands when its year is reached
  const clear=v=>Math.max(0,Math.min(1,(end+(small?14:0)-v)/50)); // icons and words fade out before the key
  css($('gold'),'transform',`translateX(${Math.round(gx-mw-beamW()/2)}px)`);css($('glint'),'transform',`translateY(${-Math.round(((y*f)%520+520)%520)}px)`);
  // icons, one in each step of the layer, on either side of the line in turn
  const step=small?150:125, off=y*f, wide=vw+240;
  for(let k=Math.floor((off+bar)/step)-1;k*step-off<h+90;k++){const z=(small?52:76)+chance(k+9)*(small?26:54), near=vw>=640?Math.min(225,vw/2-z*1.15):beamW()/2, half=vw/2-near-z*.6, u=.12+.82*chance(k*3+1), x0=vw/2+(k%2?1:-1)*(near+z*.5+u*Math.max(20,half));
    const x=mw+((x0-side*f*.5+120)%wide+wide)%wide-120, Y=k*step+chance(k+50)*40-off;icon(c,SPRINKLE[((k*5)%14+14)%14],x,Y,z,.17*clear(Y+z/2-20))}
  // His words, large and faint, each at home when the tree reaches its year
  y-=slid;
  if(st.view==='people'&&y+L.y0<S(20))return;
  const size=small?23:36;c.textAlign='center';c.textBaseline='middle';c.fillStyle=GOLD;
  WORDS.forEach(([t,words,ref])=>{const Y=home+(S(t)-L.y0-y)*f, far=Math.abs(Y-home)/((h-bar)*.62);if(far>=1)return;
    c.font=`italic 400 ${size}px Spectral,Georgia,serif`;const max=Math.min(vw-28,small?270:430), rows=[];words.split(' ').forEach(q=>{const l=rows.length-1;if(l>=0&&c.measureText(rows[l]+' '+q).width<max)rows[l]+=' '+q;else rows.push(q)});
    const x=Math.max(mw+max/2+10,Math.min(w-max/2-10,gx));c.globalAlpha=.5*(1-far**2)*Math.max(0,Math.min(1,(Y-home+100)/60))*clear(Y+rows.length/2*size*1.22+(small?0:14));rows.forEach((q,i)=>c.fillText(q,x,Y+(i-(rows.length-1)/2)*size*1.22));
    c.font=`500 ${small?13:15}px Figtree,sans-serif`;c.fillText(ref,x,Y+rows.length/2*size*1.22+12)});
  c.globalAlpha=1;c.textAlign='left'}
// the icons beside His story and after today drift in the same way
function drift(){if(calm())return;const r=$('tree').getBoundingClientRect();if(r.top<=0&&r.bottom>=VH)return;document.querySelectorAll('.ic').forEach(e=>{const r=e.parentElement.getBoundingClientRect(),m=r.top+r.height/2-VH/2;if(Math.abs(m)<VH+r.height/2)e.style.transform=`translateY(${(-m*(+e.dataset.f||.35)).toFixed(1)}px)`})}
let low=200, low0=null, front=0; // low: the room the names need under the tree
const keyOn=()=>!$('key').hidden;
function draw(){
  const y=posY(), t=Math.min(NOW,Math.max(T0(),inv(y+L.y0))), [c,w,h]=fit($('cv')), bar=topH(), mw=leftW(), small=phone(), vw=w-mw;
  const jh=$('jump').offsetHeight, foot=jh+stripH()+10+(small&&!side2()?trip?$('trip').offsetHeight:keyOn()?$('key').offsetHeight+8:0:0), rh=small?24:26;
  // py: where the tree ends on the screen and the names begin. It never goes above py0, and moves down when the names need less room.
  const py0=Math.max(bar+(small?90:150),(h-foot)*(small?side2()?.56:.58:.62)), far=Math.max(py0,h-foot-low);
  if(low0===null||calm()||pinch){if(low0===null||!pinch)front=far}else if(Math.abs(far-front)>.6){front+=(far-front)*.14;tick()}else front=far;
  low0=1;const py=Math.round(front);
  const wh=$('world');css(wh,'bottom',jh+'px');css(wh,'top',worldW()?(small?0:bar)+'px':'');css(wh,'height',worldW()?'':stripH()+'px');
  for(const e of [$('map'),$('ruler')]){css(e,'top',bar+'px');css(e,'bottom',jh+stripH()+'px')}if(M&&mapOn()&&Math.abs($('mapc').clientHeight-M.h)>1)drawMap();
  const ox=mw+vw/2-camX(y)*Z, g={ox,oy:py-y,kx:Z,ky:1,l:mw,w}, gx=Math.max(mw+26,Math.min(w-26,ox));G0={ox,py,y,mw,w,h};
  const clockY=bar+(small&&(EV.c||EV.w)?38:12);css($('clock'),'transform',`translateY(${clockY}px)`);css($('clock'),'left',mw+'px');
  text($('year'),fy(t));text($('era'),ERAS.filter(e=>e[0]<=t+.5).pop()[1]);
  let newest=null;for(const n of L.nodes)if(n.on&&n.p&&n.y<=y&&(!newest||n.s>newest.s))newest=n;
  text($('now'),newest?`${fy(newest.s)}: ${newest.name}. ${said(newest)}.`:'');
  c.save();c.beginPath();c.rect(mw,0,vw,h);c.clip();
  c.font='13px Figtree,sans-serif';c.textBaseline='middle';c.textAlign='left';
  backdrop(c,y,py,bar,mw,w,h,foot,gx,camX(y)*Z);
  c.font='13px Figtree,sans-serif';c.textBaseline='middle';c.textAlign='left';
  const busy=[], tags=new Map(), roof=bar+16;slots=new Map();evHits=[];let lastY=-99;
  EVENTS.forEach((e,i)=>{if(!EV[e.k]||e.y>t||e.y<T0())return;const Y=py-y+S(e.y)-L.y0, on=i===evOn||i===evHot;if(Y<bar)return;evHits.push([Y,i]);
    c.strokeStyle=on?'#ffffff':mix(bg,'#ffffff',e.k==='c'?.36:.3);c.lineWidth=on?2:1.2;c.setLineDash(e.k==='w'?[11,7]:[]);c.beginPath();c.moveTo(mw,Y);c.lineTo(w,Y);c.stroke();c.setLineDash([]);
    if(small){if(Y<=py)tags.set(i,bar+19);return} // no room beside the names: only the latest event, above the year
    const Q=Math.max(Y,lastY+(small?32:27));if(Q<roof||Q>py+2&&Q>Y)return;lastY=Q;tags.set(i,Q);const s=[mw+4,mw+44+c.measureText(e.y+' '+e.n).width,Q];slots.set(i,s);busy.push(s)});
  if(small&&tags.size>1){const k=[...tags.keys()].pop();tags.clear();tags.set(k,bar+19)}
  // where the scale changes, the tree says so
  const scaleNotes=[];SC.slice(1).forEach(([s,k],i)=>{const Y=py-y+S(s)-L.y0;if(s>t||s<T0()||Y<bar+(vw<720?150:0))return;const r=k/SC[i][1], words=r<1?'Years shorter from here':'Years '+r.toFixed(1).replace('.0','')+'× taller from here';
    busy.push([mw+8,mw+16+c.measureText(words).width,Y+10]);c.strokeStyle=mix(bg,'#ffffff',.3);c.lineWidth=1;c.setLineDash([3,5]);c.beginPath();c.moveTo(mw,Y);c.lineTo(w,Y);c.stroke();c.setLineDash([]);scaleNotes.push([words,Y+10,c.measureText(words).width])});
  const ten=decHot??dec;if(ten!==null){const a=Math.max(bar,py-y+S(Math.max(ten,T0()))-L.y0),b=Math.min(py,py-y+S(ten+10)-L.y0);if(b>a){c.fillStyle=mix(bg,'#ffffff',.13);c.fillRect(mw,a,vw,b-a)}}
  const f=follow(), top=shown||f, lit=top&&new Set(chain(top)), kept=f&&new Set(chain(f)); // opening a card must not move the names
  hits=[];forks=[];
    lines(c,g,Math.max(0,y-py+bar-20),y,{kinds:1,width:Math.max(.9,Math.min(1.7,1.7*Math.sqrt(Z))),alpha:.9,lit,wide:2.6,glow:1,dim:.4});
  evTags(tags,mw,clockY,small?null:slots);
  if(top)extra(c,top,g,y);
  for(const n of new Set([shown,hot,trip&&isC()?L.id[stop().c]:null]))if(n&&n.y<=y)glow(c,n,g,Math.max(0,y-py+bar-20),y);
  scaleNotes.forEach(([s,Y,q])=>{c.strokeStyle=bg;c.lineWidth=3;c.lineJoin='round';c.strokeText(s,mw+12,Y);c.fillStyle='#c6cfcf';c.textAlign='left';c.fillText(s,mw+12,Y)});
  if(ten!==null)L.nodes.forEach(n=>{if(n.on&&n.p&&n.y<=y&&Math.floor(n.s/10)*10===ten)glow(c,n,g,Math.max(0,y-py+bar-20),Math.min(y,n.y+BEND*1.4))});
  const F=c.createLinearGradient(0,bar,0,bar+190);F.addColorStop(0,bg+'d0');F.addColorStop(.5,bg+'80');F.addColorStop(1,bg+'00');c.fillStyle=F;c.fillRect(mw,0,vw,bar+190);
  // names
  const show=new Map(), bottom=h-foot-14, rows=[], maxR=Z<.95?Math.min(Math.round(1+4*Z),Math.floor((bottom-py0-42)/rh)):Math.max(1,Math.floor((bottom-py0-52)/rh)), wid=n=>n.tw||(c.font='500 14px Figtree,sans-serif',n.tw=c.measureText(tag(n)+n.name).width);
  const live=L.nodes.filter(n=>n.y<=y&&y<n.ye).map(n=>[n,ox+Z*X(n,y)]).filter(q=>q[1]>mw+3&&q[1]<w-3);
  // each name hangs from its own line. A place is taken where no other name covers that thread, and where the name covers no other thread, as long as there is one.
  let hid=0;const legs=[], open2=(A,B,x,r,clear)=>!(rows[r]||[]).some(q=>A<q[1]&&B>q[0])&&(!clear||!legs.some(q=>q[1]>r&&q[0]>A&&q[0]<B)&&!rows.slice(0,r).some(R=>(R||[]).some(q=>x>q[0]-2&&x<q[1]+2)));
  live.sort((p,q)=>(kept?kept.has(q[0])-kept.has(p[0]):0)||q[0].on-p[0].on||(q[0].main||0)-(p[0].main||0)||Math.abs(p[1]-mw-vw/2)-Math.abs(q[1]-mw-vw/2)).forEach(([n,x])=>{
    const tw=wid(n), lx=Math.max(mw+tw/2+8,Math.min(w-tw/2-8,x)), A=lx-tw/2-8, B=lx+tw/2+8;let r=0;
    while(r<=maxR&&!open2(A,B,x,r,1))r++;if(r>maxR){r=0;while(!open2(A,B,x,r))r++}
    const k=colour(n);c.globalAlpha=(n.on?1:.75)*(lit&&!lit.has(n)?.6:1);
    if(r>maxR){hid++;c.fillStyle=k;c.beginPath();c.arc(x,py,2.6,0,7);c.fill();return}
    (rows[r]=rows[r]||[]).push([A,B]);legs.push([x,r]);const Y=py+26+r*rh;
    c.save();c.globalAlpha*=.7;c.strokeStyle=k;c.lineWidth=1.3;c.beginPath();c.moveTo(x,py+4);c.lineTo(x,Y-12);c.stroke();c.restore();
    c.fillStyle=k;c.beginPath();c.arc(x,py,lit&&lit.has(n)?5:Z<.6?2.6:3.4,0,7);c.fill();show.set(n,[lx,Y,'c'])});
  c.globalAlpha=1;
  // a row more is given at once. Rows are only taken away two at a time, so that the tree does not bob up and down.
  {const need=26+Math.max(small?2:3,rows.length)*rh+(hid||small?34:24);if(need>low||need<low-rh*1.5){low=need;if(Math.max(py0,h-foot-low)!==far)tick()}}
  // lines that have just ended
  const used=[];L.nodes.forEach(n=>{if(n.ye>y)return;const Y=py-y+n.ye;if(Y<bar+150)return;const x=ox+Z*X(n,n.ye);if(x<mw||x>w)return;c.fillStyle=colour(n);c.beginPath();c.arc(x,Y,3,0,7);c.fill();
    const tw=wid(n),full=q=>Math.abs(q[2]-Y)<20&&A<q[1]&&B>q[0],on=()=>forks.some(q=>q.why&&Math.abs(q.Y-Y)<24&&q.x>A-11&&q.x<B+11);let r=x+tw+16>w,A=r?x-tw-12:x+4,B=A+tw+8;
    if(!r&&(!small&&busy.some(full)||on())&&x-tw-12>mw){r=true;A=x-tw-12;B=A+tw+8}if(used.some(full)||!small&&busy.some(full)||on())return;used.push([A,B,Y]);show.set(n,[r?x-9:x+9,Y,r?'r':'l'])});
  // the year and the words under it keep their own space
  c.font='15px Figtree,sans-serif';const mid=mw+vw/2, nw=Math.min(vw,c.measureText($('now').textContent).width+24)/2, rows2=[['year',120],['era',110],['now',nw]].flatMap(([id,q])=>{const el=$(id),a=[],Y=bar+12+el.offsetTop,H=el.offsetHeight;for(let v=Y+8;v<Y+H;v+=14)a.push([mid-q,mid+q,v]);return a});
  const under=(x,Y)=>rows2.some(q=>x>q[0]&&x<q[1]&&Math.abs(Y-q[2])<12);
  ticks(c,g,y,lit,top,bar+12,busy.concat(used,rows2),under);drawForks(c,g,bar);
  {const q=forkOn&&shown===forkOn&&forks.find(o=>o.n===forkOn);css($('clock'),'opacity',q&&rows2.some(r=>q.x>r[0]-24&&q.x<r[1]+24&&Math.abs(q.Y-r[2])<32)?'.12':'')} // the year steps back while it covers the circle whose card is open
 hits=hits.filter(q=>q.Y>bar+8&&q.x>mw&&!under(q.x,q.Y));glowForks(c,g);
  c.restore();
  // a glowing line whose name is not on screen shows it beside the pointer
  if(hot&&hotAt&&!show.has(hot)){const q=wid(hot)/2+12;show.set(hot,[Math.max(mw+q,Math.min(w-q,hotAt[0])),Math.max(bar+20,hotAt[1]-26),'f'])}
  // names are buttons, placed over the drawing
  pool.forEach((a,n)=>{if(!show.has(n)){a.remove();pool.delete(n)}});
  show.forEach(([x,Y,al],n)=>{let a=pool.get(n);if(!a){a=document.createElement('button');a.type='button';a.className='n';a.dataset.n=n.id;a.textContent=tag(n)+n.name;if('od'.includes(n.mk?.creed?.[0]||'-')||n.cd)a.setAttribute('aria-label',n.name+('od'.includes(n.mk?.creed?.[0]||'-')?', '+MARK[n.mk?.creed[0]]:'')+(n.cd?', serious harm on record':''));if(n.mk?.creed&&n.mk?.creed[0]==='o')a.classList.add('out');$('names').append(a);pool.set(n,a)}
    const to=`translate(${Math.round(x)}px,${Math.round(Y)}px) translate(${al==='c'||al==='f'?'-50%':al==='r'?'-100%':'0'},-50%)`, k=colour(n);css(a,'transform',to);if(a.k!==k){a.k=k;a.style.setProperty('--c',k)}a.classList.toggle('dim',!n.on||al==='l'||al==='r'||!!(lit&&!lit.has(n)));a.classList.toggle('hot',n===hot||n===shown);a.classList.toggle('float',al==='f');a.classList.toggle('hang',al==='c');a.classList.toggle('lit',!!(lit&&lit.has(n)))});
  const off=L.nodes.some(n=>n.on&&n.y<=y&&n.ye>y&&(ox+Z*X(n,y)<mw||ox+Z*X(n,y)>w));
  text($('hint'),hid?Z<.95?hid+(small?' names hidden. Tap a line to see one':' names hidden to keep the tree clear. Point at a line for its name'):hid+(hid===1?' more name':' more names')+' here. Drag sideways or use the map':off?'Drag sideways or use the map to see more':'');css($('hint'),'top',bottom-4+'px');css($('hint'),'left',mw+'px');
  world(y,t);ruler(y,py,bar);
  // window on the map
  if(M){const b=$('box'),X0=Math.max(1,M.cx+(mw-ox)/Z*M.kx),X1=Math.min(M.w-1,M.cx+(w-ox)/Z*M.kx),Y0=M.top+Math.max(0,y-(py-bar))*M.ky,Y1=M.top+y*M.ky;
    const bh=Math.max(14,Y1-Y0+4);css(b,'left',X0+'px');css(b,'width',Math.max(12,X1-X0)+'px');css(b,'top',Math.max(0,Math.min(M.h-bh,Y1+4-bh))+'px');css(b,'height',bh+'px');M.x0=X0;M.x1=X1}
  $('zre').disabled=Math.abs(Z-1)<.01&&!cam.off&&V===1;$('vout').disabled=V<=VMIN+.001;$('vin').disabled=V>=VMAX-.001;$('zout').disabled=Z<=zMin()+.001;$('zin').disabled=Z>=ZMAX}
// extra links of one line: dashed curves to the others it was tied to
function extra(c,n,g,y){const go=(a,b,k)=>{const Y=Math.min(b.y+2,a.last),y2=b.y+BEND*.6;if(Y>y||b.y>y)return;const x0=g.ox+X(a,Y),x1=g.ox+X(b,Math.min(y,y2));c.save();c.setLineDash([2,5]);c.strokeStyle='#eef3f1';c.globalAlpha=.75;c.lineWidth=1.6;c.beginPath();c.moveTo(x0,g.oy+Y);c.quadraticCurveTo((x0+x1)/2,g.oy+Y-34,x1,g.oy+Math.min(y,y2));c.stroke();c.restore()};
  (n.more||[]).forEach(([m,k])=>L.id[m]&&go(L.id[m],n,k));n.out.forEach(([m,k])=>go(n,m,k))}
// ---------- world map ----------
// Positions on the map run from 0 to 1 across the world (Mercator). k is the width of the world in pixels.
const mx=lon=>lon/360+.5, my=lat=>.5-Math.log(Math.tan(Math.PI/4+lat*Math.PI/360))/(2*Math.PI);
const PT=PLACES.map(p=>[mx(p[3]),my(p[2])]);
const LAND=(()=>{const arcs=WORLD.a.map(a=>{let x=0,y=0;const o=[];for(let i=0;i<a.length;i+=2){x+=a[i];y+=a[i+1];o.push([mx(x/10),my(Math.max(-80,y/10))])}return o}),P=new Path2D();
  // shapes that cross the date line run on past the edge, and are drawn a second time on the other side
  WORLD.r.forEach(r=>{const Q=new Path2D();let first=1,off=0,last=0,over=0;r.forEach(i=>{const a=i<0?arcs[~i].slice().reverse():arcs[i];a.forEach(([x,y],j)=>{if(!first&&!j)return;if(!first){if(x+off-last>.5)off--;else if(x+off-last<-.5)off++}
      last=x+off;if(last<0)over=1;if(last>1)over=-1;first?Q.moveTo(last*1000,y*1000):Q.lineTo(last*1000,y*1000);first=0})});Q.closePath();P.addPath(Q);if(over)P.addPath(Q,new DOMMatrix([1,0,0,1,over*1000,0]))});return P})();
const W={auto:true,x:.5,y:.4,k:0,event:null,path:null,dots:[],raf:0}, TOP=my(76), BOT=my(-56);
// the widest view that shows a set of places, with some air around them
function frame(ids,w,h,least){let a=1,b=0,c=1,d=0;ids.forEach(i=>{const [x,y]=PT[i];a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,y);d=Math.max(d,y)});
  return{x:(a+b)/2,y:(c+d)/2,k:Math.max(Math.min(w,h/(BOT-TOP)),Math.min((w-56)/Math.max(least,b-a),(h-64)/Math.max(least*.7,d-c)))}}
const bound=(v,w,h)=>{const hw=w/2/v.k,hh=h/2/v.k;v.x=hw>=.5?.5:Math.max(hw,Math.min(1-hw,v.x));v.y=hh*2>=BOT-TOP?(TOP+BOT)/2:Math.max(TOP+hh,Math.min(BOT-hh,v.y));return v};
function world(y,t){
  if(phone()&&!open.world)return;
  const [c,w,h]=fit($('wc')), live=L.nodes.filter(n=>n.on&&n.pl!==undefined&&n.y<=y&&n.ye>y), top=shown||hot, par=top&&L.id[top.p];
  if(!live.length&&L.root.pl!==undefined)live.push(L.root);
  if(W.auto){ // zoom out as the tree spreads, or in on the line whose card is open
    const n=shown, ids=evOn!==null?[EVENTS[evOn].pl]:n&&n.pl!==undefined?(W.event?[W.event[2]??n.pl,n.pl]:[n.pl,...(par&&par.pl!==undefined?[par.pl]:[])]):live.map(q=>q.pl);
    const to=bound(frame(ids,w,h,evOn!==null?.16:shown?.05:.075),w,h);
    if(!W.k||calm())Object.assign(W,{x:to.x,y:to.y,k:to.k});
    else{const f=.16,dk=Math.log(to.k/W.k);W.k*=Math.exp(dk*f);W.x+=(to.x-W.x)*f;W.y+=(to.y-W.y)*f;
      if(Math.abs(dk)>.004||Math.hypot(to.x-W.x,to.y-W.y)*W.k>.6)tick();else Object.assign(W,{x:to.x,y:to.y,k:to.k})}}
  bound(W,w,h);$('wfit').hidden=W.auto;
  const px=i=>w/2+(PT[i][0]-W.x)*W.k, py=i=>h/2+(PT[i][1]-W.y)*W.k, z=W.k/1000;
  c.fillStyle=mix(bg,'#000000',.35);c.fillRect(0,0,w,h);
  c.save();c.translate(w/2-W.x*W.k,h/2-W.y*W.k);c.scale(z,z);c.fillStyle=mix(bg,'#ffffff',.13);c.fill(LAND);c.strokeStyle=mix(bg,'#ffffff',.3);c.lineWidth=.7/z;c.lineJoin='round';c.stroke(LAND);c.restore();
  c.font='500 13px Figtree,sans-serif';c.textBaseline='middle';c.textAlign='left';
  const arc=(a,b,k,q)=>{const x0=px(a),y0=py(a),x1=px(b),y1=py(b),d=Math.hypot(x1-x0,y1-y0);if(d<8)return;const cx=(x0+x1)/2,cy=(y0+y1)/2-d*.22;c.globalAlpha=q;c.strokeStyle=k;c.lineWidth=2;c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(cx,cy,x1,y1);c.stroke();
    const g=Math.atan2(y1-cy,x1-cx);c.fillStyle=k;c.beginPath();c.moveTo(x1-6*Math.cos(g),y1-6*Math.sin(g));c.lineTo(x1-14*Math.cos(g-.38),y1-14*Math.sin(g-.38));c.lineTo(x1-14*Math.cos(g+.38),y1-14*Math.sin(g+.38));c.fill();c.globalAlpha=1};
  // one dot for each place, larger where several lines share it
  const at=new Map();live.concat(top&&top.pl!==undefined&&!live.includes(top)?[top]:[]).forEach(n=>{if(!at.has(n.pl))at.set(n.pl,[]);at.get(n.pl).push(n)});
  const fresh=live.filter(n=>n.p&&y-n.y<BEND*1.6).sort((a,b)=>b.s-a.s);
  fresh.slice(0,4).forEach(n=>{const p=L.id[n.p];if(p.pl!==undefined&&!top)arc(p.pl,n.pl,colour(n),.8*(1-(y-n.y)/(BEND*1.8)))});
  if(top&&par&&par.pl!==undefined&&top.pl!==undefined)arc(par.pl,top.pl,colour(top),1);
  W.dots=[];const put=[];
  [...at].sort((a,b)=>b[1].length-a[1].length).forEach(([i,ns])=>{const x=px(i),Y=py(i);if(x<-20||x>w+20||Y<-20||Y>h+20)return;const n=ns.includes(top)?top:ns.slice().sort((a,b)=>b.s-a.s)[0],r=4+Math.min(5,1.5*(ns.length-1)),on=ns.includes(top);
    c.globalAlpha=(top&&!on?.45:1);c.fillStyle=colour(n);c.strokeStyle=bg;c.lineWidth=1.5;c.beginPath();c.arc(x,Y,r,0,7);c.fill();c.stroke();c.globalAlpha=1;
    if(on||fresh.includes(n)&&!top){c.strokeStyle=on?'#ffffff':colour(n);c.lineWidth=2;c.beginPath();c.arc(x,Y,r+4,0,7);c.stroke()}
    W.dots.push({x,y:Y,r:r+9,ns,i})});
  // events of the open line, and events passing on the tree
  const marks=[];if(shown&&shown.ev)shown.ev.forEach(e=>{if(e[2]!==undefined&&e[2]!==shown.pl)marks.push([e[2],shown,e])});else if(!top)hits.forEach(q=>{if(q.i===undefined||q.w)return;const e=q.n.ev[q.i];if(e[2]!==undefined)marks.push([e[2],q.n,e])});
  marks.forEach(([i,n])=>{const x=px(i),Y=py(i);c.fillStyle=colour(n);c.strokeStyle=bg;c.lineWidth=1;c.beginPath();c.moveTo(x,Y-5);c.lineTo(x+5,Y);c.lineTo(x,Y+5);c.lineTo(x-5,Y);c.closePath();c.fill();c.stroke()});
  // words: the chosen line first, then its event, then the newest lines, then the other places
  const said=new Set(), say=(i,s,k,must)=>{const key=i+(/^\d/.test(s)?s:'');if(said.has(key))return;const x=px(i),Y=py(i);if(x<0||x>w||Y<0||Y>h)return;const q=c.measureText(s).width;for(const [A,B] of [[x+12,Y],[x-12-q,Y],[x-q/2,Y-19],[x-q/2,Y+19]]){const l=must?Math.max(4,Math.min(w-q-4,A)):A;if(l<3||l+q>w-3||B<9||B>h-9||put.some(p=>l<p[1]&&l+q>p[0]&&Math.abs(B-p[2])<17))continue;
      put.push([l-5,l+q+5,B]);said.add(key);c.globalAlpha=.82;c.fillStyle=mix(bg,'#000000',.35);c.fillRect(l-4,B-9,q+8,18);c.globalAlpha=1;c.fillStyle=k;c.fillText(s,l,B);return}};
  W.dots.forEach(q=>put.push([q.x-6,q.x+6,q.y]));
  if(evOn!==null){const i=EVENTS[evOn].pl,x=px(i),Y=py(i);c.strokeStyle='#ffffff';c.lineWidth=2;c.beginPath();c.arc(x,Y,9,0,7);c.stroke();c.fillStyle='#ffffff';c.beginPath();c.arc(x,Y,4,0,7);c.fill();say(i,EVENTS[evOn].y+'  '+PLACES[i][0],'#ffffff',1)}
  if(W.event)say(W.event[2]??shown.pl,W.event[0]+'  '+PLACES[W.event[2]??shown.pl][0],'#ffffff',1);
  if(top&&top.pl!==undefined){say(top.pl,PLACES[top.pl][0],'#ffffff',1);if(par&&par.pl!==undefined&&par.pl!==top.pl)say(par.pl,PLACES[par.pl][0],mix(bg,'#ffffff',.75))}
  if(shown&&!W.event)marks.forEach(([i,n,e])=>say(i,e[0]+'  '+PLACES[i][0],colour(n)));
  if(!top){fresh.forEach(n=>say(n.pl,PLACES[n.pl][0],colour(n)));marks.forEach(([i,n,e])=>say(i,e[0]+'  '+PLACES[i][0],colour(n)));W.dots.forEach(q=>say(q.i,PLACES[q.i][0],mix(bg,'#ffffff',.68)))}
  // the newest lines, in words under the map
  if(!phone()){const k=live.filter(n=>n.p).sort((a,b)=>b.s-a.s).slice(0,12),s=k.map(n=>n.id).join()+st.view;if(W.list!==s){W.list=s;$('wl').innerHTML=k.map(n=>`<li><button type="button" data-n="${n.id}" style="--c:${colour(n)}"><i>${fy(n.s)}</i><span>${esc(n.name)}<small>${where(n.pl)}</small></span></button></li>`).join('')||'<li class="none">Scroll down to see churches and people appear here.</li>'}}
}
function zoom(f,x,y){const r=$('wc').getBoundingClientRect(),w=r.width,h=r.height;x??=w/2;y??=h/2;const k=Math.max(Math.min(w,h/(BOT-TOP)),Math.min(w*40,W.k*f));W.x+=(x-w/2)*(1/W.k-1/k);W.y+=(y-h/2)*(1/W.k-1/k);W.k=k;W.auto=false;tick()}
let raf=0;const tick=()=>{if(!raf)raf=requestAnimationFrame(now=>{raf=0;pace(now);draw();drift()})};
// Where a phone can't keep up while scrolling, the tree is drawn with fewer dots. If that does not help, the phone was only saving power, and the sharp drawing comes back.
let last=0, gaps=[], tried=0, was=0;
function pace(now){const d=now-last;last=now;if(tried===2||d>120||!phone()){return}gaps.push(d);if(gaps.length<45)return;const m=gaps.sort((a,b)=>a-b)[22];gaps=[];
  if(!tried){if(m>24&&fine>1.5){tried=1;was=m;fine=1.5}}else{if(m>was*.8)fine=2;tried=2}}
const size=()=>{$('tree').style.height=L.H-20+viewH()+'px';sides()};
// tells the styles how wide each column is
function sides(){const e=document.documentElement,c=e.style;c.setProperty('--gx',leftW()+viewW()/2+'px');c.setProperty('--mw',mapW()+'px');c.setProperty('--rw',rulW()+'px');c.setProperty('--wm',worldW()+'px');c.setProperty('--jh',$('jump').offsetHeight+stripH()+'px');
  e.classList.toggle('ph',phone());e.classList.toggle('ls',phone()&&side2());e.classList.toggle('om',open.map);e.classList.toggle('ow',open.world);
  $('bmap').setAttribute('aria-pressed',open.map);$('bworld').setAttribute('aria-pressed',open.world);
  const g=$('wg');g.setAttribute('aria-valuemin',WMIN);g.setAttribute('aria-valuemax',Math.round(wMax()));g.setAttribute('aria-valuenow',worldW())}
// after any change in the room for the tree
function refit(){sides();scale();Z=Math.max(Z,zMin());size();drawMap();W.auto=true;tick()}
let slid=0; // keeps the icons behind the tree where they are when the years are stretched
let still=0; // until when scrolling is the page's own and leaves the menu as it is
// zoom the main tree sideways. x: the place on the tree, in its own units, to hold in the middle.
function zoomTree(z,x){const y=posY(), was=camX(y);z=Math.max(zMin(),Math.min(ZMAX,z));if(Math.abs(z-1)<.03)z=1;Z=z;hideCard();const h=Math.max(0,L.half[Math.min(L.R-1,y/ROW|0)]+30-viewW()/2/Z);x=Math.max(-h,Math.min(h,x??was));if(h||cam.path)aim(x);else cam={path:null,off:0};tick()}
// make every year taller or shorter. t: the year to keep in its place on the screen, Y: that place, counted from the top of the tree's own window.
const yearAt=Y=>inv(Math.max(0,posY()+Y-G0.py)+L.y0);
function stretch(v,t,Y=G0.py,rough){
  v=Math.max(VMIN,Math.min(VMAX,v));if(!rough&&Math.abs(v-1)<.03)v=1;
  const y=posY(), end=t===undefined&&y>=L.H-40, inside=$('tree').getBoundingClientRect().top<=0, path=cam.path&&cam.path.map(n=>n.id), row=rough?Math.max(16,Math.round(L.H/V*v/450)):8;t??=yearAt(Y);
  if(v!==V||row!==ROW){V=v;ROW=row;hideCard();hot=hotAt=forkHot=null;layout();if(path)cam.path=path.map(i=>L.id[i]);Z=Math.max(Z,zMin());W.path=null;size();drawMap()}
  if(inside){const q=Math.max(1,end?L.H:S(t)-L.y0-Y+G0.py);still=performance.now()+300;scrollTo({top:$('tree').getBoundingClientRect().top+scrollY+q,behavior:'instant'});slid+=y-posY()}
  tick()}
const goY=(y,smooth)=>{still=performance.now()+(smooth&&!calm()?2500:200);scrollTo({top:$('tree').getBoundingClientRect().top+scrollY+Math.max(1,y),behavior:smooth&&!calm()?'smooth':'auto'})};
const goYear=(t,s)=>goY(S(t)-L.y0+(t>=NOW?BEND:0),s);

// ---------- controls ----------
// a menu. Each choice shows how many churches it would leave, and one that would leave none can't be chosen.
const opt=(id,label,o,val,more)=>`<label for="${id}"${more?' class="mo"':''}><span>${label}</span><select id="${id}">${o.map(([k,n,c])=>`<option value="${k}"${k===val?' selected':''}${c===0?' disabled':''}>${n}${c===undefined?'':` (${c})`}</option>`).join('')}</select></label>`;
let zoomKey='';
function render(){
  const v=st.view;hideCard();hot=hotAt=null;bg=TINT[v][0];
  const css=document.documentElement.style;css.setProperty('--bg',bg);css.setProperty('--up',mix(bg,'#ffffff',.08));css.setProperty('--line',mix(bg,'#ffffff',.2));css.setProperty('--edge',mix(bg,'#ffffff',.33));css.setProperty('--deep',mix(bg,'#000000',.35));css.setProperty('--hi',TINT[v][1]);
  if(zoomKey!==key()){zoomKey=key();Z=1}
  W.auto=true;W.path=null;layout();Z=Math.max(Z,zMin());
  const f=follow();cam={path:f?chain(f):null,off:0};
  $('tabs').innerHTML=Object.entries(VIEWS).map(([k,n])=>`<button id="t-${k}" style="--tc:${TINT[k][1]}" data-v="${k}" aria-pressed="${k===v}">${n}</button>`).join('')+`<button id="btrip" title="${esc(JOURNEYS[0].title)}">Guided journey</button>`;
  let h='';
  if(v==='churches'){const some=(o,k,all)=>[['',all],...Object.entries(o).map(([i,n])=>[i,n,howMany({[k]:i})])];
    h+=opt('show','Show',[['main','Major splits',howMany({show:'main'})],['all','All churches',howMany({show:'all'})]],st.show)
     +`<button id="fb" aria-expanded="${st.more}">Filters${st.fam||st.reg||st.pos||st.by!=='family'?' on':''}</button>`
     +opt('fam','Family',[...some(FAMILIES,'fam','All families'),...(st.fam.includes(',')?[[st.fam,st.fam.split(',').length+' families']]:[])],st.fam,1)+opt('reg','Region',some(REGIONS,'reg','All regions'),st.reg,1)
     +opt('by','Color by',[['family','Church family'],...Object.entries(DOCTRINES).map(([k,d])=>[k,'Doctrine: '+d[0]])],st.by,1)}
  const on=L.nodes.filter(n=>n.on).sort((a,b)=>a.s-b.s);
  h+=`<label for="find"><span>Find</span><input id="find" list="names-l" autocomplete="off" placeholder="${v==='people'?'A person':v==='revivals'?'A move':'A church'}" value="${f?esc(f.name):''}"></label><datalist id="names-l">${(v==='churches'?CHURCHES:v==='people'?PEOPLE:on).map(n=>`<option value="${esc(n.name)}">`).join('')}</datalist>`;
  if(f)h+='<button id="clear">Stop following</button>';
  if(v==='churches'?st.fam||st.reg||st.pos:v==='people'&&st.pfam)h+='<button id="nof">Clear filters</button>';
  h+=`<fieldset id="evb" class="${v==='churches'?'mo':''}"><legend>Events</legend>${[['c','Church events'],['w','World events']].map(([k,q])=>`<label><input type="checkbox" value="ev-${k}"${EV[k]?' checked':''}>${q}</label>`).join('')}</fieldset>`;
  $('opts').innerHTML=h;$('opts').className=st.more?'open':'';
  // the key. Families and positions are buttons that leave only their own lines on the tree, and the two kinds of event can be turned off. The rest explains the marks.
  const byDoc=v==='churches'&&st.by!=='family', kind=byDoc?'pos':v==='people'?'pfam':'fam', chosen=st[kind];
  const groups=v==='revivals'?[]:byDoc?[...Object.entries(DOCTRINES[st.by][1]).map(([k,d])=>[k,d[0],d[1]]),['none','Not placed','#d3dbda']]
    :Object.keys(FAMILIES).filter(k=>v==='people'?PEOPLE.some(n=>n.fam===k):CHURCHES.some(n=>n.fam===k&&picks(n,{fam:''}))).map(k=>[k,FAMILIES[k],v==='churches'&&st.fam===k?LIGHT[k]:COL[k]]);
  const marks=`<span class="s">${v==='people'?'Taught, led or worked with':'Came out of'}</span><span class="s dash">Inspired${v==='people'?', or no mentor confirmed':''}</span><span class="x">Broke away</span><span class="rg">Click for the reason</span><span class="tk">Event on a line</span>`+(v==='revivals'?'':'<span class="ou">⊘ Outside the Nicene Creed</span><span>◇ Disputed</span><span>⚠ Serious harm on record</span>');
  const at=$('key').scrollTop;
  $('key').innerHTML=`<div class="kh"><b>Key</b>${chosen?'<button id="kall">Show all</button>':''}<button id="kx" aria-label="Close the key">×</button></div>`
   +(groups.length?`<p>Choose one or more to see only those.</p><div class="kf" role="group" aria-label="Show only">${groups.map(([k,n,c])=>`<button class="s" style="--c:${c}" data-k="${k}" aria-pressed="${!!chosen&&among(chosen,k)}">${n}</button>`).join('')}</div>`:'')
   +`<div class="kf" role="group" aria-label="Event lines"><button class="ec" data-ev="c" aria-pressed="${EV.c}">Church events</button><button class="ew" data-ev="w" aria-pressed="${EV.w}">World events</button></div><div class="km">${marks}</div>`;
  $('key').scrollTop=at;$('key').classList.toggle('some',!!chosen);$('key').dataset.kind=kind;
  $('key2').innerHTML=(groups.length?`<div>${groups.map(([,n,c])=>`<span class="s" style="--c:${c}">${n}</span>`).join('')}</div>`:'')+`<div>${marks}<span class="ec">Church history</span><span class="ew">World history</span></div>`;
  $('lt').textContent=v==='people'?(st.pfam?on.length+' people: '+st.pfam.split(',').map(k=>FAMILIES[k]).join(', '):'All '+on.length+' people'):v==='revivals'?'The '+on.length+' revival moves':(st.show==='main'?'Major splits':'All churches and movements')+[...st.fam.split(',').map(k=>FAMILIES[k]),...(st.pos?st.pos.split(',').map(k=>k==='none'?'Not placed':DOCTRINES[st.by][1][k][0]):[]),st.reg&&REGIONS[st.reg]].filter(Boolean).map(q=>', '+q).join('')+` (${on.length})`;
  $('list').innerHTML=on.map(n=>`<li><button type="button" data-n="${n.id}"><i>${n.s<1?'4 BC':n.s}</i><span>${sign(n)}${esc(n.name)}</span></button></li>`).join('');
  size();overview();drawMap();draw()}
let auto=false; // Show was switched to all churches by a menu, not by the visitor
// widens the menus just enough for this church to be on the tree
function reveal(n){if(st.view==='people'&&!among(st.pfam,n.fam))st.pfam='';if(st.view!=='churches'||picks(n))return;if(!n.main)st.show='all';if(!among(st.fam,n.fam))st.fam='';if(!picks(n,{reg:''}))st.pos='';if(st.reg&&!n.reg.split(' ').includes(st.reg))st.reg='';auto=false}
function followLine(n,jump){st.follow[st.view]=n?n.id:'';render();if(n&&jump)goY(Math.min(L.id[n.id].y+BEND,L.H))}
function setView(v){if(!VIEWS[v])v='churches';const r=$('tree').getBoundingClientRect(),inTree=r.top<=0&&r.bottom>VH*.6,t=inv(posY()+L.y0),end=posY()>L.H-60;st.view=v;render();if(inTree)goYear(end?NOW:Math.max(t,T0()));$('t-'+v).scrollIntoView({block:'nearest',inline:'center'})}
const widest=val=>{if(val&&st.show==='main'){st.show='all';auto=true}else if(!st.fam&&!st.reg&&!st.pos&&auto){st.show='main';auto=false}};
$('tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b?.id==='btrip'){tripGo(0,0,1)}else if(b){const v=b.dataset.v;setView(v);try{history.replaceState(null,'','#'+v)}catch{}$('t-'+v).focus({preventScroll:true})}});
$('opts').addEventListener('change',e=>{
  if(e.target.type==='checkbox'){const k=e.target.value[3];EV[k]=e.target.checked;$('key').querySelector(`[data-ev=${k}]`).setAttribute('aria-pressed',EV[k]);hideCard();drawMap();draw();return}
  const id=e.target.id, val=e.target.value;
  if(id!=='find'){still=performance.now()+500; // a taller or shorter menu moves the page, which is not the visitor scrolling
    st[id]=val;if(id==='show')auto=false;if(id==='by')st.pos='';
    // a family or region is mostly made of smaller churches, so choosing one shows them all, and clearing it goes back
    else if(id!=='by')widest(val);
    render();$(id).focus({preventScroll:true});return}
  const q=val.trim().toLowerCase();if(!q)return followLine(null);
  const on=st.view==='churches'?CHURCHES:st.view==='people'?PEOPLE:L.nodes.filter(n=>n.on),n=on.find(n=>n.name.toLowerCase()===q)||on.find(n=>n.name.toLowerCase().includes(q));
  if(n){reveal(n);followLine(n,1);$('find').blur()}else{e.target.setCustomValidity('No name like that here.'+(st.view==='churches'?'':' Try another tab.'));e.target.reportValidity()}});
$('opts').addEventListener('input',e=>{if(e.target.setCustomValidity)e.target.setCustomValidity('')});
$('opts').addEventListener('click',e=>{const i=e.target.id;
  if(i==='clear'){followLine(null);$('find').focus({preventScroll:true})}
  if(i==='nof'){still=performance.now()+500;st.fam=st.reg=st.pos=st.pfam='';if(auto){st.show='main';auto=false}render();($('show')||$('find')).focus({preventScroll:true})}
  if(i==='fb'){still=performance.now()+500;st.more=!st.more;$('opts').className=st.more?'open':'';e.target.setAttribute('aria-expanded',st.more);tick()}});

// ---------- card ----------
// every entry by type: c a church, p a person, w a revival move. A card is always filled from here, so it is the same wherever it is opened.
const ALL={c:CHURCHES,p:PEOPLE,w:WAVES}, TAB={c:'churches',p:'people',w:'revivals'}, BY={}, KIDS={};
for(const [t,l] of Object.entries(ALL)){BY[t]=new Map(l.map(n=>(n.t=t,[n.id,n])));KIDS[t]=new Map(l.map(n=>[n.id,[]]));l.forEach(n=>{if(n.p)KIDS[t].get(n.p).push([n,n.k]);(n.more||[]).forEach(([m,k])=>KIDS[t].get(m)?.push([n,k]))})}
// the line on the tree in view, or the entry itself when it is not there
// today's leaders without a line on the People tree: a short card each, made from the church's own entry
BY.l=new Map();const heads=n=>Array.isArray(n.ld?.[1])?n.ld[1]:[]; // today's leaders by name; where no one person leads, that place holds a sentence instead
CHURCHES.forEach(n=>heads(n).forEach(([name,id,role,born,since,src,pic,by],k)=>{if(!id)BY.l.set(n.id+'-'+k,{t:'l',id:n.id+'-'+k,name,role,born,since,src,pic:pic||undefined,by,c:n.id,fam:n.fam,mk:n.mk})}));
const photo=n=>{const cr=n.pic&&CREDITS[n.pic[0]];return n.pic&&(n.pic[1]||cr)?`<p class="cr">${n.pic[1]?'Picture: '+esc(n.pic[1])+'. ':''}${cr?`<a href="https://en.wikipedia.org/wiki/File:${encodeURIComponent(cr[2])}" target="_blank" rel="noopener">Photo by ${esc(cr[0])}, ${cr[1]}</a>, cropped.`:''}</p>`:''};
function fillLeader(n){const c=BY.c.get(n.c),own=n.src==='p',harm=n.c==='lldm'&&c.cd;
  $('card').innerHTML=`<button id="close" aria-label="Close">×</button><div class="top">${picture(n,n.name,'')}<div><h2>${esc(n.name)}</h2>${n.born?`<p class="m">Born ${n.born}</p>`:''}</div></div><p class="big">${esc(n.role||'Leader')}</p><ul class="ties"><li><b>${/acting/.test(n.role)?'Acting leader of':'Leads'}</b> ${ref('c',n.c)}</li></ul><p>${n.since?`In this role since ${n.since}.`:'The year this role began is not confirmed yet.'}</p>${harm?`<p><b>⚠</b> ${esc(harm[0])} <a href="${esc(harm[2])}" target="_blank" rel="noopener">${esc(harm[1])}</a></p>`:''}<p class="m">Named as leader ${n.by?`by <a href="${esc(n.by[1])}" target="_blank" rel="noopener">${esc(n.by[0])}</a>`:'on Wikipedia in 2026'}. Leaders change, so check before you rely on this.</p>${practice(n)}${judged(n)}<div class="row">${n.by?`<a class="btn" href="${esc(n.by[1])}" target="_blank" rel="noopener">${esc(n.by[0])}</a>`:own?`<a class="btn" href="https://en.wikipedia.org/w/index.php?search=${encodeURIComponent(n.name)}" target="_blank" rel="noopener">Search Wikipedia</a>`:n.src==='l'?'<a class="btn" href="https://en.wikipedia.org/wiki/List_of_21st-century_religious_leaders" target="_blank" rel="noopener">Wikipedia: List of religious leaders</a>':`<a class="btn" href="${esc(c.url[0])}" target="_blank" rel="noopener">${esc(source(c))}</a>`}</div>${photo(n)}`;
  $('close').onclick=close}
const entry=(t,id)=>TAB[t]===st.view&&L.id[id]||BY[t].get(id), onTree=n=>TAB[n.t]===st.view&&!!L.id[n.id];
const tint=n=>n.id==='jesus'?GOLD:n.mk?.creed?.[0]==='o'?OUT:COL[n.fam];
const ref=(t,id)=>`<button class="xl" data-t="${t}" data-n="${id}">${esc(BY[t].get(id).name)}</button>`;
const initials=s=>{const w=s.replace(/\(.*?\)/g,'').split(/[\s-]+/).filter(x=>/^\p{Lu}/u.test(x)&&!/^(Jr\.|The|Saint)$/.test(x));return(w.length>1?w[0][0]+w[w.length-1][0]:s[0]).toUpperCase()};
const picture=(n,name,mini)=>n?.pic?`<span class="pic${mini}" ${mini?'aria-hidden="true"':`role="img" aria-label="${esc(n.pic[1]||n.name)}"`} style="background-image:url(p/${n.pic[0]/8|0}.webp);background-position:${n.pic[0]%8*100/7}% 0"></span>`:`<span class="pic none${mini}" style="--c:${n?tint(n):'#d3dbda'}" aria-hidden="true">${esc(initials(name))}</span>`;
// a leader: a button to that person's card, or plain words when the person has no card
const chip=([name,id,role])=>{const n=id&&(BY.p.get(id)||BY.l.get(id)),q=picture(n,name,' mini')+`<span>${esc(name)}${role?`<small>${esc(role)}</small>`:''}</span>`;return n?`<button class="who" data-t="${n.t}" data-n="${id}">${q}</button>`:`<div class="who">${q}</div>`};
const leaders=n=>{if(n.t!=='c')return'';const [a,b]=n.ld||[];
  return`<h3>Leaders</h3><p class="m">Key figures at the start</p>${!a?'<p>Not confirmed yet.</p>':typeof a==='string'?`<p>${esc(a)}.</p>`:`<div class="whos">${a.map(([x,i,y])=>chip([x,i,y?'by tradition':''])).join('')}</div>`}${typeof b==='string'?`<p class="m">Today</p><p>${esc(b)}.</p>`:b?`<p class="m">Today</p><div class="whos">${b.map(([x,i,o,,,,,by],k)=>chip([x,i||n.id+'-'+k,(o?o+'. ':'')+(by?'Named by '+by[0]:'Listed on Wikipedia in 2026')])).join('')}</div>`:''}`};
const revival=n=>{const v=n.rv, why=n.why||n.why0;return`<h3>Who led it</h3><div class="whos">${v.lead.map(chip).join('')}</div>${why?`<h3>What triggered it</h3><p>${esc(why)}</p>${unsure(n)}`:''}<h3>Its focus</h3><p>${esc(v.focus)}</p><h3>What took place</h3><ul class="did">${v.took.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><p class="m">Healings, visions and other wonders are given as people at the time reported them.</p><h3>Its impact</h3><p>${esc(v.impact)}</p><h3>Churches linked with it</h3><p class="refs">${v.ch.map(i=>ref('c',i)).join('')}</p>`};
// names in running text become buttons too, but only where it is certain who or what is meant
const ALIAS={luthm:'Luther',calv:'Calvin',zwin:'Zwingli',mela:'Melanchthon',whit:'Whitefield',wycl:'Wycliffe',seym:'Seymour',parh:'Parham',bran:'Branham',dowi:'Dowie',hagi:'Hagin',keny:'Kenyon',idah:'Idahosa',oyed:'Oyedepo',oyak:'Oyakhilome',adeb:'Adeboye',zinz:'Zinzendorf',spur:'Spurgeon',bonh:'Bonhoeffer',tynd:'Tyndale',cran:'Cranmer',wigg:'Wigglesworth',bhen:'Bhengu',osay:'Osayi',kumu:'Kumuyi',hus:'Hus',lero:'Le Roux'}, ALSO=[['c','afm','AFM'],['c','zcc','ZCC'],['c','ngk','NGK'],['c','mora','Moravians'],['w','w9','Azusa Street'],['w','w4','Reformation']];
const SHARED=/^(Peter|Paul|Mark|Luke|Thomas|Titus|Timothy|Barnabas|Dominic|Patrick|Ambrose|Clement|Finnian|Aidan|Columba|Jesus|Bede)$/;
const LEAD=/(?:^|[\s(“‘])(\p{Lu}[\p{L}’.]*) $/u, FREE=/^(When|In|After|And|But|The|By|For|Both|With|From|Then|Later|Like|While|As|Before|Since|At|On|To|Pastor|Bishop|Apostle|Archbishop|Prophet|Evangelist|Dr\.?|Rev\.?|Under|Where|Some|Many|Others|Pope|It|Its|His|Her|Their|Today|Although|Though|If|That|This|Until|Through|Even|Here|He|She|They)$/;
let NAMES=null, FIND=null;
function names(){const m=new Map(),twice=new Set(),add=(s,t,id)=>{if(m.has(s)&&(m.get(s)[0]!==t||m.get(s)[1]!==id))twice.add(s);else m.set(s,[t,id])};
  PEOPLE.forEach(n=>{if(!SHARED.test(n.name)&&(n.name.includes(' ')||n.name.length>4))add(n.name,'p',n.id)});
  // a church only by a name of two or more words with capitals, because words such as Baptist or Reformed mean many churches
  CHURCHES.forEach(n=>{const s=n.name.replace(/ \([^)]*\)$/,'');if(s===n.name&&(s.match(/(^|[\s-])\p{Lu}/gu)||[]).length>1&&!/^(The|Old|New) /.test(s))add(s,'c',n.id)});
  BY.l.forEach(n=>{if(/^\p{Lu}[\p{L}.’-]+ .*\p{Ll}{2}/u.test(n.name)&&!/^(Pope|Metropolitan|Brother) /.test(n.name))add(n.name,'l',n.id)});
  twice.forEach(s=>m.delete(s));
  for(const [id,s] of Object.entries(ALIAS))if(!m.has(s))m.set(s,['p',id]);ALSO.forEach(([t,id,s])=>m.set(s,[t,id]));
  NAMES=m;FIND=new RegExp('(?<![\\p{L}\\d-])('+[...m.keys()].sort((a,b)=>b.length-a.length).map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')(?![\\p{L}\\d-])','gu')}
function crossLink(self){if(!FIND)names();
  const c=$('card'),done=new Set(self?[self.t+self.id]:[]),w=document.createTreeWalker(c,NodeFilter.SHOW_TEXT,{acceptNode:q=>q.parentElement.closest('a,button,h2,h3,h4,.qs,.cr,.v,.m,.kind,.who,.pic,.ties,.off')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}),all=[];
  while(w.nextNode())all.push(w.currentNode);
  for(const q of all){const s=q.data,f=document.createDocumentFragment();let at=0;
    for(const m of s.matchAll(FIND)){const [t,id]=NAMES.get(m[1]),end=m.index+m[1].length,a=LEAD.exec(s.slice(0,m.index));
      if(done.has(t+id)||id==='zcc'&&/^ in Zimbabwe/.test(s.slice(end))||id==='ag'&&(/^ in (?!the United)/.test(s.slice(end))||/^aog/.test(self?.id||'')) // other countries have churches of the same name
        ||a&&!FREE.test(a[1])||/^(?:’s)? \p{Lu}/u.test(s.slice(end))&&!/^’s/.test(s.slice(end)))continue;
      done.add(t+id);f.append(s.slice(at,m.index));const b=document.createElement('button');b.className='xl';b.dataset.t=t;b.dataset.n=id;b.textContent=m[1];f.append(b);at=end}
    if(at){f.append(s.slice(at));q.replaceWith(f)}}}
// the cards opened one from another: Back goes through them in turn
let trail=[], here=null, nav=false;
function linkUp(self,redo){here=redo;if(!nav)trail=[];crossLink(self);if(trail.length)$('close').insertAdjacentHTML('beforebegin','<button id="back">‹ Back</button>')}
function visit(open){trail.push({redo:here,top:$('card').scrollTop});nav=true;open();nav=false}
function goBack(){const q=trail.pop();if(!q)return;nav=true;q.redo();nav=false;$('card').scrollTop=q.top}
// jumps to the line in its own tab
function showOnTree(t,id){const v=TAB[t],n=BY[t].get(id);if(st.view!==v){st.view=v;try{history.replaceState(null,'','#'+v)}catch{}}reveal(n);followLine(n,1);$('t-'+v).scrollIntoView({block:'nearest',inline:'center'});$('t-'+v).focus({preventScroll:true})}
let cardOf=null, from=null;
const where=i=>esc(PLACES[i][0]+(PLACES[i][0]===PLACES[i][1]?'':', '+PLACES[i][1]));
const hideCard=()=>{const back=!$('card').hidden&&$('card').contains(document.activeElement)&&from;cardOf=shown=dec=evOn=null;W.event=null;trail=[];here=null;$('card').hidden=true;if(mark){mark='';setHash(base())}if(back&&back.isConnected)back.focus({preventScroll:true})};
const close=()=>{hideCard();tick()};
// ---------- links ----------
// The address always says what is open: a tab, a card (#people/luthm) or a stop on a journey (#journey/azusa/3).
const SITE='https://albertthedove.github.io/church-history-tree/';
const setHash=h=>{try{history.replaceState(null,'','#'+h)}catch{}}, base=()=>trip?tripAt():st.view, addr=n=>(TAB[n.t]||'leaders')+'/'+n.id;
let mark=''; // the card that the address names
const COPY='<button class="cp">Copy link</button>';
async function copyLink(h,b){const url=SITE+'#'+h;
  if(matchMedia('(pointer:coarse)').matches&&navigator.share)try{return await navigator.share({title:document.title,url})}catch(e){if(e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(url);b.textContent='Link copied';setTimeout(()=>{b.textContent='Copy link'},2500)}
  catch{const i=document.createElement('input');i.readOnly=true;i.value=url;i.className='cpi';i.setAttribute('aria-label','Link to copy');b.replaceWith(i);i.focus();i.select()}}
// opens what an address names. Returns false when it names nothing here.
function openHash(h){const [a,id,k]=h.split('/');
  if(a==='journey'){const j=JOURNEYS.findIndex(q=>q.id===id);if(j<0)return false;tripGo(j,Math.max(0,Math.min(JOURNEYS[j].stops.length-1,(+k||1)-1)));return true}
  const t=a==='leaders'?'l':Object.keys(TAB).find(q=>TAB[q]===a),n=t&&id&&BY[t].get(id);if(!n)return false;
  if(t==='l')goYear(NOW);else showOnTree(t,id);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{draw();const m=entry(t,id),b=pool.get(m)?.getBoundingClientRect(),x=leftW()+viewW()/2;openCard(m,b||{left:x,right:x,width:0,top:VH*.4,bottom:VH*.4},null,1)}));return true}
// ---------- guided journeys ----------
const isC=()=>st.view==='churches', stop=()=>JOURNEYS[trip.j].stops[trip.i], tripAt=()=>`journey/${JOURNEYS[trip.j].id}/${trip.i+1}`;
function tripGo(j,i,smooth){
  const J=JOURNEYS[j], s=J.stops[i], last=J.stops.length-1;trip={j,i};hideCard();legend(false);
  if(!isC()||st.follow.churches!==J.follow||st.fam||st.reg||st.pos||!picks(BY.c.get(s.c))){st.view='churches';st.fam=st.reg=st.pos='';reveal(BY.c.get(s.c));st.follow.churches=J.follow;render()}
  $('trip').innerHTML=`<button id="trx" aria-label="Leave this journey">×</button><p class="m">${esc(J.title)}. Stop ${i+1} of ${last+1}</p><div class="bar" aria-hidden="true"><i style="width:${(i+1)/(last+1)*100}%"></i></div><h2 id="trt" tabindex="-1">${esc(s.h)}</h2><p class="when">${fy(s.y)}</p><p>${esc(s.t)}</p>${s.v?`<p class="v">${esc(s.v[0])}<cite>${esc(s.v[1])}, KJV</cite></p>`:''}<p class="m"><a href="${esc(s.u[1])}" target="_blank" rel="noopener">${esc(s.u[0])}</a></p><div class="row"><button id="trb"${i?'':' disabled'}>‹ Back</button><button id="trn" class="btn">${i<last?'Next ›':'Finish'}</button><button id="trc">Card: ${esc(BY.c.get(s.c).name)}</button>${COPY}</div>`;
  $('trip').hidden=false;if(phone())refit();$('trip').scrollTop=0;setHash(tripAt());if(phone())menu(false);
  $('trx').onclick=tripEnd;$('trb').onclick=()=>tripGo(j,i-1,1);$('trn').onclick=()=>i<last?tripGo(j,i+1,1):tripEnd();$('trip').querySelector('.cp').onclick=e=>copyLink(tripAt(),e.target);
  $('trc').onclick=()=>{const r=$('trip').getBoundingClientRect();from=$('trc');openCard(entry('c',s.c),{left:r.left-200,right:r.left-200,width:0,top:r.top+60,bottom:r.top+60},null,1)};
  goYear(s.y+(s.y<1500?12:4),smooth);tick();$('trt').focus({preventScroll:true})}
function tripEnd(){trip=null;$('trip').hidden=true;if(phone())refit();followLine(null);setHash(st.view);$('btrip').focus({preventScroll:true})}
const link=n=>KIND[n.k][n.t==='p'?1:0]||KIND[n.k][0]||KIND[n.k][1];
const cite=n=>`<p class="m">Source: <a href="${esc(n.mo[2])}" target="_blank" rel="noopener">${esc(n.mo[1])}</a></p>`;
const unsure=n=>n.mo&&n.k!=='x'?cite(n):n.wu?'<p class="m">Some names or dates in this reason are not in the linked article, so treat them as less certain.</p>':'';
// how the line stands against the creed, and any harm on record, each with its source
const judged=n=>{const src=a=>` <a href="${esc(a[1])}" target="_blank" rel="noopener">${esc(a[0])}</a>`;
  if(n.t==='w'||n.id==='jesus')return'';const per=n.t==='p'||n.t==='l',all4=Object.values(n.mk||{}),lent=all4.filter(a=>a[5]||n.t==='l');
  // whose teaching an answer is, when it is not the card's own
  const whose=a=>{const c=a[5]||n.t==='l'&&n.c;return c?`<p class="m">This is what ${ref('c',c)} teaches${a[4]?', as part of a wider tradition: '+esc(a[4]):''}.</p>`:a[4]?`<p class="m">This is the teaching of a whole tradition: ${esc(a[4])}.</p>`:''};
  return`<h3>${per&&lent.length===all4.length&&all4.length?'What the church holds':'What it holds'}</h3>${per&&lent.length?`<p class="m">${lent.length===all4.length?'These answers are':'Some of these answers are'} what the church teaches, not a check of this person’s own words.</p>`:''}<div class="qs">${Object.keys(BOX).map(k=>{const a=n.mk?.[k],v=ans(n,k);return`<details class="q ${v==='?'?'u':v}"${k==='creed'&&a&&'od'.includes(a[0])?' open':''}><summary><span>${BOX[k]}</span><b>${k==='creed'&&a?.[0]==='o'?'⊘ No':k==='creed'&&a?.[0]==='d'?'◇ Disputed':ANS[v]}</b></summary><p class="m">${ASK[k]}.</p><p>${a?esc(a[1])+src(a.slice(2)):'I have not found a clear source for this yet.'}</p>${a?whose(a):''}</details>`}).join('')}</div>`
   +(n.cd?`<div class="mk h"><b>⚠ Serious harm on record</b><p>${esc(n.cd[0])}${src(n.cd.slice(1))}</p></div>`:'')};
// what a church believes and does, in a free summary, with verses to weigh it by
const practice=m=>{const cid=m.t==='l'?m.c:m.pc,n=m.pr?m:cid&&CHURCHES.find(x=>x.id===cid)||m;return n.pr?`${n===m?'<h3>What they believe and practise</h3>':`<h3>What the church believes and practises</h3><p class="m">This is the teaching and practice of ${ref('c',cid)}, not a check of this person’s own words.</p>`}${n.pr[0].map(q=>`<p>${esc(q)}</p>`).join('')}${n.pr[1].length?`<details class="q"><summary><span>Bible verses on these subjects</span></summary>${n.pr[1].map(v=>`<p class="v">“${esc(v[0])}”</p><p class="m">${esc(v[1])}, KJV</p>`).join('')}<p class="m">Chosen for this page, so that you can compare for yourself.</p></details>`:''}<details class="q"><summary><span>Sources for this summary</span></summary>${n.pr[2].map(a=>`<p class="m"><a href="${esc(a[1])}" target="_blank" rel="noopener">${esc(a[0])}</a></p>`).join('')}</details>`:''};
const source=n=>n.url[1]?(/^https:\/\/en\.wikipedia/.test(n.url[0])?'Wikipedia'+(n.url[1].replace(/^Wikipedia: /,'').toLowerCase()===n.name.toLowerCase()?'':': '+n.url[1].replace(/^Wikipedia: /,'')):n.url[1]):'Search Wikipedia';
// how many lines in the full set come straight out of a line, and how many more through those. Links that are not confirmed do not count.
const NEXT=new Map();for(const l of [CHURCHES,PEOPLE]){const m=new Map(l.map(n=>[n.id,new Set]));l.forEach(n=>{if(n.p&&n.k!=='x'&&!n.nl)m.get(n.p)?.add(n.id);(n.more||[]).forEach(([q,k])=>{if(!'xjw'.includes(k))m.get(q)?.add(n.id)})});NEXT.set(l===PEOPLE?'p':'c',m)}
const reached=n=>{const m=NEXT.get(n.t),seen=new Set([n.id]),q=[n.id];while(q.length)for(const k of m.get(q.pop())||[])if(!seen.has(k)){seen.add(k);q.push(k)}const a=m.get(n.id)?.size||0;return[a,seen.size-1-a]};
// how big a church is and how far a person or church reached, with where the figure comes from
const WHY={B:'it began a new branch',L:'it is among the largest in its country or in the world',S:'it clearly shaped other churches',N:'it helps to show the newer churches of recent years'};
const whyHere=n=>{
  const P=n.t==='p';if(n.t==='w'||n.id==='jesus')return'';const row=(h,t)=>t?`<li><b>${h}</b><span>${t}</span></li>`:'', up=s=>esc(s[0].toUpperCase()+s.slice(1));
  const src=t=>`<a href="${/^https:/.test(t)?esc(t.split(' ')[0]):'https://en.wikipedia.org/wiki/'+encodeURIComponent(t.replace(/ /g,'_'))}" target="_blank" rel="noopener">${/^https:/.test(t)?esc(t.slice(t.indexOf(' ')+1)):'Wikipedia'}</a>`;
  const fig=(s,y,o,t)=>s&&up(s)+(y?` (${y})`:'')+(o==='o'?', by its own count':'')+'. '+src(t);
  const [w,s,y,o,t]=n.big||[''], [a,b]=reached(n), now=new Date().getFullYear(), yrs=(n.e||now)-n.s;
  const list=row('Years',P&&!n.nd&&!n.ed&&yrs>0?(n.e?`About ${yrs} years of Christian work or public life, ${fy(n.s)} to ${fy(n.e)}`:`About ${yrs} years so far, since ${fy(n.s)}`):'')
    +row('Size',fig(s,y,o,t)||(P?'':'Not found yet'))+row('Reach',n.rch?fig(...n.rch):'')+row('Impact',n.imp?esc(n.imp):'')
    +row('On this tree',a?`${a} ${P?(a>1?'people were':'person was')+' shaped directly by this one':(a>1?'churches or movements':'church or movement')+' came directly out of this one'}${b?`, and ${b} more through them`:''}`:'')
    +row('Why it is here',w?up([...w].map(k=>WHY[k]).join(' and ')):'');
  return list&&`<h3>Size and influence</h3><ul class="si">${list}</ul>`};
// Where circles overlap, the card of the one that was hit also lists the others, so that each can be reached.
const crowd=(n,q)=>{const l=(q.near||[]).filter(m=>m!==n);return l.length?`<h3>${l.length===1?'Another circle':l.length+' more circles'} at this spot</h3><ul class="tl ten">${l.map(m=>`<li><b>${fy(m.s)}</b><button data-f="${m.id}" style="--c:${colour(m)}">${esc(m.name)}</button></li>`).join('')}</ul>`:''};
// a short card for one point on a line: why it split off, or one event
function fillPoint(n,q){
  const p=BY[n.t].get(n.p), e=q.why?null:n.ev[q.i];
  $('card').innerHTML=`<button id="close" aria-label="Close">×</button>${e?`<h2>${e[0]}</h2><p class="big">${esc(e[1])}</p><p class="m">On the line of ${ref(n.t,n.id)}${e[2]===undefined?'':'. '+where(e[2])}</p>`
    :`<h2>${esc(n.name)}</h2><p class="m">${fy(n.s)}. ${link(n)} ${ref(n.t,p.id)}.</p><h3>${n.k==='b'||n.k==='d'?'What the split was about':'Why it happened'}</h3><p>${esc(n.why)}</p>${unsure(n)}${crowd(n,q)}`}<div class="row"><button id="more">More about ${esc(n.name)}</button><a class="btn" href="${esc(n.url[0])}" target="_blank" rel="noopener">${esc(source(n))}</a></div>`;
  $('close').onclick=close;$('more').onclick=()=>visit(()=>openCard(n,null,null,1))}
function fill(n){
  const t=n.t, at=BY[t], i=t==='p'?1:0, p=at.get(n.p);
  const name=(m,k)=>`<li><b>${KIND[k][i]||KIND[k][0]||KIND[k][1]}</b> ${ref(t,m)}</li>`;
  const ties=[...(p?[n.k==='x'&&n.mo?`<li><b>Placed in the stream of</b> ${ref(t,n.p)}</li>`:name(n.p,t==='w'?'g':n.k)]:[]),...(n.more||[]).map(([m,k])=>name(m,k))].join('');
  const led=KIDS[t].get(n.id).slice().sort((a,b)=>(b[0].main||0)-(a[0].main||0)||a[0].s-b[0].s), few=led.slice(0,8).sort((a,b)=>a[0].s-b[0].s);
  const when=t==='p'?n.life:(n.s<200||t==='w'?'From about ':'From ')+fy(n.s)+(n.e?' to '+fy(n.e):'');
  let pos='';if(t==='c'&&st.by!=='family'){const d=DOCTRINES[st.by],c=placed(n);pos=`<p><b>${d[0]}:</b> ${c?c[0]:'not placed'}.</p>`}
  const flags=[n.nd&&'Start date still to be confirmed.',n.ed&&'The year this work ended is not known, so where the line ends is a guess.',n.nl&&(p?`The link to ${esc(p.name)} is not confirmed on Wikipedia, so treat it as provisional.`:'')].filter(Boolean).join(' ');
  const away=!onTree(n)||trail.length||nav;
  $('card').innerHTML=`<button id="close" aria-label="Close">×</button><div class="top">${picture(n,n.name,'')}<div><h2>${esc(n.name)}</h2><p class="m">${when}${n.pl===undefined?'':'<br>'+where(n.pl)}</p></div></div>${n.rv?`<p class="big">${esc(n.rv.kind)}</p>`:''}${ties?`<ul class="ties">${ties}</ul>`:''}${pos}${n.verse?`<p class="v">${n.verse}</p>`:''}${n.rv?`<p class="m">${n.rv.used?esc(n.rv.used):'This verse was chosen for this page, because it fits the move.'}</p>`:''}<p>${n.text}</p>${n.story?`<p>${esc(n.story[0])}</p>${n.story[2]?`<p class="m">Source: <a href="${esc(n.story[2])}" target="_blank" rel="noopener">${esc(n.story[1])}</a></p>`:''}`:''}${practice(n)}${leaders(n)}${n.rv?revival(n):''}${judged(n)}${n.mo&&n.k==='x'?`<h3>Who shaped them</h3><p>${esc(n.mo[0])}</p>${cite(n)}`:''}${n.why&&!n.rv?`<h3>${n.k==='b'||n.k==='d'?'What the split was about':'How the link came about'}</h3><p>${esc(n.why)}</p>${unsure(n)}`:''}${n.ev?`<h3>Timeline</h3><ul class="tl">${n.ev.map(e=>`<li><b>${e[0]}</b><span>${esc(e[1])}</span></li>`).join('')}</ul>`:''}${whyHere(n)}${led.length?`<h3>Leads on to</h3><ul class="ties next">${few.map(([k,q])=>`<li>${ref(t,k.id)} <span class="m">${KIND[q][2]}</span></li>`).join('')}</ul>${led.length>few.length?`<p class="m">and ${led.length-few.length} more</p>`:''}`:''}${flags?`<p class="m">${flags}</p>`:''}<div class="row"><a class="btn" href="${esc(n.url[0])}" target="_blank" rel="noopener">${esc(source(n))}</a>${away?'<button id="sh">Show on the tree</button>':follow()===n?'':'<button id="fl">Follow this line</button>'}${COPY}</div>${photo(n)}`;
  $('close').onclick=close;if($('sh'))$('sh').onclick=()=>showOnTree(t,n.id);
  if($('fl'))$('fl').onclick=()=>{const below=$('tree').getBoundingClientRect().bottom<VH*.6;followLine(n,below||n.ye<posY())}}
// on a phone every card is a sheet: from the bottom when upright, on the right when the phone lies on its side
const inTree=()=>{const q=$('jump').getBoundingClientRect();return q.top<VH&&q.bottom>0};
const floor=()=>VH-(inTree()?$('jump').offsetHeight+stripH():0);
const sheet=f=>side2()?`right:${inTree()&&!trip?worldW():0}px;left:auto;top:0;bottom:${VH-floor()}px;width:min(360px,50vw);max-height:none;border-radius:16px 0 0 16px`
  :`left:0;right:0;bottom:${VH-floor()}px;width:auto;max-height:${Math.min(VH*f,floor()-64)}px;border-radius:16px 16px 0 0`;
// at: the place on screen it belongs to, or nothing to stay where the card is now. q: one point of the line, or nothing for the whole story.
function openCard(n,at,q,keys){
  const c=$('card'), old=c.getBoundingClientRect(), mine=onTree(n);
  cardOf=n;dec=evOn=null;W.auto=true;W.event=mine&&q&&!q.why?n.ev[q.i]:null;n.t==='l'?fillLeader(n):q?fillPoint(n,q):fill(n);linkUp(n,Object.assign(()=>openCard(entry(n.t,n.id),null,q,1),{near:q&&q.near}));c.hidden=false;c.scrollTop=0;c.style.cssText='';
  const base=VH;
  if(phone())c.style.cssText=sheet(.6);
  else if(!at)c.style.cssText=`left:${Math.max(8,Math.min(VW-c.offsetWidth-8,old.left))}px;top:${Math.max(8,Math.min(base-c.offsetHeight-8,old.top))}px`;
  else{const w=c.offsetWidth,h=c.offsetHeight,lim=inTree()?VW-worldW():VW,x=Math.max(8,Math.min(lim-w-8,at.left+at.width/2-w/2)),up=at.top-h-10,dn=at.bottom+10;
    const y=up>=8?up:dn+h<base-8?dn:null;
    if(y!==null)c.style.cssText=`left:${x}px;top:${y}px`;
    else{const right=at.right+12+w<lim;c.style.cssText=`left:${right?at.right+12:Math.max(8,at.left-w-12)}px;top:${Math.max(8,Math.min(base-h-8,at.top-h/2))}px`}}
  if(keys)($('back')||$('close')).focus({preventScroll:true});
  if(!q&&BY[n.t].has(n.id)){mark=addr(n);setHash(mark)}
  shown=mine?n:null;forkOn=mine&&q&&q.why?n:null;if(forkOn)showFork(n);tick()}
// On a phone the card can lie over the circle it belongs to. The tree then moves until the circle stands beside the card.
let nudge=0;for(const k of['pointerdown','wheel','keydown'])addEventListener(k,()=>clearTimeout(nudge),{passive:true,capture:true}); // the reader's own move always wins
function showFork(n,tries=4){clearTimeout(nudge);if(!phone())return;const q=forks.find(o=>o.n===n);if(!q||!G0)return;const s=sg.getBoundingClientRect(),r=$('card').getBoundingClientRect(),x=q.x+s.left,Y=q.Y+s.top;
  if(side2()){if(x>r.left-26)pan(x-r.left+40)}else if(Y>r.top-24){still=performance.now()+(calm()?200:900);scrollBy({top:Y-r.top+30,behavior:calm()?'auto':'smooth'});if(tries)nudge=setTimeout(()=>{if(shown===n&&forkOn===n&&!$('card').hidden)showFork(n,tries-1)},700)}} // the rows of names can change on the way, so it looks again until the circle is clear
// the card for ten years: everything that began in them, and how that compares
const HOW={b:'broke away',d:'came from a split',g:'grew out of another',r:'began as a renewal',i:'were inspired by another',p:'were planted',u:'united with Rome',s:'became self-governing or succeeded',m:'came from a union',t:'were taught or mentored',c:'came to faith through another',w:'worked with another',x:'have no confirmed mentor',j:'joined'};
const span=d=>d+10>NOW?`${fy(d)} to ${NOW}`:d<1000?`AD ${d||1} to ${d+9}`:`${d} to ${d+9}`, short=d=>(d<1000?'AD ':'')+d+'s', count=d=>L.tens.get(d)?.l.length||0;
function openTen(d,keys){
  const q=L.tens.get(d)||{l:[],on:0}, v=st.view, one=q.l.length===1, what=v==='people'?one?'person':'people':v==='revivals'?one?'move':'moves':one?'church or movement':'churches and movements', c=$('card'), first=Math.floor(T0()/10)*10, last=Math.floor(NOW/10)*10;
  const how={};q.l.forEach(n=>{how[n.k]=(how[n.k]||0)+1});const nd=q.l.filter(n=>n.nd).length, near=[d-10,d+10].filter(e=>e>=first&&e<=last);
  cardOf=shown=evOn=null;W.event=null;dec=d;W.auto=true;
  c.innerHTML=`<button id="close" aria-label="Close">×</button><h2>${span(d)}</h2><p class="big">${q.l.length||'No'} ${q.l.length?what:v==='people'?'people':v==='revivals'?'moves':'churches or movements'} ${v==='people'?'joined the tree':'began'}</p>
   <p class="m">${near.map(e=>`${short(e)}: ${count(e)}`).join('. ')}.${q.on<q.l.length?` ${q.on||'None'} of the ${q.l.length} ${q.on===1?'is':'are'} on the tree in this test version.`:''}</p>
   ${q.l.length>1&&v!=='revivals'?`<p>${Object.entries(how).sort((a,b)=>b[1]-a[1]).map(([k,n])=>n+' '+(n===1?HOW[k].replace(/^were /,'was ').replace(/^have /,'has '):HOW[k])).join(', ')}.</p>`:''}
   ${q.l.length?`<ul class="tl ten">${q.l.map(n=>`<li><b>${fy(n.s)}</b>${L.id[n.id]?`<button data-t="${L.id[n.id].t}" data-n="${n.id}" style="--c:${colour(L.id[n.id])}">${esc(n.name)}</button>`:`<span class="off">${esc(n.name)}</span>`}</li>`).join('')}</ul>`:''}
   ${nd?`<p class="m">${nd} of these dates ${nd===1?'is':'are'} not confirmed.</p>`:''}
   <div class="row">${near.map(e=>`<button data-d="${e}">${e<d?'‹ ':''}${short(e)}${e>d?' ›':''}</button>`).join('')}</div>
   ${L.busy.length?`<h3>Busiest decades in this view</h3><div class="row">${L.busy.map(b=>`<button data-d="${b.d}"${b.d===d?' aria-current="true"':''}>${short(b.d)}: ${b.l.length}</button>`).join('')}</div>`:''}`;
  linkUp(null,()=>openTen(d,1));c.hidden=false;c.scrollTop=0;const base=VH-$('jump').offsetHeight-stripH(), bar=barB();
  c.style.cssText=phone()?sheet(.5):`left:${leftW()+10}px;top:${bar+10}px;width:310px;max-height:${base-bar-20}px`;
  $('close').onclick=close;if(keys)$('close').focus({preventScroll:true});tick()}
$('card').addEventListener('click',e=>{const a=e.target.closest('[data-n]'),b=e.target.closest('[data-d]');
  if(e.target.closest('.cp'))copyLink(mark,e.target);
  else if(e.target.closest('#back'))goBack();
  else if(e.target.closest('[data-f]')){const m=L.id[e.target.closest('[data-f]').dataset.f],near=here.near;if(m)visit(()=>openCard(m,null,{why:1,n:m,near},1))}
  else if(a){const {t,n}=a.dataset;visit(()=>openCard(entry(t,n),null,null,1))}
  else if(e.target.closest('[data-e]')){const i=+e.target.closest('[data-e]').dataset.e;goYear(Math.min(NOW,EVENTS[i].y+(EVENTS[i].y<1500?25:8)));openEvent(i,1)}
  else if(b){const d=+b.dataset.d;goYear(Math.min(NOW,d+10));openTen(d,1)}});
// the card for a major event: what happened, what followed from it, and which lines began just before and after
function openEvent(i,keys){
  const e=EVENTS[i], v=st.view, span=e.y<1000?100:e.y<1500?50:25, c=$('card'), near=L.nodes.filter(n=>n.on&&n.p), old=near.filter(n=>n.s<e.y&&n.s>=e.y-span), young=near.filter(n=>n.s>=e.y&&n.s<=e.y+span);
  const list=(l,t)=>{const k=l.slice().sort((a,b)=>(b.main||0)-(a.main||0)||Math.abs(a.s-e.y)-Math.abs(b.s-e.y)).slice(0,5).sort((a,b)=>a.s-b.s);return`<h4>${t}: ${l.length||'none'}</h4>${k.length?`<ul class="tl ten">${k.map(n=>`<li><b>${fy(n.s)}</b><button data-t="${n.t}" data-n="${n.id}" style="--c:${colour(n)}">${esc(n.name)}</button></li>`).join('')}</ul>${l.length>k.length?`<p class="m">and ${l.length-k.length} more</p>`:''}`:''}`};
  const step=d=>{for(let j=i+d;EVENTS[j];j+=d)if(EV[EVENTS[j].k]&&EVENTS[j].y>=T0())return j;return-1}, a=step(-1), b=step(1);
  cardOf=shown=dec=null;W.event=null;evOn=i;W.auto=true;
  c.innerHTML=`<button id="close" aria-label="Close">×</button><p class="kind ${e.k}">${e.k==='c'?'Church history':'World history'}</p><h2>${esc(e.n)}</h2><p class="m">${fy(e.y)}. ${where(e.pl)}</p><p>${esc(e.t)}</p><h3>What it led to in the church</h3><p>${esc(e.c)}</p><h3>What it led to in the wider world</h3><p>${esc(e.w)}</p>${e.d?`<h3>What to be careful with</h3><p>${esc(e.d)}</p>`:''}
   <h3>${v==='people'?'People':v==='revivals'?'Moves':'Churches'} that ${v==='people'?'joined the tree':'began'} around it</h3>${list(old,`In the ${span} years before`)}${list(young,`In the ${span} years after`)}<p class="m">Being close in time does not prove that one caused the other.</p>
   <div class="row">${a<0?'':`<button data-e="${a}">‹ ${EVENTS[a].y}</button>`}${b<0?'':`<button data-e="${b}">${EVENTS[b].y} ›</button>`}<a class="btn" href="${esc(e.u[0])}" target="_blank" rel="noopener">Wikipedia</a></div>`;
  linkUp(null,()=>openEvent(i,1));c.hidden=false;c.scrollTop=0;const base=VH-$('jump').offsetHeight-stripH(), bar=barB(), lim=VW-worldW();
  c.style.cssText=phone()?sheet(.56):`left:${lim-Math.min(380,VW-16)-10}px;top:${bar+10}px;max-height:${base-bar-20}px`;
  $('close').onclick=close;if(keys)$('close').focus({preventScroll:true});tick()}
$('evs').addEventListener('click',e=>{const a=e.target.closest('[data-e]');if(!a||moved)return;const i=+a.dataset.e;if(evOn===i)return close();openEvent(i,!e.detail);from=a});
$('evs').addEventListener('focusin',e=>{if(e.target.matches(':focus-visible')){evHot=+e.target.dataset.e;tick()}});$('evs').addEventListener('focusout',()=>{evHot=null;tick()});
const evAt=e=>{const y=e.clientY-sg.getBoundingClientRect().top;if(!G0||e.clientX<G0.mw||e.clientX>G0.w)return null;let b=null,d=7;evHits.forEach(([Y,i])=>{const q=Math.abs(Y-y);if(q<d){d=q;b=i}});return b};
const setEv=i=>{if(i!==evHot){evHot=i;tick()}};
const rul=$('ruler'), tenAt=e=>{const y=e.clientY-rul.getBoundingClientRect().top+topH()-G0.py+G0.y;if(y<0||y>S(NOW+1)-L.y0)return null;return Math.floor(inv(y+L.y0)/10)*10};
rul.addEventListener('click',e=>{const d=tenAt(e);if(d===null||d===dec)return close();from=rul;openTen(d)});
rul.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();from=rul;openTen(Math.floor(Math.min(NOW,Math.max(T0(),inv(posY()+L.y0)))/10)*10,1)}});
rul.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const d=tenAt(e);if(d!==decHot){decHot=d;tick()}});
rul.addEventListener('pointerleave',()=>{decHot=null;tick()});
// A click on a name opens its card. Names are buttons and not links, so nothing can open Wikipedia except the link in the card.
for(const box of[$('names'),$('list'),$('wl')])box.addEventListener('click',e=>{const a=e.target.closest('[data-n]');if(!a||moved)return;
  const n=L.id[a.dataset.n];if(cardOf===n)return close();from=a;openCard(n,a.getBoundingClientRect(),null,!e.detail)});
// the event mark or splitting point under the pointer
// A circle wins over the marks, words and lines around it, and on a touch screen it answers to a finger that lands beside it.
const hitAt=e=>{const r=sg.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let b=null,d=1;for(const q of hits){const u=Math.max(0,Math.abs(x-q.x)-(q.w||0))/(q.w?6:q.r),v=(y-q.Y)/q.r,k=q.why?Math.max(0,Math.hypot(x-q.x,y-q.Y)-10)/(q.r-10)+Math.hypot(x-q.x,y-q.Y)*1e-4:Math.hypot(u,v)+.01;if(k<d){d=k;b=q}}return b};

// ---------- moving around ----------
let drag=null, moved=false;
function pan(dx){const y=posY();if(L.half[Math.min(L.R-1,y/ROW|0)]*2*Z<viewW()-60&&!cam.off&&!cam.path)return;const h=L.half[Math.min(L.R-1,y/ROW|0)];aim(Math.max(-h,Math.min(h,camX(y)+dx/Z)))}
function aim(x){ // hold the nearest living line, so scrolling through time stays with it
  const y=posY();let b,d=1e9;L.nodes.forEach(n=>{if(n.y>y||n.ye<y)return;const q=Math.abs(X(n,y)-x);if(q<d){d=q;b=n}});
  if(!b)b=L.root;cam={path:chain(b),off:x-X(tip(chain(b),y),y)};tick()}
const sg=$('stage');
sg.addEventListener('pointerdown',e=>{moved=false;if(e.button||e.target.closest('#map,#ruler,#world,#jump,#key,#trip,button:not(.n)'))return;drag={x:e.clientX,y:e.clientY,id:e.pointerId}});
addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x;if(!moved&&Math.abs(dx)<(e.pointerType==='touch'?12:6))return;if(!moved){moved=true;hideCard();sg.classList.add('drag')}pan(-dx);drag.x=e.clientX;
  if(e.pointerType==='mouse'){scrollBy(0,drag.y-e.clientY);drag.y=e.clientY}});
const drop=()=>{drag=null;sg.classList.remove('drag');setTimeout(()=>{moved=false},0)};
addEventListener('pointerup',drop);addEventListener('pointercancel',drop);
sg.addEventListener('dragstart',e=>e.preventDefault());
sg.addEventListener('wheel',e=>{if(e.altKey&&!e.target.closest('#world,#trip')){e.preventDefault();const Y=e.clientY-$('cv').getBoundingClientRect().top;stretch(V*Math.exp(-Math.max(-60,Math.min(60,e.deltaY))*.01),yearAt(Y),Y);return}if(e.ctrlKey&&!e.target.closest('#world')){e.preventDefault();zoomTree(Z*Math.exp(-Math.max(-60,Math.min(60,e.deltaY))*.01));return}if(Math.abs(e.deltaX)>Math.abs(e.deltaY)){e.preventDefault();pan(e.deltaX)}},{passive:false});
sg.addEventListener('click',e=>{if(e.target.closest('a,button,#map,#ruler,#world,#jump,#key,#trip')||moved)return;const q=hitAt(e)||(l=>l&&{n:l})(lineAt(e));if(!q){const i=evAt(e);if(i===null||i===evOn)return close();from=null;return openEvent(i)}from=null;if(q.why)q.near=hits.filter(o=>o.why&&Math.hypot(o.x-q.x,o.Y-q.Y)<(touch()?22:14)).map(o=>o.n).sort((a,b)=>a.s-b.s);openCard(q.n,{left:e.clientX-8,right:e.clientX+8,width:16,top:e.clientY-8,bottom:e.clientY+8,height:16},q.x===undefined?null:q)});
// the line under the pointer
const lineAt=e=>{const r=sg.getBoundingClientRect(),x=e.clientX-r.left,Y=e.clientY-r.top;if(!G0||x<G0.mw||x>G0.w||Y>G0.py+8)return null;
  const v=Math.max(0,Math.min(G0.y,G0.y-(G0.py-Y)));let b=null,d=11;for(const n of L.nodes){if(n.y>v||n.ye<v-6)continue;const q=Math.abs(G0.ox+Z*X(n,v)-x);if(q<d||q===d&&n.s>b.s){d=q;b=n}}return b};
const setHot=(n,at)=>{if(n===hot&&!at===!hotAt&&(!at||!pool.get(n)?.classList.contains('float')))return;hot=n;hotAt=at;tick()};
sg.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;setFork(null);if(drag&&moved)return setHot(null,null);
  const E=e.target.closest('.ev');if(E){setHot(null,null);return setEv(+E.dataset.e)}
  const a=e.target.closest('.n');if(a){setEv(null);return setHot(L.id[a.dataset.n],null)}
  if(e.target.closest('#world'))return; // the map looks after itself
  if(e.target.closest('button,#map,#ruler,#jump')){setEv(null);return setHot(null,null)}
  const q=hitAt(e),n=q?q.n:lineAt(e);setFork(q&&q.why?n:null);const r=sg.getBoundingClientRect(),i=n?null:evAt(e);setEv(i);sg.style.cursor=n||i!==null?'pointer':'';setHot(n,n?[e.clientX-r.left,e.clientY-r.top]:null)});
sg.addEventListener('pointerleave',()=>{setFork(null);setHot(null,null);setEv(null)});
$('names').addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))setHot(L.id[e.target.dataset.n],null)});
$('names').addEventListener('focusout',()=>setHot(null,null));
// ---------- world map controls ----------
$('win').onclick=()=>zoom(1.7);$('wout').onclick=()=>zoom(1/1.7);$('wfit').onclick=()=>{W.auto=true;$('win').focus({preventScroll:true});tick()};
const wc=$('wc'), fingers=new Map();let wmoved=0;
const dotAt=e=>{const r=wc.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let b=null,d=1;W.dots.forEach(q=>{const k=Math.hypot(q.x-x,q.y-y)/Math.max(q.r,e.pointerType==='touch'?22:0);if(k<d){d=k;b=q}});return b};
wc.addEventListener('wheel',e=>{e.preventDefault();const r=wc.getBoundingClientRect();zoom(Math.exp(-Math.max(-60,Math.min(60,e.deltaY))*(e.ctrlKey?.012:.005)),e.clientX-r.left,e.clientY-r.top)},{passive:false});
wc.addEventListener('pointerdown',e=>{if(e.button)return;wc.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY]);if(fingers.size===1)wmoved=0});
wc.addEventListener('pointermove',e=>{const p=fingers.get(e.pointerId);
  if(!p){const q=dotAt(e);wc.style.cursor=q?'pointer':'';setHot(q?q.ns.includes(hot)?hot:q.ns.slice().sort((a,b)=>b.s-a.s)[0]:null,null);return}
  const dx=e.clientX-p[0],dy=e.clientY-p[1];wmoved+=Math.abs(dx)+Math.abs(dy);if(wmoved<5)return;
  if(fingers.size===2){const o=[...fingers].find(([i])=>i!==e.pointerId)[1],r=wc.getBoundingClientRect(),a=Math.hypot(p[0]-o[0],p[1]-o[1]),b=Math.hypot(e.clientX-o[0],e.clientY-o[1]);if(a>9)zoom(b/a,(e.clientX+o[0])/2-r.left,(e.clientY+o[1])/2-r.top)}
  else{W.auto=false;W.x-=dx/W.k;W.y-=dy/W.k;tick()}
  fingers.set(e.pointerId,[e.clientX,e.clientY])});
const lift=e=>fingers.delete(e.pointerId);wc.addEventListener('pointerup',lift);wc.addEventListener('pointercancel',lift);
wc.addEventListener('pointerleave',()=>setHot(null,null));
let turn=0; // several lines can share a dot: each click shows the next one
wc.addEventListener('click',e=>{if(wmoved>=5)return;const q=dotAt(e);if(!q)return close();turn=q.ns.includes(shown)?(q.ns.indexOf(shown)+1)%q.ns.length:0;const r=$('world').getBoundingClientRect();from=null;openCard(q.ns[turn],{left:r.left-200,right:r.left-200,width:0,top:e.clientY,bottom:e.clientY,height:0})});
$('wl').addEventListener('pointerover',e=>{const a=e.target.closest('[data-n]');if(a&&e.pointerType==='mouse')setHot(L.id[a.dataset.n],null)});
$('wl').addEventListener('pointerleave',()=>setHot(null,null));
const map=$('map');let onMap=false, side=null;
// the sides of the box stretch it, and the main tree widens or narrows to show the same part
for(const [id,right] of [['bl',0],['br',1]]){const e=$(id);
  e.addEventListener('pointerdown',v=>{v.stopPropagation();v.preventDefault();side={right,x0:M.x0,x1:M.x1};e.setPointerCapture(v.pointerId)});
  e.addEventListener('pointermove',v=>{if(!side)return;v.stopPropagation();const x=Math.max(0,Math.min(M.w,v.clientX-$('mapc').getBoundingClientRect().left));
    const a=side.right?side.x0:Math.min(x,side.x1-6), b=side.right?Math.max(x,side.x0+6):side.x1;zoomTree(viewW()*M.kx/(b-a),((a+b)/2-M.cx)/M.kx)});
  for(const t of ['pointerup','pointercancel'])e.addEventListener(t,v=>{v.stopPropagation();side=null})}
$('zout').onclick=()=>zoomTree(Z/1.4);$('zin').onclick=()=>zoomTree(Z*1.4);
$('vout').onclick=()=>stretch(V/1.4);$('vin').onclick=()=>stretch(V*1.4);
$('zre').onclick=()=>{Z=1;stretch(1);hideCard();const f=follow();cam={path:f?chain(f):null,off:0};tick()};
// two fingers on the tree: spread them sideways to widen it, up and down to make the years taller, or both at once
const two=new Map();let pinch=null;
const midY=()=>{const [p,q]=[...two.values()];return(p[1]+q[1])/2-$('cv').getBoundingClientRect().top};
sg.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'||e.target.closest('#map,#ruler,#world,#jump,#key,#trip,#vz'))return;two.set(e.pointerId,[e.clientX,e.clientY]);if(two.size===2){const Y=midY();pinch={t:yearAt(Y),v:V,z:Z,raf:0}}else pinch=null},true);
addEventListener('pointermove',e=>{const p=two.get(e.pointerId);if(!p)return;
  if(pinch){const o=[...two].find(([i])=>i!==e.pointerId)[1],a=Math.hypot(p[0]-o[0],p[1]-o[1]),dx=e.clientX-o[0],dy=e.clientY-o[1],b=Math.hypot(dx,dy);drag=null;moved=true;
    if(a>9&&b>9){const across=dx*dx/(b*b), f=b/a;pinch.z=Math.max(zMin(),Math.min(ZMAX,pinch.z*f**Math.min(1,2*across)));pinch.v=Math.max(VMIN,Math.min(VMAX,pinch.v*f**Math.min(1,2-2*across)))}
    pinch.raf||=requestAnimationFrame(()=>{if(!pinch)return;pinch.raf=0;if(two.size!==2)return;stretch(pinch.v,pinch.t,midY(),1);if(Math.abs(pinch.z-Z)>.002)zoomTree(pinch.z)})}
  two.set(e.pointerId,[e.clientX,e.clientY])});
for(const t of ['pointerup','pointercancel'])addEventListener(t,e=>{if(!two.has(e.pointerId))return;if(pinch&&two.size===2){const {t,v}=pinch;pinch=null;stretch(v,t,midY())}two.delete(e.pointerId)});
const mapTo=e=>{const r=$('mapc').getBoundingClientRect();goY(Math.max(0,Math.min(L.H,(e.clientY-r.top-M.top)/M.ky+12)));const x=(e.clientX-r.left-M.cx)/M.kx,h=L.half[Math.min(L.R-1,posY()/ROW|0)];if(h*2*Z>viewW()-60)aim(Math.max(-h,Math.min(h,x)));else if(!follow())cam={path:null,off:0};tick()};
map.addEventListener('pointerdown',e=>{if(e.target.closest('#zb'))return;onMap=true;map.setPointerCapture(e.pointerId);hideCard();mapTo(e)});
map.addEventListener('pointermove',e=>{if(onMap)mapTo(e)});
map.addEventListener('pointerup',()=>{onMap=false});map.addEventListener('pointercancel',()=>{onMap=false});
$('yrs').innerHTML=[30,325,451,1054,1517,1738,1906,NOW].map(y=>`<button data-y="${y}">${y===NOW?'Today':y===30?'AD 30':y}</button>`).join('');
$('jump').addEventListener('click',e=>{const b=e.target.closest('[data-y]');if(b)goYear(+b.dataset.y,1)});
$('start').onclick=()=>$('story').scrollIntoView({behavior:calm()?'auto':'smooth'});$('skip').onclick=()=>goYear(T0());$('go').onclick=()=>tripGo(0,0,1);
for(const t of ['pointerdown','click'])$('trip').addEventListener(t,e=>e.stopPropagation());
// every nation in gold light, behind the last verses
function nations(){const [c,w,h]=fit($('nat')),k=Math.max(w,h*1.3),z=k/1000;c.translate(w/2-k*.5,h*.5-k*.39);c.scale(z,z);c.fillStyle=GOLD;c.globalAlpha=.3;c.fill(LAND)}
addEventListener('keydown',e=>{if(!$('how').hidden){if(e.key==='Escape')how(false);return}if(e.key==='Escape'){close();if(!$('key').hidden){legend(false);if($('key').contains(document.activeElement))$('bkey').focus()}}
  else if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&!e.target.closest('input,select')&&$('tree').getBoundingClientRect().top<=0)pan(e.key==='ArrowLeft'?-80:80)});
addEventListener('scroll',()=>{menuTurn();tick()},{passive:true});addEventListener('scrollend',()=>{still=0});
// ---------- the menu, the key and the columns ----------
let lastS=scrollY, run=0, slide=0;
function menu(on){if(on!==gone)return;gone=!on;$('bar').classList.toggle('up',gone);clearTimeout(slide);
  if(gone){inset=false;tick()}else slide=setTimeout(()=>{inset=true;tick()},calm()?0:200)} // the tree fills the room at once, or gives it up once the menu is in place
function menuTurn(){const s=scrollY,d=s-lastS;lastS=s;
  if($('tree').getBoundingClientRect().top>0){run=0;return menu(true)}
  if(onMap||side||performance.now()<still){run=0;return}
  if(d*run<0)run=0;run+=d;if(run>24&&document.activeElement!==$('find'))menu(false);else if(run<-30)menu(true)}
$('bar').addEventListener('focusin',()=>menu(true));
// On a phone the open key takes room of its own, under the tree or beside it, and the tree gets that room back when it closes.
function legend(on,back){if(on===keyOn())return;$('key').hidden=!on;$('bkey').setAttribute('aria-expanded',on);if(!phone())return;
  if(on){hideCard();if(open.map||open.world)open.map=open.world=false}if(side2()||on)refit();else tick()}
$('bkey').onclick=()=>{legend(!keyOn())};
$('key').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.id==='kx'){legend(false);return $('bkey').focus({preventScroll:true})}
  if(b.dataset.ev){const k=b.dataset.ev,i=$('opts').querySelector(`[value=ev-${k}]`);EV[k]=!EV[k];if(i)i.checked=EV[k];b.setAttribute('aria-pressed',EV[k]);hideCard();drawMap();return draw()}
  const kind=$('key').dataset.kind,k=b.dataset.k,all=[...$('key').querySelectorAll('[data-k]')].map(q=>q.dataset.k);let a=st[kind]?st[kind].split(','):[];
  a=b.id==='kall'?[]:a.includes(k)?a.filter(q=>q!==k):all.filter(q=>q===k||a.includes(q));if(a.length===all.length)a=[];
  still=performance.now()+500;st[kind]=a.join();if(kind!=='pfam')widest(st[kind]);render();($('key').querySelector(k?`[data-k="${k}"]`:'[data-k]')).focus({preventScroll:true})});
for(const t of ['pointerdown','click'])$('key').addEventListener(t,e=>e.stopPropagation());
for(const [id,k,other] of [['bmap','map','world'],['bworld','world','map']])$(id).onclick=()=>{hideCard();legend(false);open[k]=!open[k];open[other]=false;refit()};
const wg=$('wg');let grip=null;
const widen=w=>{wide=Math.round(Math.max(WMIN,Math.min(wMax(),w)));sides();tick()}, settle=()=>{keep('w',wide||null);refit()};
wg.addEventListener('pointerdown',e=>{if(e.button)return;e.preventDefault();e.stopPropagation();hideCard();grip=worldW()+e.clientX;wg.setPointerCapture(e.pointerId);wg.classList.add('on')});
wg.addEventListener('pointermove',e=>{if(grip!==null)widen(grip-e.clientX)});
for(const t of ['pointerup','pointercancel'])wg.addEventListener(t,()=>{if(grip===null)return;grip=null;wg.classList.remove('on');settle()});
wg.addEventListener('dblclick',()=>{wide=0;settle()});
wg.addEventListener('keydown',e=>{const k={ArrowLeft:24,ArrowRight:-24}[e.key];if(k){e.preventDefault();e.stopPropagation();widen(worldW()+k);settle()}else if(e.key==='Home'||e.key==='End'){e.preventDefault();widen(e.key==='Home'?WMIN:wMax());settle()}});
sg.addEventListener('touchmove',e=>{if(e.touches.length>1&&e.cancelable)e.preventDefault()},{passive:false}); // two fingers zoom the tree and never the page
let rw=VW,rh0=viewH(),rp=phone(); // a taller frame must not make the page taller without end
// On an iPhone the bars of the browser come and go and the window changes height, so the tree takes its height from here and not from the style sheet, which would leave a gap under it.
function measure(){if((visualViewport?.scale||1)>1.02)return false;VW=innerWidth;VH=innerHeight;docW=document.documentElement.clientWidth;document.documentElement.style.setProperty('--vh',viewH()+'px');return true}
let held=null; // turning the phone changes the height of all that stands above the tree, so the year on screen is held for a moment
const resized=()=>{if(!measure())return;if(VW!==rw&&G0&&G0.y>1)held={y:G0.y,until:performance.now()+1100};if(VW!==rw||phone()!==rp){rw=VW;rp=phone();sides();scale();Z=Math.max(Z,zMin());overview();nations();W.auto=true;size()}if(viewH()!==rh0){rh0=viewH();size()}if(held&&performance.now()<held.until){still=performance.now()+300;goY(held.y)}drawMap();draw()};
addEventListener('resize',resized);addEventListener('orientationchange',()=>[80,350,900].forEach(d=>setTimeout(resized,d))); // some phones report the old size right after they are turned
addEventListener('pageshow',e=>{if(e.persisted)resized()});
// The page of rules and sources lies over the tree, so that closing it returns to the same place.
let howFrom=null;
function how(on){const h=$('how');if(on===!h.hidden)return;h.hidden=!on;document.body.classList.toggle('howon',on);
  for(const e of document.body.children)if(e!==h&&e.tagName!=='SCRIPT')e.inert=on;
  if(on){close();h.scrollTop=0;$('howx').focus()}else{try{history.replaceState(null,'','#'+st.view)}catch{}howFrom?.focus({preventScroll:true});howFrom=null}}
document.querySelectorAll('a.how').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();howFrom=a;how(true);try{history.replaceState(null,'','#how')}catch{}}));
$('howx').onclick=$('howy').onclick=()=>how(false);
document.querySelector('.hn').addEventListener('click',e=>{const b=e.target.closest('button');if(b)$(b.dataset.h).scrollIntoView({behavior:calm()?'auto':'smooth'})});
addEventListener('hashchange',()=>{const v=location.hash.slice(1);if(v==='how')how(true);else if(v.includes('/')&&BY){how(false);openHash(v)}else{const q=fromHash(v);if(q){how(false);setView(q)}}});
const h0=location.hash.slice(1);st.view=fromHash(h0.split('/')[0])||st.view;
$('full').textContent=CHURCHES.length<FULL[0]?`This is a light test version with ${CHURCHES.length} of ${FULL[0]} churches and ${PEOPLE.length} of ${FULL[1]} people. The rest are saved and will come back.`:'No tree can hold every church. Most local, independent and national churches are not here.';
document.querySelectorAll('.ic').forEach(e=>{e.innerHTML=`<path d="${ICON[e.dataset.i]}"/>`});measure();render();nations();drift();$('boot').remove();if(h0==='how')how(true);if(h0.includes('/'))openHash(h0);
// The fonts come from another site, so they are fetched after the page is drawn and never hold it up.
const fl=document.createElement('link');fl.rel='stylesheet';fl.href='https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600&family=Spectral:ital,wght@0,400;0,500;1,400&display=swap';
fl.onload=()=>Promise.all(['400 13px Figtree','500 14px Figtree','italic 400 36px Spectral'].map(f=>document.fonts.load(f))).then(()=>{L.nodes.forEach(n=>{n.tw=0});drawMap();draw()}).catch(()=>{});
document.head.append(fl);
}
