const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch();const pg=await b.newPage({viewport:{width:960,height:540}});
 const errs=[];pg.on('pageerror',e=>errs.push(e.message));await pg.route(/^https?:/,r=>r.abort());
 await pg.goto('file://'+process.cwd()+'/new.html');await pg.waitForTimeout(800);
 await pg.evaluate(async()=>{await start({online:false,map:0,team:0});await new Promise(r=>setTimeout(r,400));show(null);st.ph='fight';st.end=Date.now()+1e6;bots.forEach(b=>{b.stun=1e9;b.x=1.5;b.y=1.5});me.pitch=0;me.yaw+=Math.PI;
   window.pick=(i)=>{if(i>=4){me.pri=i;me.slot=0}else{me.sec=i;me.slot=1}me.util=null;me.rl=0;inspectT=-1e9;zoomOn=false;lastShotT=0;me.kick=0}});
 const names=await pg.evaluate(()=>WP.map(w=>w.n));
 for(let i=0;i<names.length;i++){await pg.evaluate(i=>pick(i),i);await pg.waitForTimeout(150);await pg.screenshot({path:'g-'+i+'.png'})}
 // states with Kalash (9 index?) 
 const ki=names.indexOf('Kalash');
 const st8=[['fire',()=>{lastShotT=Date.now();me.kick=20}],['reload',()=>{me.rl=Date.now()+1200}],['inspect',()=>{inspectT=Date.now()-1000}],['ads',()=>{zoomOn=true}]];
 for(const [nm,fn] of st8){await pg.evaluate(i=>pick(i),ki);await pg.waitForTimeout(80);await pg.evaluate(`(${fn})()`);await pg.waitForTimeout(nm==='ads'?400:nm==='fire'?10:100);await pg.screenshot({path:'gs-'+nm+'.png'})}
 const fps=await pg.evaluate(async()=>{zoomOn=false;let n=0;const t0=performance.now();await new Promise(r=>{const f=()=>{n++;if(performance.now()-t0<1500)requestAnimationFrame(f);else r()};requestAnimationFrame(f)});return n/1.5});
 console.log(names.join(','));console.log('fps',fps.toFixed(0),'errors',JSON.stringify(errs));await b.close()})();
