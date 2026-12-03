const {chromium}=require('playwright');const fs=require('fs');
const LIB=fs.readFileSync(__dirname+'/node_modules/peerjs/dist/peerjs.min.js','utf8');const PAGE=process.argv[2];
(async()=>{const b=await chromium.launch();
 const mk=async(nm)=>{const c=await b.newContext();const pg=await c.newPage();pg.errs=[];pg.on('pageerror',e=>pg.errs.push(e.message));
   await pg.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/,r=>r.abort());
   await pg.route(/^https?:\/\/(cdn\.jsdelivr\.net|unpkg\.com)\//,r=>r.fulfill({status:200,contentType:'application/javascript',body:LIB}));
   await pg.goto('file://'+PAGE);await pg.waitForTimeout(400);
   await pg.evaluate(n=>{document.getElementById('nm').value=n;PEER_OPTS={host:'127.0.0.1',port:9000,path:'/',secure:false,config:{iceServers:[]}}},nm);return pg};
 const st=async(pg)=>pg.evaluate(()=>({rm:!!rm,peers:rm?remotes().map(p=>p.presence.n):[],msg:document.getElementById('join-msg').textContent}));
 // B: client first, host 6s later with known code (force code)
 {const H=await mk('HostB'),C=await mk('JoinB');const t0=Date.now();
  const p=C.evaluate(()=>start({online:true,host:false,code:'bbbbb',team:1}));
  await C.waitForTimeout(3000);console.log('B while waiting:',(await st(C)).msg);
  await H.evaluate(()=>{genCode=()=>'bbbbb';return start({online:true,host:true,map:1,team:0})});
  await p;await C.waitForTimeout(1500);console.log('B joined after',((Date.now()-t0)/1000).toFixed(1)+'s',JSON.stringify(await st(C)));
  await H.context().close();await C.context().close()}
 // C: host drops signalling, client tries, host comes back (visibilitychange)
 {const H=await mk('HostC'),C=await mk('JoinC');
  await H.evaluate(()=>{genCode=()=>'ccccc';return start({online:true,host:true,map:0,team:0})});await H.waitForTimeout(800);
  await H.evaluate(()=>rm._peer.disconnect());await H.waitForTimeout(800);
  const t0=Date.now();const p=C.evaluate(()=>start({online:true,host:false,code:'ccccc',team:1}));
  await C.waitForTimeout(12000);console.log('C while host away:',(await st(C)).msg);
  await H.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
  await p;await C.waitForTimeout(1500);console.log('C joined after',((Date.now()-t0)/1000).toFixed(1)+'s',JSON.stringify(await st(C)),'host sees',JSON.stringify(await H.evaluate(()=>remotes().map(p=>p.presence.n))));
  console.log('errors',H.errs,C.errs);await H.context().close();await C.context().close()}
 process.exit(0);// D: wrong code
 {const C=await mk('Bad');const t0=Date.now();await C.evaluate(()=>start({online:true,host:false,code:'zzzzz',team:0}));
  console.log('D after',((Date.now()-t0)/1000).toFixed(1)+'s:',(await st(C)).msg)}
 await b.close();process.exit(0)})();
