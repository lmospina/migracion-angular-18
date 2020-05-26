const redis = require('redis');

class Redis{
    REDIS_PORT:any;
    redis_client:any;

    constructor(){
        this.REDIS_PORT = process.env.REDIS_PORT || 6379;
        this.redis_client = redis.createClient(this.REDIS_PORT);
    }
}

export default Redis;