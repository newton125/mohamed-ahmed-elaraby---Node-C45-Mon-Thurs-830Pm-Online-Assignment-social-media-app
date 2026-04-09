import { user_access_token_secret, refresh_user_token_secret, access_token_expires_in, refresh_token_expires_in, system_access_token_secret, refresh_system_token_secret } from "../../config/config.service.js";
import jwt from "jsonwebtoken";
import { NotFoundException, BadRequestException, UnauthorizedException } from "../../common/exception/index.js";
import { RoleEnum, TokenTypeEnum } from "../../common/enums/index.js";
import { randomUUID } from "node:crypto";
import { get, revokeTokenKey } from "./redis.service.js";
import { UserModel } from "../../DB/model/user.model.js";
export const generateToken = async ({ payload = {}, secret = user_access_token_secret, options = {} }) => {
    return jwt.sign(payload, secret, options);
};
export const verifyToken = async ({ token, secret = user_access_token_secret, options = {} }) => {
    return jwt.verify(token, secret, options);
};
export const detectSigntureLevel = async (level) => {
    switch (level) {
        case RoleEnum.ADMIN:
            return {
                accessSignature: system_access_token_secret,
                refreshSignature: refresh_system_token_secret
            };
        default:
            return {
                accessSignature: user_access_token_secret,
                refreshSignature: refresh_user_token_secret
            };
    }
};
export const getTokenSignture = async ({ tokenType = TokenTypeEnum.Access, level }) => {
    const { accessSignature, refreshSignature } = await detectSigntureLevel(level);
    switch (tokenType) {
        case TokenTypeEnum.Refresh:
            return refreshSignature;
        default:
            return accessSignature;
    }
};
export const decodeToken = async ({ token, tokenType = TokenTypeEnum.Access }) => {
    const decoded = jwt.decode(token);
    if (!decoded) {
        throw new BadRequestException("Invalid token");
    }
    const { sub, aud, jti, iat } = decoded;
    if (!aud?.length) {
        throw new BadRequestException("Missing token audience");
    }
    const [tokenApproach, level] = aud;
    if (tokenType !== tokenApproach) {
        throw new BadRequestException("Unexpected token mechanism");
    }
    if (jti && await get(revokeTokenKey({ userId: sub, jti: jti }))) {
        throw new UnauthorizedException("Invalid login session");
    }
    const secret = await getTokenSignture({
        tokenType: tokenApproach,
        level
    });
    jwt.verify(token, secret);
    const user = await UserModel.findById(sub, { gender: 0, email: 0 });
    if (!user) {
        throw new NotFoundException("User not found");
    }
    if (user.changeCredentialsTime &&
        user.changeCredentialsTime.getTime() >= iat * 1000) {
        throw new UnauthorizedException("Invalid login session");
    }
    return { user, decoded };
};
export const createloginCredentials = async (user, issuer) => {
    const { accessSignature, refreshSignature } = await detectSigntureLevel(user.role);
    const jwtid = randomUUID();
    const access_token = await generateToken({
        payload: {
            sub: user.id,
            extra: 250
        },
        secret: accessSignature,
        options: {
            issuer,
            audience: [TokenTypeEnum.Access.toString(), user.role.toString()],
            expiresIn: access_token_expires_in,
            jwtid
        }
    });
    const refresh_token = await generateToken({
        payload: {
            sub: user.id,
            extra: 250
        },
        secret: refreshSignature,
        options: {
            issuer,
            audience: [TokenTypeEnum.Refresh.toString(), user.role.toString()],
            expiresIn: refresh_token_expires_in,
            jwtid
        }
    });
    return { access_token, refresh_token };
};
