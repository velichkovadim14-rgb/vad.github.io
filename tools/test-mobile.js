const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['Pixel 7 landscape']});const pg=await c.newPage();
 const errs=[];pg.on('pageerror',e=>errs.push(e.message));await pg.route(/^https?:/,r=>r.abort());
 await pg.goto('file://'+process.cwd()+'/new.html');await pg.waitForTimeout(800);
 await pg.evaluate(()=>start({online:false,map:1,team:1}));await pg.waitForTimeout(1500);
 await pg.screenshot({path:'mob.png'});console.log('errors',JSON.stringify(errs),await pg.evaluate(()=>[mode,document.getElementById('tui').classList.contains('on')]));await b.close()})();
