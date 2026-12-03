const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch();const pg=await b.newPage({viewport:{width:960,height:540}});
 const errs=[];pg.on('pageerror',e=>errs.push(e.message));await pg.route(/^https?:/,r=>r.abort());
 await pg.goto('file://'+process.cwd()+'/new.html');await pg.waitForTimeout(800);
 await pg.evaluate(async()=>{await start({online:false,map:0,team:0});await new Promise(r=>setTimeout(r,400));show(null);st.ph='fight';st.end=Date.now()+1e6;
  let ok=false;for(let y=1.5;y<MH-1&&!ok;y++)for(let x=1.5;x<MW-1&&!ok;x++)for(const yaw of[0,Math.PI/2,Math.PI,-Math.PI/2]){me.x=x;me.y=y;const wd=wallDist(x,y,Math.cos(yaw),Math.sin(yaw));if(wd>6&&wd<99){me.yaw=yaw;ok=true;break}}
  bots.forEach(b=>{b.al=false});me.pitch=0;
  window.__r={x:me.x+Math.cos(me.yaw)*2.6,y:me.y+Math.sin(me.yaw)*2.6,a:0,z:0,c:0,t:1,w:0};
  rm={peers:()=>[{isMe:true,kind:'viewer',peer:'me',presence:{}},{isMe:false,kind:'viewer',peer:'zz',presence:{x:__r.x,y:__r.y,a:__r.a,al:true,t:__r.t,hp:100,n:'Remote',z:__r.z,c:__r.c,w:__r.w}}],presence:async()=>{},on(){},send(){},emit(){return Promise.resolve()}};
 });
 const shots=[['front',Math.PI,0,0,0],['side',Math.PI/2,0,0,0],['back',0,0,0,0],['diag',Math.PI*0.75,0,0,0],['crouch',Math.PI*0.8,0,1,0],['jump',Math.PI,.35,0,0]];
 for(const [nm,a,z,c] of shots){await pg.evaluate(([a,z,c])=>{__r.a=me.yaw+a;__r.z=z;__r.c=c;__r.t=1;__r.w=12},[a,z,c]);await pg.waitForTimeout(200);await pg.screenshot({path:'m-'+nm+'.png'})}
 // walking: move remote sideways each frame
 await pg.evaluate(()=>{__r.a=me.yaw+Math.PI*0.7;__r.x=me.x+Math.cos(me.yaw)*4.5;__r.y=me.y+Math.sin(me.yaw)*4.5;window.__wk=setInterval(()=>{__r.x-=Math.cos(me.yaw)*.04;__r.y-=Math.sin(me.yaw)*.04},16)});
 await pg.waitForTimeout(150);await pg.screenshot({path:'m-walk1.png'});await pg.waitForTimeout(110);await pg.screenshot({path:'m-walk2.png'});
 await pg.evaluate(()=>clearInterval(__wk));
 // bots as 3D, team 0 (attackers) colors + far distance
 await pg.evaluate(()=>{rm=null;bots.forEach((b,i)=>{b.al=true;b.hp=b.max;b.stun=99;b.x=me.x+Math.cos(me.yaw)*(3+i*1.3)+Math.sin(me.yaw)*(i%2?.8:-.8);b.y=me.y+Math.sin(me.yaw)*(3+i*1.3)-Math.cos(me.yaw)*(i%2?.8:-.8);b.fa=me.yaw+Math.PI+i})});
 await pg.waitForTimeout(250);await pg.screenshot({path:'m-bots.png'});
 const fps=await pg.evaluate(async()=>{let n=0;const t0=performance.now();await new Promise(r=>{const f=()=>{n++;if(performance.now()-t0<1500)requestAnimationFrame(f);else r()};requestAnimationFrame(f)});return n/1.5});
 console.log('fps(headless, incl. raycaster)',fps.toFixed(0),'errors',JSON.stringify(errs));await b.close()})();
