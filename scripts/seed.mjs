import {seed} from '../lib/core.mjs';const result=seed();console.log(result.created?JSON.stringify(result,null,2):'Base existente preservada. Para nova demo, use outro DRYWASH_DATA_DIR.');
