// Puts data.js, build/world.js and tree.js inside build/page.html and writes index.html, one page that needs no other file to start.
const fs=require('fs'),d=__dirname+'/../',r=f=>fs.readFileSync(d+f,'utf8');
const js=f=>{const t=r(f).trim();if(/<\/script|<!--/i.test(t))throw Error('unsafe text in '+f);return t};
const N=k=>(js('data.js').split('const '+k+' = [')[1].split('\n];')[0].match(/^\{"id"/gm)||[]).length;
fs.writeFileSync(d+'index.html',r('build/page.html').replaceAll('{{C}}',N('CHURCHES')).replaceAll('{{P}}',N('PEOPLE')).replace('/*DATA*/',()=>js('data.js')+'\n'+js('build/world.js')).replace('/*TREE*/',()=>js('tree.js')));
