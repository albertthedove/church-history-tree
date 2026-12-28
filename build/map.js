// Makes build/world.js (country shapes for the world map) from the Natural Earth 1:50m file in the world-atlas package.
// Run: node build/map.js path/to/countries-50m.json. Only needed to change the detail of the map.
const fs=require('fs'),T=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),{scale:s,translate:t}=T.transform,Q=10; // tenths of a degree
const arcs=T.arcs.map(a=>{let x=0,y=0;return a.map(([p,q])=>{x+=p;y+=q;return[x*s[0]+t[0],y*s[1]+t[1]]})});
const thin=(p,e)=>{if(p.length<3)return p;const [a,b]=[p[0],p[p.length-1]],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);let m=0,k=0;for(let i=1;i<p.length-1;i++){const d=l?Math.abs(dx*(p[i][1]-a[1])-dy*(p[i][0]-a[0]))/l:Math.hypot(p[i][0]-a[0],p[i][1]-a[1]);if(d>m){m=d;k=i}}return m>e?[...thin(p.slice(0,k+1),e).slice(0,-1),...thin(p.slice(k),e)]:[a,b]};
const rings=[];for(const g of T.objects.countries.geometries){if(g.properties.name==='Antarctica'||!g.arcs)continue;for(const poly of g.type==='Polygon'?[g.arcs]:g.arcs)poly.forEach(r=>{const p=r.flatMap(i=>arcs[i<0?~i:i]),X=p.map(q=>q[0]),Y=p.map(q=>q[1]);if((Math.max(...X)-Math.min(...X))+(Math.max(...Y)-Math.min(...Y))>1.3)rings.push(r)})}
const used=[...new Set(rings.flat().map(i=>i<0?~i:i))],at=new Map(used.map((i,k)=>[i,k]));
const out=used.map(i=>{let px=0,py=0;const o=[];thin(arcs[i],.12).forEach((q,k,l)=>{const x=Math.round(q[0]*Q),y=Math.round(q[1]*Q);if(k&&k<l.length-1&&x===px&&y===py)return;o.push(x-px,y-py);px=x;py=y});return o});
const R=rings.map(r=>r.map(i=>i<0?~at.get(~i):at.get(i)));
fs.writeFileSync(__dirname+'/world.js','const WORLD='+JSON.stringify({a:out,r:R}).replace(/"/g,'')+';\n');
console.log(out.length,'arcs',out.reduce((n,a)=>n+a.length/2,0),'points',R.length,'rings',fs.statSync(__dirname+'/world.js').size);
