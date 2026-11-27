const pathname='drywash-os-2-1/demo-db.json';

const decode=async result=>JSON.parse(await new Response(result.stream).text());

export function createCloudStore(sdk){
  return {
    async readOrCreate(create){
      let current=await sdk.get(pathname,{access:'private',useCache:false});
      if(current)return{db:await decode(current),etag:current.blob.etag};
      const db=create();
      try{
        const blob=await sdk.put(pathname,JSON.stringify(db),{access:'private',allowOverwrite:false,contentType:'application/json'});
        return{db,etag:blob.etag};
      }catch(error){
        current=await sdk.get(pathname,{access:'private',useCache:false});
        if(current)return{db:await decode(current),etag:current.blob.etag};
        throw error;
      }
    },
    async write(etag,db){
      if(typeof etag!=='string'||!etag.trim())throw new Error('Missing ETag for conditional write');
      return sdk.put(pathname,JSON.stringify(db),{
        access:'private',allowOverwrite:true,ifMatch:etag,contentType:'application/json',
      });
    },
  };
}

let storePromise;
async function store(){
  // The Blob SDK resolves short-lived OIDC credentials automatically on Vercel.
  if(!process.env.BLOB_STORE_ID&&!process.env.BLOB_READ_WRITE_TOKEN)throw new Error('BLOB_STORE_ID ou BLOB_READ_WRITE_TOKEN ausente.');
  storePromise??=import('@vercel/blob').then(createCloudStore);
  return storePromise;
}
export async function readCloudSnapshot(create){return(await store()).readOrCreate(create)}
export async function writeCloudSnapshot(etag,db){return(await store()).write(etag,db)}
