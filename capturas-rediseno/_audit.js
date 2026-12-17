const {chromium}=require('C:/Users/LifeandGently/Desktop/Proyectos/Plume-rediseno/node_modules/playwright');
const serve=require('C:/Users/LifeandGently/Desktop/Proyectos/Plume-rediseno/tests/serve.js');
const lum=c=>{const [r,g,b]=c.match(/\d+(\.\d+)?/g).slice(0,3).map(Number).map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*r+.7152*g+.0722*b};
(async()=>{const srv=await serve('C:/Users/LifeandGently/Desktop/Proyectos/Plume-rediseno');const b=await chromium.launch();
for(const [w,h] of [[412,915],[1024,768]]){const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:w<600});await c.addInitScript(()=>{localStorage.setItem('pc_onboarding_done','1');localStorage.setItem('pc_tips_off','1')});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
await p.goto(srv.url);await p.waitForTimeout(600);
const r=await p.evaluate(()=>{const out={small:[],lowc:[],sw:document.documentElement.scrollWidth};
 const bg=(e)=>{while(e){const c=getComputedStyle(e).backgroundColor;if(c&&!/rgba\(0, 0, 0, 0\)|transparent/.test(c))return c;e=e.parentElement}return 'rgb(245,244,240)'};
 document.querySelectorAll('button,a,select,input,textarea,[role=tab]').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width||getComputedStyle(e).visibility==='hidden')return;
  const af=getComputedStyle(e,'::after');const hit=af.content!=='none'&&af.position==='absolute'?[Math.max(r.width,parseFloat(af.width)||0),Math.max(r.height,parseFloat(af.height)||0)]:[r.width,r.height];
  if(hit[0]<43.5||hit[1]<43.5)out.small.push((e.id||e.className||e.tagName)+' '+Math.round(hit[0])+'x'+Math.round(hit[1]))});
 document.querySelectorAll('p,span,label,h1,h2,h3,button,a,div,li,b,small').forEach(e=>{if(![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))return;const r=e.getBoundingClientRect();if(!r.width||r.height<5)return;const cs=getComputedStyle(e);if(cs.visibility==='hidden'||cs.display==='none'||e.closest('.sr-only'))return;out.lowc.push([e.tagName+'.'+(e.className||'').toString().slice(0,24),cs.color,bg(e),cs.fontSize+'/'+cs.fontWeight,(e.textContent||'').trim().slice(0,20)])});return out});
r.lowc=r.lowc.filter(x=>{const l1=lum(x[1]),l2=lum(x[2]);const cr=(Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05);const big=parseFloat(x[3])>=24||(parseFloat(x[3])>=18.66&&+x[3].split('/')[1]>=700);x.push(cr.toFixed(2));return cr<(big?3:4.5)});
console.log(w,'scrollW',r.sw,'errors',JSON.stringify(errs));console.log(' small targets',[...new Set(r.small)].join(' | ')||'none');console.log(' low contrast',r.lowc.length?JSON.stringify(r.lowc.slice(0,12)):'none');await c.close()}
await b.close();srv.close()})();
