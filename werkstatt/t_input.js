const L=require('./lib');(async()=>{const{b,c,p,errs}=await L.open(L.iphone);const cdp=await c.newCDPSession(p);
const T=(type,...pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y,id=0])=>({x,y,id}))});const wait=ms=>p.waitForTimeout(ms);
const mid=async sel=>{const r=await p.locator(sel).boundingBox();return[r.x+r.width/2,r.y+r.height/2]};
const fresh=()=>p.evaluate(()=>{newWorld(4711);Object.assign(hero,{x:start.x*16,y:start.y*16-40});slots=Array(SLOTS).fill(null);selected=0;showInventory();closePanel()});await fresh();
// Ziehen in 8 Richtungen
const want=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];let dirs=[];await T('touchStart',[200,250]);
for(let i=0;i<8;i++){await T('touchMove',[200+Math.cos(i*Math.PI/4)*35,250+Math.sin(i*Math.PI/4)*35]);await wait(30);dirs.push(await p.evaluate(()=>[stick.x+0,stick.y+0]))}
L.ok('Stick: 8 Richtungen durch Ziehen',JSON.stringify(dirs)==JSON.stringify(want),dirs);
await T('touchMove',[200,120]);await wait(60);const f=await p.evaluate(()=>({by:stick.baseY,on:$('stick').classList.contains('active'),y:hero.y}));L.ok('Stick wandert mit dem Finger',Math.abs(f.by-164)<2&&f.on,f);
await wait(250);const y2=await p.evaluate(()=>hero.y);L.ok('Figur läuft nach oben',y2<f.y-8,[f.y,y2]);
// zweiter Finger wählt Hotbar, während der Stick gezogen wird
const s3=await mid('[data-slot="2"]');await T('touchStart',[200,120,0],[...s3,1]);await wait(40);await T('touchEnd',[...s3,1]);await wait(60);const two=await p.evaluate(()=>({selected,sx:stick.x,sy:stick.y}));L.ok('Hotbar tippen beim Laufen',two.selected==2&&two.sy==-1,two);
await T('touchEnd');await wait(80);const st=await p.evaluate(()=>({x:stick.x,y:stick.y,on:$('stick').classList.contains('active'),m:hero.moving}));L.ok('Loslassen stoppt',!st.x&&!st.y&&!st.on&&!st.m,st);
// Einsammeln
const pick=await p.evaluate(()=>{for(let r=0;r<40;r++)for(let x=start.x-r;x<=start.x+r;x++)for(let y=start.y-r;y<=start.y;y++)if(itemAt(x,y)&&!isSolid(x-1,y)&&laneDistance(x,y)<3){hero.x=(x-1)*16;hero.y=y*16;return[x,y,itemAt(x,y)]}});
await T('touchStart',[200,250]);await T('touchMove',[240,250]);await wait(400);await T('touchEnd');const got=await p.evaluate(([x,y])=>({slot:slots[0],left:itemAt(x,y),toast:bot.words()}),pick);L.ok('Aufheben im Vorbeigehen',got.slot?.id==pick[2]&&got.slot.count>=1&&!got.left&&/^\+\d/.test(got.toast),got);
// Inventar: ziehen, tippen, stapeln
await p.evaluate(()=>{slots=Array(SLOTS).fill(null);for(let i=0;i<12;i++)addItem('stick');for(let i=0;i<7;i++)addItem('pebble');for(let i=0;i<3;i++)addItem('mushroom');slots[7]={id:'stick',count:95};showInventory()});
await p.locator('#bag').tap();await wait(80);L.ok('Tasche öffnet',await p.locator('#inventory').isVisible());
const S=()=>p.evaluate(()=>slots.map((s,i)=>s&&[i,s.id,s.count]).filter(Boolean));
const dragTo=async(a,z)=>{const A=await mid(`[data-slot="${a}"]`),Z=typeof z=='number'?await mid(`[data-slot="${z}"]`):z;await T('touchStart',A);await T('touchMove',[(A[0]+Z[0])/2,(A[1]+Z[1])/2]);await wait(20);const g=await p.locator('#ghost').isVisible();await T('touchMove',Z);await T('touchEnd');await wait(40);return g};
const g=await dragTo(1,16);let s=await S();L.ok('Ziehen Hotbar → Inventar',g&&s.some(e=>e+''=='16,pebble,7')&&!s.some(e=>e[0]==1),s);
await dragTo(16,2);s=await S();L.ok('Ziehen tauscht Plätze',s.some(e=>e+''=='2,pebble,7')&&s.some(e=>e+''=='16,mushroom,3'),s);
await dragTo(0,7);s=await S();L.ok('Stapeln bis 99, Rest bleibt',s.some(e=>e+''=='7,stick,99')&&s.some(e=>e+''=='0,stick,8'),s);
const above=await p.evaluate(()=>$('inventory').getBoundingClientRect().top/2);await dragTo(16,[200,above]);const out=await p.evaluate(()=>({weg:!slots[16],liegt:drops.filter(d=>d.id==='mushroom').reduce((n,d)=>n+d.count,0)}));L.ok('Hinausziehen wirft den Gegenstand auf den Boden',above>12&&out.weg&&out.liegt===3,[above,out]);await p.evaluate(()=>{drops.length=0;slots[16]={id:'mushroom',count:3};showInventory()});await dragTo(16,[200,-30]);const over=await p.evaluate(()=>[slots[16],drops.reduce((n,d)=>n+d.count,0)]);L.ok('Auch über den Bildschirmrand hinaus',over[0]===null&&over[1]===3,over);await p.evaluate(()=>{drops.length=0;slots[16]={id:'mushroom',count:3};showInventory()});await dragTo(16,await mid('#hint'));const kept=await p.evaluate(()=>[slots[16]?.count,drops.length]);L.ok('Im Rucksack losgelassen bleibt alles, wo es war',kept+''==='3,0',kept);
await p.locator('[data-slot="2"]').tap();L.ok('Beschreibung beim Antippen',(await p.locator('#hint').textContent()).startsWith('SteinLiegt'),await p.locator('#hint').textContent());await p.locator('[data-slot="20"]').tap();s=await S();L.ok('Antippen verschiebt',s.some(e=>e+''=='20,pebble,7'),s);
// Speichern über Neuladen
const a1=await p.evaluate(()=>{writeSave();return{seed,x:hero.x,y:hero.y,s:JSON.stringify(slots),t:taken.size}});await p.reload();await wait(300);const a2=await p.evaluate(()=>({seed,x:hero.x,y:hero.y,s:JSON.stringify(slots),t:taken.size}));L.ok('Spielstand nach Neuladen',JSON.stringify(a1)==JSON.stringify(a2),[a1,a2]);
// voll
const full=await p.evaluate(([x,y])=>{taken.clear();slots=slots.map(()=>({id:'pebble',count:99}));hero.x=(x-1)*16;hero.y=y*16;stick.x=1;for(let i=0;i<14;i++)update();stick.x=0;return{t:bot.words(),left:itemAt(x,y)}},pick);L.ok('Volles Inventar',full.t=='Rucksack ist voll'&&full.left,full);
// neue Welt
const ask=async()=>{await p.locator('#journal').tap();await p.locator('#bookTabs [aria-label="Optionen"]').tap();await p.locator('#newWorld').tap()};await ask();const n1=await p.evaluate(()=>({t:$('askTitle').textContent,seed}));await p.locator('#askButtons button:first-child').tap();const n2=await p.evaluate(()=>[panel,seed]);await ask();await p.locator('#askButtons button:nth-child(2)').tap();await wait(60);
const n3=await p.evaluate(()=>({seed,empty:slots.every(s=>!s),open:inventoryOpen(),home:hero.x==start.x*16,once:vitals.once,ask:panel==='figure'&&$('figureTitle').textContent}));await p.locator('#figure .close').tap();L.ok('Neue Welt fragt nach der Figur',n3.ask==='Wer bist du?'&&await p.evaluate(()=>panel===null),n3);L.ok('Neue Welt erst nach Rückfrage',n1.t=='Neue Welt?'&&n1.seed==a1.seed&&n2[0]===null&&n2[1]==a1.seed&&n3.seed!=a1.seed&&n3.empty&&!n3.open&&n3.home&&!n3.once,[n1,n2,n3]);
// Finger auf einem Baum halten fällt ihn, kurz tippen schlägt einmal, Tippen auf die Station öffnet sie
const tree=await p.evaluate(()=>{newWorld(4711);slots.fill(null);slots[0]={id:'eldspalter',count:1};hero.x=start.x*16;hero.y=start.y*16;const s=bot.find((t,x,y)=>t.kind==='lindrel'&&!blocked((x-1)*16,y*16));bot.beside(...s);draw();return{s,x:(s[0]*16+8-camera.x)*camera.zoom,y:(s[1]*16-camera.y)*camera.zoom}});
await T('touchStart',[tree.x,tree.y]);await wait(40);await T('touchEnd');await wait(600);const hit1=await p.evaluate(s=>damage.get(s+'')?.hurt,tree.s);L.ok('Kurz auf den Baum tippen: ein Schlag',hit1===3.5,hit1);
await T('touchStart',[tree.x,tree.y-60]);await wait(1300);const gone=await p.evaluate(s=>felled.has(s+''),tree.s);await T('touchEnd');L.ok('Finger auf der Baumkrone halten fällt',gone);
const desk=await p.evaluate(()=>{bot.clearing(2);const x=Math.round(hero.x/16),y=Math.round(hero.y/16);setThing(x+1,y,{id:'werkbank'});draw();return[(x*16+24-camera.x)*camera.zoom,(y*16+8-camera.y)*camera.zoom]});
await T('touchStart',desk);await wait(30);await T('touchEnd');await wait(120);const op=await p.evaluate(()=>[panel,craftTab]);L.ok('Tippen auf die Werkbank öffnet sie',op+''==='craft,werkbank',op);await p.locator('#craft .close').tap();
// Aufstellen durch Tippen auf den Boden
await p.evaluate(()=>{slots.fill(null);bot.give({pebble:12});bot.clearing(2);craft(buildables.find(r=>r.id==='schmelzofen'));draw()});const floor=await p.evaluate(()=>[(hero.x+8+16-camera.x)*camera.zoom,(hero.y+8+16-camera.y)*camera.zoom]);await T('touchStart',floor);await wait(30);await T('touchEnd');await wait(120);
const put=await p.evaluate(()=>({n:[...placed.values()].map(t=>t.id),stein:countItem('pebble'),placing}));L.ok('Station durch Tippen aufstellen',put.n.includes('schmelzofen')&&!put.stein&&!put.placing,put);
// Tastatur
await p.keyboard.press('Digit4');await p.keyboard.press('KeyE');const k=await p.evaluate(()=>[selected,inventoryOpen()]);await p.keyboard.press('Escape');await p.keyboard.down('KeyW');await wait(150);const k2=await p.evaluate(()=>hero.moving);await p.keyboard.up('KeyW');L.ok('Tastatur',k[0]==3&&k[1]&&k2,[k,k2]);
L.ok('keine Fehlermeldungen',!errs.length,errs);L.end();await b.close()})()
