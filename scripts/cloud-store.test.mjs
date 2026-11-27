import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createCloudStore} from '../lib/cloud-store.mjs';

function fakeSdk(){
  let record=null;
  const sdk={
    async get(path,options){assert.equal(path,'drywash-os-2-1/demo-db.json');assert.deepEqual(options,{access:'private',useCache:false});return record?{stream:new Blob([record.body]).stream(),blob:{etag:record.etag}}:null},
    async put(path,body,options){
      assert.equal(path,'drywash-os-2-1/demo-db.json');
      if(!record){if(options.allowOverwrite)throw Error('missing initial ETag');record={body,etag:'"v1"'};return{etag:record.etag}}
      if(!options.allowOverwrite||options.ifMatch!==record.etag){const e=Error('etag conflict');e.name='BlobPreconditionFailedError';throw e}
      record={body,etag:'"v2"'};return{etag:record.etag};
    },
    replaceExternally(body){record={body:JSON.stringify(body),etag:'"external"'};},
  };
  return sdk;
}

test('private snapshot initializes once and conditional writes reject stale ETags',async()=>{
  const sdk=fakeSdk(),store=createCloudStore(sdk),seed=()=>({records:[],synthetic:true});
  const first=await store.readOrCreate(seed);assert.deepEqual(first,{db:seed(),etag:'"v1"'});
  const second=await store.readOrCreate(()=>{throw Error('must not seed twice')});assert.deepEqual(second,first);
  await store.write(first.etag,{records:['saved'],synthetic:true});
  await assert.rejects(()=>store.write(first.etag,{records:['lost']}),{code:'DRYWASH_STORAGE_CONFLICT'});
  sdk.replaceExternally({records:['concurrent']});
  const current=await store.readOrCreate(seed);assert.deepEqual(current.db,{records:['concurrent']});
  await assert.rejects(()=>store.write(first.etag,{records:['lost']}),{code:'DRYWASH_STORAGE_CONFLICT'});
});

test('simultaneous initialization adopts the winner after a create race',async()=>{
  let current=null,creates=0;
  const sdk={get:async()=>current?{stream:new Blob([current.body]).stream(),blob:{etag:current.etag}}:null,put:async(_p,body,opts)=>{assert.equal(opts.allowOverwrite,false);creates++;current={body:JSON.stringify({seed:'winner'}),etag:'"winner"'};throw Error('already exists')}};
  const store=createCloudStore(sdk),result=await store.readOrCreate(()=>({seed:'loser'}));
  assert.equal(creates,1);assert.deepEqual(result,{db:{seed:'winner'},etag:'"winner"'});
});


test('write snapshot uses authoritative metadata ETag even when HTTP ETag differs',async()=>{
  let state={etag:'control-v1',body:{records:['before']}};
  const sdk={
    head:async()=>({etag:state.etag}),
    get:async()=>({stream:new Blob([JSON.stringify(state.body)]).stream(),blob:{etag:'W/\"http-representation\"'}}),
    put:async(_path,body,options)=>{assert.equal(options.ifMatch,state.etag);state={etag:'control-v2',body:JSON.parse(body)};return{etag:state.etag}}
  };
  const store=createCloudStore(sdk);
  const snap=await store.readOrCreate(()=>{throw Error('unexpected seed')},{forWrite:true});
  assert.equal(snap.etag,'control-v1');assert.deepEqual(snap.db,{records:['before']});
  await store.write(snap.etag,{records:['after']});assert.deepEqual(state.body,{records:['after']});
});
test('write snapshot retries metadata changes instead of applying stale body',async()=>{
  let calls=0;const sdk={head:async()=>({etag:++calls===1?'old':'new'}),get:async()=>({stream:new Blob(['{"records":[]}']).stream(),blob:{etag:'http'}})};
  const result=await createCloudStore(sdk).readOrCreate(()=>({}),{forWrite:true});
  assert.equal(result.etag,'new');assert.equal(calls,4);
});
test('conditional write rejects absent ETag without invoking provider',async()=>{
  await assert.rejects(()=>createCloudStore({put:async()=>{throw Error('should not be called')}}).write('',{}),/Missing ETag/);
});
