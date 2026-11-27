const pathname='drywash-os-2-1/demo-db.json';
const decode=async result=>JSON.parse(await new Response(result.stream).text());
const readOptions={access:'private',useCache:false};
const validTag=tag=>typeof tag==='string'&&tag.trim().length>0;

export function createCloudStore(sdk){
  // For mutations use the control-plane ETag from head() rather than a
  // potentially differently formatted HTTP entity tag. Check the version
  // on both sides of an uncached download, so CAS always protects its body.
  async function consistentRead(){
    for(let attempt=0;attempt<3;attempt++){
      const before=await sdk.head(pathname);
      const current=await sdk.get(pathname,readOptions);
      if(!current)continue;
      const db=await decode(current);
      const after=await sdk.head(pathname);
      if(validTag(before.etag)&&before.etag===after.etag){
        return{db,etag:after.etag};
      }
    }
    const e=new Error('Snapshot changed during read');e.code='DRYWASH_STORAGE_CONFLICT';throw e;
  }
  async function existing(current,forWrite){
    if(forWrite){
      await current.stream?.cancel();
      return consistentRead();
    }
    return{db:await decode(current),etag:current.blob.etag};
  }
  return {
    async readOrCreate(create,{forWrite=false}={}){
      let current=await sdk.get(pathname,readOptions);
      if(current)return existing(current,forWrite);
      const db=create();
      try{
        const blob=await sdk.put(pathname,JSON.stringify(db),{access:'private',allowOverwrite:false,contentType:'application/json'});
        if(!validTag(blob.etag))throw new Error('Missing ETag after initialization');
        return{db,etag:blob.etag};
      }catch(error){
        current=await sdk.get(pathname,readOptions);
        if(current)return existing(current,forWrite);
        throw error;
      }
    },
    async write(etag,db){
      if(!validTag(etag))throw new Error('Missing ETag for conditional write');
      try{return await sdk.put(pathname,JSON.stringify(db),{
        access:'private',allowOverwrite:true,ifMatch:etag,contentType:'application/json',
      })}catch(e){
        // SDK classes can be minified by the Next.js bundler.
        if((sdk.BlobPreconditionFailedError&&e instanceof sdk.BlobPreconditionFailedError)||e?.name==='BlobPreconditionFailedError'||/Precondition failed: ETag mismatch/i.test(String(e?.message||''))){
          const conflict=new Error('Storage version conflict');conflict.code='DRYWASH_STORAGE_CONFLICT';throw conflict;
        }
        throw e;
      }
    },
  };
}

let storePromise;
async function store(){
  if(!process.env.BLOB_STORE_ID&&!process.env.BLOB_READ_WRITE_TOKEN)throw new Error('BLOB_STORE_ID ou BLOB_READ_WRITE_TOKEN ausente.');
  storePromise??=import('@vercel/blob').then(createCloudStore);
  return storePromise;
}
export async function readCloudSnapshot(create,options){return(await store()).readOrCreate(create,options)}
export async function writeCloudSnapshot(etag,db){return(await store()).write(etag,db)}
