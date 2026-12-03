const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch();const pg=await b.newPage({viewport:{width:960,height:540}});
 const errs=[];pg.on('pageerror',e=>errs.push(e.message));await pg.route(/^https?:/,r=>r.abort());
 await pg.goto('file://'+process.cwd()+'/new.html');await pg.waitForTimeout(800);
 await pg.evaluate(async()=>{await start({online:false,map:0,team:0});await new Promise(r=>setTimeout(r,400));show(null);st.ph='fight';st.end=Date.now()+1e6;bots.forEach(b=>{b.stun=1e9;b.x=1.5;b.y=1.5});me.pitch=0;me.yaw+=Math.PI;
   me.gear={flash:2,smoke:1,he:1,taser:1}});
 const shots=[['knife',()=>{me.util='knife'}],['slash',()=>{me.util='knife';knifeT=Date.now()-130}],['flash',()=>{me.util='flash'}],['smoke',()=>{me.util='smoke'}],['he',()=>{me.util='he'}],['taser',()=>{me.util='taser'}],['zap',()=>{me.util='taser';lastShotT=Date.now()}],['inspect',()=>{me.util='knife';inspectT=Date.now()-1000}]];
 for(const [nm,fn] of shots){await pg.evaluate(`(${fn})()`);await pg.waitForTimeout(nm==='zap'?20:nm==='slash'?0:150);await pg.screenshot({path:'u-'+nm+'.png'})}
 // speed test: hold W for 1s with different weapons, in open spot
 const sp=await pg.evaluate(async()=>{const out={};const ki=WP.findIndex(w=>w.n==='Kalash'),lm=WP.findIndex(w=>w.n==='Light MG');
   const cases=[['knife',()=>{me.util='knife'}],['pistol',()=>{me.util=null;me.slot=1;me.sec=0}],['kalash',()=>{me.util=null;me.pri=ki;me.slot=0}],['lightmg',()=>{me.util=null;me.pri=lm;me.slot=0}]];
   for(const [nm,f] of cases){f();let d=0;for(let i=0;i<60;i++){const x=me.x,y=me.y;keys.w=true;update(1/60,Date.now());d+=Math.hypot(me.x-x,me.y-y);me.x=x;me.y=y}keys.w=false;out[nm]=+(d).toFixed(2)}
   return out});
 console.log('distance per second',JSON.stringify(sp));
 const buy=await pg.evaluate(()=>{openBuy();return document.body.innerText.match(/Speed \d+%/g)});console.log('buy',JSON.stringify(buy));
 console.log('errors',JSON.stringify(errs));await b.close()})();
