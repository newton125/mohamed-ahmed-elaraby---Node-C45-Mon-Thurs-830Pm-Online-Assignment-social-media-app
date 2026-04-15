import { HydratedDocument } from "mongoose";
import {IUser} from "../../common/interfaces/user.interface.js";
import RedisService from "../../common/services/redis.service.js";
import {createloginCredentials} from '../../common/services/token.security.js'
import {LogoutEnum} from '../../common/enums/user.enum.js'
import {ConfilctException} from '../../common/exception/index.js'
import { Types } from "mongoose";
import {access_token_expires_in,refresh_token_expires_in} from '../../config/config.service.js'
class UserService{
  private readonly redis: typeof RedisService
    constructor() {
      this.redis = RedisService;
    }
  async  profile(user:HydratedDocument<IUser>):Promise<IUser>{
return user.toJSON()
    }

async rotateToken(user: HydratedDocument<IUser>, {sub,jti,iat}:{jti:string,iat:number,sub:string}, issuer:string) {
    if((iat + access_token_expires_in ) * 1000 >= Date.now() + (30000) ){
      throw new  ConfilctException("Current access token still valid")
    }
    await this.redis.set({
      key: this.redis.revokeTokenKey({ userId: sub, jti }),
      value: jti,
      ttl: iat + refresh_token_expires_in
    })
    return await createloginCredentials(user,issuer)
}


async logout({flag} :{flag:LogoutEnum}, user:HydratedDocument<IUser> , {jti, iat, sub}:{jti:string, iat:number, sub:string}):Promise<number> {
    let status = 200
    switch(flag){
        case LogoutEnum.ALL:
              user.changeCredentialsTime = new Date(Date.now());
    await user.save();
    await  this.redis.deleteKey(await this.redis.keys(this.redis.baseRevokeTokenKey(sub)) || [])
            break;
            default:
                // await 
                //   tokenModel.create({
                    
                //         userId: user._id,
                //         jti,
                //           expiresIn: new Date((iat + refresh_token_expires_in) *1000)
                    
                // })
                // status=201
await this.redis.set({
  key: this.redis.revokeTokenKey({ userId: sub, jti }),
  value: jti,
  ttl: iat + refresh_token_expires_in
})
                status=201
                break;
    }
  
    return status
}

}
export default new UserService()