const {chromium}=require('playwright');
const {spawn}=require('node:child_process');
const {mkdtempSync,rmSync}=require('node:fs');
const {tmpdir}=require('node:os');
const {join}=require('node:path');
const {randomBytes}=require('node:crypto');
const assert=require('node:assert/strict');
(async()=>{
  const dir=mkdtempSync(join(tmpdir(),'dw-theme-test-')),password=randomBytes(24).toString('hex'),port=38327;
  const url='http://127.0.0.1:'+port;
  const server=spawn(process.execPath,['server.mjs'],{cwd:join(__dirname,'..'),env:{...process.env,PORT:String(port),DRYWASH_DATA_DIR:dir,DRYWASH_DEMO_PASSWORD:password},stdio:'ignore'});
  let browser;
  try{
    for(let i=0;i<50;i++){try{if((await fetch(url)).ok)break}catch{}await new Promise(r=>setTimeout(r,100))}
    browser=await chromium.launch({channel:'chrome',headless:true});
    const p=await browser.newPage({viewport:{width:1440,height:1000}});
    const errors=[];p.on('pageerror',e=>errors.push(e.message));
    await p.goto(url);await p.locator('input[name=email]').fill('diretoria@demo.drywash.test');await p.locator('input[name=password]').fill(password);await p.locator('button[type=submit]').click();
    const toggle=p.locator('button[data-theme-toggle]');await toggle.waitFor();
    const theme=()=>p.locator('html').getAttribute('data-theme');
    assert.equal(await theme(),'light');
    await toggle.click();assert.equal(await theme(),'dark');assert.equal(await toggle.getAttribute('aria-pressed'),'true');
    await p.locator('[data-page=customers]').click();await p.locator('[data-create=customers]').waitFor();assert.equal(await theme(),'dark');
    await p.locator('#search').fill('Cliente');await p.locator('#search').click();assert.equal(await theme(),'dark');
    await p.locator('[data-create=customers]').click();await p.locator('input[name=name]').fill('Teste');assert.equal(await theme(),'dark');
    await p.keyboard.press('Escape');assert.equal(await theme(),'dark');
    await p.reload();await toggle.waitFor();assert.equal(await theme(),'dark');
    await p.locator('[data-page=orders]').click();assert.equal(await theme(),'dark');
    await toggle.click();assert.equal(await theme(),'light');assert.equal(await toggle.getAttribute('aria-pressed'),'false');
    await p.setViewportSize({width:390,height:844});await toggle.click();assert.equal(await theme(),'dark');
    await p.locator('[data-page=agents]').click();assert.equal(await theme(),'dark');
    assert.deepEqual(errors,[]);console.log('PASS: theme switch, unrelated clicks, navigation, modal, reload, mobile, accessibility state, no JS errors');
  }finally{await browser?.close();server.kill();rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
