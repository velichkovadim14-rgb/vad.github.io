const {chromium}=require('playwright');const fs=require('fs');
const LIB=fs.readFileSync(__dirname+'/node_modules/peerjs/dist/peerjs.min.js','utf8');
const PAGE=process.argv[2];
(async()=>{
 const b=await chromium.launch({args:['--use-fake-ui-for-media-stream']});
 const mk=async(nm)=>{const c=await b.newContext({viewport:{width:960,height:540}});const pg=await c.newPage();pg.errs=[];pg.on('pageerror',e=>pg.errs.push(e.message));
   let libHits=0;
   await pg.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/,r=>r.abort());
   await pg.route(/^https?:\/\/(cdn\.jsdelivr\.net|unpkg\.com)\//,r=>{libHits++;r.fulfill({status:200,contentType:'application/javascript',body:LIB})});
   await pg.goto('file://'+PAGE);await pg.waitForTimeout(500);
   await pg.evaluate(n=>{document.getElementById('nm').value=n;PEER_OPTS={host:'127.0.0.1',port:9000,path:'/',secure:false,config:{iceServers:[]}}},nm);
   pg.lib=()=>libHits;return pg};
 const H=await mk('Hosty'),C=await mk('Joiny');
 await H.evaluate(()=>start({online:true,host:true,map:2,team:0}));await H.waitForTimeout(1500);
 const code=await H.evaluate(()=>code);console.log('host code',code,'rm?',await H.evaluate(()=>!!rm));
 await C.evaluate(c=>start({online:true,host:false,code:c,team:1}),code);await C.waitForTimeout(3000);
 const cs=await C.evaluate(()=>({rm:!!rm,map:mapId,msg:document.getElementById('join-msg').textContent,peers:remotes().map(p=>p.presence.n),bots:botList().length,ph:st.ph}));
 console.log('client',JSON.stringify(cs));
 console.log('host sees',JSON.stringify(await H.evaluate(()=>remotes().map(p=>({n:p.presence.n,t:p.presence.t})))));
 // force fight, host jumps+crouches
 await H.evaluate(()=>{show(null);enter('fight',1);emitPhase()});await H.waitForTimeout(500);
 await H.evaluate(()=>{me.z=.3;keys.c=true});await H.waitForTimeout(400);
 const zc=await C.evaluate(()=>{const p=remotes().find(p=>p.presence.n==='Hosty');return p&&{z:p.presence.z,c:p.presence.c,ph:st.ph}});
 console.log('client sees host z/c',JSON.stringify(zc));
 const ba=await C.evaluate(()=>{const p=remotes().find(p=>Array.isArray(p.presence.ba));return p?p.presence.ba.length:null});
 console.log('client gets bot facings',ba,'bots',await C.evaluate(()=>botList().filter(b=>b.fa).length));
 // client hits host
 await H.evaluate(()=>{keys.c=false;me.hp=100});
 await C.evaluate(()=>{const p=remotes().find(p=>p.presence.n==='Hosty');emit('hit',{t:p.peer,d:200})});await H.waitForTimeout(500);
 console.log('host alive after one-tap',await H.evaluate(()=>me.al));
 console.log('lib loads',H.lib(),C.lib(),'errors',JSON.stringify(H.errs),JSON.stringify(C.errs));
 // bad code
 const C2=await mk('Bad');const t0=Date.now();await C2.evaluate(()=>start({online:true,host:false,code:'zzzzz',team:0}));
 console.log('bad code msg',await C2.evaluate(()=>document.getElementById('join-msg').textContent),'after',((Date.now()-t0)/1000).toFixed(1)+'s');
 await b.close();process.exit(0)})();
