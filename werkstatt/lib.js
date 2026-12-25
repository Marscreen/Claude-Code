const {chromium,devices}=require('playwright');
exports.open=async(opts={},url='file:///home/user/Claude-Code/index.html')=>{const b=await chromium.launch();const c=await b.newContext(opts);const p=await c.newPage();const errs=[];
p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()=='error'&&!/manifest|ERR_INTERNET|Failed to load/.test(m.text())&&errs.push(m.text()));await p.goto(url);await p.waitForTimeout(300);return{b,c,p,errs}};
exports.iphone=devices['iPhone 13'];
let bad=0;exports.ok=(name,cond,info='')=>{if(!cond)bad++;console.log((cond?'ok   ':'FEHLER ')+name,cond?'':JSON.stringify(info))};exports.end=()=>console.log(bad?bad+' FEHLER':'alles ok');
