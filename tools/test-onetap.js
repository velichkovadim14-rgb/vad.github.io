const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:960,height:540}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));await pg.route(/^https?:/,r=>r.abort());
 await pg.goto('file://'+process.cwd()+'/new.html');await pg.waitForTimeout(600);
 const res=await pg.evaluate(async()=>{await start({online:false,map:0,team:0});await new Promise(r=>setTimeout(r,400));show(null);st.ph='fight';st.end=Date.now()+1e6;
  let ok=false;for(let y=1.5;y<MH-1&&!ok;y++)for(let x=1.5;x<MW-1&&!ok;x++)for(const yaw of[0,Math.PI/2,Math.PI,-Math.PI/2]){me.x=x;me.y=y;const wd=wallDist(x,y,Math.cos(yaw),Math.sin(yaw));if(wd>7&&wd<99){me.yaw=yaw;ok=true;break}}
  const en=bots.find(b=>b.team!==me.team);bots.forEach(b=>{b.stun=1e9;if(b!==en){b.x=1.5;b.y=1.5}});
  const out={};
  for(const nm of ['Classic','Hand Cannon','Kalash','Carbine']){const i=WP.findIndex(w=>w.n===nm);if(i<4){me.sec=i;me.slot=1}else{me.pri=i;me.slot=0}
    const shot=(hy)=>{let tot=0,N=30;for(let j=0;j<N;j++){st.ph='fight';st.end=Date.now()+1e6;en.al=true;en.hp=1000;en.x=me.x+Math.cos(me.yaw)*4;en.y=me.y+Math.sin(me.yaw)*4;me.pitch=(hy-.5)*projF(wpn())/4;me.kick=0;me.bloom=0;me.cr=0;me.z=0;bobT=0;camC=.5;moving=false;zoomOn=false;nextShot=0;me.rl=0;me.ammo[me.slot]=99;fire(Date.now()+j);tot+=1000-en.hp}return Math.round(tot/N)};
    out[nm]={body:shot(.45),head:shot(.72)}}
  // real kill vs heavy-armor-level hp 180 and hard bot
  const i=WP.findIndex(w=>w.n==='Hand Cannon');me.sec=i;me.slot=1;st.ph='fight';en.al=true;en.hp=180;nextShot=0;me.kick=0;me.bloom=0;me.pitch=(.72-.5)*projF(wpn())/4;me.ammo[1]=6;fire(Date.now()+99);out.armor180_alive=en.al;
  return out});
 console.log(JSON.stringify(res),errs);await b.close()})();
