import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {handle} from '../lib/core.mjs';
test('customer API exposes only own customer-safe fields and denies internal endpoints',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'dw-client-'));process.env.DRYWASH_DATA_DIR=dir;process.env.DRYWASH_DEMO_PASSWORD='Test-Portal-Only-12345';
 const request=async(path,method='GET',body,cookie)=>handle(new Request('http://localhost/api/'+path,{method,headers:{...(body?{'content-type':'application/json'}:{}),...(cookie?{cookie}:{})},...(body?{body:JSON.stringify(body)}:{})}));
 try{
 const login=await request('login','POST',{email:'cliente@demo.drywash.test',password:process.env.DRYWASH_DEMO_PASSWORD});assert.equal(login.status,200);
 const cookie=login.headers.get('set-cookie').split(';')[0];
 const data=await(await request('data','GET',undefined,cookie)).json();
 assert.deepEqual(data.customers.map(c=>c.id),['C01']);assert.ok(data.orders.every(o=>o.customer_id==='C01'&&!Object.hasOwn(o,'priority')&&!Object.hasOwn(o,'notes')));assert.ok(data.units.every(u=>!Object.hasOwn(u,'capacity')&&!Object.hasOwn(u,'manager')));assert.deepEqual(data.events,[]);
 for(const path of ['units','records/units','records/customers','records/orders','records/catalog','access-profiles','audit','sessions'])assert.equal((await request(path,'GET',undefined,cookie)).status,403,path);
 assert.equal((await request('demo','POST',{},cookie)).status,403);
 assert.equal((await request('orders/OS-0001','PATCH',{status:'Agendado'},cookie)).status,403);
 const body={customer_id:'C02',vehicle_id:'V2',unit_id:'U02',service:'Lavagem ecológica',scheduled_at:'2026-12-01',priority:'Urgente'};
 assert.equal((await request('orders','POST',body,cookie)).status,403);
 const created=await request('orders','POST',{...body,customer_id:'C01',vehicle_id:'V1',unit_id:'U01'},cookie);assert.equal(created.status,201);assert.ok(!Object.hasOwn(await created.json(),'priority'));
 const a=await request('login','POST',{email:'diretoria@demo.drywash.test',password:process.env.DRYWASH_DEMO_PASSWORD});const admin=a.headers.get('set-cookie').split(';')[0];
 const full=await(await request('data','GET',undefined,admin)).json();assert.equal(full.units.length,3);assert.ok(full.orders.some(o=>o.customer_id==='C02'));assert.equal(full.orders.at(-1).priority,'Normal');
 }finally{rmSync(dir,{recursive:true,force:true})}
});
