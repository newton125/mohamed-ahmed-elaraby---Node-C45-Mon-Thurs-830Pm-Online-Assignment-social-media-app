import { TokenTypeEnum } from '../common/enums/index.js';
import { decodeToken } from '../common/services/token.security.js';
import AuthenticationService from '../modules/auth/auth.service.js';
import { BadRequestException, UnauthorizedException } from '../common/exception/index.js';
export const authentication = (tokenType = TokenTypeEnum.Access) => {
    return async (req, res, next) => {
        const [schema, credentials] = req.headers?.authorization?.split(" ") || [];
        console.log({ authorization: req.headers?.authorization, schema, credentials });
        if (!schema || !credentials) {
            throw new UnauthorizedException("Missing authentication credentials");
        }
        switch (schema) {
            case "Basic":
                const [email, password] = Buffer.from(credentials, 'base64')?.toString()?.split(":") || [];
                await AuthenticationService.login({
                    email: email,
                    password: password
                }, `${req.protocol}://${req.get("host")}`);
                break;
            default:
                const { user, decoded } = await decodeToken({ token: credentials, tokenType });
                req.user = user;
                req.decoded = decoded;
                break;
        }
        next();
    };
};
export const authorization = (accessRoles = []) => {
    return async (req, res, next) => {
        if (!accessRoles.includes(req.user.role)) {
            throw new BadRequestException("Not authorized account");
        }
        next();
    };
};
