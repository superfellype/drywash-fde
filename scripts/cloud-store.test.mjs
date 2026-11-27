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
  await assert.rejects(()=>store.write(first.etag,{records:['lost']}),{name:'BlobPreconditionFailedError'});
  sdk.replaceExternally({records:['concurrent']});
  const current=await store.readOrCreate(seed);assert.deepEqual(current.db,{records:['concurrent']});
  await assert.rejects(()=>store.write(first.etag,{records:['lost']}),{name:'BlobPreconditionFailedError'});
});

test('simultaneous initialization adopts the winner after a create race',async()=>{
  let current=null,creates=0;
  const sdk={get:async()=>current?{stream:new Blob([current.body]).stream(),blob:{etag:current.etag}}:null,put:async(_p,body,opts)=>{assert.equal(opts.allowOverwrite,false);creates++;current={body:JSON.stringify({seed:'winner'}),etag:'"winner"'};throw Error('already exists')}};
  const store=createCloudStore(sdk),result=await store.readOrCreate(()=>({seed:'loser'}));
  assert.equal(creates,1);assert.deepEqual(result,{db:{seed:'winner'},etag:'"winner"'});
});
