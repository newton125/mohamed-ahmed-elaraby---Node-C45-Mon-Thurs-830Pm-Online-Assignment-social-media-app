import { redisclient } from "../../DB/db.redis.js";
export const revokeTokenKey = ({ userId, jti, }) => {
    return `RevokeToken::${userId}::${jti}`;
};
export const otpKey = ({ email, subject = "ConfirmEmail", }) => {
    return `OTP::User::${email}::${subject}`;
};
export const blockOtpKey = ({ email, subject = "ConfirmEmail", }) => {
    return `OTP::User::${email}::${subject}::Block`;
};
export const maxAttemptOtpKey = ({ email, subject = "ConfirmEmail", }) => {
    return `OTP::User::${email}::${subject}::MaxTrial`;
};
export const baseRevokeTokenKey = (userId) => {
    return `RevokeToken::${userId}`;
};
export const set = async ({ key, value, ttl, }) => {
    try {
        const data = typeof value === "string" ? value : JSON.stringify(value);
        return ttl
            ? await redisclient.set(key, data, { EX: ttl })
            : await redisclient.set(key, data);
    }
    catch (error) {
        console.log(`fail in redis set operation ${error}`);
        return null;
    }
};
export const update = async ({ key, value, ttl, }) => {
    try {
        const exists = await redisclient.exists(key);
        if (!exists)
            return 0;
        return await set({ key, value, ttl });
    }
    catch (error) {
        console.log(`fail in redis update operation ${error}`);
        return null;
    }
};
export const get = async (key) => {
    try {
        const data = await redisclient.get(key);
        if (!data)
            return null;
        try {
            return JSON.parse(data);
        }
        catch {
            return data;
        }
    }
    catch (error) {
        console.log(`fail in redis get operation ${error}`);
        return null;
    }
};
export const ttl = async (key) => {
    try {
        return await redisclient.ttl(key);
    }
    catch (error) {
        console.log(`fail in redis ttl operation ${error}`);
        return null;
    }
};
export const exist = async (key) => {
    try {
        return await redisclient.exists(key);
    }
    catch (error) {
        console.log(`fail in redis exist operation ${error}`);
        return null;
    }
};
export const expire = async ({ key, ttl, }) => {
    try {
        return await redisclient.expire(key, ttl);
    }
    catch (error) {
        console.log(`fail in redis expire operation ${error}`);
        return null;
    }
};
export const mGet = async (keys) => {
    try {
        if (!keys.length)
            return [];
        return await redisclient.mGet(keys);
    }
    catch (error) {
        console.log(`fail in redis mGet operation ${error}`);
        return null;
    }
};
export const keys = async (prefix) => {
    try {
        return await redisclient.keys(`${prefix}*`);
    }
    catch (error) {
        console.log(`fail in redis keys operation ${error}`);
        return null;
    }
};
export const deleteKey = async (keys) => {
    try {
        if (!keys?.length)
            return 0;
        return await redisclient.del(...keys);
    }
    catch (error) {
        console.log(`fail in redis del operation ${error}`);
        return null;
    }
};
export const incr = async (key) => {
    try {
        return await redisclient.incr(key);
    }
    catch (error) {
        console.log(`fail in redis incr operation ${error}`);
        return null;
    }
};
