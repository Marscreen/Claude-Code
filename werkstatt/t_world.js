const L=require('./lib');(async()=>{const{b,p,errs}=await L.open();
L.ok('Grafiken',(r=>r.length==0)(await p.evaluate(()=>{const bad=[];const chk=(n,a)=>{const w=a[0].length;a.forEach((r,y)=>{if(r.length!=w)bad.push([n,y,r.length]);for(const k of r)if(k!='.'&&!(k in COLORS)&&!'cC'.includes(k))bad.push([n,y,k])})};
for(const[n,a]of Object.entries(HERO_ART)){chk(n,a);chk(n,shadeHero(a))}for(const[n,i]of Object.entries(ITEMS)){chk(n,i.art);if(i.art.length!=16)bad.push(n)}for(const[n,a]of Object.entries(CLUTTER))chk(n,a);FLOWERS.forEach((a,i)=>chk('flower'+i,a));
for(const z of ZONES)for(let v=0;v<TREE_VARIANTS;v++)chk(z.tree,paintTree(z.tree,v));for(let v=0;v<3;v++)chk('bush',paintBush(v));for(let m=0;m<16;m++)for(let v=0;v<3;v++)chk('fence',paintFence(m&1,m&2,m&4,m&8,v));for(const q of PLACES){chk(q.name,paintBuilding(q.building));if(new Set(q.plan.map(l=>l.length)).size>1)bad.push(q.name+' plan')}
chk('g',paintGrave());chk('b',paintBarrel());chk('h',paintHay());chk('s',paintStone(1));chk('l',paintLantern());return bad.slice(0,9)})));
const r=await p.evaluate(()=>{const t0=performance.now();const reach=(from,score,done,limit=80000)=>{const B=[],seen=new Set();let min=0,n=0;const push=(x,y)=>{const k=x+','+y;if(seen.has(k))return;seen.add(k);if(isSolid(x,y))return;const s=Math.max(0,Math.round(score(x,y)));(B[s]||=[]).push([x,y]);if(s<min)min=s};push(from[0],from[1]);
while(n<limit){while(min<B.length&&!B[min]?.length)min++;if(min>=B.length)return 0;const[x,y]=B[min].pop();n++;if(done(x,y))return n;push(x+1,y);push(x-1,y);push(x,y+1);push(x,y-1)}return -1};
const out={fail:[],worlds:0,water:0,total:0,laneTiles:[],flowers:[],kinds:new Set(),lamps:[]};
for(let s=1;s<=60;s++){newWorld(s*104729);out.worlds++;const st=[start.x,start.y];if(isSolid(...st))out.fail.push([s,'start fest']);
for(const q of places)if(!(reach(st,(x,y)=>Math.abs(x-q.doorX)+Math.abs(y-q.doorY),(x,y)=>x==q.doorX&&y==q.doorY)>0))out.fail.push([s,q.name]);
if(s<=20&&!(reach([places[0].doorX,places[0].gateY],(x,y)=>500-Math.hypot(x,y),(x,y)=>tileAt(x,y).zone==3)>0))out.fail.push([s,'Kern']);
// Zaun dicht? Fluten ab Start, Hüttenbereich gesperrt
const seen=new Set([st+'']),q=[st];let leak=0;while(q.length&&q.length<5000){const[x,y]=q.pop();if(laneDistance(x,y)>=3)leak++;for(const[X,Y]of[[x+1,y],[x-1,y],[x,y+1],[x,y-1]]){const k=X+','+Y;if(seen.has(k)||Math.hypot(X-places[0].doorX,Y-places[0].gateY)<7||isSolid(X,Y))continue;seen.add(k);q.push([X,Y])}}
if(leak)out.fail.push([s,'Zaun offen',leak]);out.laneTiles.push(seen.size);
let f=0,l=0;for(const k of seen){const[x,y]=k.split(',').map(Number);for(const d of tileAt(x,y).decor)if(d.image.startsWith('flower')){f++;out.kinds.add(d.image.slice(0,8))}}for(const k of lamps){const[x,y]=k.split(',').map(Number);if(tileAt(x,y).lamp)l++}out.flowers.push(f);out.lamps.push(l);
for(let i=0;i<400;i++){const x=Math.floor(mix(i,s,1)*600-300),y=Math.floor(mix(i,s,2)*600-300);out.total++;if(generateTile(x,y).ground=='water')out.water++}}
const mm=a=>Math.min(...a)+'-'+Math.max(...a);return{fail:out.fail,worlds:out.worlds,wasser:(out.water/out.total*100).toFixed(1)+'%',laneTiles:mm(out.laneTiles),blumenAmStartweg:mm(out.flowers),sorten:out.kinds.size,laternen:mm(out.lamps),sek:((performance.now()-t0)/1000).toFixed(1)}});
console.log(r);L.ok('60 Welten: Hütte, Taverne, Scheune, Kern erreichbar, Zaun dicht',r.fail.length==0,r.fail);
const w=await p.evaluate(()=>{newWorld(4711);hero.x=start.x*16;hero.y=start.y*16;// Bot läuft den Startweg mit der echten Bewegung
let n=0;for(const[x,y]of lane.slice().reverse()){while((Math.abs(hero.x-x*16)>2||Math.abs(hero.y-y*16)>2)&&n<5000){stick.x=Math.abs(hero.x-x*16)>1.5?Math.sign(x*16-hero.x):0;stick.y=Math.abs(hero.y-y*16)>1.5?Math.sign(y*16-hero.y):0;update();n++}}stick.x=stick.y=0;
const atHome=Math.hypot(hero.x/16-places[0].doorX,hero.y/16-places[0].gateY)<1;
let bad=0,jump=0,sd=7;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;for(let i=0;i<60000;i++){if(i%50==0){stick.x=Math.floor(R()*3-.7);stick.y=Math.floor(R()*3)-1}const ox=hero.x,oy=hero.y;update();if(blocked(hero.x,hero.y))bad++;if(Math.hypot(hero.x-ox,hero.y-oy)>2.6)jump++}stick.x=stick.y=0;
return{atHome,sek:n/60,bad,jump,chunks:chunks.size}});console.log(w);
L.ok('Startweg führt zur Hütte',w.atHome,w);L.ok('nie in Hindernissen, keine Sprünge',!w.bad&&!w.jump,w);L.ok('keine Fehlermeldungen',!errs.length,errs);L.end();await b.close()})()
