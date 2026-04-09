export const successResponse = ({ res, data, message = "Done", status = 200 }) => {
    return res.status(status).json({
        message,
        data,
        status
    });
};
