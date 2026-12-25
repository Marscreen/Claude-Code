// Läuft 6 s durch neue Gebiete, Prozessor auf 1/6 gebremst (grob wie ein älteres Handy)
const L=require('./lib');(async()=>{const{b,c,p}=await L.open(L.iphone);const cdp=await c.newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:6});
const t=Date.now();await p.reload({waitUntil:'load'});await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));console.log('Start bis erstes Bild ms',Date.now()-t);
for(const[name,zone]of[['Startwald',0],['Goldener Kern',3]]){
const r=await p.evaluate(async zone=>{newWorld(4711);const rr=zone?ZONES[zone].from+40:12;let x=0,y=-rr;while(isSolid(x,y))x++;hero.x=x*16;hero.y=y*16;window.blockedOld??=blocked;await new Promise(r=>setTimeout(r,1500));
const work=[];const u=update,d=draw,pa=prepareAhead;let cost=0;const wrap=f=>()=>{const t=performance.now();f();cost+=performance.now()-t};
const times=[];let last=performance.now();const end=last+6000;let i=0;
await new Promise(done=>{const tick=now=>{times.push(now-last);last=now;const a=Math.floor((now/1500)%4);stick.x=1;stick.y=[0,-1,0,1][a];/* geradeaus, Hindernisse ignorieren */hero.x+=.6;const t0=performance.now();draw();const t1=performance.now();prepareAhead();const t2=performance.now();work.push([t1-t0,t2-t1]);if(now<end)requestAnimationFrame(tick);else done()};requestAnimationFrame(tick)});stick.x=stick.y=0;
const q=(a,f)=>{a=a.slice().sort((x,y)=>x-y);return+a[Math.floor((a.length-1)*f)].toFixed(1)};const D=work.map(w=>w[0]),P=work.map(w=>w[1]);
return{bilder:times.length,zeichnen_median:q(D,.5),zeichnen_95:q(D,.95),zeichnen_max:q(D,1),vorbereiten_max:q(P,1),bildabstand_median:q(times,.5),bildabstand_95:q(times,.95)}},zone);console.log(name,r)}
await b.close()})()
