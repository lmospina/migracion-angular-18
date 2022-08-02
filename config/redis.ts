//la librería async redis, permite el uso de promesas en mètodos como .get("key")
//la librería usada por defecto serí redis (npm i redis)
// Define "require"
import { createRequire } from "module";
const require = createRequire(import.meta.url);

const redis = require('async-redis');

class Redis{
    REDIS_PORT:any;
    redis_client:any;

    constructor(){
        this.REDIS_PORT = process.env['REDIS_PORT'] || 6379;
        this.redis_client = redis.createClient(this.REDIS_PORT);
    }
}

//const redis_client = new Redis().redis_client;

export default Redis;
