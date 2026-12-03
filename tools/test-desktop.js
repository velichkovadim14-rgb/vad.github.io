const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1280,height:720}});
 const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.route(/^https?:/,r=>r.abort());
 await pg.goto('file://'+process.cwd()+'/new.html');await pg.waitForTimeout(800);
 const res=await pg.evaluate(async()=>{
  await start({online:false,map:0,team:0});await new Promise(r=>setTimeout(r,500));
  st.ph='fight';st.end=Date.now()+1e6;
  // find spot with clear line of 6 units
  let ok=false;
  for(let y=1.5;y<MH-1&&!ok;y++)for(let x=1.5;x<MW-1&&!ok;x++)for(const yaw of [0,Math.PI/2,Math.PI,-Math.PI/2]){
    me.x=x;me.y=y;if(wallDist(x,y,Math.cos(yaw),Math.sin(yaw))>7&&wallDist(x,y,Math.cos(yaw),Math.sin(yaw))<99){me.yaw=yaw;ok=true;break}}
  const out={ok};
  const en=bots.find(b=>b.team!==me.team);out.hasBot=!!en;
  bots.forEach(b=>{if(b!==en){b.x=1;b.y=1;b.al=false}});
  const tryShot=(pitch,cr)=>{en.al=true;en.hp=1000;en.x=me.x+Math.cos(me.yaw)*5;en.y=me.y+Math.sin(me.yaw)*5;en.t=99;
    me.pitch=pitch;me.kick=0;me.bloom=0;me.cr=cr||0;me.z=0;bobT=0;camC=.5-me.cr*.2;nextShot=0;me.rl=0;me.slot=1;me.ammo[1]=99;moving=false;zoomOn=false;
    let tot=0;for(let i=0;i<40;i++){const h=en.hp;nextShot=0;me.kick=0;me.bloom=0;me.yaw=me.yaw;fire(Date.now()+i);tot+=h-en.hp;en.hp=1000;me.ammo[1]=99;me.rl=0}
    return tot/40};
  const f=projF(wpn());
  out.dmgPerShot=wpn().d;
  out.chest=tryShot(0);                       // aim at h=.5 (body)
  out.head=tryShot((.72-.5)*f/5);             // aim at h=.72 (head)
  out.floor=tryShot(-(.5)*f/5-30);            // aim below feet
  out.sky=tryShot((1.2-.5)*f/5);              // over head
  out.crouchHead=tryShot((.72-.4)*f/5,1);     // crouched shooter aiming at head
  return out});
 console.log(JSON.stringify(res));
 // remote player render: fake room
 await pg.evaluate(()=>{bots.forEach(b=>b.al=false);me.pitch=0;me.cr=0;
   window.__rz={z:0,c:0};
   rm={peers:()=>[{isMe:true,kind:'viewer',peer:'me',presence:{}},{isMe:false,kind:'viewer',peer:'zz',presence:{x:me.x+Math.cos(me.yaw)*3,y:me.y+Math.sin(me.yaw)*3,al:true,t:1,hp:100,n:'Remote',z:__rz.z,c:__rz.c}}],presence:async()=>{},on(){},send(){},emit(){return Promise.resolve()}};
 });
 for(const [nm,z,c] of [['stand',0,0],['jump',.35,0],['crouch',0,1]]){
   await pg.evaluate(([z,c])=>{__rz.z=z;__rz.c=c},[z,c]);await pg.waitForTimeout(250);
   console.log(nm,JSON.stringify(await pg.evaluate(()=>[remotes()[0]?.presence,me.z,me.cr,camC,mode,screen])));await pg.screenshot({path:'rem-'+nm+'.png'})}
 const pres=await pg.evaluate(()=>{let p=null;rm.presence=async o=>{p=o};me.z=.3;me.cr=.5;lastPres=0;update(.016,Date.now());return p&&{z:p.z,c:p.c}});
 console.log('presence',JSON.stringify(pres));
 console.log('errors',JSON.stringify(errs));await b.close()})();
