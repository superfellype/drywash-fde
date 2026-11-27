const {chromium}=require('playwright'),{spawn}=require('node:child_process'),{mkdtempSync,rmSync}=require('node:fs'),{tmpdir}=require('node:os'),{join}=require('node:path'),{randomBytes}=require('node:crypto'),assert=require('node:assert/strict');
(async()=>{
 const dir=mkdtempSync(join(tmpdir(),'dw-customer-')),password=randomBytes(24).toString('hex'),url='http://127.0.0.1:38329';
 const server=spawn(process.execPath,['server.mjs'],{cwd:join(__dirname,'..'),env:{...process.env,PORT:'38329',DRYWASH_DATA_DIR:dir,DRYWASH_DEMO_PASSWORD:password},stdio:'ignore'});let browser;
 try{
 for(let i=0;i<50;i++){try{if((await fetch(url)).ok)break}catch{}await new Promise(r=>setTimeout(r,100))}
 browser=await chromium.launch({channel:'chrome',headless:true});const p=await browser.newPage({viewport:{width:1440,height:1000}});const errors=[];p.on('pageerror',e=>errors.push(e.message));
 async function login(email){await p.locator('input[name=email]').fill(email);await p.locator('input[name=password]').fill(password);await p.locator('button[type=submit]').click();await p.locator('button[data-page=dashboard]').waitFor()}
 await p.goto(url);await login('cliente@demo.drywash.test');await p.locator('.customer-shell').waitFor();
 const expected=['dashboard','orders','calendar','vehicles','catalog','vip'];assert.deepEqual(await p.locator('nav [data-page]').evaluateAll(els=>els.map(e=>e.dataset.page)),expected);
 assert.equal(await p.getByText('Fluxo operacional',{exact:true}).count(),0);
 for(const [page,title] of [['orders','Meus atendimentos'],['calendar','Meus agendamentos'],['vehicles','Meus veículos'],['catalog','Serviços'],['vip','Meu Clube VIP']]){await p.locator('nav [data-page='+page+']').click();await p.getByRole('heading',{name:title,exact:true}).waitFor();assert.equal(await p.locator('.kanban,[data-edit],[data-order],[data-demo]').count(),0)}
 await p.locator('[data-page=catalog]').click();await p.locator('[data-service-request]').first().click();await p.locator('form [name=service]').waitFor();assert.equal(await p.locator('form [name=priority]').count(),0);await p.locator('button[type=submit]').click();await p.getByRole('heading',{name:'Meus atendimentos',exact:true}).waitFor();
 await p.reload();await p.locator('.customer-shell').waitFor();await p.setViewportSize({width:390,height:844});assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
 await p.locator('#logout').click();await login('diretoria@demo.drywash.test');await p.locator('[data-page=agents]').waitFor();assert.equal(await p.locator('.customer-shell').count(),0);assert.equal(await p.getByText('Fluxo operacional',{exact:true}).count(),1);
 assert.deepEqual(errors,[]);console.log('PASS customer-only navigation, 5 screens, service request, reload, mobile, switch to admin; no JS errors');
 }finally{await browser?.close();server.kill();rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1})
