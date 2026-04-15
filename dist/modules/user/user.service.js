import RedisService from "../../common/services/redis.service.js";
import { createloginCredentials } from '../../common/services/token.security.js';
import { LogoutEnum } from '../../common/enums/user.enum.js';
import { ConfilctException } from '../../common/exception/index.js';
import { access_token_expires_in, refresh_token_expires_in } from '../../config/config.service.js';
class UserService {
    redis;
    constructor() {
        this.redis = RedisService;
    }
    async profile(user) {
        return user.toJSON();
    }
    async rotateToken(user, { sub, jti, iat }, issuer) {
        if ((iat + access_token_expires_in) * 1000 >= Date.now() + (30000)) {
            throw new ConfilctException("Current access token still valid");
        }
        await this.redis.set({
            key: this.redis.revokeTokenKey({ userId: sub, jti }),
            value: jti,
            ttl: iat + refresh_token_expires_in
        });
        return await createloginCredentials(user, issuer);
    }
    async logout({ flag }, user, { jti, iat, sub }) {
        let status = 200;
        switch (flag) {
            case LogoutEnum.ALL:
                user.changeCredentialsTime = new Date(Date.now());
                await user.save();
                await this.redis.deleteKey(await this.redis.keys(this.redis.baseRevokeTokenKey(sub)) || []);
                break;
            default:
                await this.redis.set({
                    key: this.redis.revokeTokenKey({ userId: sub, jti }),
                    value: jti,
                    ttl: iat + refresh_token_expires_in
                });
                status = 201;
                break;
        }
        return status;
    }
}
export default new UserService();
