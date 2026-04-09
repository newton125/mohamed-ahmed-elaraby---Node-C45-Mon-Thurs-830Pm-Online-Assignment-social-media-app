import { createClient } from "redis";
import { REDIS_URI } from "../config/config.service.js";
export const redisclient = createClient({
    url: REDIS_URI
});
export const redisconnection = async () => {
    try {
        redisclient.on("error", function (err) {
            throw err;
        });
        await redisclient.connect();
        await redisclient.set('foo', 'bar');
        console.log('redis connected successfully');
    }
    catch (err) {
        console.log(err);
    }
};
