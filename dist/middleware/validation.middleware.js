import { BadRequestException } from '../common/exception/domain.exception.js';
export const validation = (schema) => {
    return async (req, res, next) => {
        const issues = [];
        for (const key of Object.keys(schema)) {
            if (!schema[key])
                continue;
            const validationResult = await schema[key].safeParse(req[key]);
            if (!validationResult.success) {
                const error = validationResult.error;
                issues.push({ key, issues: error.issues.map(issue => ({ message: issue.message, path: issue.path })) });
            }
        }
        if (issues.length) {
            throw new BadRequestException("validation error", issues);
        }
        next();
    };
};
