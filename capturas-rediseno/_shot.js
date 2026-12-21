const {chromium}=require('C:/Users/LifeandGently/Desktop/Proyectos/Plume-rediseno/node_modules/playwright');
const serve=require('C:/Users/LifeandGently/Desktop/Proyectos/Plume-rediseno/tests/serve.js');
(async()=>{const srv=await serve('C:/Users/LifeandGently/Desktop/Proyectos/Plume-rediseno');const b=await chromium.launch();
const out='C:/Users/LifeandGently/Desktop/Proyectos/Plumeandchrono/capturas-rediseno/';
for(const [w,h,hasTouch] of [[412,915,true],[1024,768,true]]){
 const c=await b.newContext({viewport:{width:w,height:h},hasTouch,isMobile:w<600,deviceScaleFactor:2});await c.addInitScript(()=>localStorage.setItem('pc_onboarding_done','1'));const p=await c.newPage();
 await p.goto(srv.url);await p.waitForTimeout(800);
 await p.screenshot({path:out+`app-${w}-inicio.png`});
 await p.screenshot({path:out+`app-${w}-completa.png`,fullPage:true});
 await p.evaluate(()=>{document.querySelectorAll('.page,.clock,.timebar,.bubble').forEach(e=>e.classList.add('critical'));});
 await p.screenshot({path:out+`app-${w}-tiempo-critico.png`});
 await c.close();}
await b.close();srv.close();})();
