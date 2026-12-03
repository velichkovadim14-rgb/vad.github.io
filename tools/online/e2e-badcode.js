const {chromium}=require('playwright');const fs=require('fs');
const LIB=fs.readFileSync(__dirname+'/node_modules/peerjs/dist/peerjs.min.js','utf8');const PAGE=process.argv[2];
(async()=>{const b=await chromium.launch();const c=await b.newContext();const pg=await c.newPage();pg.on('pageerror',e=>console.log('ERR',e.message));pg.on('console',m=>console.log('console',m.text().slice(0,150)));
 await pg.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/,r=>r.abort());
 await pg.route(/^https?:\/\/(cdn\.jsdelivr\.net|unpkg\.com)\//,r=>r.fulfill({status:200,contentType:'application/javascript',body:LIB}));
 await pg.goto('file://'+PAGE);await pg.waitForTimeout(400);
 await pg.evaluate(()=>{PEER_OPTS={host:'127.0.0.1',port:9000,path:'/',secure:false,config:{iceServers:[]}}});
 const t0=Date.now();pg.evaluate(()=>start({online:true,host:false,code:'zzzzz',team:0})).then(()=>console.log('start resolved',(Date.now()-t0)/1000));
 for(let i=0;i<8;i++){await pg.waitForTimeout(5000);console.log(((Date.now()-t0)/1000).toFixed(0)+'s',await pg.evaluate(()=>document.getElementById('join-msg').textContent))}
 await b.close()})();
