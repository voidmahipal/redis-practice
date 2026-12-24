import {createClient,type RedisClientType} from "redis";

let client : RedisClientType | null = null;

export async function initializeRedisClient() {
    if(!client) {
        client = createClient();
        client.on("error",(err)=>{
            console.log(err);
        })
        client.on("connect",()=>{
            console.log("redis connected");
        })
        await client.connect();
    }
    return client;
}